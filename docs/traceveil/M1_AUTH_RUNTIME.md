# Better Auth Runtime Foundation

**Package:** `better-auth@1.7.32` (exactly pinned)  
**Worker route:** `/api/auth/*`  
**Database binding name:** `DB` (D1)  
**Status:** Runtime handler scaffolded; schema and migration generation passed CI. The reviewed SQL migration is committed and SQLite-validated. A local-only D1 binding is configured; applying the migration to local Worker-bound D1 and verifying the full runtime/browser lifecycle remain separate gates. No remote D1 resource exists.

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

- A local-only D1 binding named `DB` is declared in `apps/web/wrangler.jsonc` with a placeholder ID. It is for local development only; no remote D1 database/resource has been created.
- The generated Better Auth core + Organization SQL migration is committed under `db/migrations/auth/0000_better-auth-initial.sql`; it has not been applied to D1.
- No public sign-up, user seeding, invitations or organization creation flow.
- No auth UI calls are wired into the sign-in preview.
- No protected application API or tenant authorization helper exists yet.
- No migration endpoint or startup migration exists.
- No Cloudflare account access, deployment or billing action has occurred.

## Schema generation research

The pinned CLI is the standalone `auth@1.7.32` package; the older `@better-auth/cli` package is deprecated and must not be used. The official CLI documents `generate --adapter drizzle --dialect sqlite` and confirms Drizzle schema generation can run without a database connection while including plugin schema definitions. The exact Better Auth v1.7.32 source was previously inspected for this path.

The safer proposed workflow is therefore:

1. Added `worker/auth-schema.config.ts`, a schema-only Better Auth config with no D1 binding, runtime URL or secret; it mirrors the runtime email/password and Organization plugin schema settings.
2. Added the standalone `auth@1.7.32` CLI and script `npm run auth:schema` using `generate --adapter drizzle --dialect sqlite`.
3. Added `drizzle-kit@0.31.11`, `drizzle-orm@0.45.4` and `drizzle.config.ts`; `npm run db:generate` is configured to produce a SQLite migration candidate.
4. CI run 52908601540 passed schema generation, SQLite migration generation, artifact upload, type-check, unit tests and production build. The artifact was inspected: seven Better Auth core/Organization tables, their expected indexes and foreign keys were present.
5. The generated SQL migration was executed against an isolated SQLite 3.46.1 database with foreign-key checks enabled. All seven tables and ten indexes were created; `PRAGMA foreign_key_check` returned no violations, and organization deletion cascaded to its memberships. This is a SQLite syntax/relational check, not a Cloudflare D1 or Better Auth runtime test.
6. The reviewed SQL and Drizzle migration journal are committed. Next, validate the migration and full auth lifecycle against local Worker-bound D1. Runtime continues using Better Auth's native D1 adapter; Drizzle is a development-only schema/migration tool.

This avoids asking the Kysely generator to introspect D1. The Kysely CLI path generates SQL directly but introspects the configured database; that is not the selected path for this project.

**Remaining verification:** CI generation and the generated SQL have been reviewed, and the SQL passes an isolated SQLite 3.46.1 check. Local Cloudflare D1 migration execution and real Better Auth session lifecycle tests remain outstanding. No remote D1 resource has been created.

## Migration safety note

Better Auth documents `getMigrations` for serverless environments, but D1 migration introspection had a reported SQLite pragma authorization failure in issue #10551. The issue was marked resolved through PR #10875 in August 2026. Regardless, TRACEVEIL will generate schema from the exact pinned auth configuration, inspect it, commit a versioned migration, and validate it through a Worker-bound local D1 test. It will not expose a migration endpoint or run migrations at startup.

## Next implementation gate

1. Verify CI schema generation and download the schema/migration artifact.
2. Review the generated core and Organization tables against Better Auth 1.7.32 source and runtime config.
3. Commit the reviewed SQL migration only after checking indexes, references, nullability and timestamp representation.
4. Add local D1 binding/migration workflow and application-owned tables only after the auth schema is fixed.
5. Test auth lifecycle and session invalidation against local D1 before wiring the UI.
