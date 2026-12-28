// Geometria, etichetele și apropierea (SPEC-ATLAS-MEMORY, secțiunea 3).
import { test, expect, type Page } from "@playwright/test"
import { labelHeights } from "../../web/src/features/library/atlas/labels"

type Piece = [id: string, name: string, hint: string]
const families: { title: string; pieces: Piece[] }[] = [
  {
    title: "Fundamente C++",
    pieces: [
      ["tipuri", "Tipuri", "ce valori încap și ce poți face cu ele"],
      ["clase", "Clase", "aceeași descriere, obiecte independente"],
      ["referinte", "Referințe", "alt nume pentru același obiect"],
    ],
  },
  {
    title: "Containere STL",
    pieces: [
      ["vector", "vector", "elementele stau unul după altul"],
      ["deque", "deque", "adaugi și scoți la ambele capete"],
      ["map", "map", "fiecare cheie are o valoare"],
    ],
  },
  {
    title: "Iteratori și algoritmi",
    pieces: [
      ["iteratori", "Iteratori", "o poziție într-un container"],
      ["cautare", "Căutare", "renunți mereu la o jumătate"],
      ["sortare", "Sortare", "valorile, în ordinea cerută"],
    ],
  },
  {
    title: "Complexitate și dispatch",
    pieces: [
      ["o1", "O(1)", "Timp constant"],
      ["on2", "O(n²)", "Creștere pătratică"],
      ["on", "O(n)", "Creștere liniară"],
    ],
  },
]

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
async function open(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await page.goto("./?atlas")
  await ready(page)
  await page.evaluate(() => document.fonts.ready)
}
async function choose(page: Page, title: string) {
  const fold = page.locator(".atlas-current")
  if (await fold.isVisible()) await fold.click()
  await page.locator(".atlas-row", { hasText: title }).click()
  await ready(page)
}
const still = (page: Page) => page.getByRole("button", { name: "Oprește mișcarea" }).click()
const label = (page: Page, id: string) => page.locator(`[data-piece="${id}"]`)

test("înălțimile etichetelor: la ancoră, cu cel puțin 56 px între ele și în scenă", () => {
  const scene = { top: 0, bottom: 400 }
  expect(labelHeights([80, 200, 320], scene)).toEqual([80, 200, 320])
  // Ancore apropiate, în altă ordine decât piesele.
  expect(labelHeights([210, 200, 220], scene)).toEqual([256, 200, 312])
  expect(labelHeights([0, 10, 20], scene)).toEqual([28, 84, 140])
  expect(labelHeights([380, 390, 400], scene)).toEqual([260, 316, 372])
  expect(labelHeights([100, 100], { top: 50, bottom: 300 }, 80)).toEqual([100, 180])
  // O scenă mai mică decât cele trei fâșii: ele se strâng, dar nicio etichetă nu iese din scenă.
  const small = labelHeights([10, 80, 150], { top: 0, bottom: 160 })
  expect(small[0]).toBeGreaterThanOrEqual(160 / 6 - 0.01)
  expect(small[2]).toBeLessThanOrEqual(160 - 160 / 6 + 0.01)
  expect(small[1] - small[0]).toBeGreaterThan(53)
})

// Ancorele (pe mobil și numerele lor) și etichetele, în aceeași clipă.
const measure = (page: Page) =>
  page.evaluate(() => {
    const boxes = (selector: string) =>
      [...document.querySelectorAll(selector)]
        .map((e) => ({
          name: e.getAttribute("data-anchor") ?? e.getAttribute("data-piece") ?? "numărul " + e.textContent,
          r: e.getBoundingClientRect(),
        }))
        .filter((b) => b.r.width && b.r.height)
    const square = document.querySelector(".atlas-square")!.getBoundingClientRect()
    const stage = document.querySelector(".atlas-stage")!.getBoundingClientRect()
    const anchors = boxes("[data-anchor], .atlas-dot")
    const labels = boxes(".atlas-label")
    const over = (a: DOMRect, b: DOMRect) =>
      Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5
    const inside = (a: DOMRect, b: DOMRect) =>
      a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5
    const found: string[] = []
    for (const a of anchors)
      if (!inside(a.r, square) || !inside(a.r, stage)) found.push("ancoră tăiată: " + a.name)
    labels.forEach((l, i) => {
      if (!inside(l.r, stage)) found.push("etichetă în afara scenei: " + l.name)
      for (const a of anchors) if (over(l.r, a.r)) found.push(`eticheta ${l.name} peste ancora ${a.name}`)
      for (const other of labels.slice(i + 1))
        if (over(l.r, other.r)) found.push(`eticheta ${l.name} peste eticheta ${other.name}`)
    })
    const middle = (r: DOMRect) => r.y + r.height / 2
    return {
      found,
      anchors: anchors.length,
      labels: labels.map((l) => middle(l.r)),
      // Înălțimea față de ancoră, pentru coloana din dreapta.
      off: labels.map((l) => Math.abs(middle(l.r) - middle(anchors.find((a) => a.name === l.name)!.r))),
    }
  })

