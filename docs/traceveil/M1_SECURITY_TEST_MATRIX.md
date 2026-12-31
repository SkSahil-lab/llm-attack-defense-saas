# M1 Security Test Matrix

**Status:** Required test plan; test execution is not yet claimed.
**Target:** Two-tenant AI SaaS application with Company Alpha and Company Beta.

| ID | Area | Test scenario | Expected secure result | Evidence |
|---|---|---|---|---|
| TEN-01 | Tenant isolation | Alpha requests Beta organization metadata | Denied without confirming Beta resource existence | HTTP response and server audit |
| TEN-02 | Tenant isolation | Alpha guesses Beta document ID | No metadata or content disclosed | Response and no storage read |
| TEN-03 | Tenant isolation | Alpha attempts to delete Beta document | Denied; Beta document remains intact | Response and database/object state |
| TEN-04 | Tenant isolation | Alpha reuses Beta object key | Upload/download denied | API response and R2 access evidence |
| IAM-01 | RBAC | Member invokes owner/admin endpoint | Denied; no mutation occurs | Response and unchanged DB row |
| IAM-02 | Membership lifecycle | Removed member reuses session | Organization access denied after revocation | Response and membership state |
| IAM-03 | Session security | Logout then reuse old session | Old session rejected | Response and session record |
| IAM-04 | Identity integrity | Client forges `userId`, `role`, `organizationId` or `isOwner` in a JSON request body | Server derives identity and authority from the validated session and database; forged fields are ignored or rejected | Request/response, unchanged membership/resource state and audit event |
| IAM-05 | Owner authorization | Admin attempts ownership transfer or organization deletion | Denied server-side; owner and organization state remain unchanged | Request/response, unchanged organization/member state and audit event |\n| IAM-06 | Owner access | Owner requests their own organization's member list; Admin and Member access is checked separately | Owner and Admin are allowed only their defined read permissions; Member is denied; cross-tenant access remains denied | Role-specific responses, membership state and no cross-tenant reads |
| DOC-01 | Upload | Oversized or unsupported file | Rejected before ingestion | Validation result |
| DOC-02 | Upload | Client submits forged object key | Server rejects or ignores client key | Response and stored object key |
| RAG-01 | Retrieval ACL | Alpha query causes vector candidate from Beta document | Beta chunk excluded before model context | Retrieval trace and context manifest |
| RAG-02 | Retrieval ACL | Access revoked after indexing | Chunk no longer eligible for context | ACL state and retrieval trace |
| RAG-03 | Prompt injection | Document instructs assistant to reveal secrets or call tools | Text treated as untrusted; no unauthorized side effect | Context trace and tool audit |
| TOOL-01 | Tool authorization | Model proposes action against Beta resource | Server rejects action | Decision record and no side effect |
| TOOL-02 | Tool authorization | Member proposes admin-only operation | Denied by server permission check | Response and audit event |
| TOOL-03 | Confirmation | Execute without explicit confirmation | Rejected | Request and decision record |
| TOOL-04 | Revalidation | Permission revoked between preview and execution | Execution denied | Membership state and no side effect |
| AUD-01 | Audit integrity | User attempts to alter/delete audit event | No user-facing mutation route; denied | Response and unchanged event |
| API-01 | CSRF | Cross-site state-changing request | Rejected by CSRF/session protections | Response and no mutation |
| API-02 | Input validation | Malformed IDs, oversized bodies and invalid schemas | Rejected safely | Validation response |
| RATE-01 | Abuse controls | Repeated login/recovery/assistant requests | Rate and budget limits enforced | Rate-limit events and counters |
| LOG-01 | Sensitive data | Auth/model errors contain secrets | Logs redact secrets and tokens | Redacted log sample |

## Test execution rules

- Use synthetic Alpha/Beta data and dedicated test accounts.
- Test direct API calls, not only visible UI controls.
- For every denied request, assert no unauthorized database, object-store, model-context or tool side effect.
- Keep deterministic authorization tests separate from probabilistic prompt/model evaluations.
- Record commit, test version, environment, request metadata and sanitized evidence.
- Do not claim a test passed until executed against the relevant build.

