# TRACEVEIL Phase 3 Documentation Reconciliation Register

**Purpose:** Track findings from the read-only Gemini review and the subsequent cross-check against the active TRACEVEIL product branch.  
**Status:** Audit reconciliation in progress; this register records verified repository observations separately from proposed policy.  
**Reviewed:** 2026-12-31

## 1. Source-of-truth boundaries

- `SkSahil-lab/traceveil` is the actual product repository.
- `SkSahil-lab/traceveil` branch `feat/auth-and-tenancy` is the active M1 implementation candidate; it has not been merged into `main`.
- `SkSahil-lab/llm-attack-defense-saas` branch `phase3-rebuild` is the Phase 3 specification and development workstream.
- This repository's historical `main` branch is not the current rebuild baseline.
- No application source is copied into the specification repository. Phase 3 docs describe the product and point to its implementation repository/branch.

## 2. Gemini findings cross-checked against the product branch

The following checks distinguish the Phase 3 specification repository's own `phase3-rebuild` code from the separate product repository's `feat/auth-and-tenancy` branch (head `b49de338c218ad9390c5515177365ecb5303f39a`). Both inspections were read-only. The product branch is ahead of the scaffold copied into the product repository's `main`; it must not be conflated with the Phase 3 branch.

| Gemini item | Cross-check result | Documentation action / remaining gate |
|---|---|---|
| C-1 — local D1 binding contradiction | **Confirmed in both inspected rebuild lines.** `apps/web/wrangler.jsonc` in Phase 3 `phase3-rebuild` and product `feat/auth-and-tenancy` declares a local-only D1 binding named `DB` with a placeholder ID. It does not prove a remote D1 resource exists. | Reconcile stale Phase 3 statements. Keep remote D1 creation separately approval-gated. Verify local Worker-bound migration execution before claiming runtime completion. |
| C-2 — Better Auth schema/migration status | **Partially resolved.** Both inspected rebuild lines contain `apps/web/db/migrations/auth/0000_better-auth-initial.sql`, Better Auth `1.7.32`, `@better-auth/drizzle-adapter`, `drizzle-kit` and `drizzle-orm`. | Update schema-generation/migration documentation to distinguish generated and committed SQL from successfully applied local D1 migration. Confirm Drizzle migration journal/config and actual apply result. Do not describe migration application as complete without runtime evidence. |
| C-3 — incompatible role taxonomies | **Confirmed.** Phase 3 docs use Administrator/Employee, Owner/Admin/Member and platform-level roles. Both auth configurations enable the Organization plugin without custom role definitions. The product feature branch's tenant code checks the literal `admin` role; the migration defaults membership to `member`. The Phase 3 branch does not yet contain that tenant route implementation. | Adopt Owner/Admin/Member as the target-tenant vocabulary in the product specification, but do not claim all three are fully implemented. Define the platform operator roles separately. Verify Better Auth's exact owner semantics and define application permission policy before adding mutation routes. |
| C-4 — stale implementation-status headers | **Confirmed.** The Phase 3 branch contains a guarded Better Auth handler and scaffolded preview UI. The product feature branch additionally contains a sign-in/sign-out UI wrapper and read-only organization/member routes. The workspace UI in `apps/web/src/App.tsx` still contains static Alpha/Beta preview switching and preview-account content. | Update status docs to describe a scaffold with partial auth/tenant API behavior; do not call the full M1 target complete. The workspace UI/data integration and browser click-through remain outstanding. |
| C-5 — repository layout and auth tooling | **Confirmed.** Runtime files are under `apps/web/worker/`; auth migration is under `apps/web/db/migrations/auth/`; Better Auth is pinned to `1.7.32`; Drizzle adapter/tooling is present in both inspected rebuild lines. | Correct stale proposed paths and Kysely wording where they describe the active implementation. Keep historical research notes only when clearly labeled historical. |
| C-6 — test count/tracker formatting | **Partially resolved by source inspection.** Phase 3 `phase3-rebuild` contains four `index.test.ts` tests and three `auth.integration.test.ts` tests (7 declared test cases). Product `feat/auth-and-tenancy` adds four `tenant.test.ts` tests (11 declared test cases total across the three files). | Do not say these 11 tests passed. GitHub Actions query for the feature branch returned zero workflow runs at review time. Run CI on the feature branch and record actual results; repair tracker table formatting and reconcile old test counts. |
| C-7 — M3 five-domain scope lag | **Confirmed and corrected on this documentation branch.** | M3 now references the five-domain catalogue and the approved Garak/Promptfoo/PyRIT integration direction. |
| C-8 — missing negative authorization tests | **Confirmed gap.** Existing tenant tests cover unauthenticated access, tenant listing and admin/member list boundaries. They do not implement forged JSON identity/role/organization claims or owner-transfer/organization-deletion mutation tests. Those mutation routes are not present in the inspected worker code. | Add explicit tests when the relevant routes/actions exist. Keep them planned, not passed. Test both response and no-side-effect/database state. |
| C-9 — undefined policy and numeric thresholds | **Confirmed gap.** Upload ingestion is not implemented in the inspected feature branch; no product-level upload cap/MIME policy is established by the inspected code. Admin removal policy is not implemented as a mutation route. | Define limits before ingestion implementation. Do not silently turn Gemini's proposed 10 MB limit or role-removal rule into a product promise. |