for (const [width, height] of [
  [1440, 900],
  [1280, 800],
  [390, 844],
])
  test(`la ${width} × ${height}, ancorele și etichetele încap în toate vederile`, async ({ page }) => {
    await open(page, width, height)
    await still(page)
    const mobile = width <= 900
    for (const { title, pieces } of families) {
      await choose(page, title)
      const check = async (view: string) => {
        const seen = await measure(page)
        expect(seen.found, view).toEqual([])
        // Pe mobil, fiecare ancoră are și numărul ei.
        expect(seen.anchors, view).toBe(mobile ? 6 : 3)
        expect(seen.labels, view).toHaveLength(3)
        // Pe desktop, CORE are etichetele în rând; pe mobil, toate sunt într-o listă.
        const row = !mobile && title === "Fundamente C++"
        if (row) return
        const sorted = [...seen.labels].sort((a, b) => a - b)
        expect(Math.min(sorted[1] - sorted[0], sorted[2] - sorted[1]), view).toBeGreaterThanOrEqual(55.5)
        if (!mobile) expect(Math.max(...seen.off), view).toBeLessThan(2)
      }
      await check(title)
      await label(page, pieces[0][0]).click()
      for (const [, name] of pieces) {
        await page.locator(".atlas-switch").getByRole("button", { name, exact: true }).click()
        await check(`${title}, inspecția ${name}`)
      }
      await page.keyboard.press("Escape")
    }
  })

for (const [width, height] of [
  [1440, 900],
  [1280, 800],
  [390, 844],
])
  test(`la ${width} px, inspecția MEMORY și LOGIC apropie artefactul cu cel puțin 15%`, async ({ page }) => {
    await open(page, width, height)
    await still(page)
    for (const { title, pieces } of families.slice(1, 3)) {
      await choose(page, title)
      for (const [id, name] of pieces) {
        await label(page, id).click()
        // Stratul care se vede pentru piesa aleasă: decupajul ei în MEMORY, copia luminată în LOGIC.
        const layer = page.locator(title === "Containere STL" ? `.part-${id} .atlas-cut` : ".atlas-lit.on")
        await expect(layer).toBeVisible()
        await expect(layer).toHaveCSS("opacity", "1")
        // Distanța dintre două repere ale stratului (marginile din stânga și din dreapta) și latura scenei.
        const measured = async () => [
          await layer.evaluate((e) => e.getBoundingClientRect().width),
          await page.locator(".atlas-square").evaluate((e) => e.getBoundingClientRect().width),
        ]
        const [near, scene] = await measured()
        // Aceeași scenă, cu aceeași selecție, dar cu camera la z = 1.
        const flat = await page.addStyleTag({
          content: ".atlas-frame { --cam-x: 0 !important; --cam-y: 0 !important; --cam-z: 1 !important }",
        })
        const [far, same] = await measured()
        expect(same, name).toBeCloseTo(scene, 1)
        expect(near / far, name).toBeGreaterThanOrEqual(1.15)
        await flat.evaluate((e) => (e as Element).remove())
      }
      await page.keyboard.press("Escape")
    }
  })

// Contururi care, apropiate, trec de marginea imaginii: un punct al lor din partea decupată.
for (const [title, chosen, other, x, y] of [
  ["Iteratori și algoritmi", "cautare", "iteratori", 1157, 255],
  ["Containere STL", "vector", "map", 636, 1140],
] as const)
  test(`${title}: clicul în partea decupată a conturului ${other} păstrează selecția`, async ({ page }) => {
    await open(page, 1440, 900)
    await still(page)
    await choose(page, title)
    await label(page, chosen).click()
    const spot = await page.locator(`[data-zone="${other}"]`).evaluate(
      (zone, [px, py]) => {
        const point = new DOMPoint(px, py).matrixTransform((zone as SVGPolygonElement).getScreenCTM()!)
        const square = document.querySelector(".atlas-square")!.getBoundingClientRect()
        return { x: point.x, y: point.y, outside: point.x > square.right || point.y > square.bottom }
      },
      [x, y] as const,
    )
    expect(spot.outside).toBe(true)
    await page.mouse.click(spot.x, spot.y)
    await expect(label(page, chosen)).toHaveAttribute("aria-current", "true")
    await expect(label(page, other)).not.toHaveAttribute("aria-current", "true")
  })

