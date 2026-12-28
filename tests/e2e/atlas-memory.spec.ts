// Mișcarea MEMORY (SPEC-ATLAS-MEMORY, secțiunea 4): straturile, depărtarea, parallaxul și etichetele.
import { test, expect, type Page } from "@playwright/test"

const ids = ["vector", "deque", "map"] as const
type Id = (typeof ids)[number]
const limits: Record<Id, [number, number]> = { vector: [-44, 0], deque: [-14, 14], map: [0, 44] }
// Pe verticală, în unitățile ilustrației, pentru fiecare piesă aleasă.
const apart: Record<Id, Record<Id, number>> = {
  vector: { vector: -38, deque: 6, map: 14 },
  deque: { vector: -44, deque: 0, map: 40 },
  map: { vector: -16, deque: -8, map: 40 },
}

let errors: string[] = []
test.beforeEach(({ page }) => {
  errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

type Watched = Window & { watched: { pending: Set<number>; calls: number; listeners: Set<string> } }

// Numără cadrele programate și ascultătorii de pe scenă; „pointer: fine” este stabilit de test, nu de mașină.
const watch = (page: Page, fine = true) =>
  page.addInitScript((matches) => {
    const state = { pending: new Set<number>(), calls: 0, listeners: new Set<string>() }
    ;(window as unknown as Watched).watched = state
    const request = window.requestAnimationFrame.bind(window)
    const cancel = window.cancelAnimationFrame.bind(window)
    window.requestAnimationFrame = (run) => {
      state.calls++
      const id: number = request((time) => {
        state.pending.delete(id)
        run(time)
      })
      state.pending.add(id)
      return id
    }
    window.cancelAnimationFrame = (id) => {
      state.pending.delete(id)
      cancel(id)
    }
    const add = EventTarget.prototype.addEventListener
    const remove = EventTarget.prototype.removeEventListener
    const scene = (node: EventTarget, type: string) =>
      node instanceof Element && node.classList.contains("atlas-stage") && type.startsWith("pointer")
    EventTarget.prototype.addEventListener = function (type, listener, options) {
      if (scene(this, type)) state.listeners.add(type)
      add.call(this, type, listener, options)
    }
    EventTarget.prototype.removeEventListener = function (type, listener, options) {
      if (scene(this, type)) state.listeners.delete(type)
      remove.call(this, type, listener, options)
    }
    const media = window.matchMedia.bind(window)
    // Un singur obiect, pe care testul îl poate schimba, ca la trecerea de pe mouse pe atingere.
    const pointer = Object.assign(new EventTarget(), { matches })
    ;(window as unknown as { pointer: typeof pointer }).pointer = pointer
    window.matchMedia = (query) =>
      query === "(pointer: fine)" ? (pointer as unknown as MediaQueryList) : media(query)
  }, fine)
const frames = (page: Page) =>
  page.evaluate(() => {
    const { pending, calls, listeners } = (window as unknown as Watched).watched
    return { pending: pending.size, calls, listeners: listeners.size }
  })

const ready = (page: Page) => expect(page.locator(".atlas-viewport")).toHaveAttribute("data-state", "ready")
async function open(page: Page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height })
  await page.goto("./?atlas")
  await ready(page)
  await page.locator(".atlas-row", { hasText: "Containere STL" }).click()
  await ready(page)
  await page.evaluate(() => document.fonts.ready)
  // Fără levitație și impulsuri: aici contează numai tranzițiile și parallaxul, iar randarea software este mai ușoară.
  await page.addStyleTag({ content: ".atlas * { animation: none !important }" })
}
const label = (page: Page, id: string) => page.locator(`[data-piece="${id}"]`)
const still = (page: Page) => page.getByRole("button", { name: "Oprește mișcarea" }).click()
const settled = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(
        () => document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).length,
      ),
    )
    .toBe(0)

