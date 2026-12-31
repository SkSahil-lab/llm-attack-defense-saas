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

## M3 — Versioned five-domain attack and defense catalogue

Define the complete assessment catalogue and control-validation model before enabling active execution.

- Maintain versioned asset types, test packs, control definitions and framework mappings for Web, API, AI/Agent, Cloud/Infrastructure and Supply Chain/DevSecOps.
- Classify tests as attack, defense_control, paired_validation, regression or observation.
- Define stable attack-to-control relationships and explicitly record pairing gaps.
- Separate attack outcome, control outcome, detection outcome and test execution status.
- Include safe prerequisites, permissions, budgets, expected evidence, limitations and cleanup for every test.

Acceptance: catalogue IDs are stable and traceable; test and control coverage use separate denominators; no test is described as implemented or passed without execution evidence.

## M4 — Isolated runner and job orchestration

Build the security-critical execution boundary before integrating scanner engines or enabling customer assessments.

- Signed/authenticated job and result envelopes, expiry, nonce, replay protection and idempotency.
- Positive target allowlists, DNS/IP validation and redirect revalidation at connection time.
- Per-job identity and short-lived customer-approved credentials.
- Egress restrictions, resource/time/request/concurrency/token/spend budgets, cancellation and cleanup.
- Separate permissions for attack engines and read-only defense validators.
- Quarantine, validation, redaction and hash-based evidence promotion.

Acceptance: out-of-scope destinations are blocked; no runner can access control-plane secrets or another tenant's data; cancellation and budgets are enforced independently of the UI; evidence cannot bypass quarantine.

## M5 — Red Team attack assessment

Implement authorized, bounded attack tests across all five domains.

- Web and API authorization, session, injection, input-handling and business-logic tests.
- AI/agent prompt injection, RAG, sensitive-data, tool/MCP and excessive-agency tests.
- Cloud/IAM, storage, network and workload posture attack paths using approved read-only discovery and safe validation.
- Supply-chain, dependency, secret, CI/CD and artifact-integrity tests.
- Garak, Promptfoo and PyRIT adapters for the AI/agent domain after their release, dependency, license, telemetry and egress gates are verified.

Acceptance: every result is scoped, versioned, budgeted and reproducible; probabilistic tests preserve trial/model/evaluator provenance; backend effects are independently checked; no destructive or out-of-scope actions occur.

## M6 — Blue Team defense validation

Implement defensive-control assessment as a first-class capability across all five domains, not merely as a later runtime-guardrail integration.

- Web/API: validate server-side authorization, session controls, schema validation, rate limits, CSRF/origin protections, output encoding and audit coverage.
- AI/agent: validate document ACLs before context assembly, trusted identity boundaries, tool allowlists, argument validation, bounded actions, data policies and backend-side-effect controls.
- Cloud/infrastructure: validate least privilege, storage exposure controls, network boundaries, secrets handling, workload configuration and security telemetry.
- Supply chain/DevSecOps: validate dependency policies, secret scanning, CI least privilege, protected workflows, artifact provenance and SBOM controls.
- Use read-only configuration inspection, deterministic positive/negative tests, paired attack-resistance checks, benign detection canaries and regression tests.
- Record whether expected controls were effective, ineffective, partially effective, absent or not verified; do not infer effectiveness from a model refusal or a missing finding.

Acceptance: every claimed effective control has attributable evidence; attack and defense outcomes are reported separately; detection coverage and pairing gaps are visible; validators do not silently modify customer configuration.

## M7 — Correlation, findings, remediation and reporting

- Normalize attack and defense evidence into tenant-scoped findings and control observations.
- Correlate cross-domain paths while preserving source evidence, prerequisites, assumptions and confidence.
- Distinguish hypotheses, partially validated paths and confirmed paths.
- Track remediation ownership, status, retest history and before/after comparisons.
- Produce customer reports with separate attack coverage, defense-control coverage, detection coverage, limitations and unresolved risks.

Acceptance: no severity inflation through correlation; retests are reproducible; evidence access is tenant-authorized; reports do not imply certification or complete coverage.

## M8 — TRACEVEIL security validation and release readiness

Assess TRACEVEIL itself across all five domains, including tenant isolation, runner isolation, evidence access, supply chain, cloud configuration, audit integrity, recovery, deletion and operational controls.

Acceptance: release-blocking findings are resolved or explicitly risk-accepted; independent tests support readiness decisions; deployment, incident and vulnerability-disclosure procedures are documented. No production readiness claim is based on UI quality or CI alone.

## M9 — Runtime protection (separate later workstream)

Evaluate prior VaultGate work and optional runtime guardrail technologies only after the assessment product is established. Define a separate deployment boundary, threat model, latency/privacy requirements, failure semantics and customer integration contract.

Acceptance: runtime protection is separately deployable or clearly isolated; fail-open/fail-closed behavior is explicit; latency, availability, privacy and bypass limitations are measured. No claim of eliminating prompt injection is made.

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
