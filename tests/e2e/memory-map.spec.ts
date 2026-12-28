// Demonstrația map din artefact și din panou, și păstrarea stărilor între cele trei componente MEMORY.
import { test, expect, type Page } from "@playwright/test"
import {
  mapAccess,
  mapAssign,
  mapComparisons,
  mapFind,
  mapInsert,
  mapStart,
  show,
  vectorPushBack,
  vectorStart,
  dequePush,
  dequeStart,
  type MapState,
  type Step,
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
  tab,
  label,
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

// Perechile desenate, de la stânga la dreapta pe ecran.
const drawn = (page: Page) =>
  page.locator("svg.demo-map .demo-node").evaluateAll((all) =>
    all
      .map((node) => ({
        x: node.querySelector("rect")!.getBoundingClientRect().x,
        key: Number(node.querySelector('[data-part="key"]')!.textContent),
        value: Number(node.querySelector('[data-part="value"]')!.textContent),
      }))
      .sort((a, b) => a.x - b.x)
      .map(({ key, value }) => ({ key, value })),
  )
// Desenul arată exact modelul, în ordinea cheilor.
const matches = async (page: Page, state: MapState) => {
  await expect.poll(() => drawn(page)).toEqual(state.items)
  await expect(page.locator("svg.demo-map .demo-link")).toHaveCount(state.items.length - 1)
  await expect(result(page, "map").size).toHaveText(String(state.items.length))
}
const node = (page: Page, key: number) => page.locator(`svg.demo-map .demo-node[data-key="${key}"]`)
const reply = (page: Page) => page.locator("svg.demo-map .demo-result")

// Apăsările care aduc stepperul de la valoarea „from” la „to”.
const turn = (name: string, from: number, to: number, step: number) =>
  Array<string>(Math.abs(to - from) / step).fill((to > from ? "Crește " : "Scade ") + name)
const key = (from: number, to: number) => turn("cheia k", from, to, 1)
const value = (from: number, to: number) => turn("valoarea v", from, to, 10)

// Șase perechi: maximul demonstrației.
const fill = [
  ...key(3, 1),
  "insert",
  ...key(1, 3),
  "insert",
  ...key(3, 4),
  "insert",
  ...key(4, 9),
  ...value(30, 90),
  "insert",
]
const full = [mapInsert, mapInsert, mapInsert, mapInsert].reduce(
  (state, insert, i) => insert(state, [1, 3, 4, 9][i], [30, 30, 30, 90][i]).after,
  mapStart,
)

test("cu mouse-ul: alegere k și v, insert, at, find, m[k] și resetare", async ({ page }) => {
  await open(page, "map")
  const shown = result(page, "map")
  await expect(shown.code).toHaveText("std::map<int, int> m{{2, 20}, {5, 50}};")
  await expect(shown.states).toHaveText([show(mapStart)])
  await matches(page, mapStart)
  // Fără câmpuri de text libere; exemplul static al piesei nu se repetă.
  await expect(panel(page, "map").locator("input, textarea, [contenteditable]")).toHaveCount(0)
  await expect(page.locator(".atlas-body pre")).toHaveCount(1)

  const done = async (step: Step<MapState>) => {
    await expect(shown.code).toHaveText(step.code)
    await expect(shown.note).toHaveText(step.note)
    await expect(shown.states).toHaveText([show(step.before), show(step.after)])
    await matches(page, step.after)
    return step.after
  }
  await button(page, "map", "m.insert({3, 30})").click()
  let state = await done(mapInsert(mapStart, 3, 30))
  await expect(node(page, 3)).toHaveClass(/\bfresh\b/)

  await button(page, "map", "Crește valoarea v").click()
  await button(page, "map", "m.insert({3, 40})").click()
  state = await done(mapInsert(state, 3, 40))
  await expect(reply(page)).toHaveText("3 există deja")

  await button(page, "map", "m.at(3) = 40").click()
  state = await done(mapAssign(state, 3, 40))
  await expect(reply(page)).toHaveText("30 → 40")
  await expect(node(page, 3)).toHaveClass(/\blit\b/)

  await button(page, "map", "Scade cheia k").click()
  await button(page, "map", "Scade cheia k").click()
  await expect(button(page, "map", "Scade cheia k")).toHaveAttribute("aria-disabled", "true")
  await button(page, "map", "m.at(1) = 40").click()
  await done(mapAssign(state, 1, 40))
  await expect(shown.kind).toHaveText("Refuzat: nu se execută")
  await expect(shown.note).toContainText("std::out_of_range")
  await expect(reply(page)).toHaveCount(0)

  await button(page, "map", "m[1]").click()
  state = await done(mapAccess(state, 1))
  await expect(node(page, 1)).toHaveClass(/\bfresh\b/)
  await expect(node(page, 1).locator('[data-part="value"]')).toHaveText("0")
  await expect(reply(page)).toHaveText("nou: {1, 0}")
  await expect(shown.note).toContainText("a inserat-o cu valoarea 0")

  await button(page, "map", "m[1]").click()
  await done(mapAccess(state, 1))
  await expect(reply(page)).toHaveText("m[1] → 0")
  await expect(page.locator("svg.demo-map .fresh")).toHaveCount(0)

  await button(page, "map", "Resetează").click()
  await expect(shown.states).toHaveText([show(mapStart)])
  await matches(page, mapStart)
  await expect(button(page, "map", "m.insert({3, 30})")).toBeVisible()
})

test("find nu schimbă nicio valoare, nici în model, nici în desen, iar cheile rămân ordonate", async ({ page }) => {
  await open(page, "map")
  const shown = result(page, "map")
  await press(page, fill)
  await matches(page, full)
  // Desenul întreg, fără evidențiere: locuri, chei și valori.
  const picture = () =>
    page
      .locator("svg.demo-map .demo-box, svg.demo-map .demo-node text, svg.demo-map .demo-link")
      .evaluateAll((all) =>
        all.map((e) => [e.getAttribute("x"), e.getAttribute("y"), e.getAttribute("x1"), e.textContent].join()),
      )
  const before = await picture()
  await press(page, key(9, 1))
  for (let k = 1; k <= 9; k++) {
    if (k > 1) await press(page, key(k - 1, k))
    await button(page, "map", `m.find(${k})`).click()
    const step = mapFind(full, k)
    expect(step.after).toBe(full)
    await expect(shown.code).toHaveText(step.code)
    await expect(shown.states).toHaveText([show(full), show(full)])
    const found = full.items.some((p) => p.key === k)
    const path = mapComparisons(full, k)
    await expect(reply(page)).toHaveText(`${path.join(" → ")}: ${found ? "găsit" : "end()"}`)
    await expect(page.locator("svg.demo-map .compared")).toHaveCount(path.length)
    await expect(page.locator("svg.demo-map .lit")).toHaveCount(found ? 1 : 0)
    // Rezultatul este spus și în panou: perechea găsită sau m.end().
    await expect(shown.note).toHaveText(step.note)
    expect(step.note).toContain(found ? `it indică perechea {${k}, ` : "find întoarce m.end()")
    expect(await picture()).toEqual(before)
  }
})

test("la 6 perechi o cheie nouă este refuzată, cu explicație", async ({ page }) => {
  await open(page, "map")
  await press(page, fill)
  await press(page, key(9, 7))
  for (const name of ["m.insert({7, 90})", "m[7]"]) {
    await button(page, "map", name).click()
    await expect(result(page, "map").kind).toHaveText("Refuzat: nu se execută")
    await expect(result(page, "map").note).toContainText("cel mult 6 perechi")
    await matches(page, full)
  }
})

test("zece operații rapide dau exact starea modelului", async ({ page }) => {
  await open(page, "map", { still: false })
  // Zece operații, cu alegerile schimbate între ele, toate în aceeași sarcină.
  // Butoanele sunt numite după operație: textul lor cu k și v nu apucă să se redeseneze.
  const names = [
    "insert",
    "Crește cheia k",
    "access",
    "Crește valoarea v",
    "at",
    "find",
    "Crește cheia k",
    "insert",
    "at",
    "Crește cheia k",
    "find",
    "access",
    "Crește cheia k",
    "insert",
    "access",
  ]
  const operations: ((state: MapState) => Step<MapState>)[] = [
    (s) => mapInsert(s, 3, 30),
    (s) => mapAccess(s, 4),
    (s) => mapAssign(s, 4, 40),
    (s) => mapFind(s, 4),
    (s) => mapInsert(s, 5, 40),
    (s) => mapAssign(s, 5, 40),
    (s) => mapFind(s, 6),
    (s) => mapAccess(s, 6),
    (s) => mapInsert(s, 7, 40),
    (s) => mapAccess(s, 7),
  ]
  let state = mapStart
  const steps = operations.map((operation) => {
    const step = operation(state)
    state = step.after
    return step
  })
  await press(page, names)
  await matches(page, state)
  await expect(result(page, "map").states).toHaveText([show(steps[9].before), show(state)])
  await expect.poll(() => animations(page)).toBe(0)
})

test("comparațiile se animă fără să mute nimic, iar cu mișcare redusă apare direct starea finală", async ({
  page,
}) => {
  await open(page, "map", { still: false })
  const moving = (name: string) =>
    page.evaluate(async (text) => {
      const before = document.querySelector(".atlas-demo-result")!.textContent
      const buttons = [...document.querySelectorAll<HTMLElement>(".atlas-demo-panel button")]
      buttons.find((b) => b.textContent === text)!.click()
      while (document.querySelector(".atlas-demo-result")!.textContent === before) await Promise.resolve()
      return document.getAnimations().flatMap((a) => {
        const effect = a.effect as KeyframeEffect
        if (!effect.target!.closest(".atlas-demo")) return []
        return [{ role: effect.target!.getAttribute("class")!.split(" ")[0], delay: effect.getTiming().delay! }]
      })
    }, name)
  const search = await moving("m.find(3)")
  expect(search.map((a) => a.role).sort()).toEqual(["demo-result", "demo-ring", "demo-ring"])
  // Comparațiile se aprind pe rând, iar rezultatul la urmă.
  const delays = search.map((a) => a.delay).sort((a, b) => a - b)
  expect(new Set(delays).size).toBe(3)

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(page.locator(".atlas")).toHaveClass(/\bquiet\b/)
  await expect.poll(() => animations(page)).toBe(0)
  expect(await moving("m[3]")).toEqual([])
  await matches(page, mapAccess(mapStart, 3).after)
})

test("cu tastatura: stepper, toate operațiile și resetarea", async ({ page }) => {
  await open(page, "map")
  await button(page, "map", "Crește cheia k").focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press("Tab")
  await expect(button(page, "map", "Scade valoarea v")).toBeFocused()
  await page.keyboard.press("Space")
  await page.keyboard.press("Tab")
  await expect(button(page, "map", "Crește valoarea v")).toBeFocused()
  for (const name of ["m.insert({4, 20})", "m.at(4) = 20", "m.find(4)", "m[4]"]) {
    await page.keyboard.press("Tab")
    await expect(button(page, "map", name)).toBeFocused()
    await page.keyboard.press("Enter")
  }
  await matches(page, mapInsert(mapStart, 4, 20).after)
  await expect(result(page, "map").code).toHaveText("int x = m[4];")
  await page.keyboard.press("Tab")
  await expect(button(page, "map", "Resetează")).toBeFocused()
  await page.keyboard.press("Enter")
  await matches(page, mapStart)
})

for (const [width, height] of [
  [1280, 800],
  [390, 844],
])
  test(`la ${width} px, 6 perechi stau în conturul bazei, cu text de cel puțin 12 px`, async ({ page }) => {
    await open(page, "map", { width, height })
    await press(page, fill)
    await matches(page, full)
    // Cel mai lung rând de sub noduri: o căutare cu trei comparații.
    await press(page, ["find"])
    await expect(reply(page)).toContainText("găsit")
    await expect.poll(() => outside(page, "map")).toEqual([])
    await expect.poll(() => smallest(page, "map")).toBeGreaterThanOrEqual(12)
    const wide = await page.locator("svg.demo-map .demo-node text").evaluateAll((all) =>
      all.filter((t) => {
        const box = t.parentElement!.querySelector("rect")!.getBoundingClientRect()
        return t.getBoundingClientRect().width > box.width + 0.5
      }),
    )
    expect(wide).toHaveLength(0)
  })

test("axe nu găsește probleme în demonstrația map", async ({ page }) => {
  await open(page, "map")
  expect(await audit(page)).toEqual([])
  await press(page, fill)
  await press(page, ["find"])
  expect(await audit(page)).toEqual([])
  await press(page, [...key(9, 7), "access"])
  await expect(result(page, "map").kind).toHaveText("Refuzat: nu se execută")
  expect(await audit(page)).toEqual([])
})

test.describe("pe mobil, cu atingere", () => {
  test.use({ hasTouch: true })

  test("comenzile stau sub artefact, au cel puțin 44 px și nu apare scroll orizontal", async ({ page }) => {
    await open(page, "map", { width: 390, height: 844 })
    const square = (await page.locator(".atlas-square").boundingBox())!
    const demo = (await page.locator(".atlas-demo-panel").boundingBox())!
    expect(demo.y).toBeGreaterThanOrEqual(square.y + square.height - 1)
    expect(demo.y - square.y - square.height).toBeLessThanOrEqual(24)
    const controls = panel(page, "map").locator(".atlas-demo-controls button")
    await expect(controls).toHaveCount(9)
    for (const control of await controls.all()) {
      const { width, height } = (await control.boundingBox())!
      expect(+Math.min(width, height).toFixed(2)).toBeGreaterThanOrEqual(44)
    }
    await button(page, "map", "Crește cheia k").tap()
    await button(page, "map", "Crește valoarea v").tap()
    await button(page, "map", "m.insert({4, 40})").tap()
    await button(page, "map", "Scade valoarea v").tap()
    await button(page, "map", "m.at(4) = 30").tap()
    await button(page, "map", "m.find(4)").tap()
    await button(page, "map", "m[4]").tap()
    await matches(page, mapAssign(mapInsert(mapStart, 4, 40).after, 4, 30).after)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await button(page, "map", "Resetează").tap()
    await matches(page, mapStart)
  })
})

test("vector, deque și map își păstrează fiecare starea cât timp inspecția este deschisă", async ({ page }) => {
  await open(page, "vector")
  const vector = vectorPushBack(vectorStart)
  const deque = dequePush(dequeStart, "front")
  const map = mapInsert(mapStart, 4, 30)
  await press(page, ["push_back"])
  await tab(page, "deque").click()
  await expect(panel(page, "deque")).toBeVisible()
  await press(page, ["push_front"])
  await tab(page, "map").click()
  await expect(panel(page, "map")).toBeVisible()
  await press(page, ["Crește cheia k", "insert"])

  for (let round = 0; round < 2; round++)
    for (const [id, step] of [
      ["vector", vector],
      ["deque", deque],
      ["map", map],
    ] as const) {
      await tab(page, id).click()
      await expect(result(page, id).states).toHaveText([show(step.before), show(step.after)])
      // Revenirea nu reia ultimul pas.
      expect(await animations(page)).toBe(0)
    }
  // Și alegerea din stepper rămâne.
  await expect(button(page, "map", "m.find(4)")).toBeVisible()
  // Resetarea unei demonstrații nu le atinge pe celelalte.
  await press(page, ["Resetează"])
  await tab(page, "deque").click()
  await expect(result(page, "deque").states).toHaveText([show(deque.before), show(deque.after)])

  await page.keyboard.press("Escape")
  await label(page, "deque").click()
  await expect(result(page, "deque").states).toHaveText([show(dequeStart)])
  await tab(page, "vector").click()
  await expect(result(page, "vector").states).toHaveText([show(vectorStart)])
})
