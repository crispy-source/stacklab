import { expect, type Page } from "@playwright/test"
import { catalog, material } from "../../content/samples"
import { topics } from "../../content/exercise"
export async function lesson(page: Page, key: string) {
  const e = catalog.get(key)!
  const data = {
    version: 1,
    nextId: 3,
    decks: [{ id: 1, title: topics[e.topic][0], cards: [{ ...material(e), id: 2, history: [] }] }],
    web: { curriculum: 1, last: 1, runs: {} },
  }
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  await page
    .locator('input[type="file"]')
    .setInputFiles({
      name: "lectie.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    })
  await page.getByText("Importă JSON", { exact: true }).click()
  await page.getByRole("navigation").getByText("Studiu").click()
  await page.getByText("Pornește sesiunea").click()
  await expect(page.locator(".front h2")).toHaveText(e.question)
  return e
}