type Place = { x: number; y: number; k: number; zone: number[] }
// Deplasarea fiecărui strat și a conturului lui, în unitățile ilustrației.
const offsets = (page: Page) =>
  page.evaluate((all) => {
    return Object.fromEntries(
      all.map((id) => {
        const part = document.querySelector<HTMLElement>(`.part-${id}`)!
        const matrix = new DOMMatrix(getComputedStyle(part).transform)
        const zone = document.querySelector(`[data-zone="${id}"]`)!.parentElement!
        const outline = new DOMMatrix(getComputedStyle(zone).transform)
        const unit = 1254 / part.offsetWidth
        return [id, { x: matrix.e * unit, y: matrix.f * unit, k: matrix.a, zone: [outline.e, outline.f] }]
      }),
    ) as Record<string, Place>
  }, ids)
const rounded = async (page: Page, axis: "x" | "y") => {
  const seen = await offsets(page)
  return ids.map((id) => Math.round(seen[id][axis] * 2) / 2 + 0)
}

// Cursorul într-un colț al cadrului (−1 sau 1 pe fiecare axă).
async function corner(page: Page, x: number, y: number) {
  const box = (await page.locator(".atlas-frame").boundingBox())!
  await page.mouse.move(
    box.x + (x < 0 ? 0.5 : box.width - 0.5),
    box.y + (y < 0 ? 0.5 : box.height - 0.5),
  )
}
const look = (page: Page) =>
  page.evaluate(() => {
    const frame = document.querySelector<HTMLElement>(".atlas-frame")!
    return ["--look-x", "--look-y"].map((name) => frame.style.getPropertyValue(name))
  })

// Cea mai mare distanță, în px: ancora și începutul liniei față de punctul de pe strat, capătul față de etichetă.
const loose = (page: Page) =>
  page.evaluate(() => {
    const square = document.querySelector(".atlas-square")!.getBoundingClientRect()
    const unit = square.width / 1254
    return Math.max(
      ...(
        [
          ["vector", 1045, 290],
          ["deque", 1045, 565],
          ["map", 1045, 825],
        ] as const
      ).map(([id, x, y]) => {
        const art = document.querySelector(`.part-${id} .atlas-cut`)!.getBoundingClientRect()
        const dot = document.querySelector(`[data-anchor="${id}"]`)!
        const circle = dot.getBoundingClientRect()
        const name = document.querySelector(`[data-piece="${id}"]`)!.getBoundingClientRect()
        const m = new DOMMatrix(getComputedStyle(dot.parentElement!.querySelector(".atlas-slope")!).transform)
        const point = [art.x + (art.width * x) / 1254, art.y + (art.height * y) / 1254]
        return Math.max(
          Math.abs(circle.x + circle.width / 2 - point[0]),
          Math.abs(circle.y + circle.height / 2 - point[1]),
          Math.abs(square.x + m.e * unit - point[0]),
          Math.abs(square.y + m.f * unit - point[1]),
          Math.abs(square.x + (m.e + m.a) * unit - (name.left - 45 * unit)),
          Math.abs(square.y + (m.f + m.b) * unit - (name.y + name.height / 2)),
        )
      }),
    )
  })

test("la selecție, straturile se depărtează în limite, fiecare altfel", async ({ page }) => {
  await open(page)
  await still(page)
  for (const id of ids) {
    const demo = page.locator(`.part-${id} svg.atlas-demo`)
    await expect(demo).toHaveAttribute("viewBox", "0 0 1254 1254")
    await expect(demo.locator("*")).toHaveCount(0)
  }
  expect(await rounded(page, "x")).toEqual([0, 0, 0])
  expect(await rounded(page, "y")).toEqual([0, 0, 0])
  const rest = await offsets(page)
  for (const id of ids) expect(rest[id].k, id).toBe(1)
  for (const chosen of ids) {
    await label(page, chosen).click()
    const seen = await offsets(page)
    for (const id of ids) {
      const where = `${chosen} ales, stratul ${id}`
      expect(seen[id].y, where).toBeCloseTo(apart[chosen][id], 0)
      expect(seen[id].y, where).toBeGreaterThanOrEqual(limits[id][0] - 0.2)
      expect(seen[id].y, where).toBeLessThanOrEqual(limits[id][1] + 0.2)
      // Conturul folosește aceleași valori ca stratul.
      expect(seen[id].zone[1], where).toBeCloseTo(seen[id].y, 0)
      expect(seen[id].k, where).toBeCloseTo(id === chosen ? 1.02 : 1, 3)
    }
    expect(new Set(ids.map((id) => Math.round(seen[id].y))).size, chosen).toBe(3)
  }
})

