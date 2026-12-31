# M1 Build Tracker — Two-Tenant AI SaaS Target

**Baseline branch:** `phase3-rebuild`  
**Current continuation branch:** `feat/phase3-attack-defense`  
**Status:** M0 documentation complete; M1 target scaffold and Better Auth runtime foundation exist; full target workflows and tenant authorization remain incomplete. The Phase 3 core now has an engine-neutral contract/catalogue package, a loopback-only synthetic target and a deterministic adapter for six attack/defense test IDs. CI run 52977703847 passed 7 Worker tests, 52 core contract/adapter/job-envelope/job-executor tests, 14 lab-target tests, type-check, disposable local D1 migration, production build and four Docker-sandbox job modes. These are synthetic fixture checks, not third-party engine runs or production-isolation verification.  
**Hosting direction:** Cloudflare-first.  
**Rule:** Do not create billable Cloudflare resources, deploy publicly, or enable paid services without explicit owner approval.

This tracker is the execution record for M1. Update each item only after the relevant work exists and has been checked.

**Scope clarification:** M1 in this repository is the controlled two-tenant assessment target used to validate the Phase 3 attack-and-defense core. It is not the commercial TRACEVEIL SaaS portal. SaaS productization is a later milestone in the separate `SkSahil-lab/traceveil` repository after the core passes its controlled-target gates.

## Current repository state

- Product, architecture, governance, UI/UX and security-test documentation are present under `docs/traceveil/`.
- The repository still contains the earlier Phase 3 learning/stage material.
- M1 web application shell, Worker health endpoint and guarded Better Auth handler are present under `apps/web/`; current screens are explicitly non-persistent previews.
- The engine-neutral `@traceveil/assessment-core` package validates test manifests, independent result dimensions, attack/control pairings and five-domain catalogue coverage. The initial catalogue now contains six attack/defense pairs across five domains; the package also contains a tenant-bound signed job-envelope validator and an in-process synthetic job executor with in-memory replay protection for tests; `apps/runner` wraps it in a loopback-only Docker sandbox for synthetic-only execution.
- Its synthetic adapter executes six deterministic test IDs for RAG ACL, API BOLA and agent tool authorization against `apps/lab-target`; it rejects non-loopback targets and returns normalized results/evidence references.
- `apps/lab-target/` is a separate loopback-only synthetic fixture with secure and opt-in vulnerable RAG, API object-access and mock-tool modes. The complete workspace passed CI run 52974463479.
- Product repository branch `feat/auth-and-tenancy` remains separate; its CI runs 52958786699 and 52958885122 passed at those commits. Those results do not prove full M1 acceptance or browser click-through.
- A reviewed Better Auth migration is committed and SQLite-validated. CI run 52973103641 applied the migration to disposable local D1 successfully; this is not a claim that the owner's local database or any remote D1 resource was changed. No remote D1 resource exists. The separate product feature branch adds Better Auth sign-in/session handling and read-only `/api/orgs` and member-list routes, with a React AuthGate. Its `App.tsx` workspace remains a static preview, the member-list route currently checks only the literal `admin` role (owner handling needs correction), and full tenant-scoped resources, R2, document ingestion, RAG, tools, audit history and assessment engines remain unimplemented.
- The Cloudflare account exists according to the project owner, originally created during VaultGate work. Its current resources, plan, account ID and permissions have not been inspected from this project.

## M0 — Documentation baseline

<details>
<summary>Verified complete — all M0 deliverables checked</summary>

- [x] Product charter and scope.
- [x] System architecture and assessment/runtime separation.
- [x] Security requirements.
- [x] Governance and Rules of Engagement.
- [x] Roadmap and architecture decisions.
- [x] M1 UI/UX design direction and implementation specification.
- [x] M1 security test matrix.

Each listed document was fetched successfully from the `phase3-rebuild` branch on 2026-12-30. This verifies document presence and the stated planning baseline; it does not claim that M1 code, Cloudflare infrastructure or a deployed application exists.

</details>

## Build sequence

### M1.0 — Repository and local development foundation
- [x] Confirm work is isolated to `phase3-rebuild`; preserve all existing stage material.
- [x] Establish the application workspace layout from `M1_IMPLEMENTATION_SPEC.md` (`apps/web`, `packages/*` workspace slots and documentation).
- [x] Pin Node.js 26 LTS and npm 12.2.3; pin the initial React/Vite/Cloudflare toolchain versions.
- [ ] Complete formatting, linting, type-checking and test commands (format/type-check/build/test scripts and four deterministic Worker tests now exist; linting and executed verification remain outstanding).
- [x] Add safe environment-variable examples; ignore real credentials and local Cloudflare state.
- [x] Add a local development guide that does not require Cloudflare credentials for UI work.
- [ ] Verify clean install and formatting/lint checks in a reproducible environment.
- [x] GitHub CI run 52905219990 passed dependency install, type-check, four Worker tests and production build.

