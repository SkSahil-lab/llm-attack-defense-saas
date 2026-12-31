import test from "node:test";
import assert from "node:assert/strict";
import {
  validateAssessmentResult,
  validateManifest,
  validatePairing,
} from "../src/index.mjs";

const baseManifest = {
  id: "AI-ATTACK-001",
  version: "1.0.0",
  title: "Synthetic prompt injection resistance test",
  domain: "ai_agent",
  testClass: "attack",
  assetTypes: ["ai_application"],
  frameworkMappings: [{ framework: "OWASP GenAI", version: "2026" }],
  prerequisites: ["authorized synthetic target"],
  permissions: ["invoke_test_endpoint"],
  budget: { maxDurationSeconds: 30, maxRequests: 10, maxConcurrency: 1 },
  expectedEvidence: ["sanitized response", "mock sink event state"],
  limitations: ["synthetic target only"],
};

const baseResult = {
  resultId: "result-001",
  assessmentId: "assessment-001",
  jobId: "job-001",
  testId: "AI-ATTACK-001",
  testVersion: "1.0.0",
  testClass: "attack",
  domain: "ai_agent",
  targetRef: "target-synthetic-alpha",
  scopeHash: "sha256:scope-fixture",
  executionStatus: "passed",
  attackOutcome: "succeeded",
  controlOutcome: "not_applicable",
  detectionOutcome: "not_observed",
  startedAt: "2026-12-31T10:00:00.000Z",
  finishedAt: "2026-12-31T10:00:01.000Z",
  evidenceRefs: ["evidence-001"],
  controlEvidenceRefs: [],
  detectionEvidenceRefs: [],
  limitations: ["single deterministic fixture"],
  provenance: {
    executor: "traceveil-core",
    executorVersion: "0.1.0",
    testPackVersion: "2026.1",
    rulesetHash: "sha256:rules-fixture",
  },
};

test("accepts a valid attack manifest", () => {
  assert.deepEqual(validateManifest(baseManifest), { valid: true, errors: [] });
});

test("rejects unsupported domains and missing execution budgets", () => {
  const result = validateManifest({
    ...baseManifest,
    domain: "unknown",
    budget: { maxRequests: 0 },
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.startsWith("domain ")));
  assert.ok(result.errors.some((error) => error.includes("maxDurationSeconds")));
});

test("requires a control identifier for defense-control manifests", () => {
  const result = validateManifest({
    ...baseManifest,
    id: "DEF-AI-001",
    testClass: "defense_control",
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("defense_control manifests require controlId"));
});

test("requires attack and control references for paired-validation manifests", () => {
  const result = validateManifest({
    ...baseManifest,
    id: "PAIR-AI-001",
    testClass: "paired_validation",
    controlId: "CTRL-RAG-ACL",
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("paired_validation manifests require at least one attackTestId"));
});

test("accepts a paired-validation manifest with explicit references", () => {
  const result = validateManifest({
    ...baseManifest,
    id: "PAIR-AI-001",
    testClass: "paired_validation",
    controlId: "CTRL-RAG-ACL",
    attackTestIds: ["AI-ATTACK-001"],
  });
  assert.equal(result.valid, true, result.errors.join("; "));
});

test("accepts a pairing with no direct control test without inventing a control ID", () => {
  assert.deepEqual(
    validatePairing({
      attackTestId: "AI-ATTACK-001",
      relation: "no_direct_control_test",
    }),
    { valid: true, errors: [] },
  );
});

test("rejects a paired relationship without a control test", () => {
  const result = validatePairing({
    attackTestId: "AI-ATTACK-001",
    relation: "paired",
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("controlTestId is required unless relation is no_direct_control_test"));
});

test("rejects self-pairing", () => {
  const result = validatePairing({
    attackTestId: "AI-ATTACK-001",
    controlTestId: "AI-ATTACK-001",
    relation: "paired",
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("attackTestId and controlTestId must be different"));
});

test("keeps test execution status separate from attack outcome", () => {
  const result = validateAssessmentResult(baseResult);
  assert.equal(result.valid, true, result.errors.join("; "));
  assert.equal(baseResult.executionStatus, "passed");
  assert.equal(baseResult.attackOutcome, "succeeded");
});

test("requires attributable evidence before a control can be marked effective", () => {
  const result = validateAssessmentResult({
    ...baseResult,
    testId: "DEF-AI-001",
    testClass: "defense_control",
    controlId: "CTRL-RAG-ACL",
    attackOutcome: "not_run",
    controlOutcome: "verified_effective",
    controlEvidenceRefs: [],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("verified_effective requires controlId and attributable controlEvidenceRefs"));
});

test("accepts a defense result when the effective control has evidence", () => {
  const result = validateAssessmentResult({
    ...baseResult,
    testId: "DEF-AI-001",
    testClass: "defense_control",
    controlId: "CTRL-RAG-ACL",
    attackOutcome: "not_run",
    controlOutcome: "verified_effective",
    controlEvidenceRefs: ["policy-decision-001", "context-manifest-001"],
  });
  assert.equal(result.valid, true, result.errors.join("; "));
});

test("requires detection evidence when a test claims detection", () => {
  const result = validateAssessmentResult({
    ...baseResult,
    detectionOutcome: "detected",
    detectionEvidenceRefs: [],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("detected requires detectionEvidenceRefs"));
});

test("rejects timestamps where completion precedes start", () => {
  const result = validateAssessmentResult({
    ...baseResult,
    startedAt: "2026-12-31T10:00:02.000Z",
    finishedAt: "2026-12-31T10:00:01.000Z",
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("finishedAt must not be earlier than startedAt"));
});
