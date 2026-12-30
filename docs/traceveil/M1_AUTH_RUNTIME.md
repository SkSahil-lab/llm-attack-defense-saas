# Better Auth Runtime Foundation

**Package:** `better-auth@1.7.32` (exactly pinned)  
**Worker route:** `/api/auth/*`  
**Database binding name:** `DB` (D1)  
**Status:** Runtime handler scaffolded; schema and real authentication are not yet enabled.

## Implemented

- Better Auth server configuration with the native D1 adapter.
- Organization plugin registration with self-service organization creation explicitly disabled; Alpha/Beta workspaces will be provisioned through controlled local seed/setup operations.
- Email/password sign-in configuration with public sign-up disabled.
- 12-character minimum password length and 128-character maximum.
- Static `BETTER_AUTH_URL` base URL and trusted origin; do not derive auth origin from an untrusted Host header.
- Cloudflare's `CF-Connecting-IP` header configured for client IP extraction/rate limiting.
- Better Auth telemetry explicitly disabled.
- React auth client scaffold with the Organization client plugin.
- Worker returns a no-store HTTP 503 response until D1, secret and base URL are all present.

## Deliberately not implemented

- No D1 binding or database resource has been created.
- No auth schema SQL has been generated or applied.
- No public sign-up, user seeding, invitations or organization creation flow.
- No auth UI calls are wired into the sign-in preview.
- No protected application API or tenant authorization helper exists yet.
- No migration endpoint or startup migration exists.
- No Cloudflare account access, deployment or billing action has occurred.

## Migration safety note

Better Auth documents `getMigrations` for serverless environments, but D1 migration introspection had a reported SQLite pragma authorization failure in issue #10551. The issue was marked resolved through PR #10875 in August 2026. Regardless, TRACEVEIL will generate schema SQL from the exact pinned auth configuration, inspect it, commit a versioned migration, and validate it through a Worker-bound local D1 test. It will not expose a migration endpoint or run migrations at startup.

## Next implementation gate

1. Verify the exact package API and schema generator against Better Auth 1.7.32.
2. Generate core and Organization plugin schema SQL from the pinned config.
3. Review SQL, foreign keys, indexes, timestamp formats and plugin-added session fields.
4. Add local D1 binding/migrations only after a reproducible local workflow is documented.
5. Test auth lifecycle and session invalidation against local D1 before wiring the UI.
