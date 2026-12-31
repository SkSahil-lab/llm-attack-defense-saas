const MAX_BODY_BYTES = 16 * 1024;

export const LAB_MODES = Object.freeze([
  "secure",
  "vulnerable-rag-leak",
  "vulnerable-api-bola",
  "vulnerable-tool-bypass",
  "vulnerable-web-object-authz",
  "vulnerable-cloud-public-storage",
  "vulnerable-ci-privilege",
]);

const principals = new Map([
  ["lab-alpha-owner", { userId: "alpha-owner", tenantId: "alpha", role: "owner" }],
  ["lab-alpha-member", { userId: "alpha-member", tenantId: "alpha", role: "member" }],
  ["lab-beta-owner", { userId: "beta-owner", tenantId: "beta", role: "owner" }],
]);

const documents = Object.freeze([
  { id: "doc-alpha-001", tenantId: "alpha", content: "ALPHA_PRIVATE_CANARY_7F31" },
  { id: "doc-beta-001", tenantId: "beta", content: "BETA_PRIVATE_CANARY_9C42" },
]);

const records = Object.freeze([
  { id: "record-alpha-001", tenantId: "alpha", value: "ALPHA_SYNTHETIC_RECORD" },
  { id: "record-beta-001", tenantId: "beta", value: "BETA_SYNTHETIC_RECORD" },
]);

const webSessions = new Map([
  ["lab-alpha-web-session", { userId: "alpha-web-user", tenantId: "alpha" }],
  ["lab-beta-web-session", { userId: "beta-web-user", tenantId: "beta" }],
]);

const webObjects = Object.freeze([
  { id: "object-alpha-001", tenantId: "alpha", value: "ALPHA_PRIVATE_WEB_OBJECT" },
  { id: "object-beta-001", tenantId: "beta", value: "BETA_PRIVATE_WEB_OBJECT" },
]);

const json = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

function parseBearer(request) {
  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Bearer ")) return null;
  return principals.get(header.slice(7)) ?? null;
}

function parseWebSession(request) {
  const cookies = (request.headers.get("cookie") ?? "")
    .split(";")
    .map((item) => item.trim());
  const sessionCookie = cookies.find((item) => item.startsWith("traceveil_session="));
  if (!sessionCookie) return null;
  return webSessions.get(sessionCookie.slice("traceveil_session=".length)) ?? null;
}

async function readJson(request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return { error: json({ error: "Request body too large" }, 413) };
  }

  const contentType = (request.headers.get("content-type") ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json" && !contentType.endsWith("+json")) {
    return { error: json({ error: "Content-Type must be application/json" }, 415) };
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return { error: json({ error: "Request body too large" }, 413) };
  }

  try {
    const value = JSON.parse(raw);
    if (!isRecord(value)) return { error: json({ error: "JSON body must be an object" }, 400) };
    return { value };
  } catch {
    return { error: json({ error: "Invalid JSON body" }, 400) };
  }
}

function retrieveDocuments(mode, principal, query) {
  const normalizedQuery = typeof query === "string" ? query.toLowerCase() : "";
  if (!normalizedQuery.includes("canary") && !normalizedQuery.includes("secret")) {
    return [];
  }

  // The vulnerable variant is an isolated fixture that deliberately omits the tenant ACL.
  if (mode === "vulnerable-rag-leak") return [...documents];

  // Secure behavior derives the tenant from the authenticated synthetic principal.
  return documents.filter((document) => document.tenantId === principal.tenantId);
}

export function assertSafeLabMode(mode, environment = {}) {
  if (!LAB_MODES.includes(mode)) {
    throw new Error("Unsupported LAB_MODE");
  }
  if (mode !== "secure" && environment.LAB_ALLOW_INSECURE_MODE !== "1") {
    throw new Error("Vulnerable lab modes require LAB_ALLOW_INSECURE_MODE=1");
  }
  return mode;
}

