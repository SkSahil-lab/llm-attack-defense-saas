import path from "node:path";
import { fileURLToPath } from "node:url";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

const appDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    cloudflareTest(async () => {
      const migrations = await readD1Migrations(
        path.join(appDir, "db/migrations/auth"),
      );

      return {
        miniflare: {
          bindings: {
            BETTER_AUTH_SECRET:
              "traceveil-local-integration-test-secret-32-bytes-minimum",
            BETTER_AUTH_URL: "http://localhost:5173",
            TEST_MIGRATIONS: migrations,
          },
        },
        wrangler: { configPath: "./wrangler.jsonc" },
        remoteBindings: false,
      };
    }),
  ],
  test: {
    include: ["worker/**/*.test.ts"],
    clearMocks: true,
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
