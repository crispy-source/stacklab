// Testele artefactului pornesc direct în vederea apropiată: după încărcare, aleg primul artefact din ansamblu.
import { test as base, expect, type Page } from "@playwright/test"

export async function approach(page: Page) {
  await page.locator(".atlas-side, .feature, .boot[role=alert]").first().waitFor()
  const world = page.locator(".atlas-world").first()
  if (!(await world.isVisible())) return
  // dispatchEvent: fără mutarea cursorului, care ar aprinde piese de sub el.
  await world.dispatchEvent("click")
  await page.waitForFunction(() => {
    const frame = document.querySelector(".atlas-frame")
    return !!frame && !frame.getAnimations().length
  }, undefined, { polling: 100 })
}

export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page)
    const reload = page.reload.bind(page)
    page.goto = async (url, options) => {
      const response = await goto(url, options)
      if (url.includes("?atlas")) await approach(page)
      return response
    }
    page.reload = async (options) => {
      const response = await reload(options)
      if (page.url().includes("?atlas")) await approach(page)
      return response
    }
    await use(page)
  },
})
export { expect }
export type { Page, TestInfo } from "@playwright/test"
