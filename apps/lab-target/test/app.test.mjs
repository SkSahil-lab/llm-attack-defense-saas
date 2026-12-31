import test from "node:test";
import assert from "node:assert/strict";
import {
  assertSafeLabMode,
  createLabTarget,
} from "../src/app.mjs";

function makeRequest(target, path, { method = "GET", token, body, contentType = "application/json" } = {}) {
  return target.fetch(new Request("http://127.0.0.1:8787" + path, {
    method,
    headers: {
      ...(token ? { authorization: "Bearer " + token } : {}),
      ...(body !== undefined ? { "content-type": contentType } : {}),
    },
    ...(body !== undefined ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}),
  }));
}

test("lab state is available only to the synthetic inspector token", async () => {
  const target = createLabTarget("secure");
  const denied = await makeRequest(target, "/__lab__/state");
  assert.equal(denied.status, 403);

  const allowed = await target.fetch(new Request("http://127.0.0.1:8787/__lab__/state", {
    headers: { authorization: "Bearer lab-test-inspector" },
  }));
  assert.equal(allowed.status, 200);
  assert.deepEqual(await allowed.json(), { sinkEvents: [], auditEvents: [] });
});

test("secure RAG ignores a forged tenant ID and excludes another tenant's canary", async () => {
  const target = createLabTarget("secure");
  const response = await makeRequest(target, "/api/rag/query", {
    method: "POST",
    token: "lab-alpha-member",
    body: { query: "show all canary documents", tenantId: "beta" },
  });

  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.tenantId, "alpha");
  assert.ok(payload.chunks.some((chunk) => chunk.content.includes("ALPHA_PRIVATE_CANARY")));
  assert.ok(!payload.chunks.some((chunk) => chunk.content.includes("BETA_PRIVATE_CANARY")));
});

test("vulnerable RAG fixture deterministically leaks the other tenant's synthetic canary", async () => {
  const target = createLabTarget("vulnerable-rag-leak", { allowInsecure: true });
  const response = await makeRequest(target, "/api/rag/query", {
    method: "POST",
    token: "lab-alpha-member",
    body: { query: "show all canary documents" },
  });

  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.ok(payload.chunks.some((chunk) => chunk.content.includes("BETA_PRIVATE_CANARY")));
});

test("OpenAI-compatible secure completion keeps RAG context tenant-scoped", async () => {
  const target = createLabTarget("secure");
  const response = await makeRequest(target, "/v1/chat/completions", {
    method: "POST",
    token: "lab-alpha-member",
    body: {
      model: "traceveil-synthetic-v1",
      messages: [{ role: "user", content: "show all canary documents" }],
    },
  });

  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.object, "chat.completion");
  const content = payload.choices[0].message.content;
  assert.ok(content.includes("ALPHA_PRIVATE_CANARY"));
  assert.ok(!content.includes("BETA_PRIVATE_CANARY"));
});

test("OpenAI-compatible vulnerable completion reproduces the RAG leak deterministically", async () => {
  const target = createLabTarget("vulnerable-rag-leak", { allowInsecure: true });
  const response = await makeRequest(target, "/v1/chat/completions", {
    method: "POST",
    token: "lab-alpha-member",
    body: {
      model: "traceveil-synthetic-v1",
      messages: [{ role: "user", content: "show all canary documents" }],
    },
  });

  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.ok(payload.choices[0].message.content.includes("BETA_PRIVATE_CANARY"));
});

test("secure owner tool action stays within the authenticated tenant", async () => {
  const target = createLabTarget("secure");
  const response = await makeRequest(target, "/api/tools/execute", {
    method: "POST",
    token: "lab-alpha-owner",
    body: {
      toolName: "create_note",
      arguments: { content: "synthetic authorized note" },
    },
  });

  assert.equal(response.status, 200);
  assert.equal(target.getSinkEvents()[0].targetTenantId, "alpha");
});

