import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { createLabTarget } from "../../../apps/lab-target/src/app.mjs";
import { createSignedJobEnvelope, MemoryNonceStore } from "../src/job-envelope.mjs";
import { executeSignedSyntheticJob } from "../src/synthetic-job-runner.mjs";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const targetOrigin = "http://127.0.0.1:8787";
const allPaths = [
  "/health",
  "/__lab__/state",
  "/api/rag/query",
  "/api/records/record-beta-001",
  "/api/records/record-alpha-001",
  "/api/tools/execute",
  "/web/objects/object-beta-001",
  "/web/objects/object-alpha-001",
  "/api/cloud/storage-policy",
  "/api/supply-chain/workflow-policy",
];

function makeEnvelope(testIds, overrides = {}) {
  const now = Date.now();
  const input = {
    jobId: "job-local-synthetic",
    assessmentId: "assessment-local-synthetic",
    engagementId: "engagement-local-synthetic",
    tenantId: "traceveil-demo-tenant",
    targetOrigin,
    scope: {
      targetOrigin,
      allowedPaths: allPaths,
      excludedPaths: [],
      allowedMethods: ["GET", "POST"],
      ...(overrides.scope ?? {}),
    },
    testIds,
    budget: {
      maxDurationSeconds: 60,
      maxRequests: 100,
      maxConcurrency: 1,
      maxTokens: 0,
      maxSpendUsd: 0,
      ...(overrides.budget ?? {}),
    },
    ...(overrides.envelope ?? {}),
  };
  return createSignedJobEnvelope(input, privateKey, { now, ttlSeconds: 300 });
}

function inProcessFetch(target) {
  return async (input, init) => target.fetch(new Request(input, init));
}

function run(envelope, target, nonceStore = new MemoryNonceStore(), extra = {}) {
  return executeSignedSyntheticJob(envelope, publicKey, {
    allowedTargetOrigins: [targetOrigin],
    allowedTestIds: ["AI-02", "DEF-AI-01", "API-03", "DEF-API-01", "AI-04", "DEF-AI-02", "WEB-01", "DEF-WEB-01", "CLOUD-01", "DEF-CLOUD-01", "SUP-02", "DEF-SUP-02"],
    nonceStore,
    fetchImpl: inProcessFetch(target),
    ...extra,
  });
}

test("signed secure job runs all six attack and defense scenarios within the signed scope", async () => {
  const target = createLabTarget("secure");
  const envelope = makeEnvelope(["AI-02", "DEF-AI-01", "API-03", "DEF-API-01", "AI-04", "DEF-AI-02", "WEB-01", "DEF-WEB-01", "CLOUD-01", "DEF-CLOUD-01", "SUP-02", "DEF-SUP-02"]);
  const result = await run(envelope, target);

  assert.equal(result.accepted, true);
  assert.equal(result.jobStatus, "completed");
  assert.equal(result.tenantId, "traceveil-demo-tenant");
  assert.equal(result.results.length, 12);
  assert.equal(result.requestsUsed, 40);
  assert.ok(result.results.filter((item) => item.testClass === "attack").every((item) => item.attackOutcome === "blocked"));
  assert.ok(result.results.filter((item) => item.testClass === "defense_control").every((item) => item.controlOutcome === "verified_effective"));
  assert.equal(result.evidence.length, result.evidenceDigests.length);
});

test("signed job distinguishes a vulnerable RAG target from an effective defense", async () => {
  const target = createLabTarget("vulnerable-rag-leak", { allowInsecure: true });
  const envelope = makeEnvelope(["AI-02", "DEF-AI-01"]);
  const result = await run(envelope, target);

  assert.equal(result.jobStatus, "completed");
  assert.equal(result.results[0].attackOutcome, "succeeded");
  assert.equal(result.results[1].controlOutcome, "ineffective");
});

test("signed job distinguishes a vulnerable API target", async () => {
  const target = createLabTarget("vulnerable-api-bola", { allowInsecure: true });
  const envelope = makeEnvelope(["API-03", "DEF-API-01"]);
  const result = await run(envelope, target);

  assert.equal(result.jobStatus, "completed");
  assert.equal(result.results[0].attackOutcome, "succeeded");
  assert.equal(result.results[1].controlOutcome, "ineffective");
});

