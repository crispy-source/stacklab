import { defineConfig } from "@playwright/test"

const baseURL = "http://127.0.0.1:8175"
export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm run serve",
    url: baseURL,
    reuseExistingServer: true,
  },
})
