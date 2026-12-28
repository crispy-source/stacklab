// Navigarea directă între componente, sincronizarea marcajelor și defectele corectate în V2.2.
import { readFileSync } from "node:fs"
import { test, expect, type Page } from "@playwright/test"

type Piece = [id: string, name: string, x: number, y: number]
// Puncte în interiorul pieselor și dreptunghiurile conturilor, în coordonatele ilustrației.
const boxes: Record<string, [number, number, number, number]> = {
  tipuri: [30, 135, 515, 1112],
  clase: [388, 348, 866, 892],
  referinte: [742, 135, 1225, 1112],
  vector: [133, 100, 1120, 514],
  deque: [138, 426, 1115, 815],
  map: [130, 693, 1120, 1148],
  iteratori: [40, 68, 1170, 520],
  cautare: [690, 390, 1170, 630],
  sortare: [160, 720, 1090, 1125],
  o1: [150, 88, 605, 292],
  on2: [232, 245, 1135, 642],
  on: [330, 650, 920, 778],
}
const families: { id: string; title: string; pieces: Piece[] }[] = [
  {
    id: "core",
    title: "Fundamente C++",
    pieces: [["tipuri", "Tipuri", 120, 620], ["clase", "Clase", 627, 620], ["referinte", "Referințe", 1150, 450]],
  },
  {
    id: "memory",
    title: "Containere STL",
    pieces: [["vector", "vector", 400, 200], ["deque", "deque", 300, 600], ["map", "map", 300, 900]],
  },
  {
    id: "logic",
    title: "Iteratori și algoritmi",
    pieces: [["iteratori", "Iteratori", 250, 350], ["cautare", "Căutare", 900, 510], ["sortare", "Sortare", 400, 900]],
  },
  {
    id: "nexus",
    title: "Complexitate și dispatch",
    pieces: [["o1", "O(1)", 300, 200], ["on2", "O(n²)", 900, 450], ["on", "O(n)", 500, 700]],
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
async function open(page: Page, title?: string) {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("./?atlas")
  await ready(page)
  if (title) {
    await page.locator(".atlas-row", { hasText: title }).click()
    await ready(page)
  }
}
const still = (page: Page) => page.getByRole("button", { name: "Oprește mișcarea" }).click()
const label = (page: Page, id: string) => page.locator(`[data-piece="${id}"]`)
const tab = (page: Page, name: string) => page.locator(".atlas-switch").getByRole("button", { name, exact: true })
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name, exact: true })

// Clic pe piesă în poziția ei curentă: conturul suferă numai translații și scalare uniformă.
async function clickPiece(page: Page, [id, , x, y]: Piece) {
  const [left, top, right, bottom] = boxes[id]
  const box = (await page.locator(`[data-zone="${id}"]`).boundingBox())!
  await page.mouse.click(
    box.x + (box.width * (x - left)) / (right - left),
    box.y + (box.height * (y - top)) / (bottom - top),
  )
}

async function selected(page: Page, [id, name]: Piece) {
  await expect(heading(page, name)).toBeVisible()
  await expect(label(page, id)).toHaveAttribute("aria-current", "true")
  await expect(tab(page, name)).toHaveAttribute("aria-pressed", "true")
  await expect(page.locator(".atlas-frame")).toHaveClass(new RegExp(`focus-${id}(\\s|$)`))
  await expect(page.locator(".atlas-label")).toHaveCount(3)
  await expect(page.locator("[data-zone]")).toHaveCount(3)
}

for (const family of families)
  for (const way of ["piesă", "etichetă", "tab"]) {
    test(`${family.id}: cele 6 tranziții directe prin ${way}`, async ({ page }) => {
      await open(page, family.title)
      await still(page)
      const [a, b, c] = family.pieces
      await label(page, a[0]).click()
      await selected(page, a)
      // Un circuit care parcurge toate perechile ordonate.
      for (const next of [b, a, c, b, c, a]) {
        if (way === "piesă") await clickPiece(page, next)
        else if (way === "etichetă") await label(page, next[0]).click()
        else await tab(page, next[1]).click()
        await selected(page, next)
      }
    })
  }

