// Demonstrația vector din artefact și din panou (SPEC-ATLAS-MEMORY, secțiunea 6).
import type { AxeResults } from "axe-core"
import { test, expect, type Page } from "@playwright/test"
import { blockOrigin, slotCorners, type Point } from "../../web/src/features/library/atlas/memory/geometry"
import { show, vectorPushBack, vectorStart } from "../../web/src/features/library/atlas/memory/model"

let errors: string[] = []
test.beforeEach(({ page }) => {
  errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

const ready = (page: Page) => expect(page.locator(".atlas-viewport")).toHaveAttribute("data-state", "ready")
const label = (page: Page, id: string) => page.locator(`[data-piece="${id}"]`)
const tab = (page: Page, name: string) => page.locator(".atlas-switch").getByRole("button", { name, exact: true })
const panel = (page: Page) => page.getByRole("region", { name: "Demonstrație vector" })
const button = (page: Page, name: string) => panel(page).getByRole("button", { name, exact: true })
const index = (page: Page) => panel(page).getByRole("combobox", { name: "Indexul i" })
const code = (page: Page) => panel(page).locator(".atlas-demo-result code")
const states = (page: Page) => panel(page).locator(".atlas-demo-states dd")
const note = (page: Page) => panel(page).locator(".atlas-demo-note")
const kind = (page: Page) => panel(page).locator(".atlas-demo-kind")
const values = (page: Page) => page.locator(".atlas-demo .demo-item text")

// Stările modelului după n apeluri push_back.
const pushed = (n: number) => {
  let state = vectorStart
  for (let i = 0; i < n; i++) state = vectorPushBack(state).after
  return state
}

async function open(page: Page, { width = 1280, height = 800, still = true } = {}) {
  await page.setViewportSize({ width, height })
  await page.goto("./?atlas")
  await ready(page)
  if (still) await page.getByRole("button", { name: "Oprește mișcarea" }).click()
  if (width <= 900) await page.locator(".atlas-current").click()
  await page.locator(".atlas-row", { hasText: "Containere STL" }).click()
  await ready(page)
  await page.evaluate(() => document.fonts.ready)
  await label(page, "vector").click()
  await expect(panel(page)).toBeVisible()
}

// Clicuri pe push_back în aceeași sarcină, mai rapide decât orice redesenare.
const push = (page: Page, times: number) =>
  page.evaluate((n) => {
    const action = document.querySelector<HTMLElement>(".atlas-demo-action")!
    for (let i = 0; i < n; i++) action.click()
  }, times)

// Câte animații ale desenului există acum.
const animations = (page: Page) =>
  page.evaluate(
    () =>
      document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target?.closest(".atlas-demo")).length,
  )

test("cu mouse-ul: push_back, size și capacity, v[i], refuz și resetare", async ({ page }) => {
  await open(page)
  await expect(code(page)).toHaveText("std::vector<int> v;")
  await expect(states(page)).toHaveText([show(vectorStart)])
  // Exemplul static al piesei nu se repetă.
  await expect(page.locator(".atlas-body pre")).toHaveCount(1)
  await expect(panel(page).locator('[aria-live="polite"]')).toHaveCount(1)

  for (let n = 1; n <= 3; n++) await button(page, "push_back").click()
  await expect(kind(page)).toHaveText("Cod executat")
  await expect(code(page)).toHaveText("v.push_back(1);")
  await expect(states(page)).toHaveText([show(pushed(2)), show(pushed(3))])
  await expect(note(page)).toContainText("libstdc++")
  await expect(panel(page).locator('[data-meter="size"]')).toHaveText("3")
  await expect(panel(page).locator('[data-meter="capacity"]')).toHaveText("4")
  await expect(page.locator('.atlas-demo [data-count="size"]')).toHaveText("size 3")
  await expect(page.locator('.atlas-demo [data-count="capacity"]')).toHaveText("capacity 4")

  // Patru sloturi rezervate, trei ocupate; se deosebesc prin contur și valoare, nu numai prin culoare.
  await expect(page.locator(".atlas-demo .demo-frames polygon")).toHaveCount(4)
  await expect(values(page)).toHaveText(["3", "8", "1"])
  await expect(page.locator(".atlas-demo .demo-frames polygon").first()).not.toHaveCSS("stroke-dasharray", "none")
  await expect(page.locator(".atlas-demo .demo-item polygon").first()).toHaveCSS("stroke-dasharray", "none")

  await index(page).selectOption("1")
  await button(page, "v[1]").click()
  await expect(code(page)).toHaveText("int x = v[1];")
  await expect(note(page)).toContainText("adică 8")
  await expect(states(page)).toHaveText([show(pushed(3)), show(pushed(3))])
  await expect(page.locator(".atlas-demo .demo-item.lit")).toHaveAttribute("data-item", "1")

  // Indexul 3 este rezervat, dar nu ocupat.
  await index(page).selectOption("3")
  await button(page, "v[3]").click()
  await expect(kind(page)).toHaveText("Refuzat: nu se execută")
  await expect(note(page)).toContainText("comportament nedefinit")
  await expect(note(page)).toContainText("v.at(3) ar arunca std::out_of_range")
  await expect(states(page)).toHaveText([show(pushed(3)), show(pushed(3))])
  await expect(page.locator(".atlas-demo .demo-item.lit")).toHaveCount(0)

  await button(page, "Resetează").click()
  await expect(code(page)).toHaveText("std::vector<int> v;")
  await expect(states(page)).toHaveText([show(vectorStart)])
  await expect(page.locator(".atlas-demo polygon")).toHaveCount(0)
  await expect(page.locator("[data-slot]")).toHaveCount(0)
  await expect(page.locator('.atlas-demo [data-count="capacity"]')).toHaveText("capacity 0")
})

test("la 8 elemente push_back este oprit, cu explicație", async ({ page }) => {
  await open(page)
  await push(page, 8)
  const action = button(page, "push_back")
  await expect(action).toHaveAttribute("aria-disabled", "true")
  await expect(panel(page).locator(".atlas-demo-limit")).toContainText("cel mult 8 elemente")
  await action.click({ force: true })
  await expect(kind(page)).toHaveText("Refuzat: nu se execută")
  await expect(note(page)).toContainText("se oprește la 8 elemente")
  await expect(states(page)).toHaveText([show(pushed(8)), show(pushed(8))])
  await expect(values(page)).toHaveCount(8)
})

test("zece clicuri rapide pe push_back dau exact starea modelului", async ({ page }) => {
  await open(page, { still: false })
  await push(page, 10)
  await expect(states(page)).toHaveText([show(pushed(8)), show(pushed(8))])
  await expect(values(page)).toHaveText(pushed(10).items.map(String))
  await expect(page.locator('.atlas-demo [data-count="size"]')).toHaveText("size 8")
  await expect(page.locator('.atlas-demo [data-count="capacity"]')).toHaveText("capacity 8")

  // Și cu o redesenare între clicuri: fiecare animație este înlocuită de următoarea.
  await button(page, "Resetează").click()
  await page.evaluate(async () => {
    const action = document.querySelector<HTMLElement>(".atlas-demo-action")!
    for (let i = 0; i < 10; i++) {
      action.click()
      await new Promise((done) => setTimeout(done, 0))
    }
  })
  await expect(states(page)).toHaveText([show(pushed(8)), show(pushed(8))])
  await expect(values(page)).toHaveText(pushed(10).items.map(String))
  await expect.poll(() => animations(page)).toBe(0)
})

test("realocarea se vede în ordine și durează cel mult 1,2 s", async ({ page }) => {
  await open(page, { still: false })
  await push(page, 4)
  await expect(values(page)).toHaveCount(4)
  const seen = await page.evaluate(async () => {
    document.querySelector<HTMLElement>(".atlas-demo-action")!.click()
    while (document.querySelector('[data-meter="capacity"]')!.textContent !== "8") await Promise.resolve()
    return document.getAnimations().flatMap((a) => {
      const target = (a.effect as KeyframeEffect).target!
      if (!target.closest(".atlas-demo")) return []
      const role = target.classList.contains("demo-frames")
        ? "new"
        : target.classList.contains("demo-old")
          ? "old"
          : "item" + target.getAttribute("data-item")
      const { delay, endTime } = a.effect!.getComputedTiming()
      return [{ role, start: Number(delay), end: Number(endTime) }]
    })
  })
  const by = Object.fromEntries(seen.map((s) => [s.role, s]))
  expect(Object.keys(by).sort()).toEqual(["item0", "item1", "item2", "item3", "item4", "new", "old"])
  const moves = [0, 1, 2, 3].map((i) => by["item" + i])
  expect(by.new.start).toBe(0)
  moves.forEach((move, i) => {
    expect(move.start).toBeGreaterThanOrEqual(by.new.end - 0.01)
    if (i) expect(move.start).toBeGreaterThan(moves[i - 1].start)
  })
  expect(by.old.start).toBeGreaterThanOrEqual(Math.max(...moves.map((m) => m.end)) - 0.01)
  expect(by.item4.start).toBeGreaterThanOrEqual(by.old.end - 0.01)
  expect(Math.max(...seen.map((s) => s.end))).toBeLessThanOrEqual(1200)
  await expect.poll(() => animations(page)).toBe(0)
  await expect(page.locator(".atlas-demo .demo-old")).toHaveCSS("opacity", "0")
})

test("în timpul realocării, clicul pe o valoare vizibilă o citește", async ({ page }) => {
  await open(page, { still: false })
  await page.addStyleTag({ content: ".atlas-bob, .atlas-tie, .atlas-label { animation: none !important }" })
  await push(page, 1)
  await expect(values(page)).toHaveCount(1)
  await expect.poll(() => animations(page)).toBe(0)
  for (const time of [60, 190, 330, 480]) {
    await button(page, "Resetează").click()
    await push(page, 1)
    await expect(values(page)).toHaveCount(1)
    await expect.poll(() => animations(page)).toBe(0)
    const hit = await page.evaluate(async (at) => {
      document.querySelector<HTMLElement>(".atlas-demo-action")!.click()
      while (document.querySelector('[data-meter="capacity"]')!.textContent !== "2") await Promise.resolve()
      for (const a of document.getAnimations()) {
        a.pause()
        a.currentTime = at
      }
      const value = document.querySelector('.atlas-demo [data-item="0"] text')!.getBoundingClientRect()
      const target = document.elementFromPoint(value.x + value.width / 2, value.y + value.height / 2)!
      const slot = target.getAttribute("data-slot")
      target.dispatchEvent(new MouseEvent("click", { bubbles: true }))
      return slot
    }, time)
    expect(hit, `${time} ms`).toBe("0")
    await expect(code(page)).toHaveText("int x = v[0];")
  }
})

test("cu mișcarea oprită apare direct starea finală, iar repornirea nu reia animația", async ({ page }) => {
  await open(page)
  await push(page, 4)
  await button(page, "push_back").click()
  await expect(values(page)).toHaveCount(5)
  expect(await animations(page)).toBe(0)
  await page.getByRole("button", { name: "Pornește mișcarea" }).click()
  await expect(page.getByRole("button", { name: "Oprește mișcarea" })).toBeVisible()
  expect(await animations(page)).toBe(0)
})

test("cu mișcare redusă de sistem apare direct starea finală", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, { still: false })
  await push(page, 4)
  await button(page, "push_back").click()
  await expect(values(page)).toHaveCount(5)
  expect(await animations(page)).toBe(0)
})

