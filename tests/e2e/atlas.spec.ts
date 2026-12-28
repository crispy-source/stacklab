import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import type { AxeResults } from "axe-core"
import { test, expect, type Page } from "./fixtures"
import { approach } from "./fixtures"

const desktop = { width: 1440, height: 900 }
const mobile = { width: 390, height: 844 }

// Amprentele din references/MANIFEST.sha256.
const hashes: Record<string, string> = {
  core: "035f1bbce25a7b50a10a40607bd0c4fa325bba1b58f662f7b57f63fba811f067",
  memory: "dcb6f2950209501402007eedd3cc0082b258325c5762918b491862a3923f2f67",
  logic: "237327e93755e460aa8ed9c0b49ea137afbb718381a807d7e576a670468867b2",
  nexus: "6e0dca940c191fb3f87556157aedda296f6f782c32fab2e5d8a4f4e45c4ea342",
}

// Puncte în interiorul pieselor, în coordonatele ilustrației.
const families = [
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
] as const

let errors: string[] = []
test.beforeEach(({ page }) => {
  errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

async function ready(page: Page) {
  await expect(page.locator(".atlas-viewport")).toHaveAttribute("data-state", "ready")
  await page.evaluate(() => document.fonts.ready)
}
async function open(page: Page, size = desktop) {
  await page.setViewportSize(size)
  await page.goto("./?atlas")
  await ready(page)
}
async function choose(page: Page, title: string) {
  const fold = page.locator(".atlas-current")
  if (await fold.isVisible()) await fold.click()
  await page.locator(".atlas-row", { hasText: title }).click()
}
const still = (page: Page) => page.getByRole("button", { name: "Oprește mișcarea" }).click()
const label = (page: Page, id: string) => page.locator(`[data-piece="${id}"]`)
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name, exact: true })

async function clickArt(page: Page, x: number, y: number) {
  const box = (await page.locator(".atlas-square").boundingBox())!
  await page.mouse.click(box.x + (box.width * x) / 1254, box.y + (box.height * y) / 1254)
}

async function layout(page: Page) {
  const report = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll(".atlas-label, .atlas-motion, .atlas-legend > div, .atlas-side")]
      .map((e) => ({ name: e.textContent!.slice(0, 24), r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width && b.r.height)
    const overlaps: string[] = []
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left)
        const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
        if (x > 1 && y > 1) overlaps.push(a.name + " / " + b.name)
      }),
    )
    const outside = boxes.filter((b) => b.r.left < -1 || b.r.right > innerWidth + 1).map((b) => b.name)
    return { overlaps, outside, scroll: document.documentElement.scrollWidth - innerWidth }
  })
  expect(report.overlaps).toEqual([])
  expect(report.outside).toEqual([])
  expect(report.scroll).toBeLessThanOrEqual(0)
}

// La captura întregii pagini barele fixe rămân altfel desenate peste conținut, la poziția ferestrei.
async function unroll(page: Page) {
  const height = await page.evaluate(() => {
    scrollTo(0, 0)
    return document.documentElement.scrollHeight
  })
  await page.setViewportSize({ width: mobile.width, height })
}
const shot = (page: Page, name: string, fullPage = false) =>
  page.screenshot({ path: `test-results/atlas/${name}.png`, fullPage })
test("capturi CORE desktop: ansamblu, Clase înainte și după", async ({ page }) => {
  await open(page)
  await still(page)
  await layout(page)
  await shot(page, "core-desktop")
  await label(page, "clase").click()
  await expect(heading(page, "Clase")).toBeVisible()
  await shot(page, "core-clase-inainte-desktop")
  await page.getByRole("button", { name: "a.MHz += 200" }).click()
  await expect(page.locator(".atlas-chips")).toContainText("1000 MHz")
  await shot(page, "core-clase-dupa-desktop")
})