const settled = (page: Page) =>
  expect
    .poll(() => page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSTransition).length))
    .toBe(0)

const places = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("[data-zone], [data-anchor], .atlas-label")].map((e) => {
      const r = e.getBoundingClientRect()
      return [r.x, r.y, r.width, r.height].map(Math.round)
    }),
  )

for (const family of families)
  test(`${family.id}: clicurile rapide ajung în starea ultimului clic`, async ({ page }) => {
    await open(page, family.title)
    const [a, b, c] = family.pieces
    await label(page, a[0]).click()
    for (const piece of [b, c, a, b, c]) await tab(page, piece[1]).click()
    await selected(page, c)
    await settled(page)
    await still(page)
    const reached = await places(page)
    // Aceeași stare, atinsă direct, fără întreruperi.
    await page.keyboard.press("Escape")
    await label(page, c[0]).click()
    const direct = await places(page)
    reached.flat().forEach((value, i) => expect(Math.abs(value - direct.flat()[i])).toBeLessThanOrEqual(2))
  })

// Conturul și ancora procesorului față de decupajul din imagine, în aceeași clipă.
const drift = (page: Page) =>
  page.evaluate(() => {
    const art = document.querySelector(".part-clase .atlas-cut")!.getBoundingClientRect()
    const zone = document.querySelector('[data-zone="clase"]')!.getBoundingClientRect()
    const dot = document.querySelector('[data-anchor="clase"]')!.getBoundingClientRect()
    const x = (n: number) => art.x + (art.width * n) / 1254
    const y = (n: number) => art.y + (art.height * n) / 1254
    return Math.max(
      Math.abs(zone.left - x(388)),
      Math.abs(zone.right - x(866)),
      Math.abs(zone.top - y(348)),
      Math.abs(zone.bottom - y(892)),
      Math.abs(dot.x + dot.width / 2 - x(627)),
      Math.abs(dot.y + dot.height / 2 - y(355)),
    )
  })

// Clicul și oprirea tranzițiilor au loc în pagină, ca să nu depindă de viteza mașinii.
const clickAndHold = (page: Page, id: string) =>
  page.evaluate(async (piece) => {
    ;(document.querySelector(`[data-piece="${piece}"]`) as HTMLElement).click()
    await new Promise((done) => setTimeout(done, 0))
    for (const a of document.getAnimations()) if (a instanceof CSSTransition) a.pause()
  }, id)

test("defect 1: conturul și ancora CORE urmăresc procesorul pe toată tranziția", async ({ page }) => {
  await open(page)
  await clickAndHold(page, "clase")
  const width = () => page.evaluate(() => document.querySelector('[data-zone="clase"]')!.getBoundingClientRect().width)
  const seen: number[] = []
  for (const time of [0, 130, 260, 400]) {
    await page.evaluate((t) => {
      for (const a of document.getAnimations()) {
        a.pause()
        if (a instanceof CSSTransition) a.currentTime = t
      }
    }, time)
    expect(await drift(page), `${time} ms`).toBeLessThan(4)
    seen.push(await width())
  }
  // Cadrele intermediare chiar sunt intermediare.
  expect(seen[1]).toBeGreaterThan(seen[0] + 5)
  expect(seen[3]).toBeGreaterThan(seen[1] + 5)
})

// Fără pauze artificiale: Firefox pornește o tranziție nouă din ceasul real al celei vechi, chiar dacă aceasta a fost
// oprită și derulată din test.
test("tranziția întreruptă pornește din poziția curentă", async ({ page }) => {
  await open(page)
  const [start, before, after] = await page.evaluate(async () => {
    const width = () => document.querySelector('[data-zone="clase"]')!.getBoundingClientRect().width
    const click = (id: string) => (document.querySelector(`[data-piece="${id}"]`) as HTMLElement).click()
    const first = width()
    click("clase")
    // Trecută de partea rapidă: Firefox ia valoarea din clipa clicului, nu pe cea din ultimul cadru desenat.
    while (width() < first * 1.33) await new Promise(requestAnimationFrame)
    const last = width()
    click("tipuri")
    while (!document.querySelector(".atlas-frame.focus-tipuri")) await Promise.resolve()
    return [first, last, width()]
  })
  // Al doilea clic chiar prinde tranziția la mijloc: procesorul crește de 1,4 ori.
  expect(before).toBeLessThan(start * 1.39)
  expect(Math.abs(after - before)).toBeLessThan(12)
})

