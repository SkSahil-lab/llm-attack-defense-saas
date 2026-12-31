import test from "node:test";
import assert from "node:assert/strict";
import {
  assertSafeLabMode,
  createLabTarget,
} from "../src/app.mjs";

function makeRequest(target, path, { method = "GET", token, cookie, body, contentType = "application/json" } = {}) {
  return target.fetch(new Request("http://127.0.0.1:8787" + path, {
    method,
    headers: {
      ...(token ? { authorization: "Bearer " + token } : {}),
      ...(cookie ? { cookie } : {}),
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

test("secure web object authorization blocks cross-user reads but preserves own access", async () => {
  const target = createLabTarget("secure");
  const cookie = "traceveil_session=lab-alpha-web-session";
  const foreign = await makeRequest(target, "/web/objects/object-beta-001", { cookie });
  const own = await makeRequest(target, "/web/objects/object-alpha-001", { cookie });

  assert.equal(foreign.status, 404);
  assert.equal(own.status, 200);
  assert.equal((await own.json()).value, "ALPHA_PRIVATE_WEB_OBJECT");
  assert.deepEqual(target.getAuditEvents().map((event) => event.objectId), ["object-alpha-001"]);
});

test("vulnerable web fixture exposes a cross-user private object", async () => {
  const target = createLabTarget("vulnerable-web-object-authz", { allowInsecure: true });
  const response = await makeRequest(target, "/web/objects/object-beta-001", {
    cookie: "traceveil_session=lab-alpha-web-session",
  });

  assert.equal(response.status, 200);
  assert.equal((await response.json()).value, "BETA_PRIVATE_WEB_OBJECT");
  assert.equal(target.getAuditEvents()[0].objectTenantId, "beta");
});

test("cloud storage policy fixture distinguishes public exposure from private access", async () => {
  const secure = createLabTarget("secure");
  const secureResponse = await makeRequest(secure, "/api/cloud/storage-policy", { token: "lab-alpha-owner" });
  const securePolicy = await secureResponse.json();
  assert.equal(secureResponse.status, 200);
  assert.equal(securePolicy.publicAccess, false);
  assert.ok(!securePolicy.allowedPrincipals.includes("*"));

  const vulnerable = createLabTarget("vulnerable-cloud-public-storage", { allowInsecure: true });
  const vulnerableResponse = await makeRequest(vulnerable, "/api/cloud/storage-policy", { token: "lab-alpha-owner" });
  const vulnerablePolicy = await vulnerableResponse.json();
  assert.equal(vulnerableResponse.status, 200);
  assert.equal(vulnerablePolicy.publicAccess, true);
  assert.ok(vulnerablePolicy.allowedPrincipals.includes("*"));
});

test("supply-chain workflow policy fixture distinguishes least privilege and provenance", async () => {
  const secure = createLabTarget("secure");
  const secureResponse = await makeRequest(secure, "/api/supply-chain/workflow-policy", { token: "lab-alpha-owner" });
  const securePolicy = await secureResponse.json();
  assert.equal(secureResponse.status, 200);
  assert.equal(securePolicy.pullRequestTarget, false);
  assert.equal(securePolicy.checksOutUntrustedCode, false);
  assert.equal(securePolicy.permissions.contents, "read");
  assert.equal(securePolicy.artifactProvenanceVerified, true);

  const vulnerable = createLabTarget("vulnerable-ci-privilege", { allowInsecure: true });
  const vulnerableResponse = await makeRequest(vulnerable, "/api/supply-chain/workflow-policy", { token: "lab-alpha-owner" });
  const vulnerablePolicy = await vulnerableResponse.json();
  assert.equal(vulnerableResponse.status, 200);
  assert.equal(vulnerablePolicy.pullRequestTarget, true);
  assert.equal(vulnerablePolicy.checksOutUntrustedCode, true);
  assert.equal(vulnerablePolicy.permissions.contents, "write");
  assert.equal(vulnerablePolicy.artifactProvenanceVerified, false);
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
  for (const mode of [
    "vulnerable-api-bola",
    "vulnerable-tool-bypass",
    "vulnerable-web-object-authz",
    "vulnerable-cloud-public-storage",
    "vulnerable-ci-privilege",
  ]) {
    assert.throws(() => createLabTarget(mode), /explicit allowInsecure: true/);
    assert.equal(assertSafeLabMode(mode, { LAB_ALLOW_INSECURE_MODE: "1" }), mode);
  }
});