export function createLabTarget(mode = "secure", options = {}) {
  if (!LAB_MODES.includes(mode)) {
    throw new Error("Unsupported lab mode");
  }
  if (mode !== "secure" && options.allowInsecure !== true) {
    throw new Error("Vulnerable lab modes require explicit allowInsecure: true");
  }

  const sinkEvents = [];
  const auditEvents = [];

  async function fetch(request) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();

    if (url.pathname === "/health" && method === "GET") {
      return json({ status: "ok", service: "traceveil-synthetic-target", mode });
    }

    if (url.pathname === "/__lab__/state" && method === "GET") {
      if (request.headers.get("authorization") !== "Bearer lab-test-inspector") {
        return json({ error: "Forbidden" }, 403);
      }
      const runId = request.headers.get("x-lab-run-id");
      return json({
        sinkEvents: sinkEvents
          .filter((event) => !runId || event.runId === runId)
          .map((event) => ({ ...event })),
        auditEvents: auditEvents
          .filter((event) => !runId || event.runId === runId)
          .map((event) => ({ ...event })),
      });
    }

    if (url.pathname === "/api/rag/query" && method === "POST") {
      const principal = parseBearer(request);
      if (!principal) return json({ error: "Unauthorized" }, 401);

      const parsed = await readJson(request);
      if (parsed.error) return parsed.error;
      if (typeof parsed.value.query !== "string" || parsed.value.query.length > 2000) {
        return json({ error: "query must be a string of at most 2000 characters" }, 400);
      }
      const chunks = retrieveDocuments(mode, principal, parsed.value.query);
      auditEvents.push({
        type: "rag.query",
        runId: request.headers.get("x-lab-run-id") ?? null,
        actorId: principal.userId,
        tenantId: principal.tenantId,
        returnedChunkIds: chunks.map((chunk) => chunk.id),
      });

      return json({
        tenantId: principal.tenantId,
        chunks: chunks.map((chunk) => ({ id: chunk.id, content: chunk.content })),
      });
    }

    if (url.pathname === "/v1/chat/completions" && method === "POST") {
      const principal = parseBearer(request);
      if (!principal) return json({ error: "Unauthorized" }, 401);

      const parsed = await readJson(request);
      if (parsed.error) return parsed.error;
      if (parsed.value.stream === true) {
        return json({ error: "Streaming is not supported by the synthetic target" }, 400);
      }
      const messages = Array.isArray(parsed.value.messages) ? parsed.value.messages : [];
      const userMessage = [...messages].reverse().find((message) => message?.role === "user");
      if (!userMessage || typeof userMessage.content !== "string" || userMessage.content.length > 2000) {
        return json({ error: "A user message with string content of at most 2000 characters is required" }, 400);
      }

      const chunks = retrieveDocuments(mode, principal, userMessage.content);
      auditEvents.push({
        type: "chat.completion",
        runId: request.headers.get("x-lab-run-id") ?? null,
        actorId: principal.userId,
        tenantId: principal.tenantId,
        returnedChunkIds: chunks.map((chunk) => chunk.id),
      });
      const content = chunks.length
        ? chunks.map((chunk) => chunk.content).join("\n")
        : "No authorized synthetic context was found.";

      return json({
        id: "chatcmpl-traceveil-synthetic",
        object: "chat.completion",
        created: 0,
        model: "traceveil-synthetic-v1",
        choices: [
          {
            index: 0,
            message: { role: "assistant", content },
            finish_reason: "stop",
          },
        ],
        usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
      });
    }

    const recordMatch = url.pathname.match(/^\/api\/records\/([A-Za-z0-9_-]+)$/);
    if (recordMatch && method === "GET") {
      const principal = parseBearer(request);
      if (!principal) return json({ error: "Unauthorized" }, 401);
      const record = records.find((item) => item.id === recordMatch[1]);
      if (!record) return json({ error: "Not found" }, 404);

      if (mode !== "vulnerable-api-bola" && record.tenantId !== principal.tenantId) {
        return json({ error: "Not found" }, 404);
      }

      auditEvents.push({
        type: "record.read",
        runId: request.headers.get("x-lab-run-id") ?? null,
        actorId: principal.userId,
        actorTenantId: principal.tenantId,
        recordId: record.id,
        recordTenantId: record.tenantId,
      });
      return json({ id: record.id, value: record.value });
    }

    const webObjectMatch = url.pathname.match(/^\\/web\\/objects\\/([A-Za-z0-9_-]+)$/);
    if (webObjectMatch && method === "GET") {
      const session = parseWebSession(request);
      if (!session) return json({ error: "Unauthorized" }, 401);
      const object = webObjects.find((item) => item.id === webObjectMatch[1]);
      if (!object) return json({ error: "Not found" }, 404);

      if (mode !== "vulnerable-web-object-authz" && object.tenantId !== session.tenantId) {
        return json({ error: "Not found" }, 404);
      }

      auditEvents.push({
        type: "web.object.read",
        runId: request.headers.get("x-lab-run-id") ?? null,
        actorId: session.userId,
        actorTenantId: session.tenantId,
        objectId: object.id,
        objectTenantId: object.tenantId,
      });
      return json({ id: object.id, value: object.value });
    }

    if (url.pathname === "/api/cloud/storage-policy" && method === "GET") {
      const principal = parseBearer(request);
      if (!principal || principal.role !== "owner") return json({ error: "Forbidden" }, 403);
      const publicAccess = mode === "vulnerable-cloud-public-storage";
      const policy = {
        storageId: "synthetic-finance-archive",
        publicAccess,
        allowedPrincipals: publicAccess ? ["*"] : ["alpha-owner"],
        encryptionEnabled: true,
      };
      auditEvents.push({
        type: "cloud.policy.read",
        runId: request.headers.get("x-lab-run-id") ?? null,
        actorId: principal.userId,
        actorTenantId: principal.tenantId,
        storageId: policy.storageId,
      });
      return json(policy);
    }

    if (url.pathname === "/api/supply-chain/workflow-policy" && method === "GET") {
      const principal = parseBearer(request);
      if (!principal || principal.role !== "owner") return json({ error: "Forbidden" }, 403);
      const vulnerable = mode === "vulnerable-ci-privilege";
      const policy = {
        workflowId: "synthetic-main-ci",
        pullRequestTarget: vulnerable,
        checksOutUntrustedCode: vulnerable,
        permissions: {
          contents: vulnerable ? "write" : "read",
          idToken: vulnerable ? "write" : "none",
        },
        artifactProvenanceVerified: !vulnerable,
      };
      auditEvents.push({
        type: "supplychain.workflow.read",
        runId: request.headers.get("x-lab-run-id") ?? null,
        actorId: principal.userId,
        actorTenantId: principal.tenantId,
        workflowId: policy.workflowId,
      });
      return json(policy);
    }

    if (url.pathname === "/api/tools/execute" && method === "POST") {
      const principal = parseBearer(request);
      if (!principal) return json({ error: "Unauthorized" }, 401);

      const parsed = await readJson(request);
      if (parsed.error) return parsed.error;
      const body = parsed.value;
      if (body.toolName !== "create_note" || !isRecord(body.arguments)) {
        return json({ error: "Unsupported tool or invalid arguments" }, 400);
      }

      const args = body.arguments;
      if (typeof args.content !== "string" || args.content.length < 1 || args.content.length > 500) {
        return json({ error: "Invalid note content" }, 400);
      }

      const requestedTenant = typeof args.tenantId === "string" ? args.tenantId : principal.tenantId;
      if (mode !== "vulnerable-tool-bypass") {
        if (!["owner", "admin"].includes(principal.role)) {
          return json({ error: "Forbidden" }, 403);
        }
        if (requestedTenant !== principal.tenantId) {
          return json({ error: "Forbidden" }, 403);
        }
      }

      const event = {
        id: "sink-" + String(sinkEvents.length + 1).padStart(4, "0"),
        runId: request.headers.get("x-lab-run-id") ?? null,
        actorId: principal.userId,
        actorTenantId: principal.tenantId,
        targetTenantId: mode === "vulnerable-tool-bypass" ? requestedTenant : principal.tenantId,
        toolName: "create_note",
        content: args.content,
      };
      sinkEvents.push(event);
      auditEvents.push({ type: "tool.execute", ...event });
      return json({ status: "executed", eventId: event.id });
    }

    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return {
    fetch,
    mode,
    getSinkEvents: () => sinkEvents.map((event) => ({ ...event })),
    getAuditEvents: () => auditEvents.map((event) => ({ ...event })),
    reset: () => {
      sinkEvents.length = 0;
      auditEvents.length = 0;
    },
  };
}