### Test and CI status snapshot

At the inspected feature-branch head:
- 11 test cases are declared across three test files.
- No GitHub Actions workflow run was returned for `feat/auth-and-tenancy` at review time.
- A previous local test report is not a substitute for a branch CI result.
- No browser click-through was established by this repository inspection.
- No production deployment or remote D1 resource was verified.

## 3. Gemini proposals accepted as design work, not implementation claims

The following proposals are useful and should be incorporated into the appropriate normative documents after detailed review:

1. Stable requirement IDs in `SECURITY_REQUIREMENTS.md`, with requirement → control → test → evidence → acceptance traceability.
2. A two-plane role model: platform operator roles are distinct from customer organization roles.
3. Fail-closed engagement authorization and exact positive target allowlists.
4. Read-only, short-lived/federated cloud access and read-only source-repository access as defaults.
5. Explicit prohibitions on destructive testing, persistence, uncontrolled load and unintended third-party side effects.
6. DNS-pinned egress validation, redirect revalidation and protection against private-address/metadata SSRF.
7. Signed runner job/result envelopes, expiry, nonces and replay protection.
8. Atomic per-run/per-tenant/global request, token and spend budgets.
9. Evidence quarantine followed by deterministic redaction, validation and hashing before tenant promotion.
10. Append-only audit integrity and independent verification.
11. Independent severity, confidence and evidence-quality dimensions.
12. Explicit assessment outcome states: `tested`, `passed`, `failed`, `blocked`, `not_applicable`, `not_assessed`.
13. Versioned framework/ruleset provenance, including `framework_version` and `ruleset_hash`.
14. Dedicated tests for authorization, runner protocol, data purge and audit-chain integrity.

These remain requirements/design work until code and tests exist.

## 4. Proposals requiring product-owner approval before becoming customer commitments

The following exact values or commercial/operational promises are **not approved by this register**:

- Raw runner-log retention of 7 days, Standard evidence retention of 90 days, Enterprise evidence retention of 365 days, and 72-hour cryptographic purge.
- A 60-second kill-switch service objective.
- A 10 MB upload limit and exact MIME allowlist.
- A specific per-run token/USD budget, RPS, concurrency or request count.
- A specific hosted runner provider or dedicated egress IP strategy.
- Enterprise data residency, customer-managed encryption keys or regional guarantees.
- Whether any production active testing is permitted before the full safety/readiness gates.
- Whether time-bounded static cloud keys are ever allowed as an exception to federated credentials.
- A final CVSS v4.0 / v3.1 reporting policy and the numeric calibration of TRACEVEIL confidence thresholds.

Design for safe defaults, but do not publish unimplemented SLAs or unverified guarantees.

## 5. Technical cautions on the proposed test catalogue and rubric

- Gemini's 27 test cases are useful candidate specifications, but their IDs must be reconciled with the existing Phase 3 catalogue before adoption; avoid duplicate IDs and silently changing denominators.
- Any test that creates state must be restricted to an approved sandbox with synthetic identities/canaries, read-back verification and cleanup.
- SSRF validation must happen at connection time and on every redirect, not only by string-matching a submitted URL. Never attempt to retrieve real cloud credentials or local sensitive files.
- Probabilistic AI tests must record trials and configuration. A five-trial sample is a repeatability signal, not a statistical guarantee.
- A model refusal is not proof of secure backend authorization. Verify retrieval logs, tool gateway decisions and side-effect sinks.
- A CVSS base score is not suitable for every behavioral AI observation. Use a separate qualitative impact rationale where CVSS is not applicable.
- Confidence bands require calibration against actual outcomes before being treated as statistically meaningful.
- Attack-path confidence must preserve edge provenance and must not promote an unverified path to confirmed.

## 6. Prioritized documentation and engineering follow-up

1. Reconcile all stale M1 status statements against the latest product branch and actual CI evidence.
2. Standardize target-tenant role terminology and separately define platform roles.
3. Add stable requirement IDs and complete the requirement-to-test traceability matrix.
4. Reconcile existing test catalogue IDs with the proposed 27 cases; add missing M1 negative tests.
5. Expand RoE and runner-security requirements before external-target execution.
6. Define severity/confidence/evidence rubric and mark calibration status.
7. Add test-pack manifest provenance and engine adapter schema.
8. Update the build tracker only from observed commit/CI/runtime evidence.

This register is an audit and planning artifact. It does not itself implement or verify any control.
