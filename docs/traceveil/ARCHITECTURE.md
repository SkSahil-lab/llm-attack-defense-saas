# TRACEVEIL System Architecture

**Status:** Cloudflare-first architecture direction accepted for planning; implementation is not yet built.
**Hosting direction:** Cloudflare for the customer-facing web application and suitable control-plane services. Security-critical assessment execution remains a separately isolated workload.

## 1. Product boundary

TRACEVEIL is the commercial AI application security assessment platform. Phase 3 is the workstream building TRACEVEIL.

The first assessment target is a separate, realistic two-tenant AI SaaS application. It exists so TRACEVEIL can test real authentication, authorization, data access, RAG, tool execution and audit behavior. It is not a substitute for TRACEVEIL's own customer-facing product.

### 1A. Phase 3 core rebuild before SaaS productization

The architecture below describes the eventual TRACEVEIL SaaS system. The Phase 3 rebuild sequence is intentionally engine/core-first:

1. Build a controlled two-tenant assessment target and deterministic test fixtures.
2. Define the shared five-domain attack/defense test contracts and control mappings.
3. Implement the isolated runner, scope enforcement, budgets, cancellation and evidence boundary.
4. Implement and verify attack assessment and defensive-control validation independently, then as paired workflows.
5. Add evidence-backed correlation, remediation and repeatable regression.
6. Productize the validated core in the separate [TRACEVEIL SaaS repository](https://github.com/SkSahil-lab/traceveil).

The current SaaS repository scaffold is preserved, but it is not the assessment engine and does not count as a completed Phase 3 rebuild. The controlled two-tenant application described below is a test target, not the commercial TRACEVEIL portal. Do not move customer-facing SaaS workflows ahead of the core validation gates.

## 2. Logical architecture

```mermaid
flowchart TD
  U[Customer users] --> W[Premium web application]
  W --> CF[Cloudflare edge]
  CF --> API[Workers control-plane API]
  API --> AUTH[Authentication and authorization]
  API --> D1[(D1 control data)]
  API --> R2[(R2 files and evidence)]
  API --> Q[Queue / workflow dispatch]
  Q --> RUN[Isolated assessment runner]
  RUN --> CATALOG[Versioned attack and defense test packs]
  CATALOG --> RED[Attack assessment adapters]
  CATALOG --> BLUE[Defense control validators]
  RED --> TARGET[Authorized customer target]
  BLUE --> CONTROL[Authorized control and configuration evidence]
  TARGET --> RESULT[Observed behavior and side effects]
  CONTROL --> RESULT
  RUN --> RESULT
  RESULT --> NORM[Evidence validation and normalization]
  NORM --> D1
  NORM --> R2
  W --> REPORT[Findings and reports]
  TARGET --> AI[Customer-owned remote AI application or endpoint]
  TARGET --> VEC[Vector retrieval service]
```

## 3. Cloudflare-first hosting plan

| Layer | Initial direction | Important boundary |
|---|---|---|
| Frontend | React + TypeScript static assets served through Cloudflare Workers (or Pages if deployment workflow proves simpler) | UI is not a security boundary; every operation is authorized by the API |
| API/control plane | Cloudflare Workers, using TypeScript and a lightweight router such as Hono | Request handlers stay short; no long-running scans or arbitrary code execution |
| Relational data | Cloudflare D1 (SQLite) for early organization, user, project, target, job and finding metadata | D1 is not PostgreSQL; schema and query design must account for SQLite/D1 semantics |
| File and evidence storage | Cloudflare R2 | Private buckets, short-lived access, strict tenant authorization, content limits, malware-aware handling and retention controls |
| Async dispatch | Cloudflare Queues or Workflows after quota and retry behavior are verified | Queue messages are untrusted input; idempotency, deduplication and bounded retries are required |
| AI target connectivity | Provider-neutral adapters to customer-owned remote AI application endpoints and explicitly authorized customer model/API endpoints | No local model is required; customer credentials stay server-side and inference is budgeted |
| Vector retrieval | Provider-neutral interface; evaluate Vectorize eligibility/quotas before selecting it | Do not make core authorization depend on vector metadata; enforce document ACLs before context assembly |
| Assessment execution | Separate disposable isolated runner, not a normal Worker request | No customer assessment code or untrusted payloads execute in the control plane |
| CI and source control | GitHub Actions and repository security checks | Secrets are stored in CI secret storage, never committed |

### Cloudflare plan and cost guardrails

Cloudflare Free is a useful starting point, not a promise of unlimited production hosting. Published free-plan quotas and feature eligibility can change. Before enabling a service, confirm current account eligibility and quotas in the Cloudflare dashboard and official pricing documentation.

- Keep the first deployment within Free-tier allocations where practical.
- Do not enable paid services, Workers Paid, paid model usage, domain registration or other billable resources without explicit approval.
- Set hard application-level request, storage, model-token/usage, concurrency and assessment budgets.
- Add usage visibility and stop thresholds before allowing customer workloads.
- Avoid automatic upgrades or unbounded retries.
- Treat Vectorize as optional until current plan eligibility is confirmed; keep a replaceable vector-store interface.
- Keep a local development path so a Cloudflare account or quota issue does not block all engineering work.

Cloudflare Workers have request CPU and memory limits. They are suitable for edge APIs and orchestration, not for heavy security scanners, long-running model evaluations or executing hostile test payloads. Those workloads belong in a separately isolated runner with explicit resource and network controls.

## 4. Control-plane components

### Customer web application
A polished, responsive SaaS experience for organization setup, users and roles, projects, target inventory, authorization and scope, assessment history, findings, evidence, remediation, retests, reports and usage.

### Workers API
Authenticates and authorizes every operation; validates organization and project ownership; checks target scope and approvals; applies quotas and rate limits; creates jobs; records audit events. Never trusts tenant IDs or role claims supplied only by the browser.

### Identity and tenant authorization
Use a maintained authentication approach compatible with the selected deployment. Define organization membership, roles, session lifecycle, recovery, MFA strategy and account lifecycle. Enforce object-level authorization on every API route and every file/report access. Add database-level defense in depth where supported.

### Job orchestration
Accept only approved assessment requests. Store an immutable scope snapshot, test profile version, budget, initiator and approval record. Dispatch an opaque job reference to the runner. Support idempotency, timeout, cancellation, retry policy and terminal states.

### Isolated assessment runner
A separately deployed, disposable environment with:
- Per-job identity and short-lived credentials.
- Explicit target allowlists and outbound network restrictions.
- DNS resolution and IP validation to resist SSRF and DNS rebinding.
- No access to control-plane secrets or unrelated tenant data.
- CPU, memory, disk, process, time, request and concurrency budgets.
- Minimal filesystem and permissions; no privileged container mode.
- Safe artifact handling, redaction and cleanup.
- Signed or authenticated job/result exchange.

A private customer runner is a later capability and requires its own threat model and secure job protocol.

## 5. Integrated attack assessment, defense validation and evidence

TRACEVEIL has two first-class assessment capabilities across all five domains:

- **Attack assessment (Red Team):** execute authorized, bounded scenarios to identify weaknesses and independently observe backend effects.
- **Defense validation (Blue Team):** verify defensive controls through read-only configuration inspection, deterministic behavior tests, paired attack-resistance checks, detection/response canaries and regression tests.

Both capabilities use the same asset inventory, engagement authorization, scope snapshot, versioned test catalogue, runner governance, evidence pipeline, findings lifecycle and reporting workflow. They are not separate products or isolated modules that are connected only after implementation.

Every test declares its class (attack, defense_control, paired_validation, regression or observation), prerequisites, permissions, permitted actions, budget, expected evidence and limitations. Attack outcome, control outcome, detection outcome and test execution status remain separate result dimensions. A blocked attack is not automatically proof of a working defense; the relevant control must be identified and supported by attributable evidence.

Raw results are quarantined, validated, redacted and normalized before tenant promotion. Findings preserve test/engine versions, asset and tenant scope, reproducible steps, evidence provenance, confidence, severity rationale, limitations, remediation and retest history. See [Attack-and-Defense Validation Specification](ATTACK_DEFENSE_VALIDATION_SPEC.md) for the normative test/result model and five-domain defensive coverage.

## 5A. AI assessment engine integrations

Garak, Promptfoo and PyRIT are approved initial engine candidates. They execute inside the separately isolated assessment runner, never inside Cloudflare Workers. The primary target is a customer-owned remote AI application or endpoint; a local laptop model is not a product dependency or acceptance requirement. The runner uses provider-neutral adapters, customer-approved credentials, strict egress allowlists, per-run/per-tenant budgets and evidence quarantine. See [Assessment Engine Integration Specification](ASSESSMENT_ENGINE_INTEGRATION_SPEC.md) for engine roles, target modes, provenance, licensing, cost controls and acceptance tests. These integrations are planned, not implemented. They provide AI attack-assessment capability only; they do not implement the Blue Team. Defensive validation is specified separately in [Attack-and-Defense Validation Specification](ATTACK_DEFENSE_VALIDATION_SPEC.md) and is required across all five domains.

## 6. First realistic assessment target — two-tenant AI SaaS

Build a usable application with:
- Company Alpha and Company Beta, each with separate administrators and employees.
- Authentication, session handling and server-side role/tenant authorization.
- Organization-scoped records and private document uploads.
- RAG assistant with document-level ACL checks before content enters model context.
- One useful but tightly controlled tool with allowlisted operations and validated arguments.
- Audit events for authentication, document access, retrieval, tool invocation and administrative changes.
- Synthetic seed data and separate test accounts for both tenants.
- A real API and persistent database; no mock-only security-critical flows.

The interface should feel like a credible premium SaaS product, while the underlying authorization and data paths remain real and testable.

## 7. Runtime protection — separate later capability

Runtime protection is not assessment execution. It will be a separately deployable service or integration for configured request/response inspection, policy enforcement and security-event monitoring. VaultGate is a candidate source of prior work, not an assumed dependency. Review its code, data handling, API compatibility, tenant isolation, latency, failure behavior and security posture before any integration decision.

## 8. Architecture principles

1. Tenant isolation is enforced server-side and tested at object level.
2. Cloudflare Workers handle edge/API workloads, not arbitrary scanner execution.
3. Every assessment is authorized, scoped, budgeted and audited.
4. Runners receive minimum required data and credentials.
5. Evidence is minimized and protected as sensitive customer data.
6. Vector search never substitutes for document authorization.
7. Deterministic checks are distinguished from probabilistic model evaluations.
8. Runtime protection remains separate with explicit latency and failure semantics.
9. Free-tier assumptions are verified and protected by usage caps.
10. No component is described as implemented until it exists and has been verified.
11. Attack assessment and defense validation are both first-class capabilities; neither can be deferred as an optional add-on.

## 9. Approved full-stack assessment domain model

**Owner approval:** 2026-12-31. The assessment product covers five domains, not only LLM/AI risks.

1. **Web application security:** access control, authentication, sessions, injection, cryptographic failures, misconfiguration, vulnerable/outdated components, software/data integrity, logging/monitoring, SSRF and business logic.
2. **API security:** object/property/function authorization, authentication, resource consumption, sensitive business flows, SSRF, inventory and unsafe consumption of upstream APIs.
3. **AI and agent security:** prompt injection, sensitive-information disclosure, poisoning, improper output handling, excessive agency, system prompt leakage, vector/RAG weaknesses, misinformation, unbounded consumption, tool/MCP permissions and agent identity.
4. **Cloud and infrastructure security:** IAM, network exposure, public storage, secrets, workload/deployment configuration, logging and security posture.
5. **Software supply-chain and DevSecOps security:** vulnerable dependencies, secret exposure, CI/CD permissions, build/artifact integrity, provenance and container risks.

Map individual checks to versioned guidance such as OWASP Top 10:2025, OWASP API Security Top 10, OWASP ASVS, OWASP WSTG, OWASP GenAI Security Project and relevant MITRE ATT&CK/ATLAS techniques. Mapping is traceability, not proof of complete coverage.

### Cross-domain attack-path correlation

A correlation layer relates findings across assets and domains into candidate attack paths. It preserves source finding IDs, evidence links, prerequisites and confidence; distinguishes demonstrated paths from inferred hypotheses; avoids mechanically increasing severity merely because findings are connected; and requires safe validation before marking an end-to-end path confirmed. The engine must never expand target scope or perform destructive chaining automatically.
