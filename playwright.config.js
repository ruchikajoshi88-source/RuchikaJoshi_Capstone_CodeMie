// @ts-check
const os = require("os");
const path = require("path");
const { defineConfig, devices } = require("@playwright/test");

const PORT = 5190;
// Fresh SQLite file per run, outside the repo, so E2E never touches api/data.sqlite3.
const DB_PATH = path.join(os.tmpdir(), `scrum8-e2e-${Date.now()}.sqlite3`);

module.exports = defineConfig({
  testDir: "./e2e",
  testMatch: /.*\.spec\.js/,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  globalSetup: require.resolve("./e2e/global-setup.js"),
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    acceptDownloads: true
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Serves the built web UI (web/dist) and /api from the same origin. Run `npm run build` first.
  webServer: {
    command: "node api/src/server.js",
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 30000,
    env: { PORT: String(PORT), DB_PATH }
  }
});
