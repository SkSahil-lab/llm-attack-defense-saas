# TRACEVEIL Phase 3 Documentation Reconciliation Register

**Purpose:** Track findings from the read-only Gemini review and subsequent cross-checks against the active TRACEVEIL product branch.  
**Status:** Audit reconciliation in progress; verified observations are separated from proposed policy.  
**Reviewed:** 2026-12-31

## 1. Source-of-truth boundaries

- `SkSahil-lab/traceveil` is the actual product repository.
- `SkSahil-lab/traceveil` branch `feat/auth-and-tenancy` is the active M1 implementation candidate; it has not been merged into `main`.
- `SkSahil-lab/llm-attack-defense-saas` branch `phase3-rebuild` is the Phase 3 specification and development workstream.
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
| C-6 | Product feature-branch CI was not triggered | The workflow originally ran only for pushes to `main`; a push-trigger correction has been committed to `feat/auth-and-tenancy`. Run 52958786699 was in progress at the latest check; its conclusion is not known. |
| C-7 | M3 five-domain scope lag | Corrected in this documentation branch; AI engines now have a dedicated integration specification. |
| C-8 | Negative authorization tests are incomplete | Existing tests do not cover forged identity/role/organization claims or all owner lifecycle boundaries. |
| C-9 | Numeric policy thresholds are not approved | Upload ingestion and member-removal routes are not implemented. Proposed upload, retention, kill-switch and budget numbers are not customer commitments. |
| C-10 | Owner is denied by an admin-only member-list check | `apps/web/worker/tenant.ts` returns 403 unless `membership.role === "admin"`. Better Auth's documented default owner role has full organization control; the route must use explicit Owner/Admin/Member permissions, not literal admin equality. Add owner-specific tests and verify role values against the pinned package. |

### Product branch test/CI snapshot

- 11 test cases were declared across three product-branch test files at the inspected code head.
- The branch-specific workflow trigger has now been corrected. A CI run was queued/in progress; do not claim a pass until the final conclusion is available.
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

1. Fix Owner/Admin/Member permission handling and add owner-specific tests.
2. Finish M1 workspace integration and browser click-through.
3. Verify current feature-branch CI and local Worker-bound D1 migration.
4. Complete requirement-to-test traceability and reconcile test IDs.
5. Expand RoE and runner-security requirements before external-target execution.
6. Calibrate severity/confidence/evidence reporting after adjudicated results exist.
7. Add test-pack manifest provenance and engine adapter schema.
8. Update build trackers only from observed code, runtime and CI evidence.

This register is an audit and planning artifact. It does not itself implement or verify any control.