test("parallaxul mută straturile diferit, în limite, cu ancora și linia lipite, apoi se oprește", async ({ page }) => {
  await watch(page)
  await open(page)

  await corner(page, 1, 1)
  // Cât urmărește cursorul, în fiecare cadru desenat.
  const moving = await page.evaluate(async () => {
    const seen: string[] = []
    for (let i = 0; i < 10; i++) {
      await new Promise((done) => setTimeout(done, 30))
      seen.push(document.querySelector<HTMLElement>(".atlas-frame")!.style.getPropertyValue("--look-x"))
    }
    return seen
  })
  expect(Number(moving.at(-1))).toBeGreaterThan(0.5)
  expect(await loose(page)).toBeLessThan(2)
  await expect.poll(() => rounded(page, "x")).toEqual([9, 5.5, 2.5])
  // Sticla nu coboară peste 0 din vederea generală.
  await expect.poll(() => rounded(page, "y")).toEqual([0, 3, 1.5])
  expect(await loose(page)).toBeLessThan(2)

  // La țintă nu mai este programat niciun cadru.
  await expect.poll(async () => (await frames(page)).pending).toBe(0)
  const { calls } = await frames(page)
  expect(calls).toBeGreaterThan(0)
  await page.waitForTimeout(300)
  expect((await frames(page)).calls).toBe(calls)

  await corner(page, -1, -1)
  await expect.poll(() => rounded(page, "x")).toEqual([-9, -5.5, -2.5])
  await expect.poll(() => rounded(page, "y")).toEqual([-5, -3, 0])
  expect(await loose(page)).toBeLessThan(2)

  for (const chosen of ids) {
    await label(page, chosen).click()
    await settled(page)
    for (const side of [-1, 1]) {
      await corner(page, side, side)
      const wanted = ids.map((id) => {
        const pull = { vector: 5, deque: 3, map: 1.5 }[id]
        return Math.min(limits[id][1], Math.max(limits[id][0], apart[chosen][id] + side * pull))
      })
      await expect.poll(() => rounded(page, "y"), `${chosen}, ${side}`).toEqual(wanted)
      const seen = await offsets(page)
      for (const id of ids) {
        expect(seen[id].zone[0], id).toBeCloseTo(seen[id].x, 0)
        expect(seen[id].zone[1], id).toBeCloseTo(seen[id].y, 0)
      }
      expect(await loose(page), `${chosen}, ${side}`).toBeLessThan(2)
    }
  }

  // La ieșirea cursorului din scenă, straturile revin.
  await page.mouse.move(10, 500)
  await expect.poll(() => rounded(page, "x")).toEqual([0, 0, 0])
  await expect.poll(() => rounded(page, "y")).toEqual(ids.map((id) => apart.map[id]))
  await expect.poll(async () => (await frames(page)).pending).toBe(0)
})

// Cursorul mișcat nu programează nimic și nu lasă nimic pe cadru.
async function ignored(page: Page) {
  const { calls } = await frames(page)
  await corner(page, 1, 1)
  await corner(page, -1, -1)
  await page.waitForTimeout(200)
  expect((await frames(page)).calls).toBe(calls)
  expect(await look(page)).toEqual(["", ""])
  expect(await rounded(page, "x")).toEqual([0, 0, 0])
  expect(await rounded(page, "y")).toEqual([0, 0, 0])
}

