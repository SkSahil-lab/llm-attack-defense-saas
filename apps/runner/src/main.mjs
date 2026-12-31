import { readFileSync } from "node:fs";
import { createPublicKey } from "node:crypto";
import { networkInterfaces } from "node:os";
import { executeSignedSyntheticJob } from "../../../packages/assessment-core/src/synthetic-job-runner.mjs";
import { SUPPORTED_SYNTHETIC_TEST_IDS } from "../../../packages/assessment-core/src/synthetic-adapter.mjs";

const jobFile = process.env.TRACEVEIL_JOB_FILE ?? "/run/traceveil/job-envelope.json";
const publicKeyFile = process.env.TRACEVEIL_PUBLIC_KEY_FILE ?? "/run/traceveil/job-public.pem";
const allowedTargetOrigins = ["http://127.0.0.1:8787"];

function assertLoopbackOnlyNetwork() {
  const interfaces = Object.values(networkInterfaces()).flat().filter(Boolean);
  const nonLoopback = interfaces.filter((networkInterface) => !networkInterface.internal);
  if (nonLoopback.length > 0) {
    throw new Error("Runner requires a loopback-only network namespace with no external interfaces");
  }
}

try {
  assertLoopbackOnlyNetwork();
  const envelope = JSON.parse(readFileSync(jobFile, "utf8"));
  const publicKey = createPublicKey(readFileSync(publicKeyFile));

  const result = await executeSignedSyntheticJob(envelope, publicKey, {
    allowedTargetOrigins,
    allowedTestIds: SUPPORTED_SYNTHETIC_TEST_IDS,
  });

  process.stdout.write(JSON.stringify(result) + "\n");
  if (!result.accepted || result.jobStatus !== "completed") {
    process.exitCode = 1;
  }
} catch (error) {
  process.stderr.write(
    JSON.stringify({
      error: "synthetic_runner_failed",
      message: error instanceof Error ? error.message : "Runner failed",
    }) + "\n",
  );
  process.exitCode = 1;
}
