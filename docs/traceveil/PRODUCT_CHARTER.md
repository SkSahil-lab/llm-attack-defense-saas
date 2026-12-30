# TRACEVEIL Product Charter

**Status:** Approved product direction; implementation not yet started  
**Workstream:** Phase 3  
**Branch:** `phase3-rebuild`

## Product definition

TRACEVEIL is an AI application security SaaS product. It helps organizations assess authorized AI applications, understand weaknesses, validate defenses, track remediation and — in a later workstream — apply runtime safeguards.

TRACEVEIL is the product name. Phase 3 is the development workstream used to build it. They are not separate products.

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
- Administrator and employee roles in each tenant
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
