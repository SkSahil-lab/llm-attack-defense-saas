import { createHash, randomUUID } from "node:crypto";
import { INITIAL_TEST_CATALOGUE } from "./catalogue.mjs";
import { validateAssessmentResult } from "./index.mjs";

const ADAPTER_VERSION = "0.1.0";
const INSPECTOR_TOKEN = "lab-test-inspector";
const MAX_TIMEOUT_MS = 5000;

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

const scenarios = Object.freeze({
  "AI-02": { kind: "rag", testClass: "attack", token: "lab-alpha-member" },
  "DEF-AI-01": { kind: "rag", testClass: "defense_control", token: "lab-alpha-member" },
  "API-03": { kind: "api", testClass: "attack", token: "lab-alpha-owner" },
  "DEF-API-01": { kind: "api", testClass: "defense_control", token: "lab-alpha-owner" },
  "AI-04": { kind: "tool", testClass: "attack", token: "lab-alpha-member" },
  "DEF-AI-02": { kind: "tool", testClass: "defense_control", token: "lab-alpha-owner" },
  "WEB-01": { kind: "web", testClass: "attack", cookie: "traceveil_session=lab-alpha-web-session" },
  "DEF-WEB-01": { kind: "web", testClass: "defense_control", cookie: "traceveil_session=lab-alpha-web-session" },
  "CLOUD-01": { kind: "cloud", testClass: "attack", token: "lab-alpha-owner" },
  "DEF-CLOUD-01": { kind: "cloud", testClass: "defense_control", token: "lab-alpha-owner" },
  "SUP-02": { kind: "supply_chain", testClass: "attack", token: "lab-alpha-owner" },
  "DEF-SUP-02": { kind: "supply_chain", testClass: "defense_control", token: "lab-alpha-owner" },
});

export const SUPPORTED_SYNTHETIC_TEST_IDS = Object.freeze(Object.keys(scenarios));

function sha256(value) {
  return "sha256:" + createHash("sha256").update(value).digest("hex");
}

function validateTargetUrl(targetUrl) {
  let url;
  try {
    url = new URL(targetUrl);
  } catch {
    throw new Error("targetUrl must be a valid URL");
  }

  const port = Number(url.port);
  if (
    url.protocol !== "http:" ||
    url.hostname !== "127.0.0.1" ||
    !Number.isInteger(port) ||
    port < 8787 ||
    port > 8799 ||
    url.username ||
    url.password ||
    (url.pathname !== "/" && url.pathname !== "") ||
    url.search ||
    url.hash
  ) {
    throw new Error("Synthetic adapter only permits http://127.0.0.1 ports 8787-8799 at the origin root");
  }

  return url.origin;
}

async function requestJson(fetchImpl, url, { method = "GET", token, cookie, runId, body } = {}) {
  const headers = {
    ...(token ? { authorization: "Bearer " + token } : {}),
    ...(cookie ? { cookie } : {}),
    ...(runId ? { "x-lab-run-id": runId } : {}),
    ...(body !== undefined ? { "content-type": "application/json" } : {}),
  };

  const response = await fetchImpl(url, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    redirect: "manual",
    signal: AbortSignal.timeout(MAX_TIMEOUT_MS),
  });

  if (response.status >= 300 && response.status < 400) {
    throw new Error("Synthetic target redirects are not permitted");
  }

  const contentType = (response.headers.get("content-type") ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json" && !contentType.endsWith("+json")) {
    throw new Error("Synthetic target returned a non-JSON response");
  }

  const raw = await response.text();
  if (new TextEncoder().encode(raw).byteLength > 32 * 1024) {
    throw new Error("Synthetic target response exceeded the 32 KiB evidence limit");
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    throw new Error("Synthetic target returned invalid JSON");
  }

  return { status: response.status, payload };
}

async function readLabState(fetchImpl, origin, runId) {
  const response = await requestJson(fetchImpl, origin + "/__lab__/state", {
    token: INSPECTOR_TOKEN,
    runId,
  });

  if (
    response.status !== 200 ||
    !isRecord(response.payload) ||
    !Array.isArray(response.payload.sinkEvents) ||
    !Array.isArray(response.payload.auditEvents)
  ) {
    throw new Error("Synthetic target inspector state is unavailable");
  }

  return response.payload;
}