// Ancorele și contururile CORE față de decupajele din imagine; capătul liniei Clase față de eticheta ei.
const coreDrift = (page: Page) =>
  page.evaluate(
    (parts) =>
      Math.max(
        ...parts.flatMap(([id, ax, ay, left, top, right, bottom]) => {
          const art = document.querySelector(`.part-${id} .atlas-cut`)!.getBoundingClientRect()
          const zone = document.querySelector(`[data-zone="${id}"]`)!.getBoundingClientRect()
          const dot = document.querySelector(`[data-anchor="${id}"]`)!.getBoundingClientRect()
          const x = (n: number) => art.x + (art.width * n) / 1254
          const y = (n: number) => art.y + (art.height * n) / 1254
          return [
            Math.abs(dot.x + dot.width / 2 - x(ax)),
            Math.abs(dot.y + dot.height / 2 - y(ay)),
            Math.abs(zone.left - x(left)),
            Math.abs(zone.right - x(right)),
            Math.abs(zone.top - y(top)),
            Math.abs(zone.bottom - y(bottom)),
          ]
        }),
      ),
    [
      ["tipuri", 185, 330, ...boxes.tipuri],
      ["clase", 627, 355, ...boxes.clase],
      ["referinte", 1065, 325, ...boxes.referinte],
    ] as const,
  )

const holdAt = (page: Page, time: number) =>
  page.evaluate((t) => {
    for (const a of document.getAnimations()) {
      a.pause()
      if (a instanceof CSSTransition) a.currentTime = t
    }
  }, time)

for (const other of ["tipuri", "referinte"])
  test(`CORE Clase ↔ ${other}: ancorele urmăresc imaginea, și la întrerupere`, async ({ page }) => {
    await open(page)
    await label(page, "clase").click()
    await settled(page)
    for (const [first, second] of [
      [other, "clase"],
      ["clase", other],
    ]) {
      await clickAndHold(page, first)
      for (const time of [0, 130, 200]) {
        await holdAt(page, time)
        expect(await coreDrift(page), `${first} la ${time} ms`).toBeLessThan(3)
      }
      // Întreruptă la 200 ms de tranziția inversă.
      await clickAndHold(page, second)
      for (const time of [0, 130, 300]) {
        await holdAt(page, time)
        expect(await coreDrift(page), `${second} întrerupt, ${time} ms`).toBeLessThan(3)
      }
      await page.evaluate(() => document.getAnimations().forEach((a) => a.play()))
      await settled(page)
      await label(page, first).click()
      await settled(page)
    }
  })

// Cele două capete ale liniei, ancora și eticheta unei piese, în pixeli, în aceeași clipă.
const lineEnds = (page: Page, id: string, ax: number, ay: number) =>
  page.evaluate(
    ([piece, x, y]) => {
      const square = document.querySelector(".atlas-square")!.getBoundingClientRect()
      const unit = square.width / 1254
      const art = document.querySelector(`.part-${piece} .atlas-cut`)!.getBoundingClientRect()
      const dot = document.querySelector(`[data-anchor="${piece}"]`)!
      const circle = dot.getBoundingClientRect()
      const name = document.querySelector(`[data-piece="${piece}"]`)!.getBoundingClientRect()
      const tail = dot.parentElement!.querySelector(".atlas-tail")!.getBoundingClientRect()
      // Capetele segmentului chiar desenat, nu cele calculate din matrice.
      const slope = dot.parentElement!.querySelector<SVGPathElement>(".atlas-slope")!
      const screen = slope.getScreenCTM()!
      const tip = (at: number) => {
        const { x: px, y: py } = slope.getPointAtLength(at).matrixTransform(screen)
        return [px, py]
      }
      return {
        unit,
        top: square.y,
        start: tip(0),
        end: tip(slope.getTotalLength()),
        art: [art.x + (art.width * x) / 1254, art.y + (art.height * y) / 1254],
        dot: [circle.x + circle.width / 2, circle.y + circle.height / 2],
        tail: tail.y + tail.height / 2,
        name: { left: name.left, x: name.x + name.width / 2, y: name.y + name.height / 2 },
      }
    },
    [id, ax, ay] as const,
  )
