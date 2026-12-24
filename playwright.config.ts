import { defineConfig } from "@playwright/test";

export default defineConfig({
  maxFailures: 1,
  testDir: "e2e",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  webServer: {
    // Astro moves its dev server to the background when an agent runs it;
    // --ignore-lock keeps it in the foreground, where Playwright can stop it.
    command: "bun run dev --ignore-lock",
    port: 5173,
    reuseExistingServer: true,
  },
});
