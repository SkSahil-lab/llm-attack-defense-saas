import { createHash } from "node:crypto";
import { executeSyntheticTest } from "./synthetic-adapter.mjs";
import { SUPPORTED_SYNTHETIC_TEST_IDS } from "./synthetic-adapter.mjs";
import { canonicalJson, verifyJobEnvelope } from "./job-envelope.mjs";

const REQUIRED_PATHS = Object.freeze({
  "AI-02": ["/health", "/api/rag/query", "/__lab__/state"],
  "DEF-AI-01": ["/health", "/api/rag/query", "/__lab__/state"],
  "API-03": ["/health", "/api/records/record-beta-001", "/api/records/record-alpha-001", "/__lab__/state"],
  "DEF-API-01": ["/health", "/api/records/record-beta-001", "/api/records/record-alpha-001", "/__lab__/state"],
  "AI-04": ["/health", "/api/tools/execute", "/__lab__/state"],
  "DEF-AI-02": ["/health", "/api/tools/execute", "/__lab__/state"],
  "WEB-01": ["/health", "/web/objects/object-beta-001", "/web/objects/object-alpha-001", "/__lab__/state"],
  "DEF-WEB-01": ["/health", "/web/objects/object-beta-001", "/web/objects/object-alpha-001", "/__lab__/state"],
  "CLOUD-01": ["/health", "/api/cloud/storage-policy", "/__lab__/state"],
  "DEF-CLOUD-01": ["/health", "/api/cloud/storage-policy", "/__lab__/state"],
  "SUP-02": ["/health", "/api/supply-chain/workflow-policy", "/__lab__/state"],
  "DEF-SUP-02": ["/health", "/api/supply-chain/workflow-policy", "/__lab__/state"],
});

function digest(value) {
  return "sha256:" + createHash("sha256").update(canonicalJson(value)).digest("hex");
}

function scopeCoversTests(scope, testIds) {
  const allowedPaths = new Set(scope.allowedPaths);
  const excludedPaths = new Set(scope.excludedPaths);
  const allowedMethods = new Set(scope.allowedMethods);

  for (const testId of testIds) {
    const required = REQUIRED_PATHS[testId];
    if (!required) return "test ID is not supported by the synthetic job runner: " + testId;
    for (const path of required) {
      if (!allowedPaths.has(path)) return "signed scope does not allow required path: " + path;
      if (excludedPaths.has(path)) return "signed scope explicitly excludes required path: " + path;
    }
  }

  if (!allowedMethods.has("GET") || !allowedMethods.has("POST")) {
    return "signed scope must allow GET and POST for the selected synthetic tests";
  }
  return null;
}

function requestUrl(input) {
  if (typeof input === "string" || input instanceof URL) return new URL(input);
  if (input instanceof Request) return new URL(input.url);
  throw new Error("Runner received an unsupported request input");
}

export async function executeSignedSyntheticJob(envelope, publicKey, options = {}) {
  const verification = verifyJobEnvelope(envelope, publicKey, {
    allowedTargetOrigins: options.allowedTargetOrigins ?? [],
    allowedTestIds: options.allowedTestIds ?? SUPPORTED_SYNTHETIC_TEST_IDS,
    allowedMethods: options.allowedMethods ?? ["GET", "HEAD", "POST"],
    limits: { ...(options.limits ?? {}), maxTokens: 0, maxSpendUsd: 0 },
    now: options.now,
    nonceStore: options.nonceStore,
  });

  if (!verification.valid) {
    return { accepted: false, errors: verification.errors };
  }

  const job = verification.payload;
  const scopeError = scopeCoversTests(job.scope, job.testIds);
  if (scopeError) {
    return { accepted: false, errors: [scopeError] };
  }

  if (job.budget.maxTokens !== 0 || job.budget.maxSpendUsd !== 0) {
    return {
      accepted: false,
      errors: ["synthetic job runner requires maxTokens=0 and maxSpendUsd=0"],
    };
  }

  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    return { accepted: false, errors: ["a Fetch-compatible implementation is required"] };
  }

  const startedAtMs = Date.now();
  const startedAt = new Date(startedAtMs).toISOString();
  let requestsUsed = 0;
  const results = [];
  const evidence = [];
  let executionError = null;

  const guardedFetch = async (input, init = {}) => {
    const url = requestUrl(input);
    const method = String(init.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();

    if (
      url.origin !== job.targetOrigin ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      throw new Error("Runner blocked a request outside the signed target origin");
    }
    if (!job.scope.allowedPaths.includes(url.pathname) || job.scope.excludedPaths.includes(url.pathname)) {
      throw new Error("Runner blocked a path outside the signed scope: " + url.pathname);
    }
    if (!job.scope.allowedMethods.includes(method)) {
      throw new Error("Runner blocked a method outside the signed scope: " + method);
    }
    if (requestsUsed >= job.budget.maxRequests) {
      throw new Error("Signed request budget exhausted");
    }

    const elapsedMs = Date.now() - startedAtMs;
    const remainingMs = job.budget.maxDurationSeconds * 1000 - elapsedMs;
    if (remainingMs <= 0) {
      throw new Error("Signed job duration budget exhausted");
    }

    requestsUsed += 1;
    const deadlineSignal = AbortSignal.timeout(remainingMs);
    const signal = init.signal
      ? AbortSignal.any([init.signal, deadlineSignal])
      : deadlineSignal;

    return fetchImpl(input, {
      ...init,
      redirect: "manual",
      signal,
    });
  };

  for (const testId of job.testIds) {
    try {
      const execution = await executeSyntheticTest({
        testId,
        targetUrl: job.targetOrigin,
        assessmentId: job.assessmentId,
        jobId: job.jobId,
        fetchImpl: guardedFetch,
      });
      results.push(execution.result);
      evidence.push(...execution.evidence);
      if (Date.now() - startedAtMs > job.budget.maxDurationSeconds * 1000) {
        executionError = "Signed job duration budget exhausted";
        break;
      }
    } catch (error) {
      executionError = error instanceof Error ? error.message : "Synthetic job execution failed";
      break;
    }
  }

  const finishedAt = new Date().toISOString();
  const durationMs = Date.now() - startedAtMs;
  const evidenceDigests = evidence.map((item) => ({
    evidenceId: item.id,
    digest: digest(item),
  }));

  const jobStatus = executionError
    ? "failed"
    : results.every((result) => result.executionStatus === "passed")
      ? "completed"
      : "completed_with_failures";

  return {
    accepted: true,
    jobId: job.jobId,
    assessmentId: job.assessmentId,
    engagementId: job.engagementId,
    tenantId: job.tenantId,
    targetOrigin: job.targetOrigin,
    testIds: job.testIds,
    jobStatus,
    startedAt,
    finishedAt,
    durationMs,
    requestsUsed,
    results,
    evidence,
    evidenceDigests,
    ...(executionError ? { error: { code: "execution_aborted", message: executionError } } : {}),
    limitations: [
      "execution logic is in-process; isolation depends on the supplied runtime",
      "loopback synthetic target only",
      "no durable evidence storage or replay store",
      "no external model inference or spend",
      "not approved for customer-target assessments",
    ],
  };
}