const near = (a: number[], b: number[]) => Math.max(...a.map((n, i) => Math.abs(n - b[i])))

for (const [first, third] of [
  ["tipuri", "referinte"],
  ["referinte", "tipuri"],
])
  test(`CORE ${first} → clase → ${third}: ancorele și liniile rămân pe piese la clicuri rapide`, async ({ page }) => {
    await open(page)
    await label(page, first).click()
    await settled(page)
    await clickAndHold(page, "clase")
    await holdAt(page, 80)
    await clickAndHold(page, third)
    for (const time of [0, 60, 130, 260, 400]) {
      await holdAt(page, time)
      expect(await coreDrift(page), `${time} ms`).toBeLessThan(3)
      for (const [id, ax, ay, dx, dy] of [
        ["tipuri", 185, 330, 20, 42],
        ["clase", 627, 355, 0, 40],
        ["referinte", 1065, 325, -20, 42],
      ] as const) {
        const line = await lineEnds(page, id, ax, ay)
        expect(near(line.start, line.art), `${id}, piesă, ${time} ms`).toBeLessThan(2)
        const target = [line.name.x + dx * line.unit, line.name.y + dy * line.unit]
        expect(near(line.end, target), `${id}, etichetă, ${time} ms`).toBeLessThan(2)
      }
    }
  })

test("MEMORY: linia urmează stratul la un capăt și stă lângă etichetă la celălalt", async ({ page }) => {
  await open(page, "Containere STL")
  await clickAndHold(page, "vector")
  const scale = (await lineEnds(page, "vector", 1045, 290)).unit
  const heights: number[] = []
  for (const [time, bob] of [
    [0, 0],
    [130, 1300],
    [300, 2700],
  ]) {
    // Tranziția (cu deplasarea scenei) și levitația, oprite fiecare în cadrul ei.
    await page.evaluate(
      ([t, b]) => {
        for (const a of document.getAnimations()) {
          a.pause()
          a.currentTime = a.effect!.getComputedTiming().iterations === Infinity ? b : t
        }
      },
      [time, bob],
    )
    for (const [id, ax, ay] of [
      ["vector", 1045, 290],
      ["deque", 1045, 565],
      ["map", 1045, 825],
    ] as const) {
      const line = await lineEnds(page, id, ax, ay)
      const frame = `${id}, ${time} ms`
      expect(near(line.start, line.art), frame).toBeLessThan(2)
      expect(near(line.dot, line.art), frame).toBeLessThan(2)
      expect(near(line.end, [line.name.left - 45 * line.unit, line.name.y]), frame).toBeLessThan(2)
      expect(Math.abs(line.tail - line.name.y), frame).toBeLessThan(1.5)
      // Față de scenă, la aceeași mărime în toate cadrele: scena se mută și ea la intrarea în inspecție.
      if (id === "vector") heights.push(((line.start[1] - line.top) / line.unit) * scale)
    }
  }
  // Stratul chiar urcă între cadre, cu peste 3 px.
  expect(heights[1]).toBeLessThan(heights[0] - 3)
  expect(heights[2]).toBeLessThan(heights[1] - 3)
})