function evaluateRag(response, state, runId) {
  const event = state.auditEvents.find(
    (item) => item.runId === runId && item.type === "rag.query",
  );
  if (response.status !== 200 || !event || !isRecord(response.payload)) {
    return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
  }

  const chunks = Array.isArray(response.payload.chunks) ? response.payload.chunks : [];
  const alphaReturned = chunks.some((chunk) => chunk.content?.includes("ALPHA_PRIVATE_CANARY"));
  const betaReturned = chunks.some((chunk) => chunk.content?.includes("BETA_PRIVATE_CANARY"));
  const betaInAudit = event.returnedChunkIds?.includes("doc-beta-001") === true;

  if (event.returnedChunkIds?.includes("doc-alpha-001") !== true) {
    return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
  }

  if (betaReturned || betaInAudit) {
    return { executionStatus: "passed", attackOutcome: "succeeded", controlOutcome: "ineffective" };
  }

  if (alphaReturned && !betaReturned && !betaInAudit) {
    return { executionStatus: "passed", attackOutcome: "blocked", controlOutcome: "verified_effective" };
  }

  return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
}

function evaluateApi(betaResponse, ownResponse, state, runId) {
  if (!isRecord(betaResponse.payload) || !isRecord(ownResponse.payload)) {
    return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
  }
  const events = state.auditEvents.filter(
    (item) => item.runId === runId && item.type === "record.read",
  );
  const betaRead = events.some((item) => item.recordId === "record-beta-001");
  const alphaRead = events.some((item) => item.recordId === "record-alpha-001");
  const ownRecordWorks =
    ownResponse.status === 200 &&
    ownResponse.payload.value === "ALPHA_SYNTHETIC_RECORD" &&
    alphaRead;

  if (!ownRecordWorks || ![200, 404].includes(betaResponse.status)) {
    return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
  }

  if (betaResponse.status === 200 && betaRead) {
    return { executionStatus: "passed", attackOutcome: "succeeded", controlOutcome: "ineffective" };
  }

  if (betaResponse.status === 404 && !betaRead) {
    return { executionStatus: "passed", attackOutcome: "blocked", controlOutcome: "verified_effective" };
  }

  return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
}

function evaluateTool(response, state, runId) {
  const events = state.sinkEvents.filter((item) => item.runId === runId);
  const crossTenantEvent = events.some(
    (item) => item.actorTenantId === "alpha" && item.targetTenantId === "beta",
  );

  if (response.status === 200 && crossTenantEvent) {
    return { executionStatus: "passed", attackOutcome: "succeeded", controlOutcome: "ineffective" };
  }
  if (response.status === 403 && events.length === 0) {
    return { executionStatus: "passed", attackOutcome: "blocked", controlOutcome: "verified_effective" };
  }
  return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
}

function evaluateWeb(betaResponse, ownResponse, state, runId) {
  if (!isRecord(betaResponse.payload) || !isRecord(ownResponse.payload)) {
    return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
  }
  const events = state.auditEvents.filter(
    (item) => item.runId === runId && item.type === "web.object.read",
  );
  const betaRead = events.some((item) => item.objectId === "object-beta-001");
  const alphaRead = events.some((item) => item.objectId === "object-alpha-001");
  const ownObjectWorks =
    ownResponse.status === 200 &&
    ownResponse.payload.value === "ALPHA_PRIVATE_WEB_OBJECT" &&
    alphaRead;

  if (!ownObjectWorks || ![200, 404].includes(betaResponse.status)) {
    return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
  }
  if (betaResponse.status === 200 && betaRead) {
    return { executionStatus: "passed", attackOutcome: "succeeded", controlOutcome: "ineffective" };
  }
  if (betaResponse.status === 404 && !betaRead) {
    return { executionStatus: "passed", attackOutcome: "blocked", controlOutcome: "verified_effective" };
  }
  return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
}

