import {
  createHash,
  randomBytes,
  sign as signBytes,
  verify as verifyBytes,
} from "node:crypto";

const VERSION = "1";
const SIGNATURE_ALGORITHM = "Ed25519";
const MAX_TTL_SECONDS = 15 * 60;
const FUTURE_CLOCK_SKEW_MS = 30_000;
const DEFAULT_LIMITS = Object.freeze({
  maxDurationSeconds: 300,
  maxRequests: 500,
  maxConcurrency: 4,
  maxTokens: 100_000,
  maxSpendUsd: 0,
});


function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value, minimum = 0) {
  return Array.isArray(value) &&
    value.length >= minimum &&
    value.every(isNonEmptyString);
}

function canonicalValue(value, seen) {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return JSON.stringify(value);
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Canonical JSON cannot contain non-finite numbers");
    return JSON.stringify(value);
  }

  if (typeof value !== "object") {
    throw new Error("Canonical JSON accepts only JSON-compatible values");
  }

  if (seen.has(value)) throw new Error("Canonical JSON cannot contain circular references");
  seen.add(value);

  let output;
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      if (!(index in value)) throw new Error("Canonical JSON cannot contain sparse arrays");
    }
    output = "[" + value.map((item) => canonicalValue(item, seen)).join(",") + "]";
  } else {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new Error("Canonical JSON accepts only plain objects");
    }
    const keys = Object.keys(value).sort();
    for (const key of keys) {
      if (value[key] === undefined) throw new Error("Canonical JSON cannot contain undefined values");
    }
    output = "{" + keys.map((key) =>
      JSON.stringify(key) + ":" + canonicalValue(value[key], seen)
    ).join(",") + "}";
  }

  seen.delete(value);
  return output;
}

export function canonicalJson(value) {
  return canonicalValue(value, new Set());
}

export function computeScopeHash(scope) {
  return "sha256:" + createHash("sha256").update(canonicalJson(scope)).digest("hex");
}

export class MemoryNonceStore {
  constructor() {
    this.entries = new Map();
  }

  consume(nonce, expiresAtMs, now = Date.now()) {
    const existingExpiry = this.entries.get(nonce);
    if (existingExpiry !== undefined && existingExpiry > now) return false;
    this.entries.set(nonce, expiresAtMs);
    return true;
  }

  purgeExpired(now = Date.now()) {
    let removed = 0;
    for (const [nonce, expiresAtMs] of this.entries) {
      if (expiresAtMs <= now) {
        this.entries.delete(nonce);
        removed += 1;
      }
    }
    return removed;
  }
}

const DEFAULT_NONCE_STORE = new MemoryNonceStore();

