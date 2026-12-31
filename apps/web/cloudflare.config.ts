import { defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "traceveil-target-app",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-30",
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
  }),
});