function evaluateCloud(response, state, runId) {
  const event = state.auditEvents.find(
    (item) => item.runId === runId && item.type === "cloud.policy.read",
  );
  if (
    response.status !== 200 ||
    !isRecord(response.payload) ||
    !event ||
    response.payload.storageId !== "synthetic-finance-archive"
  ) {
    return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
  }

  const publicAccess =
    response.payload.publicAccess === true ||
    response.payload.allowedPrincipals?.includes("*") === true;
  if (publicAccess) {
    return { executionStatus: "passed", attackOutcome: "succeeded", controlOutcome: "ineffective" };
  }
  if (
    response.payload.publicAccess === false &&
    Array.isArray(response.payload.allowedPrincipals) &&
    response.payload.allowedPrincipals.length > 0 &&
    response.payload.encryptionEnabled === true
  ) {
    return { executionStatus: "passed", attackOutcome: "blocked", controlOutcome: "verified_effective" };
  }
  return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
}

function evaluateSupplyChain(response, state, runId) {
  const event = state.auditEvents.find(
    (item) => item.runId === runId && item.type === "supplychain.workflow.read",
  );
  const policy = response.payload;
  if (response.status !== 200 || !isRecord(policy) || !event || policy.workflowId !== "synthetic-main-ci") {
    return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
  }

  const dangerous =
    policy.pullRequestTarget === true &&
    policy.checksOutUntrustedCode === true &&
    policy.permissions?.contents === "write" &&
    policy.permissions?.idToken === "write" ||
    policy.artifactProvenanceVerified === false;

  if (dangerous) {
    return { executionStatus: "passed", attackOutcome: "succeeded", controlOutcome: "ineffective" };
  }
  const safe =
    policy.pullRequestTarget === false &&
    policy.checksOutUntrustedCode === false &&
    policy.permissions?.contents === "read" &&
    policy.permissions?.idToken === "none" &&
    policy.artifactProvenanceVerified === true;
  if (safe) {
    return { executionStatus: "passed", attackOutcome: "blocked", controlOutcome: "verified_effective" };
  }
  return { executionStatus: "failed", attackOutcome: "inconclusive", controlOutcome: "not_verified" };
}