test("la schimbarea componentei animațiile se anulează, iar starea rămâne cât ține inspecția", async ({ page }) => {
  await open(page, { still: false })
  await push(page, 4)
  await expect(values(page)).toHaveCount(4)
  const left = await page.evaluate(async () => {
    const until = async (done: () => boolean) => {
      while (!done()) await Promise.resolve()
    }
    document.querySelector<HTMLElement>(".atlas-demo-action")!.click()
    await until(() => !!document.querySelector(".atlas-demo .demo-old"))
    const running = document
      .getAnimations()
      .filter((a) => (a.effect as KeyframeEffect).target?.closest(".atlas-demo"))
    const tabs = [...document.querySelectorAll<HTMLElement>(".atlas-switch button")]
    tabs.find((t) => t.textContent === "deque")!.click()
    await until(() => !document.querySelector("svg.demo-vector *"))
    return { before: running.length, after: running.filter((a) => a.playState !== "idle").length }
  })
  expect(left.before).toBeGreaterThan(0)
  expect(left.after).toBe(0)
  // Panoul vector dispare; deque are demonstrația lui, deci un singur bloc de cod, fără exemplul static.
  await expect(panel(page)).toHaveCount(0)
  await expect(page.locator(".atlas-body pre")).toHaveText("std::deque<int> d{4, 7};")

  await tab(page, "vector").click()
  await expect(states(page)).toHaveText([show(pushed(4)), show(pushed(5))])
  await expect(values(page)).toHaveCount(5)
  // Revenirea nu reia ultimul pas.
  expect(await animations(page)).toBe(0)

  await page.keyboard.press("Escape")
  await expect(page.locator(".atlas-demo *")).toHaveCount(0)
  await label(page, "vector").click()
  await expect(states(page)).toHaveText([show(vectorStart)])
})