for (const [index, family] of families.entries()) {
  if (index)
    test(`captură desktop ${family.id}`, async ({ page }) => {
      await open(page)
      await still(page)
      await choose(page, family.title)
      await ready(page)
      await layout(page)
      await shot(page, `${family.id}-desktop`)
    })

  test(`captură mobil ${family.id}`, async ({ page }) => {
    await open(page, mobile)
    await still(page)
    await choose(page, family.title)
    await ready(page)
    await layout(page)
    for (const [id] of family.pieces) {
      const box = (await label(page, id).boundingBox())!
      expect(box.height).toBeGreaterThanOrEqual(44)
    }
    await unroll(page)
    await shot(page, `${family.id}-mobil`, true)
  })

  test(`cele trei marcaje ${family.id}: etichetă, piesă, Escape și Înapoi`, async ({ page }) => {
    await open(page)
    await still(page)
    await choose(page, family.title)
    await ready(page)
    await expect(page.locator(".atlas-label")).toHaveCount(3)
    await expect(page.locator("[data-zone]")).toHaveCount(3)
    for (const [id, name, x, y] of family.pieces) {
      await label(page, id).click()
      await expect(heading(page, name)).toBeVisible()
      await expect(page.getByRole("button", { name: "Înapoi" })).toBeFocused()
      await page.keyboard.press("Escape")
      await expect(label(page, id)).toBeFocused()
      await clickArt(page, x, y)
      await expect(heading(page, name)).toBeVisible()
      await page.getByRole("button", { name: "Înapoi" }).click()
      await expect(label(page, id)).toBeFocused()
    }
  })
}

test("captură mobil CORE, micro-laboratorul Clase", async ({ page }) => {
  await open(page, mobile)
  await still(page)
  await label(page, "clase").click()
  await page.getByRole("button", { name: "a.MHz += 200" }).click()
  await expect(page.locator(".atlas-chips")).toContainText("1000 MHz")
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(mobile.width)
  await expect(page.locator(".atlas-label")).toHaveCount(3)
  await expect(page.locator("[data-zone]")).toHaveCount(3)
  await expect(page.locator(".atlas-dot")).toHaveCount(3)
  await unroll(page)
  await shot(page, "core-clase-mobil", true)
})

