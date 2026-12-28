// Vederea de ansamblu a bibliotecii.
import { expect, test } from "@playwright/test"

for (const [width, height] of [
  [1920, 960],
  [1280, 800],
  [390, 844],
])
  test(`Biblioteca arată toate artefactele de departe și se apropie de cel ales, la ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto("./")
    await page.getByRole("navigation").getByText("Bibliotecă").click()
    await expect(page.locator(".atlas-world")).toHaveCount(4)
    await expect(page.locator(".atlas-moons button")).toHaveCount(3)
    await expect(page.locator(".atlas-frame")).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.locator(".atlas-world", { hasText: "LOGIC" }).click({ force: true })
    await expect(page.locator(".atlas-frame")).toHaveClass(/family-logic/)
    await expect(page.locator(".atlas-legend h2")).toHaveText("Iteratori și algoritmi")
    await page.getByRole("button", { name: "Toate artefactele" }).click()
    await expect(page.locator(".atlas-world")).toHaveCount(4)
    // Butonul din navigare readuce tot ansamblul.
    await page.locator(".atlas-world", { hasText: "NEXUS" }).click({ force: true })
    await page.getByRole("navigation").getByText("Bibliotecă").click()
    await expect(page.locator(".atlas-world")).toHaveCount(4)
  })