// Ilustrația din spatele textului, fără etichete și linii: rămâne aproape neagră.
for (const width of [1440, 1280])
  test(`la ${width} px, textul etichetelor CORE, MEMORY și LOGIC nu stă peste artefact`, async ({ page }) => {
    test.slow()
    await open(page, width, width === 1440 ? 900 : 800)
    await still(page)
    for (const { title, pieces } of families.slice(0, 3)) {
      await choose(page, title)
      for (const chosen of [undefined, ...pieces.map(([id]) => id)]) {
        if (chosen) await label(page, chosen).click()
        await page.mouse.move(5, 5)
        const texts = await page.locator(".atlas-label").evaluateAll((all) =>
          all.flatMap((e) =>
            [...e.querySelectorAll(".atlas-name, small")].map((text) => {
              const range = document.createRange()
              range.selectNodeContents(text)
              const { x, y, width, height } = range.getBoundingClientRect()
              return { name: e.getAttribute("data-piece") + " " + text.className, clip: { x, y, width, height } }
            }),
          ),
        )
        const hide = await page.addStyleTag({ content: ".atlas-labels, .atlas-map { visibility: hidden }" })
        for (const { name, clip } of texts) {
          const image = (await page.screenshot({ clip })).toString("base64")
          const bright = await page.evaluate(async (data) => {
            const picture = new Image()
            picture.src = "data:image/png;base64," + data
            await picture.decode()
            const canvas = document.createElement("canvas")
            canvas.width = picture.width
            canvas.height = picture.height
            const context = canvas.getContext("2d")!
            context.drawImage(picture, 0, 0)
            const { data: pixels } = context.getImageData(0, 0, canvas.width, canvas.height)
            let count = 0
            for (let i = 0; i < pixels.length; i += 4)
              if (0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2] > 60) count++
            return count / (pixels.length / 4)
          }, image)
          expect.soft(bright, `${title}, ${chosen ?? "general"}: ${name}`).toBeLessThan(0.03)
        }
        await hide.evaluate((e) => (e as Element).remove())
      }
      await page.keyboard.press("Escape")
    }
  })

test("eticheta „Clase” nu sare la intrarea în inspecție, în jurul pragului de lățime", async ({ page }) => {
  await open(page, 1100, 800)
  for (const width of [1000, 1100, 1200, 1279, 1280, 1360]) {
    await page.setViewportSize({ width, height: 800 })
    // Scena se măsoară din nou în cadrele de după redimensionare.
    await page.waitForTimeout(200)
    const tight = () => page.locator(".atlas-frame").evaluate((e) => e.classList.contains("tight"))
    const before = await tight()
    await label(page, "clase").click()
    await expect(page.locator(".atlas-panel")).toBeVisible()
    expect(await tight(), `${width} px`).toBe(before)
    await page.keyboard.press("Escape")
    await expect(page.locator(".atlas-panel")).toHaveCount(0)
  }
})

test("textele etichetelor explică piesa, iar „Galaxia” nu mai apare", async ({ page }) => {
  await open(page, 1440, 900)
  await still(page)
  for (const { title, pieces } of families) {
    await choose(page, title)
    for (const [id, , hint] of pieces) await expect(label(page, id).locator("small")).toHaveText(hint)
    for (const [id] of pieces) {
      await label(page, id).click()
      await expect(page.locator(".atlas")).not.toContainText(/galaxi/i)
    }
    await page.keyboard.press("Escape")
  }
})

type Probe = {
  // Cea mai mare distanță dintre linie și ancoră, respectiv etichetă.
  apart: number
  // Cea mai mare diferență de înălțime dintre ancoră și etichetă.
  off: number
  // Înălțimea primei etichete, în unitățile desenului, ca deplasarea scenei să nu conteze.
  level: number
}
type Probing = Window & { probe: () => Probe }

const install = (page: Page, ids: string[]) =>
  page.evaluate((pieces) => {
    ;(window as unknown as Probing).probe = () => {
      const square = document.querySelector(".atlas-square")!.getBoundingClientRect()
      const unit = square.width / 1254
      const seen = pieces.map((piece) => {
        const dot = document.querySelector(`[data-anchor="${piece}"]`)!
        const circle = dot.getBoundingClientRect()
        const name = document.querySelector(`[data-piece="${piece}"]`)!.getBoundingClientRect()
        const tail = dot.parentElement!.querySelector(".atlas-tail")!.getBoundingClientRect()
        const m = new DOMMatrix(getComputedStyle(dot.parentElement!.querySelector(".atlas-slope")!).transform)
        const [x, y] = [circle.x + circle.width / 2, circle.y + circle.height / 2]
        const middle = name.y + name.height / 2
        return {
          apart: Math.max(
            Math.abs(square.x + m.e * unit - x),
            Math.abs(square.y + m.f * unit - y),
            Math.abs(square.x + (m.e + m.a) * unit - (name.left - 45 * unit)),
            Math.abs(square.y + (m.f + m.b) * unit - middle),
            Math.abs(tail.y + tail.height / 2 - middle),
          ),
          off: Math.abs(y - middle),
          level: (middle - square.y) / unit,
        }
      })
      return {
        apart: Math.max(...seen.map((s) => s.apart)),
        off: Math.max(...seen.map((s) => s.off)),
        level: seen[0].level,
      }
    }
  }, ids)
