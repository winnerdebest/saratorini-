import { existsSync } from "node:fs";
import { bindings, defineConfig, defineWorker } from "cf/config";

// Load local .env for Hyperdrive local development (absent in CI/production)
if (!process.env.CI && !process.env.DATABASE_URL && existsSync(".env")) {
  process.loadEnvFile?.(".env");
}

export default defineConfig({
  accountId: "f1b74ec0296ef8b6ca3adf1eef98771e",
  worker: defineWorker({
    name: "saratorini",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-25",
    compatibilityFlags: ["nodejs_compat"],
    workersDev: true,
    previewUrls: true,
    domains: [
      "santoriniconsular.agency",
      "www.santoriniconsular.agency",
    ],
    placement: {
      region: "aws:us-east-2",
    },
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        headSamplingRate: 1,
      },
      traces: {
        enabled: true,
        headSamplingRate: 0.1,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: [
        "/*",
        "!/_next/static/*",
        "!/*/_next/static/*",
        "!/images/*",
        "!/opengraph-image.png",
        "!/apple-icon.png",
        "!/icon.svg",
        "!/favicon.ico",
      ],
    },
    env: {
      ASSETS: bindings.assets(),
      HYPERDRIVE: bindings.hyperdrive({
        id: "729747fbb0bc460ca6a6e8726ecff3f4",
        ...(!process.env.CI && process.env.DATABASE_URL
          ? { dev: { connectionString: process.env.DATABASE_URL } }
          : {}),
      }),
    },
  }),
});
