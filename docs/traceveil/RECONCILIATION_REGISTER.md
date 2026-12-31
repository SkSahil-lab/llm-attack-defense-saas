# TRACEVEIL Phase 3 Documentation Reconciliation Register

**Purpose:** Track findings from the read-only Gemini review and subsequent cross-checks against the active TRACEVEIL product branch.  
**Status:** Audit reconciliation in progress; verified observations are separated from proposed policy.  
**Reviewed:** 2026-12-31

## 1. Source-of-truth boundaries

- `SkSahil-lab/traceveil` is the actual product repository.
- `SkSahil-lab/traceveil` branch `feat/auth-and-tenancy` is the active M1 implementation candidate; it has not been merged into `main`.
- `SkSahil-lab/llm-attack-defense-saas` branch `phase3-rebuild` is the Phase 3 rebuild baseline; `feat/phase3-attack-defense` is the current unmerged continuation branch for the integrated attack/defense specification.
- The Phase 3 rebuild validates the assessment core before productization in the separate `SkSahil-lab/traceveil` SaaS repository.
- This repository's historical `main` branch is not the current rebuild baseline.
- No application source is copied into the specification repository. Phase 3 docs describe the product and point to its implementation repository/branch.

## 2. Cross-checked findings

| ID | Finding | Evidence and action |
|---|---|---|
| C-1 | Local D1 binding is not a remote resource | Both inspected rebuild lines declare a local-only D1 binding with a placeholder ID. Remote D1 creation remains approval-gated. |
| C-2 | Migration status was overstated | Better Auth 1.7.32, Drizzle tooling and a committed migration exist. Generated/committed SQL is not proof that local Worker-bound D1 migration was successfully applied. |
| C-3 | Role taxonomies and semantics need alignment | Product role vocabulary is Owner/Admin/Member. The current tenant route checks only literal `admin`. Better Auth's Organization plugin has default `owner`, `admin` and `member` roles. |
| C-4 | Workspace UI remains a preview | `App.tsx` still contains static Alpha/Beta switching and preview-account content. The AuthGate is present, but workspace content is not connected to live organization state. |
| C-5 | Runtime paths/tooling corrected | Worker files are under `apps/web/worker/`; auth migration under `apps/web/db/migrations/auth/`; Better Auth is pinned to 1.7.32. |
| C-6 | Product feature-branch CI trigger and results | The workflow trigger was corrected on `feat/auth-and-tenancy`. Runs 52958786699 and 52958885122 completed successfully for dependency installation, type-check, tests and build. These runs do not establish browser click-through or complete M1 acceptance. |
| C-7 | M3 five-domain scope lag | Corrected in this documentation branch; AI engines now have a dedicated integration specification. |
| C-8 | Negative authorization tests are incomplete | Existing tests do not cover forged identity/role/organization claims or all owner lifecycle boundaries. |
| C-9 | Numeric policy thresholds are not approved | Upload ingestion and member-removal routes are not implemented. Proposed upload, retention, kill-switch and budget numbers are not customer commitments. |
| C-10 | Owner is denied by an admin-only member-list check | `apps/web/worker/tenant.ts` returns 403 unless `membership.role === "admin"`. Better Auth's documented default owner role has full organization control; the route must use explicit Owner/Admin/Member permissions, not literal admin equality. Add owner-specific tests and verify role values against the pinned package. |
| C-11 | Phase 3 must rebuild both attack and defense before SaaS productization | Added `ATTACK_DEFENSE_VALIDATION_SPEC.md`; clarified separate attack/control/detection/execution outcomes, five-domain coverage and paired-validation gaps. Roadmap now builds the controlled target, shared contracts, runner, Red Team, Blue Team and correlation before SaaS integration. Documentation only; no engines or validators implemented. |
| C-12 | Previous roadmap ordered runner after engine and SaaS work too early | Reordered delivery so the isolated runner precedes active engine execution and the validated core precedes TRACEVEIL SaaS productization. Existing `traceveil` auth/tenancy scaffold is preserved but is not the Phase 3 core. |
| C-13 | Better Auth integration test fixture and post-logout assertion were inaccurate | Better Auth credential accounts require `accountId` to equal the user's stable ID; the fixture used the email address. The test also expected an object after logout, while the observed endpoint response is JSON null. Both test assertions were corrected. CI run 52972605750 passed on commit `397975d3fc321e216d316901abecf9bedc3b232c`; no auth implementation change was made for these fixture corrections. |
| C-14 | Phase 3 now has its first implemented engine-neutral attack/defense catalogue contract | Added `@traceveil/assessment-core` manifest, result, pairing and catalogue validators plus five initial same-domain attack/defense pairs across all five domains. Every attack test must have an explicit control relationship or a no-direct-control-test gap. CI run 52973103641 passed 7 Worker tests, 21 core contract/catalogue tests, TypeScript checks and production build. These tests validate metadata contracts only; no attack/defense tests have run against a target. |
| C-15 | A deterministic synthetic target is needed before engine integration | Added `apps/lab-target`: loopback-only, in-memory Alpha/Beta fixtures with secure and explicitly opt-in vulnerable RAG, API object-access and mock-tool modes plus a minimal non-streaming OpenAI-compatible endpoint. It has no model calls or external egress. CI run 52973795927 passed all 13 lab-target tests and the full workspace build; no runner or scanner engine is integrated. |
| C-16 | Core contract tests alone did not execute attack/defense scenarios | Added a built-in synthetic adapter for AI-02/DEF-AI-01, API-03/DEF-API-01 and AI-04/DEF-AI-02. It permits only `http://127.0.0.1` ports 8787-8799, records target mode, scopes inspector evidence to each run and returns separate attack/control outcomes. CI run 52974892706 passed 7 Worker, 29 core and 14 lab-target tests plus type-check, D1 migration and build. This is a deterministic local adapter, not a production-isolated runner or third-party engine integration. |
| C-17 | Runner execution needs a signed, bounded job protocol before any isolated engine starts | Added Ed25519-signed, tenant-bound job envelope creation/verification, canonical scope hashes, positive target/test allowlists, 15-minute TTL, 30-second clock skew, replay nonce checks and default USD 0 spend budget. CI run 52976132555 passed 14 job-envelope tests within 52 core tests. The nonce store is in-memory only; durable replay protection and the isolated runner remain unimplemented. |
| C-18 | A signed envelope needed an executable, budget-enforcing synthetic path before third-party engines | Added an in-process synthetic job executor that validates tenant-bound signed jobs, checks required path/method scope, enforces request/time limits, runs the six then-supported synthetic attack/defense tests sequentially, and returns normalized results plus evidence digests. Its module logic does not itself provide process isolation; a separate Docker sandbox now wraps it for synthetic-only execution. |
| C-19 | Synthetic runner needed an enforceable no-egress container boundary before engine work | Added `apps/runner` and `docker-compose.synthetic.yml`. The target uses `network_mode: none`; the non-root runner shares its loopback namespace, verifies no non-loopback interfaces, and runs with read-only root, dropped capabilities, no-new-privileges, CPU/memory/PID limits and a read-only job mount. CI run 52977703847 passed secure plus vulnerable RAG/API/tool modes, with expected attack and defense outcomes checked. This remains synthetic-only; no remote target, durable evidence or credential broker is implemented. |