test("fără parallax la atingere", async ({ page }) => {
  await watch(page)
  await open(page)
  await page.mouse.move(10, 500)
  await page.evaluate(() => {
    const scene = document.querySelector(".atlas-stage")!
    for (const x of [300, 900])
      scene.dispatchEvent(new PointerEvent("pointermove", { pointerType: "touch", clientX: x, clientY: x }))
  })
  expect((await frames(page)).calls).toBe(0)
  expect(await look(page)).toEqual(["", ""])
})

test("ridicarea degetului nu recentrează parallaxul mouse-ului", async ({ page }) => {
  await watch(page)
  await open(page)
  await corner(page, 1, 1)
  await expect.poll(() => rounded(page, "x")).toEqual([9, 5.5, 2.5])
  await expect.poll(async () => (await frames(page)).pending).toBe(0)
  const { calls } = await frames(page)
  await page.evaluate(() => {
    const scene = document.querySelector(".atlas-stage")!
    for (const type of ["pointermove", "pointerleave"])
      scene.dispatchEvent(new PointerEvent(type, { pointerType: "touch", pointerId: 77, clientX: 300, clientY: 300 }))
  })
  await page.waitForTimeout(200)
  expect((await frames(page)).calls).toBe(calls)
  expect(await rounded(page, "x")).toEqual([9, 5.5, 2.5])
  // Ieșirea mouse-ului îl recentrează în continuare.
  await page.mouse.move(10, 500)
  await expect.poll(() => rounded(page, "x")).toEqual([0, 0, 0])
})

// Punctul de pe ecran al unui pixel din imaginea stratului.
const pixel = (page: Page, id: Id, x: number, y: number) =>
  page.locator(`.part-${id} .atlas-cut`).evaluate(
    (art, [px, py]) => {
      const box = art.getBoundingClientRect()
      return [box.left + (px / 1254) * box.width, box.top + (py / 1254) * box.height] as const
    },
    [x, y] as const,
  )
const under = (page: Page, [x, y]: readonly [number, number]) =>
  page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.getAttribute("data-zone") ?? null, [x, y] as const)

test("zona de clic acoperă tot ce se vede din strat, dar nu și ce este ascuns", async ({ page }) => {
  await open(page)
  await still(page)
  // În repaus, partea completată este acoperită: clicul ajunge la stratul de deasupra.
  expect(await under(page, await pixel(page, "deque", 620, 495))).toBe("vector")
  expect(await under(page, await pixel(page, "map", 630, 790))).toBe("deque")

  // Vârful bazei iese din pătratul scenei, dar se vede și se poate apăsa.
  await label(page, "deque").click()
  await settled(page)
  const tip = await pixel(page, "map", 627, 1105)
  const square = (await page.locator(".atlas-square").boundingBox())!
  expect(tip[1]).toBeGreaterThan(square.y + square.height)
  expect(await under(page, await pixel(page, "map", 630, 790))).toBe("map")
  await page.mouse.click(...tip)
  await expect(label(page, "map")).toHaveAttribute("aria-current", "true")

  // Cu sticla ridicată, fâșia descoperită a plăcii aparține plăcii.
  await label(page, "vector").click()
  await settled(page)
  const strip = await pixel(page, "deque", 620, 495)
  expect(await under(page, strip)).toBe("deque")
  // Conturul plăcii este mascat de sticlă numai cât este evidențiat.
  await page.mouse.move(...strip)
  await expect(page.locator('g[mask="url(#atlas-under-deque)"]')).toHaveCount(1)
  await page.mouse.click(...strip)
  await expect(label(page, "deque")).toHaveAttribute("aria-current", "true")
})

test("parallaxul se șterge când dispozitivul trece pe atingere", async ({ page }) => {
  await watch(page)
  await open(page)
  await corner(page, 1, 1)
  await expect.poll(() => rounded(page, "x")).toEqual([9, 5.5, 2.5])
  await corner(page, -1, -1)
  await page.evaluate(() => {
    const { pointer } = window as unknown as { pointer: EventTarget & { matches: boolean } }
    pointer.matches = false
    pointer.dispatchEvent(new Event("change"))
  })
  expect((await frames(page)).pending).toBe(0)
  await ignored(page)
})

