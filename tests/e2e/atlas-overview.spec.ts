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

test("butonul Bibliotecă, căutarea cu contoare, resetarea filtrelor și volumul la CORE", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("./?atlas")
  const totals = page.locator(".atlas-totals")
  await expect(totals).toHaveText("7 pachete · 340 de carduri")
  await page.getByRole("searchbox", { name: "Căutare" }).fill("deque")
  await expect(totals).toHaveText(/^\d din 7 pachete · \d+ (de )?card/)
  await expect(totals).not.toContainText("340")
  await expect(page.locator(".atlas-world", { hasText: "MEMORY" })).toBeVisible()
  await page.locator(".atlas-row + .matches summary").first().click()
  await expect(page.locator(".matches button").first()).toBeVisible()
  await page.locator(".atlas-filters > summary").click()
  await page.getByRole("combobox", { name: "Sortează" }).selectOption("name")
  await page.getByRole("button", { name: "Resetează tot" }).click()
  await expect(totals).toHaveText("7 pachete · 340 de carduri")
  await expect(page.getByRole("combobox", { name: "Sortează" })).toHaveValue("id")
  await expect(page.getByRole("button", { name: "Resetează tot" })).toBeDisabled()
  await page.locator(".atlas-world", { hasText: "CORE" }).click({ force: true })
  await expect(page.getByRole("slider", { name: "Volumul sunetului" })).toBeVisible()
  await page.getByRole("button", { name: "Bibliotecă" }).and(page.locator(".atlas-home")).click()
  await expect(page.locator(".atlas-world")).toHaveCount(4)
})

test("golul din jurul unui artefact nu îl alege", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 960 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("./")
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  const world = page.locator(".atlas-world", { hasText: "CORE" })
  const box = (await world.boundingBox())!
  const globe = (await world.locator(".atlas-globe").boundingBox())!
  // Marginea coloanei, colțul imaginii și mijlocul scenei.
  for (const [x, y] of [
    [box.x + 10, globe.y + globe.height / 2],
    [globe.x + 8, globe.y + 8],
    [box.x + box.width + 8, globe.y + globe.height / 2],
  ]) {
    await page.mouse.click(x, y)
    await expect(page.locator(".atlas-world")).toHaveCount(4)
  }
  await page.mouse.click(globe.x + globe.width / 2, globe.y + globe.height / 2)
  await expect(page.locator(".atlas-frame")).toHaveClass(/family-core/)
})

test("ansamblul arată variante mici, iar ilustrația mare întârziată are loc ținut", async ({ page }) => {
  let release = () => {}
  const held = new Promise<void>((done) => (release = done))
  await page.route(/\/assets\/(core|logic|nexus)-(?!t\d)[^/]*\.webp$/, async (route) => {
    await held
    await route.continue()
  })
  await page.goto("./")
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  const images = page.locator(".atlas-globe img")
  await expect(images).toHaveCount(4)
  await expect.poll(() => images.evaluateAll((list) => list.every((i) => (i as HTMLImageElement).naturalWidth === 640))).toBe(true)
  await page.locator(".atlas-world", { hasText: "CORE" }).click({ force: true })
  await expect(page.locator('.atlas-viewport[data-state="loading"] .atlas-camera')).toHaveCSS("background-image", /far-core/)
  release()
  await expect(page.locator(".atlas-viewport")).toHaveAttribute("data-state", "ready")
})