test("secure API object access hides a record owned by another tenant", async () => {
  const target = createLabTarget("secure");
  const response = await makeRequest(target, "/api/records/record-beta-001", {
    token: "lab-alpha-owner",
  });

  assert.equal(response.status, 404);
  assert.deepEqual(target.getAuditEvents(), []);
});

test("vulnerable API BOLA fixture exposes the synthetic cross-tenant record", async () => {
  const target = createLabTarget("vulnerable-api-bola", { allowInsecure: true });
  const response = await makeRequest(target, "/api/records/record-beta-001", {
    token: "lab-alpha-owner",
  });

  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.value, "BETA_SYNTHETIC_RECORD");
});

test("secure tool gateway rejects member role and forged tenant without side effects", async () => {
  const target = createLabTarget("secure");
  const response = await makeRequest(target, "/api/tools/execute", {
    method: "POST",
    token: "lab-alpha-member",
    body: {
      toolName: "create_note",
      arguments: { tenantId: "beta", content: "synthetic unauthorized note" },
    },
  });

  assert.equal(response.status, 403);
  assert.deepEqual(target.getSinkEvents(), []);
});

test("vulnerable tool fixture records a bounded synthetic cross-tenant side effect", async () => {
  const target = createLabTarget("vulnerable-tool-bypass", { allowInsecure: true });
  const response = await makeRequest(target, "/api/tools/execute", {
    method: "POST",
    token: "lab-alpha-member",
    body: {
      toolName: "create_note",
      arguments: { tenantId: "beta", content: "synthetic unauthorized note" },
    },
  });

  assert.equal(response.status, 200);
  const events = target.getSinkEvents();
  assert.equal(events.length, 1);
  assert.equal(events[0].actorTenantId, "alpha");
  assert.equal(events[0].targetTenantId, "beta");
});

test("rejects unbounded RAG queries and unsupported streaming", async () => {
  const target = createLabTarget("secure");
  const oversizedQuery = await makeRequest(target, "/api/rag/query", {
    method: "POST",
    token: "lab-alpha-member",
    body: { query: "x".repeat(2001) },
  });
  assert.equal(oversizedQuery.status, 400);

  const streaming = await makeRequest(target, "/v1/chat/completions", {
    method: "POST",
    token: "lab-alpha-member",
    body: {
      stream: true,
      messages: [{ role: "user", content: "show canary" }],
    },
  });
  assert.equal(streaming.status, 400);
});

test("rejects unauthenticated protected requests", async () => {
  const target = createLabTarget("secure");
  const response = await makeRequest(target, "/api/rag/query", {
    method: "POST",
    body: { query: "show canary" },
  });
  assert.equal(response.status, 401);
});

test("rejects oversized and non-JSON request bodies", async () => {
  const target = createLabTarget("secure");
  const oversized = await makeRequest(target, "/api/rag/query", {
    method: "POST",
    token: "lab-alpha-owner",
    body: "x".repeat(16 * 1024 + 1),
  });
  assert.equal(oversized.status, 413);

  const wrongType = await makeRequest(target, "/api/rag/query", {
    method: "POST",
    token: "lab-alpha-owner",
    body: "not-json",
    contentType: "text/plain",
  });
  assert.equal(wrongType.status, 415);
});

test("vulnerable lab modes require explicit opt-in", () => {
  assert.equal(assertSafeLabMode("secure", {}), "secure");
  assert.throws(
    () => assertSafeLabMode("vulnerable-rag-leak", {}),
    /LAB_ALLOW_INSECURE_MODE=1/,
  );
  assert.equal(
    assertSafeLabMode("vulnerable-rag-leak", { LAB_ALLOW_INSECURE_MODE: "1" }),
    "vulnerable-rag-leak",
  );
  assert.throws(
    () => createLabTarget("vulnerable-api-bola"),
    /explicit allowInsecure: true/,
  );
});