**Exit gate:** A clean checkout can install dependencies and run the empty application locally without production secrets.

### M1.1 — Premium interface foundation
- [x] Build responsive app shell, primary navigation, visual organization switcher and account menu.
- [ ] Consolidate typography, spacing, surface, border, focus and semantic status tokens into a documented token layer.
- [ ] Complete reusable accessible form, button, dialog, table, empty-state and notification components (initial button, status, page-heading, empty-state and notice primitives exist).
- [x] Implement sign-in, onboarding and organization workspace screens as clearly labelled non-persistent UI previews; authentication and persistence are not connected.
- [ ] Implement and verify loading, empty, error, denied and success states for real API responses.
- [ ] Review wide desktop, laptop, tablet and narrow mobile layouts.

**Exit gate:** The interface is coherent and usable at all target widths; no fabricated metrics or activity are shown.

### M1.2 — Identity and tenant foundation
- [x] Select Better Auth 1.7.32 with native D1 adapter and Organization plugin; record schema and migration strategy.
- [x] Define server-side identity, membership, role and resource-scope invariants and the initial role/action matrix.
- [x] Install and pin Better Auth 1.7.32 in the application.
- [x] Generate and review the Better Auth core and Organization plugin SQLite schema/migration (CI run 52908601540; isolated SQLite 3.46.1 validation passed).
- [ ] Create application-owned schema/migrations for tenant resources.
- [ ] Implement server-side session resolution, organization membership and permission helpers.
- [ ] Seed isolated Alpha and Beta test organizations and test identities in local test setup only.
- [ ] Add automated negative tests for cross-tenant access, role escalation and unauthorized side effects.

**Exit gate:** Direct API requests cannot bypass tenant or role checks; tests assert absence of unauthorized side effects.

### M1.3 — Documents and private object storage
- [ ] Create private R2 bucket configuration only after account/resource review.
- [ ] Implement server-generated object keys and bounded upload validation.
- [ ] Add document metadata and lifecycle states in D1.
- [ ] Implement authenticated upload, completion, read and delete flows.
- [ ] Add tenant-scoped object access tests.

**Exit gate:** No public bucket access; Alpha cannot read, overwrite or delete Beta objects.

### M1.4 — Assistant and retrieval
- [ ] Implement a provider-neutral model interface.
- [ ] Keep provider credentials server-side and enforce per-organization usage budgets.
- [ ] Implement bounded document text extraction and chunk metadata.
- [ ] Add a replaceable vector-search adapter; do not assume Vectorize Free eligibility.
- [ ] Re-check authoritative document permissions before context assembly.
- [ ] Record minimized retrieval and model audit metadata.
- [ ] Add tests proving unauthorized chunks never enter model context.

**Exit gate:** Retrieval authorization is enforced independently of vector-store filtering.

### M1.5 — Controlled tool and audit history
- [ ] Implement one bounded in-organization task/reminder action.
- [ ] Validate model-proposed arguments against a strict schema.
- [ ] Preview the action and require explicit user confirmation.
- [ ] Re-check permissions at execution time.
- [ ] Persist the action and append an audit event.
- [ ] Add tests for forged identity, cross-tenant targets and stale confirmation.

**Exit gate:** Model output cannot grant itself authority or cause an unapproved side effect.

### M1.6 — Acceptance and security review
- [ ] Run the full M1 security matrix against the implemented build.
- [ ] Run lint, type-check, unit, API and end-to-end tests.
- [ ] Review accessibility and responsive behavior.
- [ ] Review secrets, dependencies, logging and error responses.
- [ ] Record commit SHA, environment, test versions and actual outcomes.
- [ ] Document unresolved risks and limitations.

**Exit gate:** M1 is accepted only on evidence. A polished interface alone is not completion.

## Cloudflare account and permission boundary

The owner has an existing Cloudflare account from VaultGate. Before connecting or provisioning anything for this project:

