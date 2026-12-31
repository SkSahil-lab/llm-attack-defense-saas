# TRACEVEIL Assessment Governance Gap Review

**Status:** Review findings and proposed changes only; not yet accepted as policy.
**Review base:** `phase3-rebuild`
**Date:** 2026-12-31
**Purpose:** Resolve the governance gaps identified during the Phase 3 to TRACEVEIL repository transition before assessment-engine implementation.

## 1. Repository ownership and source of truth

### Finding

The current ADR-001 says TRACEVEIL is the product built in Phase 3. ADR-004 says the rebuild lives on `phase3-rebuild`. These statements predate the creation of the separate public `SkSahil-lab/traceveil` product repository and now leave implementation ownership ambiguous.

### Proposed decision (not yet accepted)

- `SkSahil-lab/traceveil` is the canonical repository for the TRACEVEIL product application and its implementation.
- `SkSahil-lab/llm-attack-defense-saas` on `phase3-rebuild` remains the historical development/planning workstream and source of approved specifications until those documents are deliberately migrated.
- Do not duplicate active application implementation between repositories.
- Do not modify the old repository's `main` branch or delete historical stages.
- When a specification is migrated, record its source, destination, version/date and any intentional changes.
- Product code changes must be made in a feature branch and reviewed before merge. No deployment or billable resource creation is implied by this decision.

Suggested new ADR number: ADR-015. Update ADR-001 and ADR-004 only after the owner accepts this repository model.

## 2. Severity and confidence scales

### Finding

The assessment framework requires a severity rationale and a confidence model, but does not define consistent scales. Severity and confidence must remain separate: a high-confidence observation can have low impact, and a potentially critical impact can remain uncertain.

### Proposed severity scale

Use five qualitative levels. Every rating must include an impact rationale and the evidence supporting exploitability.

| Level | Meaning | Guidance |
|---|---|---|
| Critical | A reliably exploitable issue can cause catastrophic compromise, broad tenant/customer impact, or equivalent severe business harm. | Reserve for demonstrated or exceptionally well-supported impact; document prerequisites and blast radius. |
| High | Exploitation can cause major confidentiality, integrity or availability impact, privileged access, or material compromise of sensitive systems/data. | State required access, user interaction, reachability and affected scope. |
| Medium | Exploitation can cause meaningful but bounded impact, or requires material prerequisites that reduce likelihood. | Explain the limiting conditions and realistic affected assets. |
| Low | Limited impact, narrow exposure, or a weakness that provides little direct capability without additional conditions. | Explain why impact is constrained and whether chaining is merely hypothetical. |
| Informational | Observation or hardening opportunity without a demonstrated security impact. | Do not present as a vulnerability unless an impact is substantiated. |

Do not calculate severity by mechanically adding findings or graph-edge scores. A cross-domain path may change the demonstrated impact only when its links and prerequisites are validated.

### Proposed confidence scale

| Level | Meaning | Minimum evidence expectation |
|---|---|---|
| Confirmed | The condition and relevant security impact were directly reproduced or verified using reliable evidence. | Reproducible steps, sanitized request/response or configuration evidence, and side-effect/authorization checks where relevant. |
| High | Multiple independent indicators strongly support the finding, but one part of the impact chain remains unverified. | Corroborating evidence and explicit statement of the unverified link. |
| Moderate | Evidence is credible but incomplete, indirect, or dependent on assumptions. | State assumptions, missing evidence and a safe validation plan. |
| Low | A heuristic, scanner signal or weak indicator suggests a possible issue. | Label as a lead, not a confirmed vulnerability; require manual validation. |

Confidence describes confidence in the finding as stated, not severity, scanner accuracy in general, or confidence that remediation will work. Record the evidence and rationale, not just the label.

## 3. Test catalogue: existing scenarios versus executable specifications

### Finding

The repository already contains scenario-level test cases in `M1_SECURITY_TEST_MATRIX.md`, including tenant, IAM, document, RAG, tool, audit, API, rate-limit, web, cloud, supply-chain and correlation cases. Therefore, it would be inaccurate to say that there are no test cases at all.

However, the current matrix is a planning catalogue. Its rows do not yet satisfy the full test-pack contract in `ASSESSMENT_FRAMEWORK.md` and are not proof of implemented or executed tests.

### Required next step

Convert each planned scenario into a versioned executable test specification. Each test record should include:

- Stable test ID, title, domain, test-pack version and status (planned, implemented, executed, blocked, retired).
- Framework/control mapping with exact framework version and mapping rationale.
- Asset type, target preconditions, required test identity/role and authorization prerequisites.
- Test class: deterministic, configuration/static, active/non-destructive, state-changing (approval-gated), or probabilistic model evaluation.
- Exact setup, action sequence and expected secure/insecure outcomes.
- Permitted methods, paths, ports, rate, concurrency, time and cost budgets.
- Explicit prohibited actions and stop conditions.
- Required evidence, evidence redaction rules and side-effect assertions.
- Severity rationale and confidence criteria.
- Known limitations, false-positive considerations, safe cleanup and retest procedure.

A test is not implemented because a row exists in a Markdown matrix. A test is not executed because code exists. Record the tested commit, environment, test-pack version, result and sanitized evidence for each execution.

### Minimum acceptance for an executable test

A reviewer who did not author the test must be able to determine the authorized target, reproduce the test safely, understand what evidence proves the result, and verify that a denied action caused no unauthorized read or mutation.

## 4. Rules of engagement: cloud credentials and source repositories

### Finding

The current ROE covers target authorization, safe defaults, runner scope enforcement and evidence handling, but does not give concrete rules for customer cloud credentials or source-code repository access.

### Proposed cloud credential rules

- Cloud access is disabled by default. A customer must explicitly name the cloud account, subscription, project, tenant and permitted regions/resources in the engagement scope.
- Read-only, least-privilege, resource-scoped access is the default. Write permissions, role assumption with mutation rights, key creation, policy changes, deployment, deletion and remediation actions are prohibited unless separately approved in writing with exact actions, resource boundaries, time window and rollback/stop plan.
- Prefer short-lived federated credentials or customer-controlled role assumption over long-lived access keys. Require expiry and a documented revocation procedure.
- Credentials must be supplied through an approved secret-entry mechanism, never in chat, issue text, source files, command output or assessment evidence.
- Store credentials only in an encrypted secret store accessible to the specific job that needs them. Do not place credentials in browser storage, prompts, logs, traces, artifacts or generated reports.
- Never print, return, copy or retain secret values. Evidence may record the credential identity, scope, permission summary and validation result, but must redact tokens, keys and secret material.
- Validate the principal and granted permissions before assessment. Stop if permissions exceed the approved scope or if the provider/account identity does not match the engagement record.
- Revoke credentials at the end of the engagement or immediately on stop-work; record revocation confirmation without recording the secret.

### Proposed source repository rules

- Repository assessment requires explicit written authorization from an owner or authorized administrator and an exact allowlist of repository URLs/IDs, organizations, branches/commits and permitted analysis methods.
- Read-only access is the default. No push, commit, branch creation, pull-request creation, issue/comment posting, workflow dispatch, release, package publication, deployment, secret rotation or repository setting change is allowed unless separately approved.
- Do not enumerate unrelated private repositories or organizations. Do not follow submodules, external dependencies, CI links or referenced repositories outside the allowlist without separate authorization.
- Prefer a customer-provided archive or narrowly scoped, short-lived read-only token. Tokens must be least-privilege, expire promptly and be revocable. Never request personal access tokens in chat.
- Source code, dependency manifests, workflow files, build artifacts and scan output are customer confidential data. Do not use them to train models or for another customer's assessment.
- Do not execute repository code, install untrusted project scripts, run CI workflows or build containers as part of static review unless that execution is separately approved and isolated.
- Detect and redact secrets. Never reproduce discovered secret values in findings. Notify the authorized contact through the agreed channel and recommend rotation/revocation.
- Define source-code retention, deletion, data residency and access logging before customer use.

## 5. Proposed implementation order

1. Owner reviews and accepts/rejects the repository ownership decision.
2. Owner reviews the severity and confidence scales.
3. Add cloud-credential and source-repository controls to the ROE and engagement form.
4. Convert the existing scenario catalogue into versioned executable specifications, beginning with tenant isolation and authorization.
5. Add automated validation that every test record contains the required metadata.
6. Keep all new tests in planned status until they are implemented and executed with evidence.

## 6. Non-claims

This review does not claim that:
- Any five-domain assessment engine is implemented.
- The current Markdown matrix is an executable scanner or complete framework coverage.
- The proposed severity/confidence scales have been approved.
- Cloud or source-repository assessments are currently safe or available.
- TRACEVEIL is production-ready or certified against any framework.

All policy changes remain proposals until explicitly accepted by the product owner.