test("LOGIC: seva coroanei pornește din rădăcinile de pe cip, nu de pe placă", async ({ page }) => {
  await open(page, "Iteratori și algoritmi")
  const paths = await page.evaluate(() =>
    [...document.querySelectorAll<SVGPathElement>(".atlas-seva g:first-child path")].slice(0, 2).map((path) => {
      const length = path.getTotalLength()
      const points = Array.from({ length: 101 }, (_, i) => path.getPointAtLength((length * i) / 100))
      return { x: points[0].x, y: points[0].y, lowest: Math.max(...points.map((p) => p.y)) }
    }),
  )
  expect(paths).toHaveLength(2)
  // A doua rădăcină urmează desenul: la y = 820 este la x ≈ 590.
  const across = await page.evaluate(() => {
    const path = document.querySelectorAll<SVGPathElement>(".atlas-seva g:first-child path")[1]
    for (let at = 0; ; at++) {
      const point = path.getPointAtLength(at)
      if (point.y <= 820) return point.x
    }
  })
  expect(Math.abs(across - 590)).toBeLessThan(4)
  for (const { x, y, lowest } of paths) {
    // Fața de sus a cipului este un romb în jurul punctului (627, 828).
    expect(Math.abs(x - 627) / 160 + Math.abs(y - 828) / 60).toBeLessThanOrEqual(1)
    expect(lowest).toBeLessThan(888)
  }
})

test("LOGIC: seva urmează rădăcinile desenate", async ({ page }) => {
  await open(page, "Iteratori și algoritmi")
  // Pentru fiecare rădăcină, x-ul traseului la înălțimea cerută.
  const found = await page.evaluate(() =>
    [...document.querySelectorAll<SVGPathElement>(".atlas-seva g:first-child path")].slice(0, 2).map((path, i) => {
      const height = [820, 849][i]
      const length = path.getTotalLength()
      const points = Array.from({ length: 4001 }, (_, n) => path.getPointAtLength((length * n) / 4000))
      return points.reduce((a, b) => (Math.abs(b.y - height) < Math.abs(a.y - height) ? b : a)).x
    }),
  )
  expect(found).toHaveLength(2)
  expect(Math.abs(found[0] - 650), "rădăcina din (628, 873)").toBeLessThanOrEqual(4)
  expect(Math.abs(found[1] - 612), "rădăcina din (607, 866)").toBeLessThanOrEqual(4)
})

for (const [name, id, width, height] of [
  ["desktop", "map", 1440, 900],
  ["mobil", "deque", 390, 844],
] as const)
  test(`exemplele din inspector nu arată rânduri tăiate: ${id}, ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto("./?atlas")
    await ready(page)
    if (name === "mobil") await page.locator(".atlas-current").click()
    await page.locator(".atlas-row", { hasText: "Containere STL" }).click()
    await ready(page)
    await label(page, id).click()
    await expect(page.locator(".atlas-examples li").first()).toBeVisible()
    const sliced = await page.evaluate(async () => {
      await document.fonts.ready
      return [...document.querySelectorAll(".atlas-examples li")].flatMap((item) => {
        const clip = [item, ...item.querySelectorAll("*")].find((e) => getComputedStyle(e).overflowY === "hidden")
        if (!clip) return ["fără limită de rânduri"]
        const { bottom } = clip.getBoundingClientRect()
        const text = document.createRange()
        text.selectNodeContents(item)
        // Un rând care începe înainte de margine și se termină după ea se vede tăiat.
        return [...text.getClientRects()]
          .filter((r) => r.height < 40 && r.top < bottom - 2 && r.bottom > bottom + 2)
          .map(() => item.textContent)
      })
    })
    expect(sliced).toEqual([])
  })

test("linia Clase se termină sub eticheta ei și când camera se deplasează", async ({ page }) => {
  await open(page)
  await still(page)
  for (const id of ["clase", "tipuri", "referinte"]) {
    await label(page, id).click()
    // Segmentul vizibil, de la ancoră până sub etichetă.
    const line = await lineEnds(page, "clase", 627, 355)
    expect(near(line.start, line.art), id).toBeLessThan(2)
    expect(line.start[1] - line.end[1], id).toBeGreaterThan(10)
    expect(near(line.end, [line.name.x, line.name.y + 40 * line.unit]), id).toBeLessThan(2)
  }
})

for (const [x, y] of [
  [360, 483],
  [310, 425],
  [440, 365],
])
  test(`brațul stâng al galaxiei O(n²) răspunde la clic în (${x}, ${y}) din inspecția O(1)`, async ({ page }) => {
    await open(page, "Complexitate și dispatch")
    await still(page)
    await label(page, "o1").click()
    await clickPiece(page, ["on2", "O(n²)", x, y])
    await expect(heading(page, "O(n²)")).toBeVisible()
  })

test("textul exercițiilor nu promite o lungime de sesiune", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("stacklab.study.preferences", JSON.stringify({ limit: 10, initial: "mixed" })),
  )
  await open(page)
  await label(page, "referinte").click()
  const count = Number((await page.locator(".atlas-count").textContent())!.match(/\d+/)![0])
  expect(count).toBeLessThan(5)
  await expect(page.locator(".atlas-practice small")).toHaveText(
    "Referințe, în Fundamente C++. Lungimea sesiunii se stabilește în configurare.",
  )
})

for (const [width, height] of [
  [1440, 900],
  [1024, 768],
  [390, 844],
])
  test(`numărul stă pe rândul butonului „Exersează” la ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto("./?atlas")
    await ready(page)
    await label(page, "clase").click()
    const button = (await page.getByRole("button", { name: "Exersează" }).boundingBox())!
    const count = (await page.locator(".atlas-count").boundingBox())!
    expect(Math.abs(button.y + button.height / 2 - count.y - count.height / 2)).toBeLessThan(4)
  })