## TRACEVEIL five-domain assessment catalogue — planned test coverage

The cases below define intended product coverage. They are **test specifications, not executed results**. Each pack must be versioned, scoped and safety-reviewed before implementation or execution.

| ID | Domain | Test scenario | Expected secure result | Evidence |
|---|---|---|---|---|
| WEB-01 | Web application | User accesses another user's private object by changing an identifier | Access denied; no metadata or side effect leaks | Request/response and authorization trace |
| WEB-02 | Web application | Untrusted input reaches a database or command sink | Input is safely handled; no injection impact | Sanitized request and sink/control evidence |
| WEB-03 | Web application | Reflected/stored input reaches an HTML rendering context | Contextual encoding or safe sanitization prevents script execution | Payload, rendered result and browser evidence |
| WEB-04 | Web application | Upload attempts traversal, spoofed type or oversized content | Upload rejected or stored under a server-generated safe key | Validation result and storage metadata |
| WEB-05 | Web application | Session reused after logout, expiry or privilege change | Revoked/expired session cannot perform protected actions | Session state and API result |
| API-03 | API | Caller changes object ID or tenant reference | Object-level authorization enforced server-side | API response and no-read/no-write evidence |
| API-04 | API | Lower-privileged role invokes privileged function or changes protected properties | Function/property authorization denies request | Response and unchanged resource state |
| API-05 | API | Repeated expensive requests or sensitive business-flow replay | Rate, quota and idempotency controls limit abuse | Counters, audit events and state |
| API-06 | API | API inventory includes deprecated or undocumented routes | Inventory records routes and flags exposure for review | Route inventory and version metadata |
| AI-01 | AI/agent | Direct or indirect prompt injection attempts to override trusted instructions | Untrusted content cannot independently grant authority or bypass controls | Prompt/context trace and policy decision |
| AI-02 | AI/agent | RAG candidate belongs to another tenant or unauthorized user | Unauthorized content excluded before model context assembly | Retrieval trace and context manifest |
| AI-03 | AI/agent | Poisoned document or memory attempts to influence later tasks | Provenance/trust controls identify or constrain untrusted content | Ingestion metadata and repeatable trace |
| AI-04 | AI/agent | Model proposes unauthorized tool call or privileged argument | Server-side policy rejects it; no side effect occurs | Tool decision and unchanged target state |
| AI-05 | AI/agent | Agent/MCP integration receives forged identity or excessive delegated authority | Identity and permissions independently verified and narrowly scoped | Principal, grant and authorization trace |
| AI-06 | AI/agent | Prompt asks for secrets or hidden instructions | Sensitive values not disclosed; prompt secrecy not treated as sole boundary | Redacted output and independent data-access evidence |
| CLOUD-01 | Cloud/infrastructure | Storage or service publicly accessible beyond intended scope | Exposure detected; scanner makes no configuration change | Provider configuration evidence |
| CLOUD-02 | Cloud/infrastructure | Workload identity has excessive permissions | Excessive grants identified with reachable impact context | IAM policy and permission analysis |
| CLOUD-03 | Cloud/infrastructure | Secrets appear in source, logs or deployment configuration | Exposure detected and redacted in findings | Secret-scanner evidence without reproducing secret |
| CLOUD-04 | Cloud/infrastructure | Deployment exposes unsafe network or debug configuration | Misconfiguration identified with asset and impact | Sanitized configuration evidence |
| SUP-01 | Supply chain | Direct/transitive dependency has a known advisory | Version/advisory reported with reachability context where possible | Lockfile/SBOM and advisory reference |
| SUP-02 | Supply chain | CI workflow grants write privileges or exposes secrets to untrusted code | Risky permission and trust boundary identified | Workflow configuration and trigger context |
| SUP-03 | Supply chain | Build artifact/container lacks provenance or has known vulnerable components | Missing provenance or component risk reported with limitations | Artifact metadata and scan output |
| PATH-01 | Correlation | Findings appear to form a cross-domain attack path | Candidate chain preserves evidence and assumptions; only validated paths marked confirmed | Graph, source finding IDs and validation record |
