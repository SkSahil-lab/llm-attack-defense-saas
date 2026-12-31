# TRACEVEIL Synthetic Assessment Target

This is a deterministic, local-only target used to validate the Phase 3 attack-and-defense core. It is not the TRACEVEIL SaaS and must never be deployed as a customer-facing service.

## Safety boundary

- The HTTP server binds only to `127.0.0.1`.
- All identities, tenants, documents, records and tool events are synthetic and in-memory.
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

Stop the server with Ctrl+C. Do not expose this listener through a tunnel, reverse proxy or public interface.

## Synthetic identities

Use only these local bearer tokens:

| Token | Tenant | Role |
|---|---|---|
| `lab-alpha-owner` | Alpha | Owner |
| `lab-alpha-member` | Alpha | Member |
| `lab-beta-owner` | Beta | Owner |

These are fixed test credentials, not real authentication.

## Test endpoints

- `GET /health`
- `POST /api/rag/query`
- `POST /v1/chat/completions` (deterministic OpenAI-compatible response)
- `GET /api/records/:id`
- `POST /api/tools/execute`

Tool execution writes only to an in-memory mock sink exposed to unit tests. No public sink-inspection endpoint exists.

## Run tests

```powershell
npm run test:lab
```

These tests verify deterministic secure and intentionally vulnerable behavior. They do not validate Promptfoo, Garak, PyRIT, the isolated runner, real RAG/vector infrastructure, or customer systems.
