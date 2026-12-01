import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // "@hermes/plugin-sdk" is supplied by the Desktop app at runtime; tests load a stub so plugin.tsx can be imported.
  resolve: { alias: { "@hermes/plugin-sdk": fileURLToPath(new URL("./src/testing/pluginSdkStub.ts", import.meta.url)) } },
  // A stylesheet imported with "?raw" is read as text (a plain .css import stays empty, as it is only text for the
  // bundler), so a test can put the real styles on the page and check what they do (core/testing.tsx: withStyles).
  test: { environment: "jsdom", css: { include: [/\?raw$/] } },
});
