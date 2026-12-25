import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";

const prismaWorkerdPlugin: Plugin = {
  name: "prisma-workerd-wasm",
  enforce: "pre",
  resolveId(source) {
    const envName = this.environment?.name;
    if (envName !== "rsc" && envName !== "ssr") return null;
    if (
      source === "@prisma/client" ||
      source === ".prisma/client/default" ||
      source === "#main-entry-point"
    ) {
      return path.resolve(
        import.meta.dirname,
        "node_modules/.prisma/client/wasm.js"
      );
    }
    return null;
  },
};

export default defineConfig({
  plugins: [
    prismaWorkerdPlugin,
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
