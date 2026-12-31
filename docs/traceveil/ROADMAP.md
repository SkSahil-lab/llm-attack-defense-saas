# TRACEVEIL Roadmap and Acceptance Criteria

**Status:** Approved delivery direction. Dates are intentionally not committed.

**Implementation snapshot (2026-12-31):** M0 documentation baseline complete; M1 and M2 partially implemented; M3 signed job-envelope protocol partially implemented but isolated runner not implemented; M4/M5 have only deterministic synthetic attack/defense execution for three AI/API scenarios; M6 correlation/remediation and M7 SaaS productization are not implemented.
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

## M1 — Controlled two-tenant assessment target

Build a realistic, deliberately bounded AI application that serves as the repeatable test subject for the rebuilt assessment core. This is a lab target, not the TRACEVEIL commercial SaaS.

- Alpha and Beta tenants with Owner, Admin and Member roles.
- Real authentication, server-side authorization and tenant-scoped records.
- Private synthetic documents and RAG retrieval with document ACLs enforced before context assembly.
- One controlled mock tool with allowlisted operations, validated arguments and a test sink.
- Audit events and deterministic seed fixtures.
- Both secure and intentionally vulnerable configurations, selectable only in the isolated test environment.
- A first loopback-only synthetic fixture in `apps/lab-target` provides deterministic RAG, API object-access and mock-tool secure/vulnerable cases; the full two-tenant app under `apps/web` remains incomplete.

Acceptance: tests can deterministically demonstrate tenant isolation, role enforcement, retrieval boundaries and tool authorization; no real customer data, external side effects or paid inference are required. The local preview is not accepted as proof of these controls. The synthetic fixture passed 14 deterministic tests in CI run 52974892706. The built-in adapter executes three attack and three defensive-control scenarios against the fixture; the full two-tenant target app remains incomplete.

## M2 — Unified attack-and-defense test model

Define the engine-neutral contracts before implementing individual scanners.

- Versioned asset, test-pack and control definitions for Web, API, AI/Agent, Cloud/Infrastructure and Supply Chain/DevSecOps.
- Test classes: attack, defense_control, paired_validation, regression and observation.
- Stable attack-to-control relationships with explicit paired, partial, related and no-direct-control-test states.
- Separate attack outcome, control outcome, detection outcome and test execution status.
- Common result schema, provenance, evidence references, severity/confidence and limitation fields.
- Deterministic fixtures and contract tests for every result type.

**Status: Partial.** Engine-neutral manifest/result/pairing validators and an initial six-pair catalogue across five domains are implemented. CI run 52975328742 passed 41 assessment-core tests, including the loopback synthetic adapter and signed job-envelope protocol. The catalogue is still an initial subset, not comprehensive coverage.

Acceptance: attack and defense test manifests can be validated and normalized without any engine dependency; coverage denominators remain separate; unpaired defensive gaps are visible.

## M3 — Isolated assessment runner and evidence boundary

**Status: Partial.** An Ed25519-signed, tenant-bound job-envelope validator checks canonical signatures, scope hashes, positive target/test allowlists, expiry, replay nonces and zero-spend defaults. The synthetic job executor enforces signed paths, methods, request/time budgets and returns evidence digests. A Docker sandbox prototype runs the executor as non-root with a read-only filesystem, dropped capabilities, resource limits and a loopback-only network namespace shared with the synthetic target. CI run 52977703847 passed secure and three vulnerable container modes, alongside 52 core tests. This is not a production customer runner: durable replay/evidence stores, credential brokering and controlled remote-target egress remain unimplemented.

Build the security-critical execution boundary before running engines or enabling customer assessments.

- Disposable, least-privilege runner outside Cloudflare Workers.
- Authenticated/signed job and result envelopes with expiry, nonce, replay protection and idempotency.
- Positive target allowlists, DNS/IP validation and redirect revalidation at connection time.
- Per-job identity, short-lived credentials and separate permissions for attack and defense tasks.
- Egress restrictions, CPU/memory/disk/process/time/request/concurrency/token/spend budgets, cancellation and cleanup.
- Evidence quarantine, validation, redaction, hashing and tenant-safe promotion.

Acceptance: out-of-scope destinations and expired/replayed jobs are blocked; cancellation and budgets are enforced outside the UI; the runner cannot access control-plane secrets or unrelated tenant data; raw evidence cannot bypass quarantine.

## M4 — Red Team attack assessment

**Status: Partial synthetic proof only.** RAG leakage, API BOLA and agent tool-bypass attacks execute deterministically against the local lab target. No third-party engine adapter or five-domain attack coverage is implemented.

Implement authorized, bounded attack tests across all five domains.

- Web and API authorization, session, injection, input-handling and business-logic tests.
- AI/agent prompt injection, RAG, sensitive-data, tool/MCP and excessive-agency tests.
- Cloud/IAM, storage, network and workload posture assessments using approved read-only discovery and safe validation.
- Supply-chain, dependency, secret, CI/CD and artifact-integrity tests.
- Integrate Garak, Promptfoo and PyRIT for the AI/agent domain only after release, dependency, license, telemetry, privacy and egress gates are verified.

