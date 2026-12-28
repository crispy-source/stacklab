// Intrarea și ieșirea din inspecție: scena pleacă din locul în care se vede, cu tot cu marcajele ei.
import { test, expect, type Page } from "@playwright/test"

const families = [
  { title: "Fundamente C++", pieces: ["tipuri", "clase", "referinte"] },
  { title: "Containere STL", pieces: ["vector", "deque", "map"] },
  { title: "Iteratori și algoritmi", pieces: ["iteratori", "cautare", "sortare"] },
  { title: "Complexitate și dispatch", pieces: ["o1", "on2", "on"] },
]

let errors: string[] = []
test.beforeEach(({ page }) => {
  errors = []
  page.on("pageerror", (e) => errors.push(e.message))
})
test.afterEach(() => expect(errors).toEqual([]))

const ready = (page: Page) => expect(page.locator(".atlas-viewport")).toHaveAttribute("data-state", "ready")
async function open(page: Page, width: number, height: number, title?: string) {
  await page.setViewportSize({ width, height })
  await page.goto("./?atlas")
  await ready(page)
  await page.evaluate(() => document.fonts.ready)
  if (!title) return
  if (width <= 900) await page.locator(".atlas-current").click()
  await page.locator(".atlas-row", { hasText: title }).click()
  await ready(page)
}
const settled = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(
        () => document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).length,
      ),
    )
    .toBe(0)

// Măsoară scena, face clicul și măsoară din nou înainte de primul cadru desenat.
type Place = { x: number; y: number; width: number }
const change = (page: Page, selector: string, moved = 0) =>
  page.evaluate(
    async ([target, distance]) => {
      const square = () => document.querySelector(".atlas-square")!.getBoundingClientRect()
      const place = () => {
        const r = square()
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, width: r.width }
      }
      const start = place()
      if (distance) while (Math.abs(place().x - start.x) < distance) await new Promise(requestAnimationFrame)
      const root = document.querySelector(".atlas")!
      const state = () => root.className + document.querySelector(".atlas-frame")!.className
      const old = state()
      const before = place()
      ;(document.querySelector(target) as HTMLElement).click()
      while (state() === old) await Promise.resolve()
      return { before, after: place() }
    },
    [selector, moved] as const,
  )
const jump = ({ before, after }: { before: Place; after: Place }) =>
  Math.max(Math.abs(before.x - after.x), Math.abs(before.y - after.y), Math.abs(before.width - after.width))

for (const [width, height] of [
  [1440, 900],
  [1280, 800],
  [390, 844],
])
  test(`la ${width} px, scena nu sare la intrare și la ieșire`, async ({ page }) => {
    for (const { title, pieces } of families) {
      await open(page, width, height, title)
      await settled(page)
      const enter = await change(page, `[data-piece="${pieces[1]}"]`)
      expect(jump(enter), `${title}, intrare`).toBeLessThan(2)
      await settled(page)
      const inside = (await page.locator(".atlas-square").boundingBox())!
      // Pe desktop scena chiar își schimbă locul, deci testul are ce verifica.
      if (width > 900) expect(Math.abs(inside.x + inside.width / 2 - enter.before.x)).toBeGreaterThan(60)
      expect(jump(await change(page, ".atlas-back")), `${title}, ieșire`).toBeLessThan(2)
      await settled(page)
      const back = (await page.locator(".atlas-square").boundingBox())!
      expect(Math.abs(back.x + back.width / 2 - enter.before.x)).toBeLessThan(2)
      expect(Math.abs(back.width - enter.before.width)).toBeLessThan(2)
    }
  })

test("întreruperile pornesc din locul în care se vede scena și ajung în poziția ultimei alegeri", async ({ page }) => {
  await open(page, 1440, 900)
  await settled(page)
  const link = page.locator(".atlas-link path")
  const entry = await link.getAttribute("d")
  expect(entry).toBeTruthy()
  await change(page, '[data-piece="clase"]')
  // Întors din drum, apoi altă piesă, apoi alt pachet; fiecare în plină mișcare. Pragul este cel al V2.2.
  expect(jump(await change(page, ".atlas-back", 90)), "înapoi din drum").toBeLessThan(12)
  await expect(link).toHaveAttribute("d", "")
  expect(jump(await change(page, '[data-piece="tipuri"]', 40)), "altă piesă din drum").toBeLessThan(12)
  expect(jump(await change(page, '.atlas-row[aria-label="Containere STL"]', 40)), "alt pachet din drum").toBeLessThan(12)
  await settled(page)
  const reached = (await page.locator(".atlas-square").boundingBox())!
  await page.getByRole("button", { name: "Oprește mișcarea" }).click()
  const still = (await page.locator(".atlas-square").boundingBox())!
  expect(Math.abs(reached.x - still.x)).toBeLessThan(1)
  expect(Math.abs(reached.width - still.width)).toBeLessThan(1)
  // La întoarcere, legătura cu rândul ales revine după așezare, în același loc ca înainte.
  await page.getByRole("button", { name: "Pornește mișcarea" }).click()
  await page.locator(".atlas-row", { hasText: "Fundamente" }).click()
  await page.locator(".atlas-back").click()
  await expect(link).toHaveAttribute("d", entry!)
})