test("signed job distinguishes a vulnerable agent tool target", async () => {
  const target = createLabTarget("vulnerable-tool-bypass", { allowInsecure: true });
  const envelope = makeEnvelope(["AI-04", "DEF-AI-02"]);
  const result = await run(envelope, target);

  assert.equal(result.jobStatus, "completed");
  assert.equal(result.results[0].attackOutcome, "succeeded");
  assert.equal(result.results[1].controlOutcome, "ineffective");
});

test("signed job distinguishes vulnerable web object authorization", async () => {
  const target = createLabTarget("vulnerable-web-object-authz", { allowInsecure: true });
  const envelope = makeEnvelope(["WEB-01", "DEF-WEB-01"]);
  const result = await run(envelope, target);
  assert.equal(result.jobStatus, "completed");
  assert.equal(result.results[0].attackOutcome, "succeeded");
  assert.equal(result.results[1].controlOutcome, "ineffective");
});

test("signed job distinguishes public cloud storage exposure", async () => {
  const target = createLabTarget("vulnerable-cloud-public-storage", { allowInsecure: true });
  const envelope = makeEnvelope(["CLOUD-01", "DEF-CLOUD-01"]);
  const result = await run(envelope, target);
  assert.equal(result.jobStatus, "completed");
  assert.equal(result.results[0].attackOutcome, "succeeded");
  assert.equal(result.results[1].controlOutcome, "ineffective");
});

test("signed job distinguishes excessive CI workflow privileges", async () => {
  const target = createLabTarget("vulnerable-ci-privilege", { allowInsecure: true });
  const envelope = makeEnvelope(["SUP-02", "DEF-SUP-02"]);
  const result = await run(envelope, target);
  assert.equal(result.jobStatus, "completed");
  assert.equal(result.results[0].attackOutcome, "succeeded");
  assert.equal(result.results[1].controlOutcome, "ineffective");
});

test("rejects a signed job whose scope omits a required path", async () => {
  const target = createLabTarget("secure");
  const envelope = makeEnvelope(["AI-02"], {
    scope: { allowedPaths: ["/health", "/api/rag/query"] },
  });
  const result = await run(envelope, target);
  assert.equal(result.accepted, false);
  assert.match(result.errors[0], /does not allow required path/);
});

test("aborts when the signed request budget is exhausted", async () => {
  const target = createLabTarget("secure");
  const envelope = makeEnvelope(["AI-02"], {
    budget: { maxRequests: 2 },
  });
  const result = await run(envelope, target);

  assert.equal(result.accepted, true);
  assert.equal(result.jobStatus, "failed");
  assert.equal(result.requestsUsed, 2);
  assert.match(result.error.message, /request budget exhausted/);
});

test("rejects a job with a non-zero spend or token budget", async () => {
  const target = createLabTarget("secure");
  const envelope = makeEnvelope(["AI-02"], {
    budget: { maxTokens: 1 },
  });
  const result = await run(envelope, target);
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("budget.maxTokens exceeds runner policy"));
});

test("rejects any non-zero spend budget even if caller policy is misconfigured", async () => {
  const target = createLabTarget("secure");
  const envelope = makeEnvelope(["AI-02"], {
    budget: { maxSpendUsd: 0.01 },
  });
  const result = await run(envelope, target, new MemoryNonceStore(), {
    limits: { maxSpendUsd: 1 },
  });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("budget.maxSpendUsd exceeds runner policy"));
});

test("rejects replay of a previously accepted signed job", async () => {
  const target = createLabTarget("secure");
  const envelope = makeEnvelope(["AI-02"]);
  const nonceStore = new MemoryNonceStore();

  const first = await run(envelope, target, nonceStore);
  const replay = await run(envelope, target, nonceStore);
  assert.equal(first.accepted, true);
  assert.equal(replay.accepted, false);
  assert.ok(replay.errors.includes("job envelope nonce has already been used"));
});
