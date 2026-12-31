# TRACEVEIL Roadmap and Acceptance Criteria

**Status:** Approved delivery direction. Dates are intentionally not committed.
**Hosting direction:** Cloudflare-first for the web application and suitable control-plane services; isolated assessment execution is a separate workload.

## M0 — Product definition, architecture and governance
**Status: Complete (documentation baseline).**

- [x] Product charter and scope documented.
- [x] System architecture documented, including assessment/runtime separation and runner boundaries.
- [x] Security requirements documented.
- [x] Assessment governance and Rules of Engagement documented.
- [x] Roadmap and architecture decisions documented.
- [x] M1 premium UI/UX direction and implementation specification added as build preparation.
- [x] M1 security test matrix and acceptance criteria documented.

**Verification:** All required M0 documents were fetched successfully from `phase3-rebuild` on 2026-12-30. M0 completion means the planning and governance baseline is documented; it does not mean the application or infrastructure has been implemented.

Acceptance: product vs. development-workstream distinction is clear; assessment is first and runtime protection is separate; two-tenant target is defined; hosting and runner boundaries are documented; authorization, evidence handling and safety requirements are explicit; no unbuilt component is claimed to exist.

## M1 — Premium two-tenant AI SaaS assessment target

Build a real, usable AI SaaS application that TRACEVEIL can assess. This is not a static mockup.

### Product experience
- Cohesive premium design system with clear typography, generous spacing, purposeful hierarchy and restrained color.
- Responsive desktop, tablet and mobile layouts.
- Public product/marketing entry, sign-in, onboarding and organization setup.
- Organization workspace with overview, people/roles, documents, AI assistant, activity/audit history and settings.
- Meaningful loading, empty, success, validation, permission-denied and error states.
- Accessible keyboard navigation, focus states, contrast and form labels.

### Real application behavior
- Alpha and Beta organizations with separate admin and employee accounts.
- Authentication, session lifecycle and server-side role/tenant authorization.
- Persistent organization-scoped records and private document uploads.
- RAG retrieval with document-level authorization before context assembly.
- One controlled tool with allowlisted operations, validated arguments and explicit authorization.
- Audit events for login, document access, retrieval, tool execution and administrative changes.
- Synthetic seed data and reproducible test accounts.

### Hosting direction
- React + TypeScript frontend served through Cloudflare.
- Workers API using TypeScript/Hono or equivalent.
- D1 for relational metadata and R2 for private files, subject to schema and quota validation.
- Model provider abstraction; Workers AI optional after quota/quality checks, local Ollama supported for development.
- Vector store behind an interface; Vectorize is optional until account eligibility and limits are verified.

### M1 acceptance
- Alpha cannot read or modify Beta data through UI, direct API, guessed IDs, file URLs or retrieval.
- Employees cannot perform administrator-only operations.
- Unauthorized documents never enter model context.
- Tool execution is checked against the authenticated user's organization and permissions.
- Audit records are created for security-relevant operations and cannot be silently altered by ordinary users.
- Automated tests cover positive and negative authorization paths.
- The application runs end-to-end with persistent data; critical flows are not mocked.
- UI quality is reviewed across responsive breakpoints and all important states.
- No paid resource is enabled without explicit approval.

## M2 — TRACEVEIL platform foundation

Build TRACEVEIL's own customer portal: organizations, users, roles, projects, target inventory, authorization/scope configuration, assessment requests, job status, audit events, quotas and usage visibility.

Acceptance: every organization-owned resource has server-enforced tenant authorization; scope and explicit approval are required before a job can be queued; no scan can run from a browser-only flag.

## M3 — Assessment engine

Build versioned test-pack interfaces and the five-domain assessment catalogue. For AI/agent assessment, integrate the approved initial candidates **Garak**, **Promptfoo** and **PyRIT** through TRACEVEIL-owned adapters. The primary target is a customer-owned remote AI application or explicitly authorized remote endpoint; local model inference on a developer laptop is not required and is excluded from product acceptance.