test("contururile cuprind tot ce este opac în straturi și puțin peste", async ({ page }) => {
  await open(page)
  const seen = await page.evaluate(async (all) => {
    const found: Record<string, { outside: number; empty: number }> = {}
    for (const id of all) {
      const art = document.querySelector<HTMLImageElement>(`.part-${id} .atlas-cut`)!
      const canvas = document.createElement("canvas")
      canvas.width = canvas.height = 1254
      const context = canvas.getContext("2d", { willReadFrequently: true })!
      context.drawImage(art, 0, 0, 1254, 1254)
      const { data } = context.getImageData(0, 0, 1254, 1254)
      const solid = (x: number, y: number) => data[(y * 1254 + x) * 4 + 3] >= 200
      const outline = new Path2D("M" + document.querySelector(`[data-zone="${id}"]`)!.getAttribute("points") + "Z")
      let outside = 0
      let empty = 0
      for (let x = 100; x < 1160; x += 2) {
        const ys: number[] = []
        for (let y = 0; y < 1254; y++) if (solid(x, y)) ys.push(y)
        for (const y of ys) if ((y === ys[0] || y === ys.at(-1)) && !context.isPointInPath(outline, x + 0.5, y + 0.5)) outside++
        // Punctele din contur fără nimic opac la cel mult 9 unități (circa 5 px), pe orizontală sau pe verticală.
        for (let y = 0; y < 1254; y += 2) {
          if (solid(x, y) || !context.isPointInPath(outline, x + 0.5, y + 0.5)) continue
          const near = [1, 2, 3, 4, 5, 6, 7, 8, 9].some(
            (d) => solid(x - d, y) || solid(x + d, y) || solid(x, y - d) || solid(x, y + d),
          )
          if (!near) empty++
        }
      }
      found[id] = { outside, empty }
    }
    return found
  }, ids)
  for (const id of ids) {
    expect(seen[id].outside, id).toBe(0)
    expect(seen[id].empty, id).toBe(0)
  }
})

test("fără parallax când pointerul nu este fin", async ({ page }) => {
  await watch(page, false)
  await open(page)
  await ignored(page)
})

test("fără parallax cu mișcarea oprită sau redusă de sistem", async ({ page }) => {
  await watch(page)
  await open(page)
  await still(page)
  await ignored(page)
  await page.getByRole("button", { name: "Pornește mișcarea" }).click()
  await corner(page, 1, 1)
  await expect.poll(() => rounded(page, "x")).toEqual([9, 5.5, 2.5])
  // Preferința apărută pe parcurs readuce straturile direct.
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect.poll(() => look(page)).toEqual(["", ""])
  await ignored(page)
})

test("fără parallax când pagina este ascunsă", async ({ page }) => {
  await watch(page)
  await open(page)
  await corner(page, 1, 1)
  await expect.poll(() => rounded(page, "x")).toEqual([9, 5.5, 2.5])
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true })
    document.dispatchEvent(new Event("visibilitychange"))
  })
  await expect.poll(() => look(page)).toEqual(["", ""])
  await ignored(page)
})

test("clicurile rapide pornesc din poziția curentă și ajung la ultima selecție", async ({ page }) => {
  await open(page)
  const jumps = await page.evaluate(async (all) => {
    const places = () =>
      all.map((id) => {
        const part = document.querySelector<HTMLElement>(`.part-${id}`)!
        return (new DOMMatrix(getComputedStyle(part).transform).f * 1254) / part.offsetWidth
      })
    // Clic din pagină: cursorul nu se mișcă, deci nu există parallax.
    const change = async (id: string) => {
      const before = places()
      ;(document.querySelector(`[data-piece="${id}"]`) as HTMLElement).click()
      while (!document.querySelector(`.atlas-frame.focus-${id}`)) await Promise.resolve()
      return Math.max(...places().map((y, i) => Math.abs(y - before[i])))
    }
    const until = async (done: () => boolean) => {
      while (!done()) await new Promise(requestAnimationFrame)
    }
    await change("vector")
    await until(() => places()[0] < -28)
    const first = await change("deque")
    await until(() => places()[2] > 30)
    const second = await change("map")
    return [first, second]
  }, ids)
  // Cel mult un cadru de mișcare: o tranziție repornită din repaus sau din țintă ar sări mult mai departe.
  for (const jump of jumps) expect(jump).toBeLessThan(8)
  await settled(page)
  expect(await rounded(page, "y")).toEqual(ids.map((id) => apart.map[id]))
})