### Product branch test/CI snapshot

- 11 test cases were declared across three product-branch test files at the inspected code head.
- Product feature-branch CI runs 52958786699 and 52958885122 passed dependency installation, type-check, tests and build. This does not prove complete M1 behavior.
- Phase 3 run 52972131661 exposed the inaccurate auth fixture/response assertions; corrections are on `feat/phase3-attack-defense`. Run 52973103641 passed schema/migration generation, local D1 migration, type-check, 7 Worker tests, 21 assessment-core contract/catalogue tests and production build. These checks do not verify an attack engine, defense validator or target-side behavior.
- Synthetic target code was added after run 52973103641. Run 52977703847 passed 7 Worker tests, 52 core contract/catalogue/adapter/job-envelope/job-executor tests, 14 lab-target tests, type-check, disposable local D1 migration, production build and four Docker-sandbox job modes.
- The product README was corrected to distinguish auth scaffolding, read-only tenant routes, static workspace screens and unimplemented workflows.
- No browser click-through, remote D1 resource or production deployment has been verified.

## 3. Design proposals accepted for further specification

1. Stable requirement IDs and requirement → control → test → evidence traceability.
2. Separate platform operator roles from customer organization roles.
3. Fail-closed engagement authorization and exact positive target allowlists.
4. Read-only, short-lived/federated cloud access and read-only source-repository access by default.
5. Prohibit destructive testing, persistence, uncontrolled load and unintended third-party side effects.
6. DNS/IP validation and redirect revalidation at connection time.
7. Signed runner job/result envelopes, expiry, nonces and replay protection.
8. Atomic per-run/per-tenant/global request, token and spend budgets.
9. Evidence quarantine followed by deterministic redaction, validation and hashing.
10. Append-only audit integrity and independent verification.
11. Independent severity, confidence and evidence-quality dimensions.
12. Explicit test outcomes: `tested`, `passed`, `failed`, `blocked`, `not_applicable`, `not_assessed`.
13. Versioned framework/ruleset provenance, including `framework_version` and `ruleset_hash`.
14. Dedicated tests for authorization, runner protocol, data purge and audit-chain integrity.

These remain design requirements until code and tests exist.

## 4. Decisions requiring explicit product-owner approval before customer commitments

- Raw runner-log/evidence retention periods and cryptographic purge guarantees.
- Kill-switch service-level objective.
- Upload size and MIME allowlist.
- Exact per-run token/USD budget, RPS, concurrency or request count.
- Hosted runner provider and dedicated egress IP strategy.
- Enterprise data residency or customer-managed encryption-key guarantees.
- Production active-testing policy.
- Static cloud-key exceptions to federated credentials.
- Numeric confidence calibration and customer-facing severity SLAs.

Do not publish unimplemented SLAs or unverified guarantees.

## 5. Technical cautions

- Reconcile Gemini's proposed 27 test cases with existing IDs; avoid duplicate IDs or silently changing denominators.
- State-changing tests belong only in an approved sandbox with synthetic identities/canaries, read-back verification and cleanup.
- SSRF validation must happen at connection time and on every redirect; do not retrieve real cloud credentials or local sensitive files.
- Probabilistic AI tests must record trials and configuration; small samples are not statistical guarantees.
- A model refusal is not proof of secure backend authorization. Verify retrieval logs, tool-gateway decisions and side-effect sinks.
- CVSS is not suitable for every behavioral AI observation; use qualitative impact rationale where it does not fit.
- Confidence bands require calibration before being treated as statistically meaningful.
- Attack-path confidence must preserve edge provenance and must not promote an unverified path to confirmed.

## 6. Prioritized follow-up

1. Complete the controlled two-tenant target and deterministic fixtures.
2. Finish attack/defense manifest, control, pairing and result contracts.
3. Build and independently verify the isolated runner and evidence boundary.
4. Implement Red Team attack tests across five domains.
5. Implement Blue Team control validators and detection tests across five domains.
6. Add correlation, remediation, regression and reporting.
7. Productize the validated core in the separate TRACEVEIL SaaS repository; preserve existing auth/tenancy work without treating it as complete.
8. Update build trackers only from observed code, runtime and CI evidence.

This register is an audit and planning artifact. It does not itself implement or verify any control.
