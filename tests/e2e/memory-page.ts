// Pași comuni pentru testele demonstrațiilor deque și map.
import type { AxeResults } from "axe-core"
import { expect, type Page } from "@playwright/test"

export const ready = (page: Page) => expect(page.locator(".atlas-viewport")).toHaveAttribute("data-state", "ready")
export const label = (page: Page, id: string) => page.locator(`[data-piece="${id}"]`)
export const tab = (page: Page, name: string) =>
  page.locator(".atlas-switch").getByRole("button", { name, exact: true })
export const panel = (page: Page, id: string) => page.getByRole("region", { name: "Demonstrație " + id })
export const button = (page: Page, id: string, name: string) =>
  panel(page, id).getByRole("button", { name, exact: true })
export const result = (page: Page, id: string) => {
  const root = panel(page, id)
  return {
    code: root.locator(".atlas-demo-result code"),
    states: root.locator(".atlas-demo-states dd"),
    note: root.locator(".atlas-demo-note"),
    kind: root.locator(".atlas-demo-kind"),
    size: root.locator('[data-meter="size"]'),
  }
}

// Deschide inspecția unei componente MEMORY; implicit cu mișcarea oprită.
export async function open(page: Page, id: string, { width = 1280, height = 800, still = true } = {}) {
  await page.setViewportSize({ width, height })
  await page.goto("./?atlas")
  await ready(page)
  if (still) await page.getByRole("button", { name: "Oprește mișcarea" }).click()
  if (width <= 900) await page.locator(".atlas-current").click()
  await page.locator(".atlas-row", { hasText: "Containere STL" }).click()
  await ready(page)
  await page.evaluate(() => document.fonts.ready)
  await label(page, id).click()
  await expect(panel(page, id)).toBeVisible()
}

// Apasă butoanele panoului în aceeași sarcină, mai repede decât orice redesenare.
// Un nume este operația din data-op sau numele butonului.
export const press = (page: Page, names: string[]) =>
  page.evaluate((all) => {
    for (const name of all) {
      const buttons = [...document.querySelectorAll<HTMLElement>(".atlas-demo-panel button")]
      buttons.find((b) => (b.dataset.op ?? b.getAttribute("aria-label") ?? b.textContent!.trim()) === name)!.click()
    }
  }, names)

// Câte animații ale desenului există acum.
export const animations = (page: Page) =>
  page.evaluate(
    () =>
      document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target?.closest(".atlas-demo")).length,
  )

// Colțurile desenului care ies din conturul stratului, în coordonatele ilustrației.
export const outside = (page: Page, id: string) =>
  page.evaluate((piece) => {
    const outline = document
      .querySelector(`[data-zone="${piece}"]`)!
      .getAttribute("points")!
      .split(" ")
      .map((p) => p.split(",").map(Number))
    const inside = (x: number, y: number) => {
      let odd = false
      outline.forEach(([x1, y1], i) => {
        const [x2, y2] = outline[(i + 1) % outline.length]
        if (y1 > y !== y2 > y && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) odd = !odd
      })
      return odd
    }
    const svg = document.querySelector<SVGSVGElement>(`svg.demo-${piece}`)!
    const back = svg.getScreenCTM()!.inverse()
    return [...svg.querySelectorAll<SVGGraphicsElement>("polygon, rect, line, path, text")].flatMap((element) => {
      const { x, y, width, height } = element.getBBox()
      const matrix = back.multiply(element.getScreenCTM()!)
      return [
        [x, y],
        [x + width, y],
        [x, y + height],
        [x + width, y + height],
      ]
        .map(([px, py]) => new DOMPoint(px, py).matrixTransform(matrix))
        .filter((p) => !inside(p.x, p.y))
        .map((p) => `${element.tagName} ${element.textContent} (${Math.round(p.x)}, ${Math.round(p.y)})`)
    })
  }, id)

// Cel mai mic text din desen, în px pe ecran.
export const smallest = (page: Page, id: string) =>
  page.evaluate((piece) => {
    const svg = document.querySelector(`svg.demo-${piece}`)!
    const unit = svg.getBoundingClientRect().width / 1254
    return Math.min(...[...svg.querySelectorAll("text")].map((t) => parseFloat(getComputedStyle(t).fontSize) * unit))
  }, id)

export async function audit(page: Page) {
  if (!(await page.evaluate(() => "axe" in window))) await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (options: object) => Promise<AxeResults> } }).axe
    const found = await axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } })
    return found.violations.map((v) => v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))
  })
}