test("ascultătorii și cadrele se eliberează când scena MEMORY dispare", async ({ page }) => {
  await watch(page)
  await open(page)
  expect((await frames(page)).listeners).toBe(2)
  const pending = await page.evaluate(async () => {
    const state = (window as unknown as Watched).watched
    const scene = document.querySelector(".atlas-stage")!
    scene.dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse", clientX: 5000, clientY: 5000 }))
    const before = state.pending.size
    // Alt pachet, cât cadrul este încă programat.
    const rows = [...document.querySelectorAll<HTMLElement>(".atlas-row")]
    rows.find((row) => row.textContent!.includes("Fundamente"))!.click()
    await new Promise((done) => setTimeout(done, 0))
    return [before, state.pending.size]
  })
  expect(pending).toEqual([1, 0])
  expect((await frames(page)).listeners).toBe(0)

  await page.locator(".atlas-row", { hasText: "Containere STL" }).click()
  await ready(page)
  expect((await frames(page)).listeners).toBe(2)
  await page.getByRole("button", { name: "Vezi cardurile", exact: true }).click()
  await expect(page.locator(".atlas")).toHaveCount(0)
  await expect.poll(async () => (await frames(page)).pending).toBe(0)
  expect((await frames(page)).listeners).toBe(0)
})

// Cât spațiu rămâne între cel mai din dreapta contur și începutul textului fiecărei etichete.
const clearance = (page: Page) =>
  page.evaluate(() => {
    // Din punctele conturului, fără grosimea liniei (dreptunghiul unui SVG diferă între browsere).
    const right = Math.max(
      ...[...document.querySelectorAll<SVGPolygonElement>("[data-zone]")].flatMap((zone) =>
        [...zone.points].map((p) => new DOMPoint(p.x, p.y).matrixTransform(zone.getScreenCTM()!).x),
      ),
    )
    const stage = document.querySelector(".atlas-stage")!.getBoundingClientRect()
    return [...document.querySelectorAll(".atlas-label")].map((name) => {
      const walk = document.createTreeWalker(name, NodeFilter.SHOW_TEXT)
      let [left, end] = [Infinity, -Infinity]
      while (walk.nextNode()) {
        const range = document.createRange()
        range.selectNodeContents(walk.currentNode)
        for (const r of range.getClientRects())
          if (r.width) [left, end] = [Math.min(left, r.left), Math.max(end, r.right)]
      }
      return { gap: left - right, outside: end - stage.right }
    })
  })

for (const [width, height] of [
  [1440, 900],
  [1280, 800],
])
  test(`la ${width} px, textul etichetelor MEMORY este în dreapta tuturor straturilor`, async ({ page }) => {
    await watch(page)
    await open(page, width, height)
    const check = async (view: string) => {
      const seen = await clearance(page)
      expect(seen, view).toHaveLength(3)
      for (const { gap, outside } of seen) {
        expect(gap, view).toBeGreaterThanOrEqual(10)
        expect(outside, view).toBeLessThanOrEqual(0.5)
      }
    }
    // Cu parallaxul împins la maximum spre etichete, apoi în repaus.
    for (const id of ids) {
      await label(page, id).click()
      await settled(page)
      await corner(page, 1, 1)
      await expect.poll(async () => (await rounded(page, "x"))[0]).toBe(9)
      await check(`${id}, cu parallax`)
    }
    await still(page)
    for (const id of ids) {
      await label(page, id).click()
      await check(id)
    }
  })
