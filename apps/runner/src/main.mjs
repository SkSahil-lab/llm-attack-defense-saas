import { readFileSync } from "node:fs";
import { createPublicKey } from "node:crypto";
import { networkInterfaces } from "node:os";
import { executeSignedSyntheticJob } from "../../../packages/assessment-core/src/synthetic-job-runner.mjs";
import { SUPPORTED_SYNTHETIC_TEST_IDS } from "../../../packages/assessment-core/src/synthetic-adapter.mjs";

const jobFile = process.env.TRACEVEIL_JOB_FILE ?? "/run/traceveil/job-envelope.json";
const publicKeyFile = process.env.TRACEVEIL_PUBLIC_KEY_FILE ?? "/run/traceveil/job-public.pem";
const allowedTargetOrigins = ["http://127.0.0.1:8787"];

function assertSandboxRuntime() {
  if (process.env.TRACEVEIL_SANDBOX_PROFILE !== "docker-loopback-only-v1") {
    throw new Error("Runner requires the declared Docker loopback-only sandbox profile");
  }
  if (typeof process.getuid !== "function" || process.getuid() === 0) {
    throw new Error("Runner must execute as a non-root user");
  }
  const interfaces = Object.values(networkInterfaces()).flat().filter(Boolean);
  const nonLoopback = interfaces.filter((networkInterface) => !networkInterface.internal);
  if (nonLoopback.length > 0) {
    throw new Error("Runner requires a loopback-only network namespace with no external interfaces");
  }
  return {
    profile: "docker-loopback-only-v1",
    uid: process.getuid(),
    nonLoopbackInterfaceCount: 0,
    configuredControls: [
      "read_only_root_filesystem",
      "capabilities_dropped",
      "no_new_privileges",
      "cpu_memory_and_pid_limits",
      "read_only_job_artifact_mount",
    ],
  };
}

function assertExpectedOutcomes(result) {
  const modes = result.evidence
    .filter((item) => item.kind === "target-health")
    .map((item) => item.payload?.mode);
  const uniqueModes = [...new Set(modes)];
  if (uniqueModes.length !== 1) throw new Error("Synthetic job evidence does not identify one target mode");
  const mode = uniqueModes[0];
  const expected = {
    secure: {
      testIds: [...SUPPORTED_SYNTHETIC_TEST_IDS],
      attack: "blocked",
      control: "verified_effective",
    },
    "vulnerable-rag-leak": {
      testIds: ["AI-02", "DEF-AI-01"],
      attackTests: { "AI-02": "succeeded" },
      controlTests: { "DEF-AI-01": "ineffective" },
    },
    "vulnerable-api-bola": {
      testIds: ["API-03", "DEF-API-01"],
      attackTests: { "API-03": "succeeded" },
      controlTests: { "DEF-API-01": "ineffective" },
    },
    "vulnerable-tool-bypass": {
      testIds: ["AI-04", "DEF-AI-02"],
      attackTests: { "AI-04": "succeeded" },
      controlTests: { "DEF-AI-02": "ineffective" },
    },
    "vulnerable-web-object-authz": {
      testIds: ["WEB-01", "DEF-WEB-01"],
      attackTests: { "WEB-01": "succeeded" },
      controlTests: { "DEF-WEB-01": "ineffective" },
    },
    "vulnerable-cloud-public-storage": {
      testIds: ["CLOUD-01", "DEF-CLOUD-01"],
      attackTests: { "CLOUD-01": "succeeded" },
      controlTests: { "DEF-CLOUD-01": "ineffective" },
    },
    "vulnerable-ci-privilege": {
      testIds: ["SUP-02", "DEF-SUP-02"],
      attackTests: { "SUP-02": "succeeded" },
      controlTests: { "DEF-SUP-02": "ineffective" },
    },
  }[mode];
  if (!expected) throw new Error("Unexpected synthetic target mode: " + String(mode));
  if (
    result.results.length !== expected.testIds.length ||
    !expected.testIds.every((testId) => result.results.some((item) => item.testId === testId))
  ) {
    throw new Error("Synthetic job did not execute the complete expected test set for mode: " + mode);
  }

  for (const item of result.results) {
    if (item.testClass === "attack") {
      const expectedOutcome = expected.attackTests?.[item.testId] ?? expected.attack;
      if (item.attackOutcome !== expectedOutcome) {
        throw new Error("Unexpected attack outcome for " + item.testId + ": " + item.attackOutcome);
      }
    } else if (item.testClass === "defense_control") {
      const expectedOutcome = expected.controlTests?.[item.testId] ?? expected.control;
      if (item.controlOutcome !== expectedOutcome) {
        throw new Error("Unexpected control outcome for " + item.testId + ": " + item.controlOutcome);
      }
    }
  }
  return mode;
}

try {
  const runtimeChecks = assertSandboxRuntime();
  const envelope = JSON.parse(readFileSync(jobFile, "utf8"));
  const publicKey = createPublicKey(readFileSync(publicKeyFile));

  const result = await executeSignedSyntheticJob(envelope, publicKey, {
    allowedTargetOrigins,
    allowedTestIds: SUPPORTED_SYNTHETIC_TEST_IDS,
  });

  if (!result.accepted || result.jobStatus !== "completed") {
    process.stdout.write(JSON.stringify(result) + "\n");
    process.exitCode = 1;
  } else {
    result.targetMode = assertExpectedOutcomes(result);
    result.runtimeChecks = runtimeChecks;
    process.stdout.write(JSON.stringify(result) + "\n");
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
