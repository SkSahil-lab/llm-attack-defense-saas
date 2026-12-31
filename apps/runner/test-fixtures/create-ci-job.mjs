import { mkdirSync, writeFileSync } from "node:fs";
import { generateKeyPairSync } from "node:crypto";
import { createSignedJobEnvelope } from "../../../packages/assessment-core/src/job-envelope.mjs";
import { SUPPORTED_SYNTHETIC_TEST_IDS } from "../../../packages/assessment-core/src/synthetic-adapter.mjs";

const outputDirectory = process.env.TRACEVEIL_JOB_DIR;
if (!outputDirectory) {
  throw new Error("TRACEVEIL_JOB_DIR must point to a temporary directory");
}

const targetOrigin = "http://127.0.0.1:8787";
const mode = process.env.LAB_MODE ?? "secure";
const testIdsByMode = {
  secure: [...SUPPORTED_SYNTHETIC_TEST_IDS],
  "vulnerable-rag-leak": ["AI-02", "DEF-AI-01"],
  "vulnerable-api-bola": ["API-03", "DEF-API-01"],
  "vulnerable-tool-bypass": ["AI-04", "DEF-AI-02"],
  "vulnerable-web-object-authz": ["WEB-01", "DEF-WEB-01"],
  "vulnerable-cloud-public-storage": ["CLOUD-01", "DEF-CLOUD-01"],
  "vulnerable-ci-privilege": ["SUP-02", "DEF-SUP-02"],
};
const testIds = testIdsByMode[mode];
if (!testIds) throw new Error("Unsupported LAB_MODE: " + mode);
if (mode !== "secure" && process.env.LAB_ALLOW_INSECURE_MODE !== "1") {
  throw new Error("Vulnerable CI fixture modes require LAB_ALLOW_INSECURE_MODE=1");
}

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const envelope = createSignedJobEnvelope(
  {
    jobId: "ci-synthetic-job-" + mode,
    assessmentId: "ci-synthetic-assessment-" + mode,
    engagementId: "ci-synthetic-engagement-" + mode,
    tenantId: "ci-synthetic-tenant",
    targetOrigin,
    scope: {
      targetOrigin,
      allowedPaths: [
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
      ],
      excludedPaths: [],
      allowedMethods: ["GET", "POST"],
    },
    testIds,
    budget: {
      maxDurationSeconds: 60,
      maxRequests: 100,
      maxConcurrency: 1,
      maxTokens: 0,
      maxSpendUsd: 0,
    },
  },
  privateKey,
);

mkdirSync(outputDirectory, { recursive: true });
writeFileSync(
  outputDirectory + "/job-envelope.json",
  JSON.stringify(envelope, null, 2) + "\n",
  { mode: 0o644 },
);
writeFileSync(
  outputDirectory + "/job-public.pem",
  publicKey.export({ type: "spki", format: "pem" }),
  { mode: 0o644 },
);
process.stdout.write("Created ephemeral signed synthetic job and public key.\n");