test("cu tastatura: push_back, alegerea indexului, v[i] și resetare", async ({ page }) => {
  await open(page)
  await button(page, "push_back").focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press("Space")
  await expect(states(page)).toHaveText([show(pushed(1)), show(pushed(2))])
  await page.keyboard.press("Tab")
  await expect(index(page)).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(index(page)).toHaveValue("1")
  await page.keyboard.press("Tab")
  await expect(button(page, "v[1]")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(code(page)).toHaveText("int x = v[1];")
  await page.keyboard.press("Tab")
  await expect(button(page, "Resetează")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(states(page)).toHaveText([show(vectorStart)])
})

test("clicul pe un slot din artefact citește elementul sau explică refuzul", async ({ page }) => {
  await open(page)
  await push(page, 3)
  await expect(page.locator("[data-slot]")).toHaveCount(4)
  await page.locator('[data-slot="2"]').click()
  await expect(code(page)).toHaveText("int x = v[2];")
  await expect(index(page)).toHaveValue("2")
  await expect(page.locator(".atlas-demo .demo-item.lit")).toHaveAttribute("data-item", "2")
  await page.locator('[data-slot="3"]').click()
  await expect(code(page)).toHaveText("int x = v[3];")
  await expect(note(page)).toContainText("comportament nedefinit")
  await expect(label(page, "vector")).toHaveAttribute("aria-current", "true")
})

// Punct în poligon, prin numărarea laturilor traversate.
function inside([x, y]: Point, polygon: Point[]) {
  let odd = false
  polygon.forEach(([x1, y1], i) => {
    const [x2, y2] = polygon[(i + 1) % polygon.length]
    if (y1 > y !== y2 > y && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) odd = !odd
  })
  return odd
}
const parse = (points: string) => points.split(" ").map((p) => p.split(",").map(Number) as unknown as Point)

test("toate cele 8 sloturi ale ambelor blocuri stau în conturul sticlei", async ({ page }) => {
  await open(page)
  const glass = parse((await page.locator('[data-zone="vector"]').getAttribute("points"))!)
  // Blocul din față (primul alocat) și cel din spate, în coordonatele specificației.
  expect(slotCorners(blockOrigin(1), 0)).toEqual([
    [388, 344],
    [445, 329],
    [493, 347],
    [436, 362],
  ])
  expect(slotCorners(blockOrigin(2), 0)[0]).toEqual([333, 324])
  for (const block of [1, 2])
    for (let i = 0; i < 8; i++)
      for (const corner of slotCorners(blockOrigin(block), i))
        expect(inside(corner, glass), `blocul ${block}, slotul ${i}, ${corner}`).toBe(true)

  // Desenul folosește aceleași coordonate: blocul al treilea este în față, al patrulea în spate.
  for (const [n, block, capacity] of [
    [3, 3, 4],
    [5, 4, 8],
  ]) {
    await push(page, n - (await values(page).count()))
    await expect(page.locator("[data-slot]")).toHaveCount(capacity)
    const hits = await page.locator("[data-slot]").evaluateAll((all) => all.map((e) => e.getAttribute("points")))
    expect(hits).toEqual(Array.from({ length: capacity }, (_, i) => slotCorners(blockOrigin(block), i).join(" ")))
    const drawn = await page
      .locator(".atlas-demo .demo-frames polygon")
      .evaluateAll((all) => all.map((e) => e.getAttribute("points")!))
    expect(drawn).toHaveLength(capacity)
    for (const point of drawn.flatMap(parse)) expect(inside(point, glass), String(point)).toBe(true)
  }
})

// Cel mai mic text din desen, în px pe ecran.
const smallest = (page: Page) =>
  page.evaluate(() => {
    const svg = document.querySelector(".demo-vector")!.closest("svg")!
    const unit = svg.getBoundingClientRect().width / 1254
    return Math.min(...[...svg.querySelectorAll("text")].map((t) => parseFloat(getComputedStyle(t).fontSize) * unit))
  })

for (const [width, height] of [
  [1280, 800],
  [390, 844],
])
  test(`la ${width} px, textul din desen are cel puțin 12 px`, async ({ page }) => {
    await open(page, { width, height })
    await push(page, 8)
    await expect(values(page)).toHaveCount(8)
    await expect.poll(() => smallest(page)).toBeGreaterThanOrEqual(12)
  })

test("axe nu găsește probleme în panoul demonstrației", async ({ page }) => {
  await open(page)
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
  const audit = () =>
    page.evaluate(async () => {
      const axe = (window as unknown as { axe: { run: (options: object) => Promise<AxeResults> } }).axe
      const result = await axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } })
      return result.violations.map((v) => v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))
    })
  expect(await audit()).toEqual([])
  await push(page, 8)
  await button(page, "push_back").click({ force: true })
  await expect(kind(page)).toHaveText("Refuzat: nu se execută")
  expect(await audit()).toEqual([])
  await button(page, "v[0]").click()
  await expect(kind(page)).toHaveText("Cod executat")
  expect(await audit()).toEqual([])
})

