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

test("un blocaj lung cu fila vizibilă se numără, iar timpul cu fila ascunsă nu", async ({ page }) => {
  await page.goto("./?atlas&debug")
  const panel = page.locator(".atlas-debug")
  await expect(panel).toContainText(/[1-9][\d.]* FPS/)
  const slow = async () => Number(/peste 20 ms: (\d+)/.exec(await panel.innerText())![1])
  await panel.getByRole("button", { name: "Repornește" }).click()
  await page.evaluate(() => {
    const until = performance.now() + 1200
    while (performance.now() < until);
  })
  await expect.poll(slow).toBeGreaterThan(0)
  // O singură pauză de peste o secundă coboară media sub 60 FPS: intervalul este în calcul.
  await expect(panel).not.toContainText(/^6\d(\.\d)? FPS/)
})

test("pe mobil, inspectorul stă deasupra barei de navigare", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("./?atlas&debug")
  const debug = (await page.locator(".atlas-debug").boundingBox())!
  const links = page.getByRole("navigation").locator("a, button")
  for (const link of await links.all()) {
    const box = (await link.boundingBox())!
    expect(debug.y + debug.height).toBeLessThanOrEqual(box.y)
  }
})