for (const action of ["Începe studiul", "Vezi cardurile"]) {
  test(`pe mobil, „${action}” rămâne deasupra barei de navigare`, async ({ page }) => {
    await open(page, mobile)
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    const button = page.getByRole("button", { name: action, exact: true })
    const box = (await button.boundingBox())!
    const bar = (await page.getByRole("navigation").boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(bar.y)
    await button.click()
    await expect(page.locator(".atlas")).toHaveCount(0)
  })
}

test("pe mobil, colecția goală păstrează importul și exportul", async ({ page }) => {
  await open(page, mobile)
  await page.locator(".atlas-current").click()
  await page.getByText("Mai multe", { exact: true }).click()
  await page.getByRole("button", { name: "Elimină pachetele demonstrative" }).click()
  await page.getByRole("button", { name: "Elimină exemplele" }).click()
  await expect(page.locator(".atlas-totals")).toHaveText("0 pachete · 0 carduri")
  await page.getByText("Mai multe", { exact: true }).click()
  await expect(page.getByRole("button", { name: "Importă" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Exportă" })).toBeVisible()
})

test("obiectul domină ecranul și numai piesele răspund la clic", async ({ page }) => {
  await open(page)
  await still(page)
  const height = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll("[data-zone]")].map((e) => e.getBoundingClientRect())
    return Math.max(...boxes.map((b) => b.bottom)) - Math.min(...boxes.map((b) => b.top))
  })
  expect(height).toBeGreaterThanOrEqual(560)
  // Colțul gol și golul dintre radiator și procesor nu fac nimic.
  await clickArt(page, 60, 1190)
  await clickArt(page, 366, 620)
  await expect(page.locator(".atlas-head")).toHaveCount(0)
  await clickArt(page, 80, 620)
  await expect(heading(page, "Tipuri")).toBeVisible()
})

test("a trece la 1000 MHz, b rămâne 800, iar resetarea și navigarea nu pierd date", async ({ page }) => {
  await open(page)
  await label(page, "clase").click()
  const output = page.locator(".atlas-chips span")
  const apply = page.getByRole("button", { name: "a.MHz += 200" })
  await expect(output).toHaveText(["a800 MHz", "b800 MHz"])
  await apply.click()
  await expect(output).toHaveText(["a1000 MHz", "b800 MHz"])
  for (let i = 0; i < 4; i++) await apply.click()
  await expect(output).toHaveText(["a1600 MHz", "b800 MHz"])
  await expect(apply).toBeFocused()
  await page.getByRole("button", { name: "Resetează" }).click()
  await expect(output).toHaveText(["a800 MHz", "b800 MHz"])
  for (let i = 0; i < 2; i++) {
    await page.getByRole("navigation").getByText("Observator").click()
    await page.getByRole("navigation").getByText("Bibliotecă").click()
    await approach(page)
    await expect(page.locator(".atlas-totals")).toHaveText("7 pachete · 340 de carduri")
  }
  await page.reload()
  await expect(page.locator(".atlas-totals")).toHaveText("7 pachete · 340 de carduri")
  expect(new URL(page.url()).searchParams.has("atlas")).toBe(true)
})

test("tastatura deschide piesele și focusul revine previzibil", async ({ page }) => {
  await open(page)
  await label(page, "tipuri").focus()
  await page.keyboard.press("Tab")
  await expect(label(page, "clase")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("button", { name: "Înapoi" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(page.locator(".atlas-switch button").first()).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(heading(page, "Tipuri")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(label(page, "clase")).toBeFocused()
})

const running = (page: Page) =>
  page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (a) => a.playState === "running" && (a.effect as KeyframeEffect).target?.closest(".atlas-viewport"),
        ).length,
  )

test("mișcarea se oprește din control și rămâne oprită la revenire", async ({ page }) => {
  await open(page)
  await expect.poll(() => running(page)).toBeGreaterThan(0)
  await still(page)
  await expect.poll(() => running(page)).toBe(0)
  await page.getByRole("button", { name: "Vezi cardurile", exact: true }).click()
  await page.locator(".back").click()
  await expect(page.getByRole("button", { name: "Pornește mișcarea" })).toBeVisible()
  await page.getByRole("button", { name: "Pornește mișcarea" }).click()
  await expect.poll(() => running(page)).toBeGreaterThan(0)
})

test("preferința de mișcare redusă este respectată și explicată", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page)
  await expect(page.getByRole("button", { name: "Mișcare redusă de sistem" })).toHaveAttribute(
    "aria-disabled",
    "true",
  )
  expect(await running(page)).toBe(0)
})

test("ilustrațiile sunt cele aprobate și se încarcă doar familia deschisă", async ({ page }) => {
  const images = new Map<string, Promise<Buffer>>()
  page.on("response", (r) => {
    // MEMORY are trei straturi în locul imaginii întregi.
    const name = /assets\/(core|memory|logic|nexus|vector|deque|map)-(?!t\d-)[^/]*\.webp$/.exec(r.url())?.[1]
    if (name) images.set(name, r.body())
  })
  await open(page)
  // Vederea de ansamblu arată toate artefactele, deci toate se cer de la intrare.
  await expect.poll(() => [...images.keys()].sort()).toEqual(["core", "deque", "logic", "map", "nexus", "vector"])
  await choose(page, families[1].title)
  await ready(page)
  for (const family of families.slice(2)) {
    await choose(page, family.title)
    await ready(page)
  }
  expect([...images.keys()].sort()).toEqual(["core", "deque", "logic", "map", "nexus", "vector"])
  for (const [name, hash] of Object.entries(hashes)) {
    // Sursa din repo este cea aprobată, iar imaginile transparente, puse peste negru, sunt identice cu ea.
    const source = readFileSync(`web/src/assets/atlas/${name}.png`)
    expect(createHash("sha256").update(source).digest("hex"), name).toBe(hash)
    // De jos în sus.
    const parts = name === "memory" ? ["map", "deque", "vector"] : [name]
    const served = await Promise.all(parts.map((part) => images.get(part)!))
    const { worst, clear } = await page.evaluate(
      async ([a, b]) => {
        const pixels = async (data: string[], type: string, black: boolean) => {
          const layers = await Promise.all(
            data.map(async (d) => createImageBitmap(await (await fetch(`data:${type};base64,${d}`)).blob())),
          )
          const { width, height } = layers[0]
          const context = new OffscreenCanvas(width, height).getContext("2d")!
          if (black) context.fillRect(0, 0, width, height)
          for (const layer of layers) context.drawImage(layer, 0, 0)
          return context.getImageData(0, 0, width, height).data
        }
        const [approved, shown, own] = [
          await pixels(a, "image/png", true),
          await pixels(b, "image/webp", true),
          await pixels(b, "image/webp", false),
        ]
        if (approved.length !== shown.length) return { worst: 255, clear: 0 }
        let worst = 0
        let clear = 0
        for (let i = 0; i < approved.length; i++) {
          worst = Math.max(worst, Math.abs(approved[i] - shown[i]))
          if (i % 4 === 3 && !own[i]) clear++
        }
        return { worst, clear: clear / (approved.length / 4) }
      },
      [[source.toString("base64")], served.map((s) => s.toString("base64"))],
    )
    expect(worst, name).toBeLessThanOrEqual(2)
    // Fundalul chiar este transparent.
    expect(clear, name).toBeGreaterThan(0.2)
  }
})

test("Exersează deschide pregătirea cu tema conceptului", async ({ page }) => {
  await open(page)
  await label(page, "clase").click()
  await page.getByRole("button", { name: "Exersează" }).click()
  await expect(page.getByRole("combobox", { name: "Temă" })).toHaveValue("Clase și structuri")
  await page.getByRole("button", { name: "Pornește sesiunea" }).click()
  await expect(page.locator(".front")).toBeVisible()
})

test("conceptul comun containerelor: nivel, pregătire și filtrul de carduri", async ({ page }) => {
  await open(page)
  await choose(page, "Containere STL")
  await label(page, "deque").click()
  await expect(page.getByText("Nivelul conceptului Containere, comun celor trei piese")).toBeVisible()
  await page.getByRole("button", { name: "Exersează" }).click()
  await expect(page.getByRole("combobox", { name: "Temă" })).toHaveValue("Containere")
  await expect(page.getByRole("button", { name: "Pornește sesiunea" })).toBeEnabled()
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  await page.locator(".atlas-world", { hasText: "MEMORY" }).click({ force: true })
  await label(page, "map").click()
  await page.getByRole("button", { name: "Vezi cardurile conceptului" }).click()
  await expect(page.getByText("Filtre pentru exerciții · active")).toBeVisible()
  const filtered = await page.locator(".cardLine").count()
  expect(filtered).toBeLessThan(25)
  await page.getByText("Filtre pentru exerciții · active").click()
  await page.getByRole("button", { name: "Șterge filtrele" }).click()
  await expect(page.locator(".cardLine")).toHaveCount(25)
})

test("toate cele șapte pachete pot fi alese", async ({ page }) => {
  await open(page)
  await still(page)
  await expect(page.locator(".atlas-row")).toHaveCount(7)
  for (let i = 0; i < 7; i++) {
    const row = page.locator(".atlas-row").nth(i)
    const title = await row.locator("span").nth(1).textContent()
    await row.click()
    await expect(row).toHaveAttribute("aria-current", "true")
    await expect(page.locator(".atlas-legend h2")).toHaveText(title!)
    await expect(page.locator(".atlas-label").first()).toBeVisible()
  }
})

test("căutarea, filtrele, exportul și importul rămân accesibile", async ({ page }) => {
  await open(page)
  const search = page.getByRole("searchbox", { name: "Căutare" })
  await search.fill("zzzz-inexistent")
  await expect(page.getByText("Niciun rezultat", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Resetează filtrele" }).click()
  await expect(page.locator(".atlas-row")).toHaveCount(7)
  await page.locator(".atlas-filters > summary").click()
  await page.getByRole("combobox", { name: "Etichetă" }).selectOption("BAC 2025")
  await expect(page.locator(".atlas-row")).toHaveCount(1)
  await page.getByRole("combobox", { name: "Etichetă" }).selectOption("")
  await page.getByText("Mai multe", { exact: true }).click()
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "Exportă" }).click()
  expect((await download).suggestedFilename()).toMatch(/^stacklab-.*\.json$/)
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{") })
  await expect(page.getByRole("alert")).toContainText("JSON invalid")
})

test("pachetul personal are stare neutră și poate fi editat", async ({ page }) => {
  await open(page)
  await page.getByRole("button", { name: "Pachet nou" }).click()
  await page.getByRole("textbox", { name: "Titlu" }).fill("Notițele mele")
  await page.getByRole("button", { name: "Creează pachet" }).click()
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  await approach(page)
  await choose(page, "Notițele mele")
  await expect(page.getByText("Pachet gol.", { exact: false })).toBeVisible()
  await expect(page.locator(".atlas-viewport")).toHaveCount(0)
  await page.locator('summary[aria-label="Acțiuni pentru Notițele mele"]').click()
  await page.getByRole("button", { name: "Editează" }).click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

for (const [width, height] of [
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1920, 1080],
]) {
  test(`etichete fără suprapuneri la ${width} × ${height}`, async ({ page }) => {
    await open(page, { width, height })
    await still(page)
    for (const family of families) {
      await choose(page, family.title)
      await ready(page)
      await layout(page)
    }
  })
}

test("axe nu găsește probleme în Atlas și în inspector", async ({ page }) => {
  await open(page)
  await still(page)
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
  const audit = () =>
    page.evaluate(async () => {
      const axe = (window as unknown as { axe: { run: (options: object) => Promise<AxeResults> } }).axe
      const result = await axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } })
      return result.violations.map((v) => v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))
    })
  expect(await audit()).toEqual([])
  await label(page, "clase").click()
  await expect(heading(page, "Clase")).toBeVisible()
  expect(await audit()).toEqual([])
})

