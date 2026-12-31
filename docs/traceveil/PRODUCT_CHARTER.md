# TRACEVEIL Product Charter

**Status:** Approved product direction; partial M1 scaffold exists in the rebuild/product branches; full product workflows remain incomplete  
**Workstream:** Phase 3  
**Branch:** `phase3-rebuild`

## Product definition

TRACEVEIL is an AI application security SaaS product. It helps organizations assess authorized AI applications, understand weaknesses, validate defenses, track remediation and — in a later workstream — apply runtime safeguards.

TRACEVEIL is the product name. Phase 3 is the development workstream that rebuilds and validates the integrated attack-and-defense assessment core first. The customer-facing SaaS productization follows in the separate TRACEVEIL application repository. These are two ordered engineering layers of the same product, not separate commercial products.

## Build sequence

The approved delivery sequence is:

1. Rebuild the assessment core: controlled target, five-domain attack test packs, defensive-control validation, isolated execution, evidence normalization, correlation and retesting.
2. Validate the core against controlled synthetic targets with repeatable attack and defense results.
3. Productize the validated core in the separate TRACEVEIL SaaS application: customer organizations, projects, authorization/scope, job orchestration, findings, evidence, remediation and reports.
4. Assess TRACEVEIL itself before production readiness.

The existing SaaS repository scaffold is preserved as an early foundation. Its existence does not move SaaS productization ahead of the Phase 3 attack-and-defense core or prove that the product is complete.

## Customer outcomes

A customer should be able to:
1. Create an organization and invite users with defined roles.
2. Register an AI application and define an authorized assessment scope.
3. Run controlled security tests against that application.
4. Review findings with evidence, impact and limitations.
5. Receive practical remediation guidance.
6. Rerun tests to verify fixes and detect regressions.
7. Export a clear assessment report.

Later, customers should be able to deploy runtime protection and review runtime security events.

## Two connected capabilities

### AI security assessment — first delivery priority
- Application and asset inventory based on observable configuration, routes, APIs, tool registries and approved discovery methods.
- Red-team testing for prompt injection, unsafe output handling, sensitive-data exposure, RAG weaknesses, tool/agent misuse and related AI application risks.
- Conventional application security checks: authentication, authorization, tenant isolation, API security, business logic and deployment configuration.
- Blue-team validation: verify whether controls actually prevent or limit tested behavior.
- Evidence capture, findings, risk explanation, remediation, retesting and reports.

### AI runtime protection — later, separate workstream
- Inspect configured inbound prompts and outbound responses.
- Detect and redact sensitive data according to explicit policies.
- Enforce policy checks on tool calls.
- Monitor suspicious activity and create security events.
- Integrate with customer applications through a documented interface.

Prior VaultGate experiments may be reused after code, architecture and security review. No existing VaultGate component is assumed to be production-ready or integrated.

## First assessment target

Build a purpose-built two-tenant AI SaaS application:
- Tenant Alpha and Tenant Beta
- Owner, Admin and Member roles in each tenant; Member represents employee-level access
- Authentication and server-side authorization
- Tenant-scoped records and documents
- RAG retrieval with document-level access checks
- One controlled tool with narrow allowlisted operations and validated arguments
- API endpoints and audit events

This is a realistic test target for TRACEVEIL, not a second commercial product.

## Intended customers and deployment

The intended customers are organizations that build or operate AI-enabled applications and need repeatable security assessment.

Two runner deployment models are planned:
- **Hosted runner:** isolated execution managed by TRACEVEIL for explicitly authorized, reachable targets.
- **Private runner:** customer-controlled execution for private or restricted environments.

A hybrid model may support both. Private-runner implementation is a later capability.

## Product boundaries

TRACEVEIL must not:
- Scan targets without explicit authorization and defined scope.
- Treat an LLM's verbal claim about tools, memory or network access as reliable asset discovery.
- Claim a defense works solely because a model refused one prompt.
- Present probabilistic model behavior as deterministic proof.
- Promise that prompt filters eliminate prompt injection.
- Claim full OWASP coverage until tests, evidence and limitations are documented.
- Store customer secrets or assessment evidence without defined access, encryption and retention controls.

## Success measures

The product direction is validated when a controlled customer workflow can keep organizations isolated, register an authorized target, execute a versioned assessment, produce reproducible evidence and actionable findings, verify remediation, and generate a report that accurately communicates impact, confidence and limitations.

Runtime protection has separate later acceptance criteria and must not be conflated with assessment success.

## Approved scope expansion — full-stack application and AI security

**Owner approval:** 2026-12-31. This is an approved product direction, not a claim that the capabilities are implemented.

TRACEVEIL is a full-stack application and AI security assessment SaaS product, not an LLM-only scanner. Its five assessment domains are:

1. **Web application security:** authentication, sessions, access control, injection, cryptographic failures, security misconfiguration, vulnerable components, integrity, logging/monitoring, SSRF, file handling and business logic.
2. **API security:** object-, property- and function-level authorization, authentication, resource consumption, sensitive business flows, SSRF, API inventory and unsafe upstream API consumption.
3. **AI and agent security:** prompt injection, sensitive-information disclosure, poisoning, improper output handling, excessive agency, system prompt leakage, vector/RAG weaknesses, misinformation, unbounded consumption, tool/MCP and agent identity.
4. **Cloud and infrastructure security:** IAM, public exposure, storage permissions, network boundaries, secrets, workload configuration and deployment posture.
5. **Software supply chain and DevSecOps:** dependency vulnerabilities, package provenance, secrets, CI/CD permissions, build integrity, containers, artifacts and SBOM.

Map individual tests to versioned guidance including OWASP Top 10:2025, OWASP API Security Top 10, OWASP ASVS, OWASP WSTG, the OWASP GenAI Security Project and relevant MITRE ATT&CK/ATLAS techniques. Framework alignment is traceability, not certification or complete coverage.

The assessment product also requires evidence-backed cross-domain attack-path correlation. Correlation must distinguish hypotheses from validated paths, preserve evidence provenance and avoid mechanically inflating severity. AI runtime protection remains a separate later workstream.