const probe = (page: Page) => page.evaluate(() => (window as unknown as Probing).probe())
const idle = (page: Page) => expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0)

for (const [width, height] of [
  [1440, 900],
  [1280, 800],
])
  for (const { title, pieces } of [families[1], families[3]])
    test(`${title} la ${width} px: cu levitația pornită, eticheta rămâne la ancoră`, async ({ page }) => {
      await open(page, width, height)
      await choose(page, title)
      // Repornirea mișcării pune din nou în fază ancorele și etichetele.
      await still(page)
      await page.getByRole("button", { name: "Pornește mișcarea" }).click()
      const ids = pieces.map(([id]) => id)
      await install(page, ids)
      const transitions = () =>
        page.evaluate(
          () => document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).length,
        )
      for (const view of ["", ...ids]) {
        // Clic din pagină: eticheta se mișcă.
        if (view) await label(page, view).evaluate((e: HTMLElement) => e.click())
        await expect.poll(transitions).toBe(0)
        // Cadre reale, apoi faze alese, inclusiv extremele levitației.
        const live = await page.evaluate(async () => {
          let [apart, off] = [0, 0]
          for (let i = 0; i < 30; i++) {
            await new Promise(requestAnimationFrame)
            const seen = (window as unknown as Probing).probe()
            apart = Math.max(apart, seen.apart)
            off = Math.max(off, seen.off)
          }
          return { apart, off }
        })
        expect(live.apart, view).toBeLessThan(2)
        expect(live.off, view).toBeLessThan(2)
        const levels: number[] = []
        for (const time of [0, 1300, 2700, 4000, 5200, 6500, 9000]) {
          await page.evaluate((t) => {
            for (const a of document.getAnimations()) {
              a.pause()
              a.currentTime = t
            }
          }, time)
          const seen = await probe(page)
          expect(seen.apart, `${view}, ${time} ms`).toBeLessThan(2)
          expect(seen.off, `${view}, ${time} ms`).toBeLessThan(2)
          levels.push(seen.level)
        }
        // Eticheta chiar se mișcă odată cu ancora.
        expect(Math.max(...levels) - Math.min(...levels), view).toBeGreaterThan(5)
        await page.evaluate(() => document.getAnimations().forEach((a) => a.play()))
      }
    })

// Fiecare cadru, pe ceasul real: a doua alegere întrerupe tranziția primei.
const follow = (page: Page, first: string, second: string) =>
  page.evaluate(
    async ([a, b]) => {
      const click = (id: string) => (document.querySelector(`[data-piece="${id}"]`) as HTMLElement).click()
      const measure = (window as unknown as Probing).probe
      const start = performance.now()
      let interrupted = false
      let worst = 0
      click(a)
      do {
        await new Promise(requestAnimationFrame)
        worst = Math.max(worst, measure().apart)
        if (!interrupted && performance.now() - start > 100) {
          click(b)
          interrupted = true
        }
      } while (!interrupted || document.getAnimations().length)
      return worst
    },
    [first, second] as const,
  )

for (const { title, pieces } of families.slice(1))
  test(`${title}: linia, ancora și eticheta rămân împreună, și la întrerupere`, async ({ page }) => {
    await open(page, 1440, 900)
    await choose(page, title)
    // Fără levitație; tranzițiile și zborul scenei rămân.
    await page.addStyleTag({ content: ".atlas * { animation: none !important }" })
    await idle(page)
    const ids = pieces.map(([id]) => id)
    await install(page, ids)
    expect(await follow(page, ids[1], ids[2]), "întrerupt").toBeLessThan(2)
    await page.keyboard.press("Escape")
    await idle(page)

    // Cadre alese, cu tranzițiile oprite; clicul și oprirea au loc în pagină, ca să nu depindă de viteza mașinii.
    const before = (await probe(page)).level
    await page.evaluate(async (id) => {
      ;(document.querySelector(`[data-piece="${id}"]`) as HTMLElement).click()
      await new Promise((done) => setTimeout(done, 0))
      for (const a of document.getAnimations()) a.pause()
    }, ids[1])
    for (const time of [0, 60, 200]) {
      await page.evaluate((t) => {
        for (const a of document.getAnimations()) a.currentTime = t
      }, time)
      const seen = await probe(page)
      expect(seen.apart, `${time} ms`).toBeLessThan(2)
      expect(seen.off, `${time} ms`).toBeLessThan(2)
    }
    // Cadrul de la 200 ms chiar este în altă parte decât plecarea.
    expect(Math.abs((await probe(page)).level - before)).toBeGreaterThan(10)
  })
