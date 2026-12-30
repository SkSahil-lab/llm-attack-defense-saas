# TRACEVEIL System Architecture

**Status:** Initial architecture baseline  
**Implementation:** Proposed; components are not yet built unless separately documented.

## High-level structure

TRACEVEIL is designed around a control plane, isolated assessment execution, evidence management and a separate future runtime-protection capability.

```mermaid
flowchart TD
    C[Customer users] --> UI[TRACEVEIL web portal]
    UI --> API[Control-plane API]
    API --> IAM[Identity, roles and tenant policy]
    API --> DB[(PostgreSQL control data)]
    API --> ORCH[Assessment orchestrator]
    ORCH --> HR[Isolated hosted runner]
    ORCH -. later .-> PR[Customer private runner]
    HR --> ENG[Assessment and validation engines]
    PR --> ENG
    ENG --> EV[Evidence and findings service]
    EV --> DB
    EV --> OBJ[(Encrypted evidence storage)]
    UI --> REP[Reports and remediation workflow]
    RP[Customer AI application traffic] -. later integration .-> RT[Runtime protection component]
    RT -. evaluate reuse .-> VG[VaultGate review/integration]
```

## Main components

### Customer portal
Organization/user administration; project and target management; assessment scope and approval display; scan status, findings and evidence; remediation, retest history, report access and usage visibility.

### Control-plane API
Authenticates requests and authorizes every operation; enforces tenant boundaries; validates target scope; creates jobs; applies quotas, rate limits and approval gates; records administrative events. Untrusted assessment payloads must not execute inside the web/API process.

### Assessment orchestrator
Accepts only approved jobs; resolves approved targets and test profiles; applies time, request, concurrency and cost budgets; dispatches to isolated runners; tracks lifecycle, cancellation and timeout; collects validated results.

### Hosted runner
A disposable, isolated execution environment managed by TRACEVEIL.

Required safeguards:
- No access to control-plane secrets or other customers' data.
- Restricted outbound network access and target allowlists.
- DNS/IP validation and protections against SSRF and DNS rebinding.
- CPU, memory, disk, time, request and concurrency limits.
- No privileged container mode; minimal filesystem and permissions.
- Short-lived credentials and per-job identity.
- Safe handling of malicious responses and artifacts.
- Cleanup after job completion.

A customer private runner is a later capability. It needs authenticated job exchange, signed configuration and narrowly scoped connectivity.

### Assessment and validation engines
A modular, versioned test-pack system covering:
- Conventional web/API and identity security
- Tenant isolation and object-level authorization
- Prompt injection and instruction hierarchy
- RAG ingestion, retrieval authorization, poisoning and deletion
- Tool, MCP and agent permissions and side effects
- Sensitive data, privacy and output handling
- Model/provider configuration and dependency supply chain
- Resource consumption, abuse and availability
- Infrastructure and deployment configuration

Each test pack declares version, purpose, prerequisites, permitted actions, expected evidence, severity rationale, safety limits and known limitations.

### Findings and evidence service
Each finding should capture a unique finding/test ID, target asset, affected project, test-pack and engine versions, timestamp, execution context, reproducible steps, redacted evidence, observed impact, confidence, severity rationale, limitations, remediation and retest status.

Evidence is minimized, access-controlled, encrypted in deployed environments and subject to retention/deletion policy.

### Data stores
- PostgreSQL for organizations, users, roles, projects, target metadata, jobs and findings.
- pgvector for the demo application's RAG retrieval; it is not mandatory for TRACEVEIL's own control-plane database.
- Encrypted object storage for larger evidence artifacts when needed.

Tenant ownership is enforced server-side, never trusted from client-supplied tenant IDs. Database row-level security may provide defense in depth but does not replace application authorization tests.

### Runtime protection — separate later component
Runtime protection is not assessment execution. It will be a separately deployable service or integration that inspects configured traffic, applies policies and emits events. VaultGate is a candidate source of prior implementation ideas. Review code, API compatibility, data handling, latency, failure behavior, tenant isolation and security before integration.

## Two-tenant demonstration application

The first target includes Alpha and Beta organizations; admin and employee roles; secure authentication and session/token handling; tenant-scoped users, documents and records; document upload and RAG retrieval with authorization checks; one controlled tool with explicit allowlisted operations and validated inputs; and audit events for login, document access and tool execution.

Use synthetic seed data so cross-tenant tests are observable without real customer information.

## Proposed technology choices

These are initial defaults to validate during implementation, not immutable commitments.

| Layer | Initial candidate |
|---|---|
| Web UI | React + TypeScript |
| API | Python + FastAPI |
| Relational data | PostgreSQL |
| Vector retrieval for demo | pgvector |
| Local model experiments | Ollama |
| API/application tests | pytest + HTTPX |
| AI test frameworks | Selected use of Garak, PyRIT, Promptfoo and custom tests |
| API security checks | OWASP ZAP where appropriate |
| Static/dependency/secret checks | Bandit, Semgrep, pip-audit, OSV-Scanner, Gitleaks |
| Local orchestration | Docker Compose |
| CI | GitHub Actions |

Keep early development compatible with a CPU-only machine and 8 GB RAM. Large models, Kubernetes and paid cloud services are not prerequisites for M0 or M1.

## Architecture principles

1. Enforce tenant isolation server-side and test it at object level.
2. Execute assessment jobs outside the control plane.
3. Scope, budget and audit every test.
4. Give runners minimum required data and credentials.
5. Version test packs and produce structured results.
6. Separate deterministic checks from probabilistic LLM evaluations.
7. Treat customer evidence as sensitive data.
8. Keep runtime protection separate with its own failure/latency design.
9. Assess TRACEVEIL's own security continuously.