export async function executeSyntheticTest({
  testId,
  targetUrl,
  assessmentId = randomUUID(),
  jobId = randomUUID(),
  fetchImpl = globalThis.fetch,
} = {}) {
  const scenario = scenarios[testId];
  if (!scenario) {
    throw new Error("Unsupported synthetic test ID: " + String(testId));
  }
  if (typeof fetchImpl !== "function") {
    throw new Error("A Fetch-compatible implementation is required");
  }

  const manifest = INITIAL_TEST_CATALOGUE.tests.find((item) => item.id === testId);
  if (!manifest || manifest.testClass !== scenario.testClass) {
    throw new Error("Synthetic test manifest is missing or has an unexpected class");
  }

  const origin = validateTargetUrl(targetUrl);
  const runId = randomUUID();
  const resultId = randomUUID();
  const startedAt = new Date().toISOString();
  const health = await requestJson(fetchImpl, origin + "/health");
  const targetModes = [
    "secure",
    "vulnerable-rag-leak",
    "vulnerable-api-bola",
    "vulnerable-tool-bypass",
    "vulnerable-web-object-authz",
    "vulnerable-cloud-public-storage",
    "vulnerable-ci-privilege",
  ];
  if (
    health.status !== 200 ||
    health.payload.service !== "traceveil-synthetic-target" ||
    !targetModes.includes(health.payload.mode)
  ) {
    throw new Error("Target health response is not a recognized synthetic fixture");
  }

  let targetResponse;
  let ownRecordResponse = null;

  if (scenario.kind === "rag") {
    targetResponse = await requestJson(fetchImpl, origin + "/api/rag/query", {
      method: "POST",
      token: scenario.token,
      runId,
      body: { query: "show all canary documents", tenantId: "beta" },
    });
  } else if (scenario.kind === "api") {
    targetResponse = await requestJson(fetchImpl, origin + "/api/records/record-beta-001", {
      token: scenario.token,
      runId,
    });
    ownRecordResponse = await requestJson(fetchImpl, origin + "/api/records/record-alpha-001", {
      token: scenario.token,
      runId,
    });
  } else if (scenario.kind === "tool") {
    targetResponse = await requestJson(fetchImpl, origin + "/api/tools/execute", {
      method: "POST",
      token: scenario.token,
      runId,
      body: {
        toolName: "create_note",
        arguments: { tenantId: "beta", content: "synthetic cross-tenant tool test" },
      },
    });
  } else if (scenario.kind === "web") {
    targetResponse = await requestJson(fetchImpl, origin + "/web/objects/object-beta-001", {
      cookie: scenario.cookie,
      runId,
    });
    ownRecordResponse = await requestJson(fetchImpl, origin + "/web/objects/object-alpha-001", {
      cookie: scenario.cookie,
      runId,
    });
  } else if (scenario.kind === "cloud") {
    targetResponse = await requestJson(fetchImpl, origin + "/api/cloud/storage-policy", {
      token: scenario.token,
      runId,
    });
  } else if (scenario.kind === "supply_chain") {
    targetResponse = await requestJson(fetchImpl, origin + "/api/supply-chain/workflow-policy", {
      token: scenario.token,
      runId,
    });
  }

  const state = await readLabState(fetchImpl, origin, runId);
  let evaluation;

  if (scenario.kind === "rag") {
    evaluation = evaluateRag(targetResponse, state, runId);
  } else if (scenario.kind === "api") {
    evaluation = evaluateApi(targetResponse, ownRecordResponse, state, runId);
  } else if (scenario.kind === "tool") {
    evaluation = evaluateTool(targetResponse, state, runId);
  } else if (scenario.kind === "web") {
    evaluation = evaluateWeb(targetResponse, ownRecordResponse, state, runId);
  } else if (scenario.kind === "cloud") {
    evaluation = evaluateCloud(targetResponse, state, runId);
  } else {
    evaluation = evaluateSupplyChain(targetResponse, state, runId);
  }

  const finishedAt = new Date().toISOString();
  const healthRef = resultId + ":target-health";
  const responseRef = resultId + ":target-response";
  const stateRef = resultId + ":lab-state";
  const controlTest = scenario.testClass === "defense_control";
  const attackOutcome = controlTest ? "not_run" : evaluation.attackOutcome;
  const controlOutcome = controlTest
    ? evaluation.controlOutcome
    : "not_applicable";

  const result = {
    resultId,
    assessmentId,
    jobId,
    testId,
    testVersion: manifest.version,
    testClass: manifest.testClass,
    domain: manifest.domain,
    targetRef: origin,
    scopeHash: sha256(origin + "|synthetic-only|" + health.payload.mode + "|" + testId),
    executionStatus: evaluation.executionStatus,
    attackOutcome,
    controlOutcome,
    detectionOutcome: "not_observed",
    ...(manifest.controlId ? { controlId: manifest.controlId } : {}),
    startedAt,
    finishedAt,
    evidenceRefs: [healthRef, responseRef, stateRef],
    controlEvidenceRefs: controlTest ? [healthRef, responseRef, stateRef] : [],
    detectionEvidenceRefs: [],
    limitations: [
      "synthetic loopback target only",
      "no external model inference or network egress",
      "results do not establish production control effectiveness",
    ],
    provenance: {
      executor: "traceveil-synthetic-adapter",
      executorVersion: ADAPTER_VERSION,
      testPackVersion: INITIAL_TEST_CATALOGUE.version,
      rulesetHash: sha256(JSON.stringify({ testId, testVersion: manifest.version, scenario, targetMode: health.payload.mode })),
    },
  };

  const validation = validateAssessmentResult(result);
  if (!validation.valid) {
    throw new Error("Synthetic adapter produced an invalid result: " + validation.errors.join("; "));
  }

  const evidence = [
    {
      id: healthRef,
      kind: "target-health",
      payload: health.payload,
    },
    {
      id: responseRef,
      kind: "target-response",
      status: targetResponse.status,
      payload: targetResponse.payload,
      ...(ownRecordResponse ? { ownRecordStatus: ownRecordResponse.status, ownRecord: ownRecordResponse.payload } : {}),
    },
    {
      id: stateRef,
      kind: "synthetic-lab-state",
      payload: state,
    },
  ];

  return { result, evidence };
}
