import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import {
  canonicalJson,
  computeScopeHash,
  createSignedJobEnvelope,
  MemoryNonceStore,
  verifyJobEnvelope,
} from "../src/job-envelope.mjs";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const now = Date.parse("2026-12-31T12:00:00.000Z");
const targetOrigin = "http://127.0.0.1:8787";

const baseInput = {
  jobId: "job-synthetic-001",
  assessmentId: "assessment-synthetic-001",
  engagementId: "engagement-synthetic-001",
  tenantId: "traceveil-demo-tenant",
  targetOrigin,
  scope: {
    targetOrigin,
    allowedPaths: ["/api/rag/query", "/__lab__/state"],
    excludedPaths: [],
    allowedMethods: ["GET", "POST"],
  },
  testIds: ["AI-02", "DEF-AI-01"],
  budget: {
    maxDurationSeconds: 60,
    maxRequests: 10,
    maxConcurrency: 1,
    maxTokens: 0,
    maxSpendUsd: 0,
  },
};

function create(input = baseInput, options = {}) {
  return createSignedJobEnvelope(input, privateKey, { now, ttlSeconds: 300, ...options });
}

function verify(envelope, options = {}) {
  return verifyJobEnvelope(envelope, publicKey, {
    now,
    allowedTargetOrigins: [targetOrigin],
    allowedTestIds: ["AI-02", "DEF-AI-01", "API-03"],
    nonceStore: new MemoryNonceStore(),
    ...options,
  });
}

test("creates and verifies a valid Ed25519-signed synthetic job envelope", () => {
  const envelope = create();
  const result = verify(envelope);
  assert.equal(result.valid, true, result.errors.join("; "));
  assert.equal(result.payload.jobId, "job-synthetic-001");
  assert.equal(envelope.signatureAlgorithm, "Ed25519");
});

test("canonical JSON is independent of object key insertion order", () => {
  assert.equal(
    canonicalJson({ z: 1, a: { y: true, x: 2 } }),
    canonicalJson({ a: { x: 2, y: true }, z: 1 }),
  );
  assert.equal(
    computeScopeHash(baseInput.scope),
    computeScopeHash({ ...baseInput.scope, allowedPaths: [...baseInput.scope.allowedPaths] }),
  );
});

test("rejects a signed envelope with a missing tenant binding", () => {
  const envelope = create();
  const { tenantId, ...withoutTenant } = envelope;
  const result = verify(withoutTenant);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("tenantId must be a non-empty string"));
});

test("rejects an envelope lifetime longer than 15 minutes", () => {
  const envelope = create(baseInput, { ttlSeconds: 901 });
  const result = verify(envelope);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("job envelope TTL is invalid or exceeds 15 minutes"));
});

test("rejects a payload modified after signing", () => {
  const envelope = create();
  const tampered = { ...envelope, jobId: "job-tampered" };
  const result = verify(tampered);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("Ed25519 signature verification failed"));
});

test("rejects an expired envelope", () => {
  const envelope = create({
    ...baseInput,
    issuedAt: new Date(now - 60_000).toISOString(),
    expiresAt: new Date(now - 1).toISOString(),
  });
  const result = verify(envelope);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("job envelope has expired"));
});

test("rejects an envelope issued too far in the future", () => {
  const envelope = create({
    ...baseInput,
    issuedAt: new Date(now + 60_000).toISOString(),
    expiresAt: new Date(now + 120_000).toISOString(),
  });
  const result = verify(envelope);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("issuedAt is too far in the future"));
});

test("rejects a target origin outside the runner allowlist", () => {
  const origin = "https://example.com";
  const envelope = create({
    ...baseInput,
    targetOrigin: origin,
    scope: { ...baseInput.scope, targetOrigin: origin },
  });
  const result = verify(envelope);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("targetOrigin is not in the runner's positive allowlist"));
});

test("rejects test IDs that are not allowlisted by the runner", () => {
  const envelope = create({ ...baseInput, testIds: ["AI-99"] });
  const result = verify(envelope);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("test ID is not allowlisted: AI-99"));
});

test("rejects budgets above runner policy and any default non-zero spend", () => {
  const tooManyRequests = create({
    ...baseInput,
    budget: { ...baseInput.budget, maxRequests: 501 },
  });
  assert.ok(verify(tooManyRequests).errors.includes("budget.maxRequests exceeds runner policy"));

  const paid = create({
    ...baseInput,
    budget: { ...baseInput.budget, maxSpendUsd: 0.01 },
  });
  assert.ok(verify(paid).errors.includes("budget.maxSpendUsd exceeds runner policy"));
});

test("rejects unsafe paths and methods", () => {
  const unsafePath = create({
    ...baseInput,
    scope: { ...baseInput.scope, allowedPaths: ["/../admin"] },
  });
  assert.ok(verify(unsafePath).errors.includes("scope.allowedPaths must contain safe absolute paths"));

  const unsafeMethod = create({
    ...baseInput,
    scope: { ...baseInput.scope, allowedMethods: ["GET", "DELETE"] },
  });
  assert.ok(verify(unsafeMethod).errors.includes("scope contains a method not allowed by runner policy: DELETE"));
});

test("rejects a scope hash mismatch", () => {
  const envelope = create();
  const tampered = {
    ...envelope,
    scope: { ...envelope.scope, allowedPaths: ["/api/admin"] },
  };
  const result = verify(tampered);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("scopeHash does not match the canonical scope"));
});

test("rejects a replayed nonce after the first successful verification", () => {
  const envelope = create();
  const nonceStore = new MemoryNonceStore();
  const options = {
    now,
    allowedTargetOrigins: [targetOrigin],
    allowedTestIds: ["AI-02", "DEF-AI-01"],
    nonceStore,
  };
  assert.equal(verifyJobEnvelope(envelope, publicKey, options).valid, true);
  const replay = verifyJobEnvelope(envelope, publicKey, options);
  assert.equal(replay.valid, false);
  assert.ok(replay.errors.includes("job envelope nonce has already been used"));
});

test("nonce store removes expired replay entries", () => {
  const store = new MemoryNonceStore();
  assert.equal(store.consume("nonce-123", now + 1000, now), true);
  assert.equal(store.consume("nonce-123", now + 1000, now), false);
  assert.equal(store.purgeExpired(now + 1000), 1);
  assert.equal(store.consume("nonce-123", now + 2000, now + 1000), true);
});
