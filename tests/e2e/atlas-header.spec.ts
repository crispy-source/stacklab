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

test("un card găsit se deschide direct la rezolvat și arată animația după răspuns", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("./?atlas")
  await expect(page.locator(".atlas-row").first()).toBeVisible()
  const finder = page.getByRole("combobox", { name: "Caută în colecție" })
  await finder.fill("animatie bfs ordine")
  const option = page.getByRole("option").filter({ hasText: "Admitere" })
  await expect(option).toContainText("cu animație")
  const id = (await option.innerText()).match(/#(\d+)/)![1]
  await option.click()
  await expect(page.locator(".front h2")).toContainText("în lățime")
  await page.locator(".front input").fill("123546")
  await page.getByRole("button", { name: "Verifică răspunsul" }).click()
  await expect(page.getByRole("button", { name: "Explorează vizual" })).toBeVisible()

  // Alt card din același pachet cere confirmare, pentru că există o sesiune în curs.
  await finder.fill("#" + id)
  await expect(page.getByRole("option")).toHaveCount(1)
  await finder.fill("zzzz-nimic")
  await expect(page.getByRole("option")).toHaveCount(0)
  await finder.fill("muchii")
  const other = page.getByRole("option").filter({ hasText: "Admitere ·" }).filter({ hasNotText: "#" + id + " " }).first()
  const question = await other.locator("span").innerText()
  await other.click()
  await page.getByRole("button", { name: "Rezolvă cardul", exact: true }).click()
  await expect(page.locator(".front h2")).toHaveText(question)
})
