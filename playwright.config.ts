import { defineConfig } from "@playwright/test"

const port = Number(process.env.STACKLAB_PREVIEW_PORT ?? 8175)
const baseURL = `http://127.0.0.1:${port}/stacklab/`
export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: `npm run serve -- --port ${port}`,
    url: baseURL,
    reuseExistingServer: true,
  },
})