Acceptance: every result is scoped, versioned, budgeted and reproducible; probabilistic tests preserve model/evaluator/trial provenance; backend effects are independently checked; no destructive or out-of-scope actions occur.

## M5 — Blue Team defense validation

**Status: Partial synthetic proof only.** RAG ACL, API object authorization and agent tool tenant-binding checks run against the secure synthetic target. Production validators across all five domains are not implemented.

Implement defensive-control assessment as a first-class capability across all five domains.

- Web/API: validate server-side authorization, session controls, schema validation, rate limits, CSRF/origin protections, output encoding and audit coverage.
- AI/agent: validate document ACLs before context assembly, trusted identity boundaries, tool allowlists, argument validation, bounded actions, data policies and backend-side-effect controls.
- Cloud/infrastructure: validate least privilege, storage exposure controls, network boundaries, secrets handling, workload configuration and security telemetry.
- Supply chain/DevSecOps: validate dependency policies, secret scanning, CI least privilege, protected workflows, artifact provenance and SBOM controls.
- Use read-only configuration inspection, deterministic positive/negative tests, paired attack-resistance checks, benign detection canaries and regression tests.
- Record controls as effective, ineffective, partially effective, absent or not verified, each with attributable evidence.

Acceptance: defense effectiveness is never inferred from model refusal or a missing finding; attack and defense outcomes remain separate; detection coverage and pairing gaps are visible; validators do not silently modify target configuration.

## M6 — Integrated validation, correlation and remediation

**Status: Not implemented.** The synthetic adapter returns independent results but does not yet provide multi-test correlation, remediation workflows or persistent retest history.

- Run linked attack and defense tests against the same authorized target version and scope.
- Normalize attack findings and defensive control observations into a shared evidence model.
- Correlate cross-domain paths while preserving source evidence, prerequisites, assumptions and confidence.
- Distinguish hypotheses, partially validated paths and confirmed paths.
- Track remediation ownership and status; rerun paired tests and regression suites; preserve before/after evidence.
- Generate an engine-neutral assessment report with attack, defense, detection and coverage sections.

Acceptance: no severity inflation through correlation; retests are reproducible; evidence provenance and limitations are visible; reports do not imply certification or complete coverage.

## M7 — TRACEVEIL SaaS productization

**Status: Deferred until the Phase 3 assessment core passes its controlled-target acceptance gates.** The separate `SkSahil-lab/traceveil` auth/tenancy branch remains preserved and incomplete.

After the assessment core has passed its controlled-target acceptance gates, productize it in the separate repository, [SkSahil-lab/traceveil](https://github.com/SkSahil-lab/traceveil).

- Customer organizations, authentication, roles, projects, assets and target inventory.
- Engagement authorization, scope/exclusions, approval workflow and assessment profiles.
- Secure job dispatch to the validated runner; usage/budget visibility and cancellation.
- Tenant-scoped findings, defensive control results, evidence, remediation, retests and reports.
- Premium responsive UX with real server data and meaningful loading, empty, error, denied and completion states.

Acceptance: SaaS routes call the validated engine contracts; tenant isolation is independently tested; no browser-only flag can authorize a run; no mock findings or fabricated scores appear as real results. Existing product-repository scaffolding is preserved but does not count as completed productization.

## M8 — Product security and release readiness

Assess both the assessment core and TRACEVEIL SaaS across all five domains, including target-scope enforcement, runner isolation, tenant isolation, evidence access, supply chain, cloud configuration, audit integrity, recovery, deletion and operational controls.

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

M2 defines versioned attack tests, defensive-control tests and asset/control models for:
- Web application security mapped to OWASP Top 10:2025, ASVS and WSTG.
- API security mapped to the current OWASP API Security Top 10.
- AI/LLM/agent security mapped to the current OWASP GenAI Security Project and relevant MITRE ATLAS techniques.
- Cloud and infrastructure configuration, identity, storage and network exposure.
- Software supply chain, dependencies, secrets, CI/CD, build artifacts and provenance.

Every test declares domain, asset type, class, prerequisites, permissions, permitted actions, safety budget, expected evidence, framework mapping and limitations. Configuration checks, active attack tests and probabilistic model evaluations remain distinguishable. Framework coverage is calculated only from implemented and evidenced tests.

M5 implements defensive-control validation and paired attack-resistance tests. M6 combines attack and defense evidence for correlation, remediation, retesting and reporting. Correlation preserves evidence provenance and assumptions; inferred chains are not presented as confirmed exploits; severity is not mechanically inflated by chaining. M7 productizes the validated core in the separate TRACEVEIL SaaS repository.

M8 must assess TRACEVEIL itself across web, API, AI/agent, cloud and supply-chain domains before production readiness.
