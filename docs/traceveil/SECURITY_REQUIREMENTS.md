# TRACEVEIL Security Requirements

**Status:** Baseline requirements for design and implementation  
**Applies to:** Control plane, runners, evidence systems, demo target and later runtime component.

## Identity and access management
- Use established authentication libraries and secure password hashing; do not invent cryptography.
- Support secure sessions, expiration, revocation and protection against session fixation.
- Require MFA for privileged production accounts before customer launch.
- Enforce server-side role and resource authorization on every request.
- Define organization owner/admin, project manager and member/read-only permissions; refine before implementation.
- Protect account recovery and invitation flows against enumeration and takeover.
- Apply login throttling and abuse detection.

## Tenant isolation
- Every organization-owned record has an explicit tenant relationship.
- Derive tenant context from authenticated membership, not an untrusted client parameter.
- Enforce authorization on every object lookup, update, delete, export and background job.
- Isolate documents, embeddings, cache entries, logs, evidence and report downloads.
- Test cross-tenant access through direct APIs, guessed identifiers, search, exports, background tasks and tools.
- Use database row-level security or equivalent defense in depth where appropriate.
- Make support/admin access privileged, justified, audited and limited.

## API and application security
- Validate inputs with strict schemas.
- Apply authentication, authorization, rate limits and quotas to sensitive endpoints.
- Prevent IDOR/BOLA, injection, mass assignment, CSRF where relevant, SSRF, path traversal and unsafe deserialization.
- Use safe errors that do not leak secrets, internal paths or stack traces.
- Apply secure CORS, security headers, TLS and secret management in deployed environments.
- Protect upload, export and webhook workflows.
- Use idempotency and replay protections for sensitive operations where needed.

## Assessment authorization and safety
- Require documented authorization and approved target scope before any scan.
- Record target ownership/authorization, permitted methods, exclusions, test window, rate limits, contacts and stop conditions.
- Default to non-destructive tests.
- Require separate explicit approval for tests that may change data, invoke tools, send messages, incur costs or affect availability.
- Enforce target allowlists at the runner network layer; application checks alone are insufficient.
- Revalidate DNS and destination IPs to reduce SSRF, private-address and DNS-rebinding risks.
- Provide cancellation, timeout, request caps and emergency stop controls.
- Never scan public or third-party systems without explicit authorization.

## Runner isolation
- Run jobs in disposable, least-privilege environments.
- Do not mount control-plane credentials, Docker socket, host filesystem or unrelated customer data.
- Restrict egress to approved destinations and required services.
- Apply CPU, memory, process, disk, time, concurrency and request limits.
- Treat target responses, prompts, retrieved documents and artifacts as untrusted.
- Separate jobs across customers and clean up temporary artifacts.
- Log job identity, scope, policy and outcome without storing unnecessary secrets.

## AI, RAG and tool security
- Test direct and indirect prompt injection; do not treat prompt filters as complete protection.
- Enforce document authorization before retrieval results enter model context.
- Test ingestion, chunking, metadata filters, embedding access, deletion propagation and cache behavior.
- Treat retrieved content as untrusted data, not instructions.
- Use explicit tool allowlists, server-side authorization, strict argument validation and bounded side effects.
- Require confirmation for consequential actions.
- Keep tool credentials outside model-visible context and scope them narrowly.
- Validate outputs before downstream execution, rendering or storage.
- Test denial of service, token/cost exhaustion and recursive tool/agent behavior.

## Data protection and privacy
- Use synthetic data for development and demonstration.
- Minimize collection of prompts, responses, documents and personal data.
- Redact secrets and sensitive fields from evidence and logs.
- Encrypt sensitive data in transit and at rest in deployed environments.
- Define evidence access, retention, export and deletion before customer use.
- Never expose one customer's artifacts to another.
- Do not send customer data to external model providers unless explicitly configured and disclosed.

## Secrets and supply chain
- Never commit credentials, API keys, tokens or private certificates.
- Use environment-specific secret storage and rotation.
- Scan source, commits, dependencies and container images.
- Pin and review dependencies; record provenance for test packs and runner images.
- Generate and retain SBOMs when deployment maturity requires them.
- Protect CI credentials with least privilege; do not expose secrets to untrusted pull-request execution.