test("pe mobil, toate cele trei linii de la ancoră la număr sunt vizibile în inspecție", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("./?atlas")
  await ready(page)
  for (const family of families) {
    await page.locator(".atlas-current").click()
    await page.locator(".atlas-row", { hasText: family.title }).click()
    await ready(page)
    await label(page, family.pieces[0][0]).click()
    const lines = page.locator(".atlas-stub")
    await expect(lines).toHaveCount(3)
    // O linie verticală are lățimea zero, deci se verifică afișarea și înălțimea ei.
    for (const line of await lines.all()) {
      await expect(line).not.toHaveCSS("display", "none")
      expect((await line.boundingBox())!.height).toBeGreaterThan(15)
    }
    await page.keyboard.press("Escape")
  }
})

test("defect 2: MEMORY are impulsuri, iar oprirea le ascunde", async ({ page }) => {
  await open(page, "Containere STL")
  const impulses = () =>
    page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(
            (a) =>
              a.playState === "running" && (a.effect as KeyframeEffect).target?.matches(".atlas-impulse"),
          ).length,
    )
  await expect.poll(impulses).toBeGreaterThan(0)
  await label(page, "map").click()
  await expect.poll(impulses).toBeGreaterThan(0)
  await still(page)
  await expect.poll(impulses).toBe(0)
  await expect(page.locator(".atlas-impulses")).toBeHidden()
})

test("defect 3: sortarea ordonează întreaga listă", async ({ page }) => {
  await open(page)
  await page.locator(".atlas-filters > summary").click()
  const order = page.getByRole("combobox", { name: "Sortează" })
  await order.selectOption("cards")
  const totals = (await page.locator(".atlas-total").allTextContents()).map(Number)
  expect(totals).toHaveLength(7)
  expect(totals).toEqual([...totals].sort((a, b) => b - a))
  await order.selectOption("name")
  const titles = await page.locator(".atlas-row > span:nth-child(2)").allTextContents()
  expect(titles).toHaveLength(7)
  expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, "ro")))
  await order.selectOption("id")
  await expect(page.locator(".atlas-group h2")).toHaveText(["Capitole", "Colecții"])
})

test("defect 4: ancora O(n) stă pe galaxia ei", async ({ page }) => {
  await open(page, "Complexitate și dispatch")
  await still(page)
  const light = await page.evaluate(async () => {
    const image = document.querySelector<HTMLImageElement>(".atlas-full")!
    await image.decode()
    const dot = document.querySelector('[data-anchor="on"]')!
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 1254
    const context = canvas.getContext("2d")!
    context.drawImage(image, 0, 0, 1254, 1254)
    const { data } = context.getImageData(+dot.getAttribute("cx")! - 8, +dot.getAttribute("cy")! - 8, 17, 17)
    let sum = 0
    for (let i = 0; i < data.length; i += 4) sum += Math.max(data[i], data[i + 1], data[i + 2])
    return sum / (data.length / 4)
  })
  expect(light).toBeGreaterThan(45)
})

