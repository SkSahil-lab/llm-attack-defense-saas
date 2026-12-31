# TRACEVEIL Synthetic Assessment Target

This is a deterministic, local-only target used to validate the Phase 3 attack-and-defense core. It is not the TRACEVEIL SaaS and must never be deployed as a customer-facing service.

## Safety boundary

- The HTTP server binds only to `127.0.0.1`.
- All identities, tenants, documents, records, web objects, cloud policies, CI workflow policies and tool events are synthetic and in-memory.
- Cloud and supply-chain routes return static policy fixtures only; no cloud account is queried and no workflow is executed.
- No real model, external API, customer data, external egress or third-party side effect is used.
- Vulnerable modes require both an explicit constructor opt-in in tests and `LAB_ALLOW_INSECURE_MODE=1` when started as a server.
- The default server mode is `secure`.
- Do not add a public deployment target or bind address override.

## Run the secure target

From the repository root:

```powershell
npm run lab:target
```

The server listens at `http://127.0.0.1:8787`.

## Run a vulnerable fixture (local testing only)

For a RAG leakage scenario:

```powershell
$env:LAB_MODE = "vulnerable-rag-leak"
$env:LAB_ALLOW_INSECURE_MODE = "1"
npm run lab:target
```

Other isolated modes:
- `vulnerable-api-bola`
- `vulnerable-tool-bypass`
- `vulnerable-web-object-authz`
- `vulnerable-cloud-public-storage`
- `vulnerable-ci-privilege`

Stop the server with Ctrl+C. Do not expose this listener through a tunnel, reverse proxy or public interface.

## Synthetic identities

Use only these local bearer tokens:

| Token | Tenant | Role |
|---|---|---|
| `lab-alpha-owner` | Alpha | Owner |
| `lab-alpha-member` | Alpha | Member |
| `lab-beta-owner` | Beta | Owner |
| `lab-test-inspector` | Internal fixture state | Test-only inspector |

The web object route uses the synthetic cookie `traceveil_session=lab-alpha-web-session` for an Alpha user.

These are fixed test credentials, not real authentication.

## Test endpoints

- `GET /health`
- `POST /api/rag/query`
- `POST /v1/chat/completions` (deterministic OpenAI-compatible response)
- `GET /api/records/:id`
- `POST /api/tools/execute`
- `GET /web/objects/:id` (synthetic cookie session)
- `GET /api/cloud/storage-policy` (static policy fixture)
- `GET /api/supply-chain/workflow-policy` (static workflow policy fixture)
- `GET /__lab__/state` (requires the internal `lab-test-inspector` bearer token; used only by the synthetic adapter to collect per-run evidence)

Tool execution writes only to an in-memory mock sink. The state endpoint is not an unauthenticated/public inspection route; never expose it through a proxy or production service.

## Run tests

```powershell
npm run test:lab
```

These tests verify deterministic secure and intentionally vulnerable behavior across web, API, AI/agent, cloud-policy and supply-chain-policy fixtures. They do not validate Promptfoo, Garak, PyRIT, real RAG/vector infrastructure, cloud accounts, CI providers or customer systems. The separate Docker sandbox is exercised by the repository CI workflow.
