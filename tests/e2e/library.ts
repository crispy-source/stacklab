// Pași comuni în Biblioteca Atlas.
import type { Page } from "@playwright/test"

// Pe mobil lista de pachete stă pliată sub butonul pachetului curent.
export async function unfold(page: Page) {
  await page.locator(".atlas-side").waitFor()
  const current = page.locator(".atlas-current")
  if ((await current.isVisible()) && (await current.getAttribute("aria-expanded")) !== "true") await current.click()
}

export async function openDeck(page: Page, title: string) {
  await unfold(page)
  await page.locator(".atlas-row", { hasText: title }).click()
  await page.getByRole("button", { name: "Vezi cardurile", exact: true }).click()
}

export async function more(page: Page, action: string) {
  await unfold(page)
  await page.getByText("Mai multe", { exact: true }).click()
  await page.getByRole("button", { name: action, exact: true }).click()
}
