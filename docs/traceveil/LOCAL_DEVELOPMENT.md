# Local Development — TRACEVEIL Target Application

## Toolchain

- Node.js 26 LTS (the repository's `.nvmrc` selects major version 26).
- npm 12.2.3, pinned in the root `package.json`.
- Windows PowerShell, macOS or Linux terminal.
- Git.

Run all commands from the repository root.

## First run

1. Install Node.js 26 LTS.
2. Confirm `node --version` reports `v26.x` and `npm --version` reports `12.2.3`.
3. Clone the repository and switch to `phase3-rebuild`.
4. Run `npm install`.
5. Run `npm run dev` and open the local URL printed by Vite.

## Validation

- `npm run typecheck` — TypeScript validation.
- `npm run build` — production build.
- `npm run check` — typecheck, tests and production build.
- `npm run format:check` — formatting check.

## Authentication foundation

Better Auth 1.7.32 is pinned in the web workspace. The Worker exposes its handler under `/api/auth/*`; email/password sign-in is enabled, public sign-up is disabled, and the Organization plugin is installed. The React auth client is prepared but is not connected to the preview sign-in screen yet.

The auth handler intentionally returns HTTP 503 until a D1 binding named `DB`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` are provided. This fails closed; no authentication request is accepted while configuration is incomplete.

For local Worker variables, copy `apps/web/.dev.vars.example` to `apps/web/.dev.vars` and replace the placeholder secret with a random local-only value. The real `.dev.vars` file is ignored by Git. The current Wrangler configuration does not yet bind D1, so this alone does not enable authentication.

## Cloudflare

The app is configured for the Cloudflare Workers Vite integration, but UI work does not require Cloudflare login or production secrets. Do not run a deploy command as part of local setup. Account inspection, resource creation and deployment are separate approval-gated steps.

## Secrets

- Never commit `.env`, `.dev.vars`, API keys, session secrets or Cloudflare credentials.
- Authenticate to Cloudflare directly in the local browser/terminal when explicitly requested; never paste credentials into chat.
- Never reuse the example secret outside a disposable local environment.

## Current limits

The application has a premium UI preview, health endpoint and guarded Better Auth handler. The D1 schema/migration, working sign-in/session lifecycle, server-side organization membership checks, tenant-scoped repositories, Alpha/Beta fixtures and security tests are not yet implemented. The sign-in page remains a non-persistent preview until those pieces are complete.