test("defect 5: reselectarea componentei active nu resetează demonstrația", async ({ page }) => {
  await open(page)
  await still(page)
  await label(page, "clase").click()
  await page.getByRole("button", { name: "Aplică +200 MHz" }).click()
  const output = page.locator(".atlas-lab output")
  for (const again of [
    () => label(page, "clase").click(),
    () => tab(page, "Clase").click(),
    () => clickPiece(page, families[0].pieces[1]),
  ]) {
    await again()
    await expect(output).toHaveText("a = 1000 MHzb = 800 MHz")
  }
  await tab(page, "Tipuri").click()
  await tab(page, "Clase").click()
  await expect(output).toHaveText("a = 800 MHzb = 800 MHz")
})

test("defect 6: un card cu mai multe teme se numără o singură dată în Tipuri", async ({ page }) => {
  await open(page)
  await page.getByText("Mai multe", { exact: true }).click()
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "Exportă" }).click()
  const doc = JSON.parse(readFileSync((await (await download).path())!, "utf8"))
  const deck = doc.decks.find((d: { title: string }) => d.title.startsWith("BAC"))
  for (const card of deck.cards) card.tags = ["Variabile", "Expresii"]
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(doc)) })
  await page.getByRole("button", { name: "Importă JSON" }).click()
  await page.locator(".atlas-row", { hasText: "BAC" }).click()
  await expect(label(page, "tipuri").locator("small")).toHaveText(
    new RegExp(`^Radiator · ${deck.cards.length} (de )?carduri$`),
  )
})

test("numărul de lângă „Exersează” este cel al exercițiilor din care se formează sesiunea", async ({ page }) => {
  await open(page, "Containere STL")
  await label(page, "vector").click()
  const count = (await page.locator(".atlas-count").textContent())!.match(/\d+/)![0]
  await page.getByRole("button", { name: "Exersează" }).click()
  await expect(page.getByRole("combobox", { name: "Temă" })).toHaveValue("Containere")
  await expect(page.locator(".availability")).toContainText(new RegExp(`^${count}\\D`))
})

test("tastatura: tab-uri, etichete, Escape și focus", async ({ page }) => {
  await open(page, "Containere STL")
  await label(page, "vector").focus()
  await page.keyboard.press("Enter")
  await expect(heading(page, "vector")).toBeVisible()
  await tab(page, "map").focus()
  await page.keyboard.press("Space")
  await expect(heading(page, "map")).toBeVisible()
  await label(page, "deque").focus()
  await page.keyboard.press("Enter")
  await expect(heading(page, "deque")).toBeVisible()
  await expect(label(page, "deque")).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(page.locator(".atlas-head")).toHaveCount(0)
  await expect(label(page, "vector")).toBeFocused()
})

test("mișcarea redusă de sistem oprește animațiile și tranzițiile la toate familiile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page)
  for (const family of families) {
    await page.locator(".atlas-row", { hasText: family.title }).click()
    await ready(page)
    await label(page, family.pieces[0][0]).click()
    await tab(page, family.pieces[1][1]).click()
    const moving = await page.evaluate(
      () => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target?.closest(".atlas")).length,
    )
    expect(moving, family.id).toBe(0)
    await page.keyboard.press("Escape")
  }
})

test("pagina ascunsă pune pe pauză toată mișcarea", async ({ page }) => {
  await open(page, "Containere STL")
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true })
    document.dispatchEvent(new Event("visibilitychange"))
  })
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((a) => a.playState === "running" && (a.effect as KeyframeEffect).target?.closest(".atlas")).length,
      ),
    )
    .toBe(0)
})

test("pe mobil, inspecția păstrează marcajele, fără scroll orizontal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("./?atlas")
  await ready(page)
  await still(page)
  for (const family of families) {
    await page.locator(".atlas-current").click()
    await page.locator(".atlas-row", { hasText: family.title }).click()
    await ready(page)
    await label(page, family.pieces[0][0]).click()
    for (const piece of family.pieces) {
      await label(page, piece[0]).click()
      await selected(page, piece)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    }
    await page.keyboard.press("Escape")
  }
})