test("fără ?atlas aplicația pornește din Observator, iar Biblioteca este Atlasul", async ({ page }) => {
  const images: string[] = []
  page.on("request", (r) => {
    if (/assets\/(core|memory|logic|nexus|vector|deque|map)-[^/]*\.(png|webp)/.test(r.url())) images.push(r.url())
  })
  await page.goto("./")
  await expect(page.locator(".feature")).toBeVisible()
  // Ilustrațiile se cer abia la intrarea în Bibliotecă.
  expect(images).toEqual([])
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  await expect(page.locator(".atlas-row")).toHaveCount(7)
  await expect(page.locator(".atlas")).toHaveCount(1)
})

test("măsurători informative: cadre, deplasări de layout, transfer", async ({ page }) => {
  await page.addInitScript(() => {
    const state = window as unknown as { shift: number }
    state.shift = 0
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[])
        if (!e.hadRecentInput) state.shift += e.value
    }).observe({ type: "layout-shift", buffered: true })
  })
  await open(page)
  for (const family of families) {
    await choose(page, family.title)
    await ready(page)
    const frame = await page.evaluate(
      () =>
        new Promise<number>((done) => {
          let start = 0
          let frames = 0
          const tick = (now: number) => {
            start ||= now
            if (++frames > 30) done((now - start) / 30)
            else requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }),
    )
    test.info().annotations.push({ type: "frame-time " + family.id, description: frame.toFixed(1) + " ms" })
  }
  const report = await page.evaluate(() => ({
    shift: (window as unknown as { shift: number }).shift,
    bytes: (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).reduce(
      (n, e) => n + e.transferSize,
      0,
    ),
  }))
  test.info().annotations.push(
    { type: "layout-shift", description: report.shift.toFixed(4) },
    { type: "transfer", description: (report.bytes / 1048576).toFixed(2) + " MiB" },
  )
  // Reporterul „line” nu afișează adnotările, deci le scriem și în jurnal.
  console.log(test.info().annotations.map((a) => `${a.type}: ${a.description}`).join(" · "))
})