1. Inspect the existing account's plan and current Workers, D1, R2, Queues, Vectorize and domain resources.
2. Identify any VaultGate resources that must remain untouched.
3. Confirm the account supports the required free-tier services and quotas.
4. Use a separate TRACEVEIL project naming convention and separate resources.
5. Use least-privilege access; do not request or store the owner's password or global API token.
6. Do not enable billing, upgrade plans, register domains, create paid resources or deploy publicly without explicit approval.

For local development, the owner may later need to run the Cloudflare CLI login flow on their own machine. The owner should authenticate directly in the browser/terminal and must never paste API tokens, passwords or secret values into chat. If an interactive account action is required, ask for it at that point rather than blocking local UI and API development now.

## Owner input currently required

**None.** The existing Cloudflare account is sufficient context for planning. Account inspection and any local authentication step will be requested only when implementation reaches Cloudflare-specific integration or resource provisioning.

## Progress log

| Date | Update | Evidence |
|---|---|---|
| 2026-12-30 | M0 documentation baseline and M1 design/specification verified on `phase3-rebuild`. | Architecture, implementation spec, UI/UX system, security matrix and roadmap files. |
| 2026-12-30 | M1.0 foundation scaffold committed: npm workspace, React/Vite app shell, Cloudflare Worker health route, environment hygiene and local setup guide. | `apps/web/`, root toolchain files and `docs/traceveil/LOCAL_DEVELOPMENT.md`. |
| 2026-12-30 | Added a branch-scoped CI workflow for type-check and production-build validation. CI run 52816574459 failed at production build after dependency installation, type-check and four unit tests passed. The Cloudflare Vite v2 config issue was fixed; CI run 52905219990 then passed all eight steps, including production build. | `.github/workflows/traceveil-ci.yml`; [initial failure](https://github.com/SkSahil-lab/llm-attack-defense-saas/actions/runs/52816574459); [verified passing run](https://github.com/SkSahil-lab/llm-attack-defense-saas/actions/runs/52905219990). |
| 2026-12-30 | Started M1.1 with a responsive workspace shell, Alpha/Beta visual context switcher, primary navigation, honest setup states and empty states. | `apps/web/src/App.tsx` and `apps/web/src/styles.css`; all unfinished capabilities are visibly labelled as preview/in progress. |
| 2026-12-30 | Expanded M1.1 UI preview to include onboarding, sign-in, assistant, documents, roles, activity and settings screens; added reusable UI primitives and actionable navigation. | `apps/web/src/App.tsx`, `apps/web/src/components/ui.tsx` and `apps/web/src/styles.css`; all server-dependent controls remain disabled or labelled preview-only. |
| 2026-12-30 | Aligned Cloudflare Vite plugin with current Vite 8 integration guidance and pinned CI to Node 26.13.1/npm 12.2.3. | `apps/web/package.json`, `.github/workflows/traceveil-ci.yml`; official Cloudflare docs and package release records reviewed. |
| 2026-12-30 | Added a Vitest test runner and three initial deterministic Worker endpoint tests; CI now runs unit tests before the production build. | `apps/web/vitest.config.ts`, `apps/web/worker/index.test.ts`, root and app package scripts; tests are committed but not yet confirmed passing in CI. |
| 2026-12-31 | Pinned Better Auth 1.7.32; added a guarded Worker auth handler, React auth client scaffold, disabled public sign-up, configured Cloudflare client-IP extraction and added a fail-closed missing-configuration test. No D1 schema or working sign-in lifecycle yet. | `apps/web/worker/auth.ts`, `apps/web/worker/index.ts`, `apps/web/src/lib/auth-client.ts`, `apps/web/worker/index.test.ts`, `docs/traceveil/M1_AUTH_RUNTIME.md`. |
| 2026-12-31 | Verified the Better Auth 1.7.32 CLI's no-database Drizzle/SQLite schema-generation path from the version-tagged CLI source. Documented a schema-only config and reviewed-migration workflow; no guessed SQL or unverified migration was committed. | `docs/traceveil/M1_AUTH_RUNTIME.md`; official CLI docs and Better Auth v1.7.32 source. |
| 2026-12-31 | Fixed the Cloudflare Vite v2 config transition by adding `cloudflare.config.ts`, pinning `cf` 1.4.0 and ignoring generated `.cloudflare/` output. CI run 52905219990 passed all eight steps, including production build. | `apps/web/cloudflare.config.ts`, `apps/web/package.json`, `.gitignore`; [run 52905219990](https://github.com/SkSahil-lab/llm-attack-defense-saas/actions/runs/52905219990). |
| 2026-12-31 | Added a schema-only Better Auth config, pinned standalone `auth@1.7.32`, Drizzle Kit/ORM development tools, schema and migration scripts, and CI artifact upload for generated output. The generator has not yet been run successfully or reviewed; no SQL migration is claimed complete. | `apps/web/worker/auth-schema.config.ts`, `apps/web/drizzle.config.ts`, `apps/web/package.json`, `.github/workflows/traceveil-ci.yml`. |
| 2026-12-31 | CI run 52908601540 (run #33) passed all 11 steps, including Better Auth schema generation, SQLite migration generation, artifact upload, type-check, unit tests and production build. Generated output was reviewed: seven core/Organization tables, expected indexes and foreign keys. The SQL passed isolated SQLite 3.46.1 execution, foreign-key check and organization-membership cascade test. The SQL migration and journal were committed; a local-only D1 binding and committed migration are present; no remote D1 resource was created. | [run #33](https://github.com/SkSahil-lab/llm-attack-defense-saas/actions/runs/52908601540); `apps/web/db/migrations/auth/0000_better-auth-initial.sql`. |
| 2026-12-31 | After committing the reviewed SQL migration and Drizzle journal, follow-up CI run 52909216593 (run #35) passed all 11 steps, including schema generation, migration generation, artifact upload, type-check, unit tests and production build. | [run #35](https://github.com/SkSahil-lab/llm-attack-defense-saas/actions/runs/52909216593); migration file verified on `phase3-rebuild`. |



## Parallel product-repository M1 candidate — status snapshot

**Source of truth for product code:** `SkSahil-lab/traceveil`, branch `feat/auth-and-tenancy`. This branch is six commits ahead of `main` and is not merged.

- [x] Better Auth 1.7.32 sign-in/sign-out API and React AuthGate scaffold added.
- [x] Public sign-up disabled; session is resolved server-side.
- [x] Read-only `/api/orgs` and organization member-list endpoints added.
- [x] Initial auth/tenant tests declared (11 tests across three files).
- [x] Feature-branch CI trigger corrected; runs 52958786699 and 52958885122 passed `npm ci`, typecheck, tests and build.
- [x] README now documents the true implementation status and Windows PowerShell local browser setup.
- [ ] Fix owner/admin/member authorization semantics. The current member-list route allows only literal `admin`; Better Auth has a distinct `owner` role.
- [ ] Replace the static Alpha/Beta switcher and preview identity in `App.tsx` with the authenticated user's server-returned organization and role.
- [ ] Add owner, forged identity/role, multiple-membership and no-side-effect authorization tests.
- [ ] Verify local Worker-bound D1 migrations and perform browser click-through.
- [ ] Implement persistent workspace records, documents, RAG, controlled tools and audit history.

**Hands-on status:** A local browser preview and sign-in experiment are now possible from this product branch after local D1 setup. It is not yet a complete interactive SaaS workspace. No Cloudflare remote resource or public deployment has been created.

## TRACEVEIL product scope — five-domain full-stack assessment

**Owner decision:** Approved 2026-12-31. This is a product-scope decision, not a claim that the engines exist.

- [x] Official scope expanded from AI-only assessment to full-stack application + AI security.
- [x] Five domains documented: web application, API, AI/agent, cloud/infrastructure and software supply chain/DevSecOps.
- [x] Framework mapping strategy documented: OWASP Top 10:2025, API Security Top 10, ASVS, WSTG, OWASP GenAI Security Project and MITRE ATT&CK/ATLAS where relevant.
- [x] Cross-domain attack-path correlation requirements documented, including evidence provenance and hypothesis-vs-validated distinction.
- [ ] Build and verify web application test packs.
- [ ] Build and verify API security test packs.
- [ ] Build and verify AI/agent test packs beyond the existing early lab work.
- [ ] Build and verify cloud/infrastructure assessment packs.
- [ ] Build and verify software-supply-chain/DevSecOps packs.
- [ ] Implement and validate attack-path correlation.
- [ ] Implement evidence-backed coverage calculations, remediation workflow and retesting.

**Next engineering gates:** (1) verify local Worker-bound D1 migration application; (2) run and record Better Auth session lifecycle tests; (3) complete server-side identity and tenant authorization with Alpha/Beta negative tests, including IAM-04/IAM-05; (4) reconcile the active product-repository feature branch and its CI status; (5) continue the five-domain and remote AI-engine integration specifications. No remote Cloudflare resource creation, paid service activation or public deployment is authorized by this scope decision.

