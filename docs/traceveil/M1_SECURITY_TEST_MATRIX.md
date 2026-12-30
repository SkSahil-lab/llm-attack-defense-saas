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
