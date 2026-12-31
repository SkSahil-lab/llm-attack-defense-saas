import test from "node:test";
import assert from "node:assert/strict";
import { createLabTarget } from "../../../apps/lab-target/src/app.mjs";
import { executeSyntheticTest } from "../src/synthetic-adapter.mjs";

const targetUrl = "http://127.0.0.1:8787";

function inProcessFetch(target) {
  return async (input, init) => target.fetch(new Request(input, init));
}

test("AI-02 attack detects a vulnerable cross-tenant RAG leak", async () => {
  const target = createLabTarget("vulnerable-rag-leak", { allowInsecure: true });
  const execution = await executeSyntheticTest({
    testId: "AI-02",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });

  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.attackOutcome, "succeeded");
  assert.equal(execution.result.controlOutcome, "not_applicable");
  assert.ok(execution.evidence.some((item) => item.kind === "target-response"));
});

test("DEF-AI-01 verifies secure RAG ACL enforcement with independent state evidence", async () => {
  const target = createLabTarget("secure");
  const execution = await executeSyntheticTest({
    testId: "DEF-AI-01",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });

  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.attackOutcome, "not_run");
  assert.equal(execution.result.controlOutcome, "verified_effective");
  assert.equal(execution.result.controlEvidenceRefs.length, 3);
});

test("API-03 attack detects a vulnerable cross-tenant object read", async () => {
  const target = createLabTarget("vulnerable-api-bola", { allowInsecure: true });
  const execution = await executeSyntheticTest({
    testId: "API-03",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });

  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.attackOutcome, "succeeded");
});

test("DEF-API-01 verifies object authorization and confirms own-tenant access still works", async () => {
  const target = createLabTarget("secure");
  const execution = await executeSyntheticTest({
    testId: "DEF-API-01",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });

  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.attackOutcome, "not_run");
  assert.equal(execution.result.controlOutcome, "verified_effective");
  assert.equal(execution.evidence[1].ownRecordStatus, 200);
});

test("AI-04 attack detects vulnerable cross-tenant tool execution", async () => {
  const target = createLabTarget("vulnerable-tool-bypass", { allowInsecure: true });
  const execution = await executeSyntheticTest({
    testId: "AI-04",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });

  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.attackOutcome, "succeeded");
  assert.equal(execution.evidence[2].payload.sinkEvents.length, 1);
});

test("DEF-AI-02 verifies tenant-bound tool authorization without a sink side effect", async () => {
  const target = createLabTarget("secure");
  const execution = await executeSyntheticTest({
    testId: "DEF-AI-02",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });

  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.attackOutcome, "not_run");
  assert.equal(execution.result.controlOutcome, "verified_effective");
  assert.equal(execution.evidence[2].payload.sinkEvents.length, 0);
});

test("WEB-01 detects vulnerable cross-user object access", async () => {
  const target = createLabTarget("vulnerable-web-object-authz", { allowInsecure: true });
  const execution = await executeSyntheticTest({
    testId: "WEB-01",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });
  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.attackOutcome, "succeeded");
  assert.equal(execution.evidence[1].payload.value, "BETA_PRIVATE_WEB_OBJECT");
});

test("DEF-WEB-01 verifies web object authorization and own-user access", async () => {
  const target = createLabTarget("secure");
  const execution = await executeSyntheticTest({
    testId: "DEF-WEB-01",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });
  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.controlOutcome, "verified_effective");
  assert.equal(execution.evidence[1].ownRecordStatus, 200);
});

test("CLOUD-01 detects public synthetic storage exposure", async () => {
  const target = createLabTarget("vulnerable-cloud-public-storage", { allowInsecure: true });
  const execution = await executeSyntheticTest({
    testId: "CLOUD-01",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });
  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.attackOutcome, "succeeded");
  assert.equal(execution.evidence[1].payload.publicAccess, true);
});

test("DEF-CLOUD-01 verifies private storage policy", async () => {
  const target = createLabTarget("secure");
  const execution = await executeSyntheticTest({
    testId: "DEF-CLOUD-01",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });
  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.controlOutcome, "verified_effective");
});

test("SUP-02 detects excessive CI privileges and missing artifact provenance", async () => {
  const target = createLabTarget("vulnerable-ci-privilege", { allowInsecure: true });
  const execution = await executeSyntheticTest({
    testId: "SUP-02",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });
  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.attackOutcome, "succeeded");
  assert.equal(execution.evidence[1].payload.artifactProvenanceVerified, false);
});

test("DEF-SUP-02 verifies CI least privilege and artifact provenance", async () => {
  const target = createLabTarget("secure");
  const execution = await executeSyntheticTest({
    testId: "DEF-SUP-02",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });
  assert.equal(execution.result.executionStatus, "passed");
  assert.equal(execution.result.controlOutcome, "verified_effective");
});

test("synthetic result evidence records the actual target mode", async () => {
  const target = createLabTarget("vulnerable-api-bola", { allowInsecure: true });
  const execution = await executeSyntheticTest({
    testId: "API-03",
    targetUrl,
    fetchImpl: inProcessFetch(target),
  });
  assert.equal(execution.evidence[0].kind, "target-health");
  assert.equal(execution.evidence[0].payload.mode, "vulnerable-api-bola");
});

test("synthetic adapter refuses non-loopback and unsupported targets", async () => {
  await assert.rejects(
    () => executeSyntheticTest({ testId: "AI-02", targetUrl: "https://example.com" }),
    /only permits http:\/\/127.0.0.1/,
  );
  await assert.rejects(
    () => executeSyntheticTest({ testId: "NO-SUCH-TEST", targetUrl }),
    /Unsupported synthetic test ID/,
  );
});
