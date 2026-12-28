// Demonstrația deque din artefact și din panou (SPEC-ATLAS-MEMORY, secțiunile 5 și 6).
import { test, expect, type Page } from "@playwright/test"
import { cellCorners } from "../../web/src/features/library/atlas/memory/geometry"
import {
  dequeBlocks,
  dequeCaption,
  dequePop,
  dequePush,
  dequeStart,
  dequeView,
  show,
  type DequeState,
} from "../../web/src/features/library/atlas/memory/model"
import {
  animations,
  audit,
  button,
  open,
  outside,
  panel,
  press,
  result,
  smallest,
} from "./memory-page"

let errors: string[] = []
test.beforeEach(({ page }) => {
  errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

type Name = "push_front" | "push_back" | "pop_front" | "pop_back"
// Pașii modelului pentru aceleași apăsări.
function model(names: Name[]) {
  let state = dequeStart
  return names.map((name) => {
    const [op, end] = name.split("_") as ["push" | "pop", "front" | "back"]
    const step = (op === "push" ? dequePush : dequePop)(state, end)
    state = step.after
    return step
  })
}
const last = (names: Name[]) => model(names).at(-1)!
const times = (n: number, name: Name) => Array<Name>(n).fill(name)

const values = (page: Page) => page.locator("svg.demo-deque .demo-item text")
const blocks = (page: Page) => page.locator("svg.demo-deque .demo-block")
// Unde este desenat fiecare element, după poziția lui.
const places = (page: Page) =>
  page
    .locator("svg.demo-deque .demo-item")
    .evaluateAll((all) =>
      Object.fromEntries(
        all.map((e) => [e.getAttribute("data-item")!, e.querySelector("polygon")!.getAttribute("points")!]),
      ),
    )
const matches = async (page: Page, names: Name[]) => {
  const step = last(names)
  await expect(result(page, "deque").states).toHaveText([show(step.before), show(step.after)])
  await expect(values(page)).toHaveText(step.after.items.map(String))
  await expect(blocks(page)).toHaveCount(dequeBlocks(step.after).length)
}

test("fereastra desenului: o inserare nu o mută, iar blocurile ocupate încap mereu între x 360 și 900", () => {
  expect(cellCorners(0, 0)[0][0]).toBeGreaterThanOrEqual(360)
  expect(cellCorners(dequeView - 1, 3)[1][0]).toBeLessThanOrEqual(900)
  const seen = new Set<string>()
  const queue: DequeState[] = [dequeStart]
  const broken: string[] = []
  while (queue.length) {
    const state = queue.pop()!
    for (const operation of [dequePush, dequePop])
      for (const end of ["front", "back"] as const) {
        const step = operation(state, end)
        if (step.refused) continue
        const next = step.after
        const key = [next.first, next.items.length, next.view].join()
        if (operation === dequePush && next.view !== state.view) broken.push("inserarea mută fereastra: " + key)
        if (dequeBlocks(next).some((b) => b.id < next.view || b.id >= next.view + dequeView))
          broken.push("bloc în afara ferestrei: " + key)
        if (Math.abs(next.first) > 24 || seen.has(key)) continue
        seen.add(key)
        queue.push(next)
      }
  }
  expect(broken).toEqual([])
  expect(seen.size).toBeGreaterThan(300)
})

test("cu mouse-ul: ambele capete, blocuri de câte 4, eticheta conceptuală și resetare", async ({ page }) => {
  await open(page, "deque")
  const shown = result(page, "deque")
  await expect(shown.code).toHaveText("std::deque<int> d{4, 7};")
  await expect(shown.states).toHaveText([show(dequeStart)])
  await expect(values(page)).toHaveText(["4", "7"])
  // Exemplul static al piesei nu se repetă.
  await expect(page.locator(".atlas-body pre")).toHaveCount(1)
  await expect(panel(page, "deque").getByText(dequeCaption)).toBeVisible()
  await expect(page.locator("svg.demo-deque")).toContainText("reprezentare conceptuală")

  await button(page, "deque", "push_front").click()
  await expect(shown.code).toHaveText("d.push_front(2);")
  await matches(page, ["push_front"])
  await button(page, "deque", "push_back").click()
  await matches(page, ["push_front", "push_back"])
  await button(page, "deque", "pop_front").click()
  await expect(shown.code).toHaveText("d.pop_front();")
  await matches(page, ["push_front", "push_back", "pop_front"])
  await button(page, "deque", "pop_back").click()
  await expect(shown.code).toHaveText("d.pop_back();")
  await matches(page, ["push_front", "push_back", "pop_front", "pop_back"])
  await expect(shown.size).toHaveText("2")
  // Fiecare bloc are 4 poziții: ocupate sau libere.
  for (const block of await blocks(page).all()) {
    const id = await block.getAttribute("data-block")
    const free = await block.locator(".demo-free").count()
    const state = last(["push_front", "push_back", "pop_front", "pop_back"]).after
    expect(free).toBe(dequeBlocks(state).find((b) => String(b.id) === id)!.cells.filter((c) => c === null).length)
  }
  await expect(panel(page, "deque")).not.toContainText("contigu")

  await button(page, "deque", "Resetează").click()
  await expect(shown.states).toHaveText([show(dequeStart)])
  await expect(values(page)).toHaveText(["4", "7"])
})

test("o inserare la oricare capăt nu mută celelalte elemente, nici după eliminări", async ({ page }) => {
  await open(page, "deque")
  const names: Name[] = [
    ...times(6, "push_front"),
    ...times(8, "pop_front"),
    ...times(8, "push_back"),
    ...times(7, "pop_front"),
    ...times(7, "push_back"),
    ...times(8, "pop_back"),
    ...times(8, "push_front"),
  ]
  const steps = model(names)
  let before = await places(page)
  for (const [i, name] of names.entries()) {
    await button(page, "deque", name).click()
    await expect(values(page)).toHaveText(steps[i].after.items.map(String))
    const now = await places(page)
    if (name.startsWith("push"))
      for (const [position, points] of Object.entries(before)) expect(now[position], `${i}: ${name}`).toBe(points)
    before = now
  }
})

test("pop pe un deque gol este refuzat ca nedefinit, iar la 8 elemente push este oprit", async ({ page }) => {
  await open(page, "deque")
  const shown = result(page, "deque")
  await press(page, ["pop_front", "pop_back"])
  for (const name of ["pop_front", "pop_back"] as const) {
    await expect(button(page, "deque", name)).toHaveAttribute("aria-disabled", "true")
    await button(page, "deque", name).click({ force: true })
    await expect(shown.kind).toHaveText("Refuzat: nu se execută")
    await expect(shown.note).toContainText(`${name}() are aici comportament nedefinit`)
    await expect(values(page)).toHaveCount(0)
  }

  await press(page, times(8, "push_back"))
  for (const name of ["push_front", "push_back"] as const) {
    await expect(button(page, "deque", name)).toHaveAttribute("aria-disabled", "true")
    await button(page, "deque", name).click({ force: true })
    await expect(shown.kind).toHaveText("Refuzat: nu se execută")
    await expect(shown.note).toContainText("se oprește la 8 elemente")
    await expect(values(page)).toHaveCount(8)
  }
})

const quick: Name[] = [
  "push_front",
  "push_back",
  "push_front",
  "pop_back",
  "pop_front",
  "push_back",
  "push_front",
  "push_front",
  "pop_back",
  "push_back",
]

test("zece operații rapide dau exact starea modelului", async ({ page }) => {
  await open(page, "deque", { still: false })
  await press(page, quick)
  await matches(page, quick)
  await expect.poll(() => animations(page)).toBe(0)

  // Și cu o redesenare între apăsări: fiecare animație este înlocuită de următoarea.
  await button(page, "deque", "Resetează").click()
  for (const name of quick) await press(page, [name])
  await matches(page, quick)
  await expect.poll(() => animations(page)).toBe(0)
  await expect(page.locator("svg.demo-deque .demo-pulse").first()).toHaveCSS("opacity", "0")
})

test("impulsul și elementul se mișcă, iar cu mișcare redusă apare direct starea finală", async ({ page }) => {
  await open(page, "deque", { still: false })
  const moving = (name: string) =>
    page.evaluate(async (text) => {
      const before = document.querySelector(".atlas-demo-result")!.textContent
      const buttons = [...document.querySelectorAll<HTMLElement>(".atlas-demo-panel button")]
      buttons.find((b) => b.textContent === text)!.click()
      while (document.querySelector(".atlas-demo-result")!.textContent === before) await Promise.resolve()
      return document.getAnimations().flatMap((a) => {
        const target = (a.effect as KeyframeEffect).target!
        if (!target.closest(".atlas-demo")) return []
        return [target.getAttribute("data-pulse") ?? target.getAttribute("class")!.split(" ")[0]]
      })
    }, name)
  expect((await moving("push_front")).sort()).toEqual(["demo-item", "front"])
  expect((await moving("pop_back")).sort()).toEqual(["back", "demo-old"])

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(page.locator(".atlas")).toHaveClass(/\bquiet\b/)
  await expect.poll(() => animations(page)).toBe(0)
  expect(await moving("push_back")).toEqual([])
  await expect(values(page)).toHaveText(last(["push_front", "pop_back", "push_back"]).after.items.map(String))
})

test("cu tastatura: toate operațiile și resetarea", async ({ page }) => {
  await open(page, "deque")
  await button(page, "deque", "push_front").focus()
  await page.keyboard.press("Enter")
  for (const name of ["push_back", "pop_front", "pop_back"]) {
    await page.keyboard.press("Tab")
    await expect(button(page, "deque", name)).toBeFocused()
    await page.keyboard.press("Space")
  }
  await matches(page, ["push_front", "push_back", "pop_front", "pop_back"])
  await page.keyboard.press("Tab")
  await expect(button(page, "deque", "Resetează")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(result(page, "deque").states).toHaveText([show(dequeStart)])
})

for (const [width, height] of [
  [1280, 800],
  [390, 844],
])
  test(`la ${width} px, 8 elemente stau în conturul plăcii, cu text de cel puțin 12 px`, async ({ page }) => {
    await open(page, "deque", { width, height })
    // Cele 8 elemente ocupă trei blocuri, în ambele sensuri, și după ce fereastra a alunecat.
    for (const names of [
      times(6, "push_front"),
      times(6, "push_back"),
      [...times(6, "push_back"), ...times(8, "pop_front"), ...times(8, "push_back")],
    ]) {
      await press(page, ["Resetează", ...names])
      await expect(values(page)).toHaveText(last(names).after.items.map(String))
      await expect.poll(() => outside(page, "deque")).toEqual([])
      await expect.poll(() => smallest(page, "deque")).toBeGreaterThanOrEqual(12)
      // Cifrele nu trec în celula vecină.
      const wide = await values(page).evaluateAll((all) =>
        all.filter((t) => {
          const cell = t.parentElement!.querySelector("polygon")!.getBoundingClientRect()
          return t.getBoundingClientRect().width > cell.width + 0.5
        }),
      )
      expect(wide).toHaveLength(0)
    }
  })

test("axe nu găsește probleme în demonstrația deque", async ({ page }) => {
  await open(page, "deque")
  expect(await audit(page)).toEqual([])
  await press(page, ["pop_back", "pop_back", "pop_back"])
  await expect(result(page, "deque").kind).toHaveText("Refuzat: nu se execută")
  expect(await audit(page)).toEqual([])
  await press(page, times(8, "push_front"))
  await expect(values(page)).toHaveCount(8)
  expect(await audit(page)).toEqual([])
})

test.describe("pe mobil, cu atingere", () => {
  test.use({ hasTouch: true })

  test("comenzile și eticheta stau sub artefact, au cel puțin 44 px și nu apare scroll orizontal", async ({ page }) => {
    await open(page, "deque", { width: 390, height: 844 })
    const square = (await page.locator(".atlas-square").boundingBox())!
    const demo = (await page.locator(".atlas-demo-panel").boundingBox())!
    const labels = (await page.locator(".atlas-labels").boundingBox())!
    expect(demo.y).toBeGreaterThanOrEqual(square.y + square.height - 1)
    expect(demo.y - square.y - square.height).toBeLessThanOrEqual(24)
    expect(demo.y + demo.height).toBeLessThanOrEqual(labels.y + 1)
    await expect(panel(page, "deque").getByText(dequeCaption)).toBeVisible()
    const controls = panel(page, "deque").locator(".atlas-demo-controls button")
    await expect(controls).toHaveCount(5)
    for (const control of await controls.all()) {
      const { width, height } = (await control.boundingBox())!
      expect(+Math.min(width, height).toFixed(2)).toBeGreaterThanOrEqual(44)
    }
    const names: Name[] = ["push_front", "push_back", "pop_front", "pop_back"]
    for (const name of names) await button(page, "deque", name).tap()
    await matches(page, names)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await button(page, "deque", "Resetează").tap()
    await expect(result(page, "deque").states).toHaveText([show(dequeStart)])
  })
})