test.describe("pe mobil, cu atingere", () => {
  test.use({ hasTouch: true })

  test("comenzile stau sub artefact, au cel puțin 44 px și nu apare scroll orizontal", async ({ page }) => {
    await open(page, { width: 390, height: 844 })
    const box = async (selector: string) => (await page.locator(selector).boundingBox())!
    const [square, demo, labels] = [
      await box(".atlas-square"),
      await box(".atlas-demo-panel"),
      await box(".atlas-labels"),
    ]
    expect(demo.y).toBeGreaterThanOrEqual(square.y + square.height - 1)
    expect(demo.y - square.y - square.height).toBeLessThanOrEqual(24)
    expect(demo.y + demo.height).toBeLessThanOrEqual(labels.y + 1)
    const controls = panel(page).locator(".atlas-demo-controls :is(button, select)")
    await expect(controls).toHaveCount(4)
    for (const control of await controls.all()) {
      const { width, height } = (await control.boundingBox())!
      expect(+Math.min(width, height).toFixed(2)).toBeGreaterThanOrEqual(44)
    }

    for (let i = 0; i < 3; i++) await button(page, "push_back").tap()
    await expect(states(page)).toHaveText([show(pushed(2)), show(pushed(3))])
    await index(page).selectOption("2")
    await button(page, "v[2]").tap()
    await expect(code(page)).toHaveText("int x = v[2];")
    await page.locator('[data-slot="0"]').tap()
    await expect(code(page)).toHaveText("int x = v[0];")
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await button(page, "Resetează").tap()
    await expect(states(page)).toHaveText([show(vectorStart)])
  })
})