for (const { title, pieces } of families)
  test(`${title}: ancorele, contururile și etichetele rămân împreună cât se mută scena`, async ({ page }) => {
    await open(page, 1280, 800, title)
    await settled(page)
    // Toate animațiile sunt oprite în aceeași clipă, deci levitația are aceeași fază peste tot.
    const marks = () =>
      page.evaluate((ids) => {
        return ids.map((id) => {
          const zone = document.querySelector(`[data-zone="${id}"]`)!.getBoundingClientRect()
          const dot = document.querySelector(`[data-anchor="${id}"]`)!.getBoundingClientRect()
          const label = document.querySelector(`[data-piece="${id}"]`)!
          const box = label.getBoundingClientRect()
          const tail = document.querySelector(`[data-anchor="${id}"]`)!.parentElement!.querySelector(".atlas-tail")!
          const matrix = (tail as SVGPathElement).getScreenCTM()!
          const side = label.getAttribute("data-align") === "start"
          return {
            // Locul ancorei pe piesă, ca parte din dreptunghiul conturului.
            x: (dot.x + dot.width / 2 - zone.x) / zone.width,
            y: (dot.y + dot.height / 2 - zone.y) / zone.height,
            size: zone.width,
            height: box.height,
            // Distanța dintre capătul liniei și etichetă, numai la etichetele laterale.
            gap: side ? box.left - (tail.getBoundingClientRect().right || matrix.e) : 0,
          }
        })
      }, pieces)
    const hold = (time?: number) =>
      page.evaluate((t) => {
        for (const a of document.getAnimations()) {
          a.pause()
          if (a.effect?.getComputedTiming().iterations === Infinity) a.currentTime = 0
          else if (t !== undefined) a.currentTime = t
        }
      }, time)
    await hold()
    const rest = await marks()
    await page.evaluate(async (id) => {
      ;(document.querySelector(`[data-piece="${id}"]`) as HTMLElement).click()
      await new Promise((done) => setTimeout(done, 0))
    }, pieces[1])
    for (const time of [0, 130, 260, 400]) {
      await hold(time)
      const now = await marks()
      now.forEach((m, i) => {
        const where = `${pieces[i]}, ${time} ms`
        expect(Math.abs(m.x - rest[i].x) * m.size, where).toBeLessThan(3)
        expect(Math.abs(m.y - rest[i].y) * m.size, where).toBeLessThan(3)
        expect(Math.abs(m.gap - rest[i].gap), where).toBeLessThan(4)
        // Textul etichetei nu se mărește odată cu cadrul.
        expect(Math.abs(m.height - rest[i].height), where).toBeLessThan(1)
      })
    }
  })

test("cu mișcarea oprită, scena trece direct în poziția finală", async ({ page }) => {
  await open(page, 1440, 900)
  await page.getByRole("button", { name: "Oprește mișcarea" }).click()
  const { after } = await change(page, '[data-piece="clase"]')
  const end = (await page.locator(".atlas-square").boundingBox())!
  expect(Math.abs(after.x - end.x - end.width / 2)).toBeLessThan(1)
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})

test("la intrarea în inspecție, panoul nu acoperă etichetele și nu le ia clicurile", async ({ page }) => {
  for (const width of [1440, 1280]) {
    await open(page, width, width === 1440 ? 900 : 800, "Containere STL")
    await page.locator('[data-piece="vector"]').click()
    for (const time of [0, 60, 120, 170, 200, 250, 300, 320, 360, 420, 500]) {
      const blocked = await page.evaluate((at) => {
        for (const a of document.getAnimations()) {
          if (a.effect?.getComputedTiming().iterations === Infinity) continue
          a.pause()
          a.currentTime = at
        }
        const panel = document.querySelector(".atlas-panel")!
        const area = panel.getBoundingClientRect()
        const { opacity, pointerEvents } = getComputedStyle(panel)
        const active = Number(opacity) > 0 || pointerEvents !== "none"
        return [...document.querySelectorAll(".atlas-label")]
          .filter((e) => {
            const r = e.getBoundingClientRect()
            const [x, y] = [r.x + r.width / 2, r.y + r.height / 2]
            // Dreptunghiul întreg al etichetei, nu numai centrul ei.
            return !e.contains(document.elementFromPoint(x, y)) || (active && r.right > area.left)
          })
          .map((e) => e.getAttribute("data-piece"))
      }, time)
      expect(blocked, `${width} px, ${time} ms`).toEqual([])
    }
    // Panoul rămâne complet vizibil la sfârșit.
    await page.evaluate(() => document.getAnimations().forEach((a) => a.play()))
    await expect(page.locator(".atlas-panel")).toHaveCSS("opacity", "1")
  }
})

test("zborul scenei se termină când fila devine ascunsă", async ({ page }) => {
  await open(page, 1440, 900, "Containere STL")
  await page.locator('[data-piece="vector"]').click()
  const flying = () =>
    page.evaluate(
      () =>
        [".atlas-frame", ".atlas-panel"]
          .flatMap((s) => document.querySelector(s)!.getAnimations())
          .filter((a) => a.constructor === Animation).length,
    )
  // Scena și apariția panoului.
  expect(await flying()).toBe(2)
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true })
    document.dispatchEvent(new Event("visibilitychange"))
  })
  await expect.poll(flying, { timeout: 200, intervals: [20] }).toBe(0)
  await expect(page.locator(".atlas-panel")).toHaveCSS("opacity", "1")
})
