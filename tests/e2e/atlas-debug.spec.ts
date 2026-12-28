// Inspectorul de performanță (SPEC-ATLAS-MEMORY, secțiunea 8): numai cu ?atlas&debug.
import { test, expect } from "@playwright/test"

test("fără debug, inspectorul nu se încarcă; cu debug, măsoară și copiază JSON", async ({ page }) => {
  const loaded: string[] = []
  page.on("request", (r) => {
    if (/Debug/.test(r.url())) loaded.push(r.url())
  })
  await page.goto("./?atlas")
  await expect(page.locator(".atlas-viewport")).toHaveAttribute("data-state", "ready")
  await expect(page.locator(".atlas-debug")).toHaveCount(0)
  expect(loaded).toEqual([])

  await page.addInitScript(() => {
    const written: string[] = []
    Object.assign(window, { written })
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: (text: string) => Promise.resolve(void written.push(text)) },
    })
  })
  await page.goto("./?atlas&debug")
  const panel = page.locator(".atlas-debug")
  await expect(panel).toContainText(/[1-9][\d.]* FPS/)
  expect(loaded.length).toBeGreaterThan(0)
  await panel.getByRole("button", { name: "Copiază JSON" }).click()
  await expect(panel.getByRole("status")).toHaveText("Copiat")
  const report = JSON.parse(await page.evaluate(() => (window as unknown as { written: string[] }).written[0]))
  expect(report.frames).toBeGreaterThan(0)
  expect(report.p95).toBeGreaterThanOrEqual(report.median)
  expect(typeof report.renderer).toBe("string")
})
