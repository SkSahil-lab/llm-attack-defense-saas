import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";

// Schema-only configuration for the pinned Better Auth CLI.
// It intentionally has no database binding, URL or runtime secret.
// Keep plugin and schema-affecting options aligned with worker/auth.ts.
// CI generates the Drizzle schema from this file without connecting to D1.
export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
  },
  plugins: [organization({ allowUserToCreateOrganization: false })],
  telemetry: { enabled: false },
});
