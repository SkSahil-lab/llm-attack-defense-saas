# Better Auth Runtime Foundation

**Package:** `better-auth@1.7.32` (exactly pinned)  
**Worker route:** `/api/auth/*`  
**Database binding name:** `DB` (D1)  
**Status:** Runtime handler scaffolded; isolated schema-generation configuration and CI generation pipeline added. Generated schema/migration are awaiting CI execution and review; real authentication is not yet enabled.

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

## Schema generation research

The pinned CLI is the standalone `auth@1.7.32` package; the older `@better-auth/cli` package is deprecated and must not be used. The official CLI documents `generate --adapter drizzle --dialect sqlite` and confirms Drizzle schema generation can run without a database connection while including plugin schema definitions. The exact Better Auth v1.7.32 source was previously inspected for this path.

The safer proposed workflow is therefore:

1. Added `worker/auth-schema.config.ts`, a schema-only Better Auth config with no D1 binding, runtime URL or secret; it mirrors the runtime email/password and Organization plugin schema settings.
2. Added the standalone `auth@1.7.32` CLI and script `npm run auth:schema` using `generate --adapter drizzle --dialect sqlite`.
3. Added `drizzle-kit@0.31.11`, `drizzle-orm@0.45.4` and `drizzle.config.ts`; `npm run db:generate` is configured to produce a SQLite migration candidate.
4. CI now runs both generation commands and uploads the schema plus migration as a short-retention artifact for review. The generated output has not yet been inspected or committed as a migration.
5. After review, apply the migration only to local D1 and verify through Worker-bound tests. Runtime continues using Better Auth's native D1 adapter; Drizzle is a development-only schema/migration tool.

This avoids asking the Kysely generator to introspect D1. The Kysely CLI path generates SQL directly but introspects the configured database; that is not the selected path for this project.

**Not yet verified:** The schema-generation and migration-generation pipeline has been committed, but the CI execution, generated schema, SQL migration and local D1 tests still need to pass and be reviewed. No SQL has been guessed or committed.

## Migration safety note

Better Auth documents `getMigrations` for serverless environments, but D1 migration introspection had a reported SQLite pragma authorization failure in issue #10551. The issue was marked resolved through PR #10875 in August 2026. Regardless, TRACEVEIL will generate schema from the exact pinned auth configuration, inspect it, commit a versioned migration, and validate it through a Worker-bound local D1 test. It will not expose a migration endpoint or run migrations at startup.

## Next implementation gate

1. Verify CI schema generation and download the schema/migration artifact.
2. Review the generated core and Organization tables against Better Auth 1.7.32 source and runtime config.
3. Commit the reviewed SQL migration only after checking indexes, references, nullability and timestamp representation.
4. Add local D1 binding/migration workflow and application-owned tables only after the auth schema is fixed.
5. Test auth lifecycle and session invalidation against local D1 before wiring the UI.
