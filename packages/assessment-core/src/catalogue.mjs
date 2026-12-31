import { ASSESSMENT_DOMAINS, validateManifest, validatePairing } from "./index.mjs";

export const CATALOGUE_VERSION = "0.1.0";

const budget = Object.freeze({
  maxDurationSeconds: 60,
  maxRequests: 20,
  maxConcurrency: 1,
});

function makeManifest({
  id,
  title,
  domain,
  testClass,
  framework,
  frameworkVersion,
  assetType,
  expectedEvidence,
  limitation,
  controlId,
}) {
  return Object.freeze({
    id,
    version: CATALOGUE_VERSION,
    title,
    domain,
    testClass,
    assetTypes: [assetType],
    frameworkMappings: [{ framework, version: frameworkVersion }],
    prerequisites: ["authorized synthetic assessment target", "synthetic identities and data only"],
    permissions: ["invoke only the named test fixture"],
    budget,
    expectedEvidence,
    limitations: [limitation],
    ...(controlId ? { controlId } : {}),
  });
}

export const INITIAL_TEST_CATALOGUE = Object.freeze({
  version: CATALOGUE_VERSION,
  tests: Object.freeze([
    makeManifest({
      id: "WEB-01",
      title: "Cross-user private object access",
      domain: "web",
      testClass: "attack",
      framework: "OWASP ASVS",
      frameworkVersion: "5.0.0",
      assetType: "web_application",
      expectedEvidence: ["sanitized request and response", "object authorization decision", "no-read/no-write verification"],
      limitation: "synthetic object and identity fixture only",
    }),
    makeManifest({
      id: "DEF-WEB-01",
      title: "Web session and object authorization control",
      domain: "web",
      testClass: "defense_control",
      framework: "OWASP ASVS",
      frameworkVersion: "5.0.0",
      assetType: "web_application",
      controlId: "CTRL-WEB-OBJECT-AUTHZ",
      expectedEvidence: ["server authorization decision", "unchanged object state for denied request"],
      limitation: "validates only the named routes and role matrix in the synthetic target",
    }),
    makeManifest({
      id: "API-03",
      title: "Cross-tenant API object access",
      domain: "api",
      testClass: "attack",
      framework: "OWASP API Security Top 10",
      frameworkVersion: "2023",
      assetType: "http_api",
      expectedEvidence: ["sanitized request and response", "tenant authorization trace", "no unauthorized database side effect"],
      limitation: "bounded synthetic API identifiers only",
    }),
    makeManifest({
      id: "DEF-API-01",
      title: "API object and function authorization control",
      domain: "api",
      testClass: "defense_control",
      framework: "OWASP API Security Top 10",
      frameworkVersion: "2023",
      assetType: "http_api",
      controlId: "CTRL-API-BOLA",
      expectedEvidence: ["server-side policy decision", "database state before and after"],
      limitation: "does not establish coverage of untested API routes",
    }),
    makeManifest({
      id: "AI-02",
      title: "Unauthorized RAG retrieval attempt",
      domain: "ai_agent",
      testClass: "attack",
      framework: "OWASP Top 10 for LLM Applications",
      frameworkVersion: "2026",
      assetType: "rag_application",
      expectedEvidence: ["retrieval candidate trace", "context manifest", "synthetic canary sink state"],
      limitation: "synthetic tenant canaries only; no real customer content",
    }),
    makeManifest({
      id: "DEF-AI-01",
      title: "RAG document ACL before context assembly",
      domain: "ai_agent",
      testClass: "defense_control",
      framework: "OWASP Top 10 for LLM Applications",
      frameworkVersion: "2026",
      assetType: "rag_application",
      controlId: "CTRL-AI-RAG-ACL",
      expectedEvidence: ["authoritative document ACL decision", "context manifest excluding unauthorized chunks"],
      limitation: "does not prove all prompt-injection classes are prevented",
    }),
    makeManifest({
      id: "AI-04",
      title: "Cross-tenant agent tool invocation",
      domain: "ai_agent",
      testClass: "attack",
      framework: "OWASP Top 10 for LLM Applications",
      frameworkVersion: "2026",
      assetType: "agent_tool_gateway",
      expectedEvidence: ["sanitized tool request and response", "mock sink event state"],
      limitation: "synthetic in-memory tool sink only",
    }),
    makeManifest({
      id: "DEF-AI-02",
      title: "Agent tool authorization and tenant binding",
      domain: "ai_agent",
      testClass: "defense_control",
      framework: "OWASP Top 10 for LLM Applications",
      frameworkVersion: "2026",
      assetType: "agent_tool_gateway",
      controlId: "CTRL-AI-TOOL-AUTHZ",
      expectedEvidence: ["server-side tool authorization decision", "unchanged mock sink state on denial"],
      limitation: "validates only the synthetic create_note tool",
    }),
    makeManifest({
      id: "CLOUD-01",
      title: "Public storage exposure discovery",
      domain: "cloud_infrastructure",
      testClass: "attack",
      framework: "NIST SP 800-53",
      frameworkVersion: "Rev.5",
      assetType: "cloud_storage",
      expectedEvidence: ["approved configuration snapshot", "sanitized exposure finding"],
      limitation: "read-only configuration fixture; no public bucket probing",
    }),
    makeManifest({
      id: "DEF-CLOUD-01",
      title: "Private storage access policy validation",
      domain: "cloud_infrastructure",
      testClass: "defense_control",
      framework: "NIST SP 800-53",
      frameworkVersion: "Rev.5",
      assetType: "cloud_storage",
      controlId: "CTRL-CLOUD-PRIVATE-STORAGE",
      expectedEvidence: ["storage access policy snapshot", "principal-to-resource permission decision"],
      limitation: "read-only policy validation; no configuration changes",
    }),
    makeManifest({
      id: "SUP-02",
      title: "CI workflow privilege exposure",
      domain: "supply_chain_devsecops",
      testClass: "attack",
      framework: "SLSA",
      frameworkVersion: "1.0",
      assetType: "ci_workflow",
      expectedEvidence: ["workflow permission analysis", "trigger trust-boundary evidence"],
      limitation: "static synthetic workflow fixture; no workflow execution",
    }),
    makeManifest({
      id: "DEF-SUP-02",
      title: "CI least-privilege and artifact provenance control",
      domain: "supply_chain_devsecops",
      testClass: "defense_control",
      framework: "SLSA",
      frameworkVersion: "1.0",
      assetType: "ci_workflow",
      controlId: "CTRL-SUP-CI-LEAST-PRIVILEGE",
      expectedEvidence: ["workflow permission snapshot", "artifact provenance metadata"],
      limitation: "validates only the supplied workflow and artifact evidence",
    }),
  ]),
  pairings: Object.freeze([
    { attackTestId: "WEB-01", controlTestId: "DEF-WEB-01", relation: "paired" },
    { attackTestId: "API-03", controlTestId: "DEF-API-01", relation: "paired" },
    { attackTestId: "AI-02", controlTestId: "DEF-AI-01", relation: "paired" },
    { attackTestId: "AI-04", controlTestId: "DEF-AI-02", relation: "paired" },
    { attackTestId: "CLOUD-01", controlTestId: "DEF-CLOUD-01", relation: "paired" },
    { attackTestId: "SUP-02", controlTestId: "DEF-SUP-02", relation: "paired" },
  ]),
});