Run scanner engines only in a separately isolated runner. Cloudflare Workers remain the control plane. M3 must include provider-neutral endpoint adapters, customer credential brokering, version/ruleset provenance, native-output normalization, safe execution profiles, request/token/USD budgets and evidence quarantine. Specialist tools such as DeepTeam and Giskard remain optional candidates pending compatibility, privacy and license review.

Acceptance: tests declare prerequisites, scope, actions, budgets and evidence; deterministic and probabilistic results are reported separately; AI trials record model/configuration and numerator/denominator; backend side effects are independently checked where applicable; engine/license/dependency versions are recorded; coverage claims map only to implemented tests and limitations. See [Assessment Engine Integration Specification](ASSESSMENT_ENGINE_INTEGRATION_SPEC.md).

## M4 — Blue-team validation and regression

Build defensive-control checks, before/after comparison, regression test selection, false-positive/false-negative tracking and remediation verification.

Acceptance: a model refusal alone never proves a security boundary; authorization and data access are independently checked; fixes can be retested repeatably.

## M5 — Isolated runner and orchestration

Build job lifecycle, disposable isolated runner, target allowlists and egress controls, resource/time/concurrency/request budgets, cancellation, cleanup and authenticated job/result exchange. Design a customer-controlled private runner later.

Acceptance: runner cannot access unrelated tenant data or control-plane secrets; out-of-scope destinations are blocked; budgets terminate jobs; cancellation and cleanup are verified.

## M6 — Findings, evidence and reporting

Build finding lifecycle, severity rationale, redacted evidence, remediation guidance, retest history and customer report export.

Acceptance: findings include reproducible steps, impact, confidence and limitations; evidence is tenant-scoped and access-controlled; reports do not overstate coverage or guarantees.

## M7 — Runtime protection

Define integration contract and threat model; review prior VaultGate code/architecture; prototype request/response inspection, policy enforcement, tool-call policy hooks and security-event monitoring.

Acceptance: runtime protection is separately deployable or clearly isolated; fail-open/fail-closed behavior is explicit; latency, availability, privacy and bypass limitations are measured. No claim of eliminating prompt injection is made.

## M8 — Product security and readiness

Build platform penetration testing/security review, CI security gates, dependency/secret scanning, backup/recovery and incident procedures, customer data retention/deletion controls, operational monitoring and vulnerability disclosure process.

Acceptance: release-blocking findings are resolved or explicitly risk-accepted; tenant isolation, runner isolation and evidence access are independently tested; deployment and incident procedures are documented; production readiness is supported by evidence, not appearance or feature count.

## Priority and release gates

- Do not skip authorization, tenant isolation or data protection to add visual features.
- Do not start customer assessments until scope enforcement, runner isolation and evidence protections exist.
- Do not incur paid infrastructure costs without explicit approval.
- Treat Free-tier quotas as bounded development capacity, not an availability or scale guarantee.
- Do not publish or merge this branch into `main` without separate approval.

## Approved scope expansion — five-domain assessment engine

**Owner approval:** 2026-12-31. This expands the official product scope; it does not mark the engines implemented.

M3 must build versioned test packs and asset models for:
- Web application security mapped to OWASP Top 10:2025, ASVS and WSTG.
- API security mapped to the current OWASP API Security Top 10.
- AI/LLM/agent security mapped to the current OWASP GenAI Security Project and relevant MITRE ATLAS techniques.
- Cloud and infrastructure configuration, identity, storage and network exposure.
- Software supply chain, dependencies, secrets, CI/CD, build artifacts and provenance.

Every test must declare domain, asset type, prerequisites, permitted actions, safety budget, expected evidence, framework mapping and limitations. Automated static/configuration checks, active tests and probabilistic model evaluations must be distinguishable. Framework coverage is calculated only from implemented and evidenced tests.

M4 adds blue-team validation, before/after comparison, regression selection, false-positive/false-negative tracking, remediation verification and cross-domain attack-path correlation. Correlation must preserve evidence provenance and assumptions; inferred chains must not be presented as confirmed exploits; severity must not be mechanically inflated by chaining.

M8 must assess TRACEVEIL itself across web, API, AI/agent, cloud and supply-chain domains before production readiness.