## Audit, monitoring and resilience
- Audit authentication, role changes, target changes, approvals, scan creation/cancellation, exports and administrative access.
- Protect audit records against unauthorized alteration.
- Monitor failed logins, suspicious access, runner anomalies and quota abuse.
- Define backup, recovery, incident response and vulnerability disclosure before production launch.
- Avoid logging raw secrets or unrestricted customer content.

## Evidence and test quality
- Version each test pack and record tool/model versions and configuration.
- Separate deterministic checks from probabilistic model behavior.
- Record expected behavior, observed behavior, confidence and limitations.
- A model refusal alone is not proof that data access or side effects were prevented.
- Use assertions and independent verification for security boundaries.
- Track false positives and false negatives.
- Provide reproducible steps and safe synthetic evidence.

## Minimum release gates
No customer-facing production release until tenant isolation and object authorization pass; authentication and privileged access are reviewed; runner isolation and egress are verified; secret/dependency/static checks are integrated; evidence access and deletion are tested; rate limits, quotas, cancellation and audit events work; release-blocking findings are resolved or explicitly risk-accepted; and incident/vulnerability reporting processes exist.

## Full-stack assessment coverage requirements

TRACEVEIL assesses the complete authorized application environment, not only its AI components. Each domain requires distinct test packs, asset models, evidence and limitations.

- **Web application:** map routes, trust boundaries, authentication/session flows, roles and sensitive business operations. Test broken access control/IDOR, authentication/session weaknesses, injection, XSS, CSRF where applicable, SSRF, path traversal, unsafe file handling, cryptographic failures, security misconfiguration and vulnerable components. Use OWASP Top 10:2025 as risk taxonomy, ASVS for verifiable requirements and WSTG for methodology. A Top 10 checklist is not a complete penetration test or ASVS verification.
- **API:** inventory versions, routes, methods, schemas, authentication and sensitive business flows. Test object-, property- and function-level authorization, authentication, unrestricted resource consumption, sensitive business-flow abuse, SSRF, misconfiguration, API inventory gaps and unsafe upstream API consumption. Record the OWASP API Security Top 10 version used.
- **AI/agents:** assess model integrations, instructions, prompts, retrieval sources, vector stores, memory, tools, MCP servers and agent boundaries. Test prompt injection, sensitive-information disclosure, supply-chain risks, data/model poisoning, improper output handling, excessive agency, system prompt leakage, vector/RAG weaknesses, misinformation and unbounded consumption. Include agent identity, delegated authority, tool allowlists, argument validation, confirmation and side-effect controls. Map to versioned OWASP GenAI guidance and relevant MITRE ATLAS techniques.
- **Cloud/infrastructure:** assess in-scope cloud identity/access, public exposure, storage permissions, network boundaries, secret handling, workload configuration, logging and deployment posture. Require explicit authorization and provider-specific read permissions; do not change configurations without separate approval. Source-code review alone cannot establish cloud security.
- **Supply chain/DevSecOps:** assess dependency vulnerabilities, package provenance, lockfile integrity, exposed secrets, CI/CD permissions, build workflows, artifact/container risks and SBOM where available. Distinguish vulnerable dependencies from exploitability hypotheses and consider reachability/deployment context.

### Cross-domain attack paths

Correlate evidence-backed weaknesses across domains (for example, exposed credentials plus excessive cloud permissions, or an AI agent's tool plus a broken API authorization boundary). Preserve provenance, prerequisites, confidence and individual finding severity. Label unverified chains as hypotheses; do not claim end-to-end exploitability until safely validated. Do not inflate severity by simply adding scores; explain incremental business impact and assumptions.

### Coverage, severity and reporting

Maintain versioned mappings from each test to framework reference, domain, asset type, prerequisites and expected evidence. Report tested, passed, failed, blocked, not applicable and not assessed separately. Record tool versions, configuration, target scope, timestamps, evidence, false-positive disposition and blind spots. Do not claim OWASP compliance, certification, complete coverage or security guarantees solely from framework mapping or automated results.