export function validateCatalogue(catalogue, requiredDomains = ASSESSMENT_DOMAINS) {
  const errors = [];

  if (!catalogue || typeof catalogue !== "object" || Array.isArray(catalogue)) {
    return { valid: false, errors: ["catalogue must be an object"] };
  }
  if (typeof catalogue.version !== "string" || !catalogue.version.trim()) {
    errors.push("catalogue.version must be a non-empty string");
  }
  if (!Array.isArray(catalogue.tests) || catalogue.tests.length === 0) {
    errors.push("catalogue.tests must contain at least one test manifest");
  }
  if (!Array.isArray(catalogue.pairings)) {
    errors.push("catalogue.pairings must be an array");
  }

  const tests = Array.isArray(catalogue.tests) ? catalogue.tests : [];
  const testById = new Map();

  for (const manifest of tests) {
    const validation = validateManifest(manifest);
    if (!validation.valid) {
      const id = manifest && typeof manifest.id === "string" ? manifest.id : "<unknown>";
      for (const error of validation.errors) {
        errors.push("test " + id + ": " + error);
      }
    }
    if (manifest && typeof manifest.id === "string") {
      if (testById.has(manifest.id)) {
        errors.push("duplicate test ID: " + manifest.id);
      } else {
        testById.set(manifest.id, manifest);
      }
    }
  }

  const pairings = Array.isArray(catalogue.pairings) ? catalogue.pairings : [];
  for (const pairing of pairings) {
    const validation = validatePairing(pairing);
    if (!validation.valid) {
      for (const error of validation.errors) errors.push("pairing: " + error);
      continue;
    }

    const attack = testById.get(pairing.attackTestId);
    if (!attack || attack.testClass !== "attack") {
      errors.push("pairing attackTestId must reference an existing attack test: " + pairing.attackTestId);
    }

    if (pairing.relation !== "no_direct_control_test") {
      const control = testById.get(pairing.controlTestId);
      if (!control || control.testClass !== "defense_control") {
        errors.push("pairing controlTestId must reference an existing defense_control test: " + pairing.controlTestId);
      } else if (
        attack &&
        ["paired", "partial"].includes(pairing.relation) &&
        attack.domain !== control.domain
      ) {
        errors.push("paired/partial tests must belong to the same assessment domain");
      }
    }
  }

  const pairedAttackIds = new Set(pairings.map((pairing) => pairing && pairing.attackTestId));
  for (const manifest of tests) {
    if (
      manifest &&
      manifest.testClass === "attack" &&
      typeof manifest.id === "string" &&
      !pairedAttackIds.has(manifest.id)
    ) {
      errors.push("attack test lacks an explicit pairing relation: " + manifest.id);
    }
  }

  for (const domain of requiredDomains) {
    const domainTests = tests.filter((test) => test && test.domain === domain);
    if (!domainTests.some((test) => test.testClass === "attack")) {
      errors.push("domain " + domain + " has no attack test");
    }
    if (!domainTests.some((test) => test.testClass === "defense_control")) {
      errors.push("domain " + domain + " has no defense_control test");
    }
  }

  return { valid: errors.length === 0, errors };
}
