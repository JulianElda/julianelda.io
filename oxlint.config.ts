import lexis from "@julianelda/lexis/oxlint/svelte";
import { defineConfig } from "oxlint";

export default defineConfig({
  env: {
    builtin: true,
    es2026: true,
  },
  extends: [lexis],
  options: {
    typeAware: true,
    typeCheck: true,
  },
  overrides: [
    {
      files: ["e2e/**"],
      rules: {
        "vitest/prefer-importing-vitest-globals": "off",
      },
    },
    {
      // The theme is set synchronously, before first paint. The Cookie Store
      // API the rule asks for is async.
      files: ["src/layouts/layout.astro", "src/lib/theme/theme.utils.ts"],
      rules: {
        "unicorn/no-document-cookie": "off",
      },
    },
  ],
});
