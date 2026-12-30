import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";
import type { Env } from "./index";

export function createAuth(env: Env) {
  if (!env.DB || !env.BETTER_AUTH_SECRET || !env.BETTER_AUTH_URL) {
    throw new Error("Better Auth requires D1, BETTER_AUTH_SECRET and BETTER_AUTH_URL");
  }

  const baseURL = env.BETTER_AUTH_URL;
  return betterAuth({
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    baseURL,
    trustedOrigins: [baseURL],
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
    },
    plugins: [organization({ allowUserToCreateOrganization: false })],
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
    },
    telemetry: { enabled: false },
  });
}