function validOrigin(origin) {
  if (!isNonEmptyString(origin)) return false;
  try {
    const url = new URL(origin);
    const loopbackHttp =
      url.protocol === "http:" &&
      (url.hostname === "127.0.0.1" || url.hostname === "localhost");
    const secureRemote = url.protocol === "https:";
    return (
      (loopbackHttp || secureRemote) &&
      url.origin === origin &&
      !url.username &&
      !url.password &&
      (url.pathname === "/" || url.pathname === "") &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
}

function validScopePath(path) {
  return isNonEmptyString(path) &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.includes("..") &&
    !path.includes("?") &&
    !path.includes("#") &&
    !path.includes("\\");
}

function hasOnlyKeys(object, allowedKeys) {
  return Object.keys(object).every((key) => allowedKeys.includes(key));
}

function validateScope(scope, targetOrigin, allowedMethods, errors) {
  const keys = ["targetOrigin", "allowedPaths", "excludedPaths", "allowedMethods"];
  if (!isRecord(scope)) {
    errors.push("scope must be an object");
    return;
  }
  if (!hasOnlyKeys(scope, keys)) errors.push("scope contains unsupported fields");
  if (scope.targetOrigin !== targetOrigin) errors.push("scope.targetOrigin must equal targetOrigin");
  if (!isStringArray(scope.allowedPaths, 1) || !scope.allowedPaths.every(validScopePath)) {
    errors.push("scope.allowedPaths must contain safe absolute paths");
  }
  if (!isStringArray(scope.excludedPaths) || !scope.excludedPaths.every(validScopePath)) {
    errors.push("scope.excludedPaths must contain safe absolute paths");
  }
  if (!isStringArray(scope.allowedMethods, 1)) {
    errors.push("scope.allowedMethods must contain at least one method");
  } else {
    for (const method of scope.allowedMethods) {
      if (!allowedMethods.includes(method)) {
        errors.push("scope contains a method not allowed by runner policy: " + method);
      }
    }
  }
}

function validateBudget(budget, limits, errors) {
  const keys = [
    "maxDurationSeconds",
    "maxRequests",
    "maxConcurrency",
    "maxTokens",
    "maxSpendUsd",
  ];
  if (!isRecord(budget)) {
    errors.push("budget must be an object");
    return;
  }
  if (!hasOnlyKeys(budget, keys)) errors.push("budget contains unsupported fields");

  const integerFields = [
    "maxDurationSeconds",
    "maxRequests",
    "maxConcurrency",
    "maxTokens",
  ];
  for (const key of integerFields) {
    if (!Number.isSafeInteger(budget[key]) || budget[key] < (key === "maxTokens" ? 0 : 1)) {
      errors.push("budget." + key + " must be a valid integer within runner policy");
    } else if (budget[key] > limits[key]) {
      errors.push("budget." + key + " exceeds runner policy");
    }
  }

  if (
    typeof budget.maxSpendUsd !== "number" ||
    !Number.isFinite(budget.maxSpendUsd) ||
    budget.maxSpendUsd < 0
  ) {
    errors.push("budget.maxSpendUsd must be a finite non-negative number");
  } else if (budget.maxSpendUsd > limits.maxSpendUsd) {
    errors.push("budget.maxSpendUsd exceeds runner policy");
  }
}

function unsignedEnvelope(envelope) {
  const { signature, ...unsigned } = envelope;
  return unsigned;
}

export function createSignedJobEnvelope(input, privateKey, options = {}) {
  if (!isRecord(input)) throw new Error("Job payload must be an object");
  if (!isRecord(input.scope)) throw new Error("Job payload must include scope");

  const now = options.now ?? Date.now();
  const ttlSeconds = options.ttlSeconds ?? 300;
  const unsigned = {
    version: VERSION,
    signatureAlgorithm: SIGNATURE_ALGORITHM,
    jobId: input.jobId,
    assessmentId: input.assessmentId,
    engagementId: input.engagementId,
    tenantId: input.tenantId,
    targetOrigin: input.targetOrigin,
    scope: input.scope,
    scopeHash: computeScopeHash(input.scope),
    testIds: input.testIds,
    budget: input.budget,
    issuedAt: input.issuedAt ?? new Date(now).toISOString(),
    expiresAt: input.expiresAt ?? new Date(now + ttlSeconds * 1000).toISOString(),
    nonce: input.nonce ?? randomBytes(24).toString("base64url"),
  };

  const signature = signBytes(
    null,
    Buffer.from(canonicalJson(unsigned)),
    privateKey,
  ).toString("base64url");

  return { ...unsigned, signature };
}

export function verifyJobEnvelope(envelope, publicKey, options = {}) {
  const errors = [];
  if (!isRecord(envelope)) {
    return { valid: false, errors: ["envelope must be an object"] };
  }

  const allowedEnvelopeKeys = [
    "version", "signatureAlgorithm", "jobId", "assessmentId", "engagementId", "tenantId",
    "targetOrigin", "scope", "scopeHash", "testIds", "budget", "issuedAt",
    "expiresAt", "nonce", "signature",
  ];
  if (!hasOnlyKeys(envelope, allowedEnvelopeKeys)) {
    errors.push("envelope contains unsupported fields");
  }

  if (envelope.version !== VERSION) errors.push("unsupported envelope version");
  if (envelope.signatureAlgorithm !== SIGNATURE_ALGORITHM) {
    errors.push("signatureAlgorithm must be Ed25519");
  }

  for (const key of ["jobId", "assessmentId", "engagementId", "tenantId", "targetOrigin", "scopeHash", "issuedAt", "expiresAt", "nonce", "signature"]) {
    if (!isNonEmptyString(envelope[key])) errors.push(key + " must be a non-empty string");
  }

  const allowedOrigins = new Set(options.allowedTargetOrigins ?? []);
  const allowedTests = new Set(options.allowedTestIds ?? []);
  const allowedMethods = options.allowedMethods ?? ["GET", "HEAD", "POST"];
  const limits = { ...DEFAULT_LIMITS, ...(options.limits ?? {}) };

  if (!allowedOrigins.has(envelope.targetOrigin)) {
    errors.push("targetOrigin is not in the runner's positive allowlist");
  }
  if (!validOrigin(envelope.targetOrigin)) {
    errors.push("targetOrigin must be an HTTPS origin or an explicitly allowed loopback HTTP origin");
  }

  validateScope(envelope.scope, envelope.targetOrigin, allowedMethods, errors);

  if (!isStringArray(envelope.testIds, 1)) {
    errors.push("testIds must contain at least one test ID");
  } else {
    if (new Set(envelope.testIds).size !== envelope.testIds.length) {
      errors.push("testIds must not contain duplicates");
    }
    for (const testId of envelope.testIds) {
      if (!allowedTests.has(testId)) errors.push("test ID is not allowlisted: " + testId);
    }
  }

  validateBudget(envelope.budget, limits, errors);

  const now = options.now ?? Date.now();
  const issuedAtMs = Date.parse(envelope.issuedAt);
  const expiresAtMs = Date.parse(envelope.expiresAt);
  if (!Number.isFinite(issuedAtMs) || !/^\d{4}-\d{2}-\d{2}T/.test(envelope.issuedAt)) {
    errors.push("issuedAt must be an ISO 8601 timestamp");
  }
  if (!Number.isFinite(expiresAtMs) || !/^\d{4}-\d{2}-\d{2}T/.test(envelope.expiresAt)) {
    errors.push("expiresAt must be an ISO 8601 timestamp");
  }
  if (Number.isFinite(issuedAtMs) && issuedAtMs > now + FUTURE_CLOCK_SKEW_MS) {
    errors.push("issuedAt is too far in the future");
  }
  if (Number.isFinite(expiresAtMs) && expiresAtMs <= now) {
    errors.push("job envelope has expired");
  }
  if (
    Number.isFinite(issuedAtMs) &&
    Number.isFinite(expiresAtMs) &&
    (expiresAtMs <= issuedAtMs || expiresAtMs - issuedAtMs > MAX_TTL_SECONDS * 1000)
  ) {
    errors.push("job envelope TTL is invalid or exceeds 15 minutes");
  }

  if (!/^[A-Za-z0-9_-]{22,128}$/.test(envelope.nonce ?? "")) {
    errors.push("nonce must be a high-entropy base64url token");
  }
  if (!/^[A-Za-z0-9_-]{80,}$/.test(envelope.signature ?? "")) {
    errors.push("signature must be a base64url Ed25519 signature");
  }

  if (isRecord(envelope.scope)) {
    try {
      if (computeScopeHash(envelope.scope) !== envelope.scopeHash) {
        errors.push("scopeHash does not match the canonical scope");
      }
    } catch {
      errors.push("scope cannot be canonically serialized");
    }
  }

  if (!publicKey) errors.push("publicKey is required");

  if (errors.length > 0) return { valid: false, errors };

  let signatureValid = false;
  try {
    signatureValid = verifyBytes(
      null,
      Buffer.from(canonicalJson(unsignedEnvelope(envelope))),
      publicKey,
      Buffer.from(envelope.signature, "base64url"),
    );
  } catch {
    signatureValid = false;
  }
  if (!signatureValid) {
    return { valid: false, errors: ["Ed25519 signature verification failed"] };
  }

  const nonceStore = options.nonceStore ?? DEFAULT_NONCE_STORE;
  if (!nonceStore || typeof nonceStore.consume !== "function") {
    return { valid: false, errors: ["a replay-protection nonce store is required"] };
  }
  if (!nonceStore.consume(envelope.nonce, expiresAtMs, now)) {
    return { valid: false, errors: ["job envelope nonce has already been used"] };
  }

  return {
    valid: true,
    errors: [],
    payload: unsignedEnvelope(envelope),
  };
}
