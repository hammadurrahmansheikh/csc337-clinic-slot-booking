import { defineConfig, devices } from "@playwright/test";

// Set E2E_BASE_URL to test a deployed site instead of a local production build.
const remote = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: "./tests/e2e",
  reporter: "list",
  use: { baseURL: remote ?? "http://localhost:3000", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: remote
    ? undefined
    : { command: "npm run start", url: "http://localhost:3000/api/health", reuseExistingServer: true },
});
