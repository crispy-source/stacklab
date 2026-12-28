// Căutarea din antetul pilotului.
import { expect, test } from "@playwright/test"

test("bara din antet caută pe loc, se navighează cu tastatura și deschide rezultatul", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("./?atlas")
  await expect(page.locator(".atlas-row").first()).toBeVisible()
  const finder = page.getByRole("combobox", { name: "Caută în colecție" })
  await page.keyboard.press("Control+k")
  await expect(finder).toBeFocused()
  await finder.fill("zzzz-nimic")
  await expect(page.locator(".finder-panel")).toContainText("Niciun rezultat")
  await page.keyboard.press("Escape")
  await expect(finder).toHaveValue("")
  await finder.fill("containere stl")
  await expect(page.getByRole("option").first()).toContainText("Containere STL")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowUp")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("heading", { name: "Containere STL" })).toBeVisible()
  await expect(page.locator(".finder-panel")).toHaveCount(0)
})

test("pe mobil bara încape fără scroll orizontal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("./?atlas")
  const finder = page.getByRole("combobox", { name: "Caută în colecție" })
  await finder.fill("vector")
  await expect(page.getByRole("option").first()).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})
