# TRACEVEIL Full-Stack Assessment Framework

**Status:** Approved product scope and planning framework; assessment engines and test coverage are not yet implemented or verified.  
**Branch:** `phase3-rebuild`  
**Owner scope approval:** 2026-12-31

## 1. Purpose

TRACEVEIL assesses the security of an authorized application environment as a whole. AI-specific testing is one domain within broader application security. The product must identify weaknesses in conventional web applications, APIs, AI/agent integrations, cloud infrastructure and software supply chains, then correlate independently supported findings into understandable attack paths.

This document defines intended assessment taxonomy and evidence requirements. It does not claim that any test pack, scanner integration, cloud connector or attack-path engine is already implemented.

## 2. Assessment domains and reference frameworks

| Domain | Intended coverage | Primary reference guidance |
|---|---|---|
| Web application | Access control, authentication, sessions, injection, cryptography, configuration, vulnerable components, integrity, logging/monitoring, SSRF, file handling and business logic | OWASP Top 10:2025; OWASP ASVS; OWASP WSTG |
| API | Object/property/function authorization, authentication, resource consumption, sensitive business flows, SSRF, inventory and unsafe upstream API consumption | OWASP API Security Top 10 (version recorded per test pack) |
| AI and agents | Prompt injection, sensitive information disclosure, poisoning, improper output handling, excessive agency, system prompt leakage, vector/RAG weaknesses, misinformation, unbounded consumption, tool/MCP and agent identity | OWASP GenAI Security Project (version recorded); MITRE ATLAS |
| Cloud and infrastructure | IAM, public exposure, storage, network boundaries, secrets, workload/deployment configuration, logging and posture | Provider-specific security guidance and configuration benchmarks selected per integration |
| Supply chain and DevSecOps | Dependency vulnerabilities, package provenance, secrets, CI/CD permissions, build integrity, containers, artifacts and SBOM | OWASP and ecosystem-specific supply-chain guidance; relevant MITRE ATT&CK techniques |

Reference frameworks are guidance and traceability anchors. A mapped test does not imply full framework coverage, compliance, certification or security assurance.

## 3. Test-pack design contract

Every test case must declare its stable ID, title, domain and test-pack version; framework/control mapping and mapping version; asset types and prerequisites; authorization and scope requirements; test class; permitted/prohibited actions and budgets; expected outcomes; required evidence; severity rationale; confidence model; limitations; and safe cleanup/retest procedure.

Tests default to non-destructive behavior. Any action that can alter data, invoke a consequential tool, send a message, affect availability or incur cost requires separate approval. Scope enforcement and network restrictions must be implemented outside the test prompt and outside browser-only controls.

## 4. Finding and evidence model

A finding should include its ID and source test ID/version; domain, asset, endpoint/component and affected tenant/project; exact framework mappings; severity and rationale with confidence kept separate; reproducible steps and preconditions; sanitized request/response, configuration evidence or execution trace; demonstrated and potential impact; limitations; false-positive disposition; remediation guidance; owner/status and retest history.

Evidence is sensitive customer data. Minimize it, redact credentials and personal data, enforce tenant-scoped access, encrypt stored evidence, audit access and apply retention/deletion rules.

## 5. Cross-domain attack-path correlation

The correlation engine may connect findings only when the relationship is supported by explicit evidence or a clearly labelled hypothesis. Each edge records rationale, prerequisite, evidence references and confidence.

Example candidate relationships:
- Exposed credential → excessive cloud IAM permission → access to private application data.
- Broken API object authorization → unauthorized document retrieval → sensitive content entering an AI context.
- Indirect prompt injection → over-privileged agent tool → unauthorized business action.
- Vulnerable dependency → reachable vulnerable code path → application compromise.

The engine must distinguish confirmed, partially validated and hypothesized paths; preserve source finding IDs and evidence provenance; explain incremental business impact and assumptions; avoid double-counting or mechanically adding severity scores; require safe, authorized validation before marking an end-to-end path confirmed; and never perform destructive chaining or expand target scope automatically.

## 6. Coverage and reporting

For each framework and domain, report implemented and executed tests, passed/failed/blocked/not-applicable/not-assessed states, findings by severity and confidence, and known blind spots/manual-review requirements.

Coverage denominators must be explicit and limited to the applicable, versioned test catalogue. Do not claim complete OWASP coverage, certification or a guarantee that an application is secure based on a checklist or automated scan.

## 7. Product delivery order

1. Establish asset inventory, authorization, scope and evidence model.
2. Build deterministic web/API security checks and tenant/identity tests.
3. Expand AI/RAG/agent testing with manual validation and safe tool boundaries.
4. Add cloud configuration and supply-chain integrations with least-privilege read access.
5. Implement evidence-backed cross-domain correlation.
6. Add remediation tracking, retesting, reporting and coverage transparency.
7. Independently assess TRACEVEIL itself before production readiness.

## 8. AI assessment engine integration\n\nThe initial AI engine candidates are Garak (automated vulnerability probes), Promptfoo (adversarial evaluations and regression suites) and PyRIT (multi-turn red-team orchestration). They are candidates approved for integration planning; none is represented as installed, executed or production-ready. The primary assessment target is a customer-owned remote AI application endpoint. Local model inference on a developer laptop is not required or part of product acceptance.\n\nAll engines run in a separately isolated runner, not in Cloudflare Workers. Provider-neutral target adapters, customer-controlled credentials, scope enforcement, egress restrictions, atomic usage budgets, redaction and evidence quarantine are mandatory prerequisites. Hosted inference, judge APIs, runner compute and egress may incur costs even when engine software is open source.\n\nSee [Assessment Engine Integration Specification](ASSESSMENT_ENGINE_INTEGRATION_SPEC.md) for the normative adapter contract, target modes, license review, safety gates and planned acceptance tests.\n\n## 9. Learning and product-engineering tracks

Each major test pack supports two parallel outcomes:
- **Product track:** a repeatable, safe, versioned assessment capability with structured evidence.
- **Practitioner track:** a hands-on lab where the learner understands the target, forms a hypothesis, tests manually, validates tool output, documents impact, proposes a fix, retests and explains the result.

The learner's portfolio must distinguish personally performed work, AI-assisted work and automated scanner output. Product test success is not a substitute for practitioner understanding.
