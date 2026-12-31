# TRACEVEIL Runner Job Protocol

**Status:** Signed job-envelope validator and in-process synthetic job executor implemented; production isolation and durable replay protection are not implemented.

## Purpose

A job envelope is a control-plane-signed instruction for one bounded assessment job. The runner must verify the envelope before it resolves credentials, contacts a target, or starts an engine. The envelope carries scope and budgets, not raw credentials or arbitrary executable code.

## Signed envelope

Version 1 contains:

- `jobId`, `assessmentId`, `engagementId`, owning `tenantId`
- `targetOrigin`
- `scope`: target origin, allowed paths, excluded paths and allowed HTTP methods
- `scopeHash`: SHA-256 of canonical JSON for the scope
- `testIds`: stable IDs resolved from a runner-side allowlisted catalogue
- `budget`: maximum duration, requests, concurrency, tokens and spend
- `issuedAt`, `expiresAt`, high-entropy `nonce`
- `signatureAlgorithm: Ed25519` and Ed25519 signature over canonical JSON of every other field

Canonical JSON sorts object keys recursively and preserves array order. The signature is verified before nonce consumption. The runner separately checks target origins and test IDs against its own positive allowlists; values inside a signed job do not create new allowlist entries.

## Current validation policy

- Maximum envelope lifetime: 15 minutes.
- Maximum tolerated future clock skew: 30 seconds.
- Remote target origins must use HTTPS. HTTP is accepted only for explicitly allowlisted loopback targets.
- Allowed methods default to GET, HEAD and POST.
- Paths must be absolute and cannot contain traversal, query or fragment syntax.
- Default maximums: 300 seconds, 500 requests, concurrency 4, 100,000 tokens.
- Maximum spend defaults to USD 0.00. Any non-zero spend is rejected unless a future, separately approved runner policy explicitly raises the limit.
- Replayed nonces are rejected.

## Current implementation

The dependency-free `@traceveil/assessment-core/job-envelope` module provides:

- Canonical JSON and scope hashing.
- Ed25519 envelope signing and verification.
- Version, field, origin, test ID, scope, method, TTL and budget validation.
- Replay checks through a nonce-store interface.
- An in-memory nonce store for tests and local development.

CI run 52976132555 passed 14 job-envelope tests and 9 synthetic job-executor tests as part of 52 assessment-core tests, plus 7 Worker tests, 14 lab-target tests, type-check, disposable local D1 migration and production build.

## Synthetic job executor prototype

The `@traceveil/assessment-core/synthetic-job-runner` module verifies a signed envelope, checks that the signed path/method scope covers each selected synthetic test, executes the tests sequentially, enforces the signed request and duration budgets, requires zero tokens and zero spend, and returns normalized results with SHA-256 evidence digests.

This is an in-process local prototype. It runs only the loopback synthetic target and does not provide a process/container security boundary. The signed tenant ID is carried into the job result, but durable tenant-owned evidence storage is not implemented. The verified CI run used the test-only in-memory nonce store.

## Containerized synthetic runner validation

A local Docker sandbox prototype is implemented under `apps/runner` and `docker-compose.synthetic.yml`.

- The lab target uses `network_mode: none`; the runner shares that network namespace and reaches the target only through loopback.
- The runner asserts it is non-root and has no non-loopback network interfaces.
- Compose configures read-only root filesystems, dropped capabilities, `no-new-privileges`, CPU/memory/PID limits and a read-only signed-job/public-key mount.
- No ports are published and the private signing key is not mounted into the runner.
- CI run 52977703847 passed the secure target job plus the intentionally vulnerable RAG, API BOLA and agent-tool modes. The runner checks expected attack and defense outcomes before exiting successfully.

This validates the synthetic container boundary only. It does not establish a production customer-target runner or a secure remote egress design.

## Production requirements not yet implemented

The in-memory nonce store is not suitable for multi-process or restart-safe production replay protection. Production requires a durable, atomic nonce store with expiry and idempotency.

This protocol module does **not** itself provide:
- Production-grade disposable isolation for untrusted third-party engines or customer-target execution (the current Docker sandbox is limited to the synthetic fixture).
- Controlled remote-target egress proxy, DNS pinning or redirect revalidation at connection time (the synthetic sandbox has no external network).
- CPU, memory, disk, process, file or network quotas.
- Runner cancellation, kill-switch or cleanup.
- Credential brokering or short-lived target credentials.
- Evidence quarantine, redaction, hashing or tenant-safe persistence.
- Third-party engine execution.

Those controls remain part of M3. A valid signature is necessary but never sufficient to run an assessment. The synthetic adapter remains loopback-only and is not a substitute for this runner.
