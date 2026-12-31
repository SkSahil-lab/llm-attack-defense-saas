import { mkdirSync, writeFileSync } from "node:fs";
import { generateKeyPairSync } from "node:crypto";
import { createSignedJobEnvelope } from "../../../packages/assessment-core/src/job-envelope.mjs";
import { SUPPORTED_SYNTHETIC_TEST_IDS } from "../../../packages/assessment-core/src/synthetic-adapter.mjs";

const outputDirectory = process.env.TRACEVEIL_JOB_DIR;
if (!outputDirectory) {
  throw new Error("TRACEVEIL_JOB_DIR must point to a temporary directory");
}

const targetOrigin = "http://127.0.0.1:8787";
const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const envelope = createSignedJobEnvelope(
  {
    jobId: "ci-synthetic-job",
    assessmentId: "ci-synthetic-assessment",
    engagementId: "ci-synthetic-engagement",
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
      ],
      excludedPaths: [],
      allowedMethods: ["GET", "POST"],
    },
    testIds: [...SUPPORTED_SYNTHETIC_TEST_IDS],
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
  { mode: 0o600 },
);
writeFileSync(
  outputDirectory + "/job-public.pem",
  publicKey.export({ type: "spki", format: "pem" }),
  { mode: 0o600 },
);
process.stdout.write("Created ephemeral signed synthetic job and public key.\n");
