// Structura în trei coloane (SPEC-ATLAS-MEMORY, secțiunea 2): banda de pachete, scena și panoul.
import { test, expect, type Page } from "./fixtures"
import { approach } from "./fixtures"

// Titlul complet, ce se vede în banda îngustă și prima componentă.
const chapters = [
  { title: "Fundamente C++", shown: ["CORE", "Fundamente"], first: ["tipuri", "Tipuri"] },
  { title: "Containere STL", shown: ["MEMORY", "Containere"], first: ["vector", "vector"] },
  { title: "Iteratori și algoritmi", shown: ["LOGIC", "Algoritmi"], first: ["iteratori", "Iteratori"] },
  { title: "Complexitate și dispatch", shown: ["NEXUS", "Complexitate"], first: ["o1", "O(1)"] },
]
const others = ["BAC · Informatică", "Admitere · Informatică", "Aprofundare C++"]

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
  await page.getByRole("button", { name: "Oprește mișcarea" }).click()
  await page.evaluate(() => document.fonts.ready)
}
const label = (page: Page, id: string) => page.locator(`[data-piece="${id}"]`)
const pack = (page: Page, name: string) => page.locator(".atlas-side").getByRole("button", { name, exact: true })
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name, exact: true })

for (const [width, height] of [
  [1440, 900],
  [1280, 800],
])
  test(`la ${width} px, toate pachetele au nume și se schimbă direct din inspecție`, async ({ page }) => {
    await open(page, width, height)
    await label(page, "clase").click()
    await expect(page.locator(".atlas-side .atlas-row")).toHaveCount(7)
    for (const { title, shown } of chapters) {
      await expect(pack(page, title)).toBeInViewport({ ratio: 1 })
      const [family, short] = shown
      await expect(pack(page, title)).toContainText(short)
      // Familia este desenată din CSS, ca numele butonului să conțină textul lui.
      const kicker = pack(page, title).locator(".atlas-family")
      await expect(kicker).toBeVisible()
      expect(await kicker.evaluate((e) => getComputedStyle(e, "::before").content)).toMatch(
        new RegExp(`${family}|data-family`),
      )
      await expect(kicker).toHaveAttribute("data-family", family)
      await expect(pack(page, title).locator("img")).toHaveJSProperty("complete", true)
    }
    for (const [title, family, short] of [
      [others[0], "BAC", "Informatică"],
      [others[1], "ADMITERE", "Informatică"],
      [others[2], "DEEP", "Aprofundare C++"],
    ]) {
      await expect(pack(page, title)).toBeInViewport({ ratio: 1 })
      await expect(pack(page, title).locator(".atlas-family")).toHaveAttribute("data-family", family)
      await expect(pack(page, title)).toContainText(short)
    }
    await expect(page.locator(".atlas-link")).toHaveCount(0)
    await expect(page.getByRole("button", { name: "Exersează" })).toHaveCSS("color", "rgb(227, 237, 242)")
    for (const { title, first } of chapters.slice(1)) {
      await pack(page, title).click()
      await ready(page)
      await expect(heading(page, first[1])).toBeVisible()
      await expect(label(page, first[0])).toHaveAttribute("aria-current", "true")
      await expect(pack(page, title)).toHaveAttribute("aria-current", "true")
      await expect(pack(page, title)).toBeFocused()
    }
    await page.keyboard.press("Escape")
    await expect(page.locator(".atlas-head")).toHaveCount(0)
    await expect(label(page, "o1")).toBeFocused()
    await expect(page.locator(".atlas-legend h2")).toHaveText("Complexitate și dispatch")
  })

// Safari nu focalizează butonul la clic; „click()” din pagină reproduce asta în orice browser.
test("la comutarea pachetului, focusul trece pe rândul ales și fără focalizare la clic", async ({ page }) => {
  await open(page, 1440, 900)
  await label(page, "clase").click()
  await expect(page.getByRole("button", { name: "Înapoi" })).toBeFocused()
  await pack(page, "Containere STL").evaluate((row: HTMLElement) => row.click())
  await expect(heading(page, "vector")).toBeVisible()
  await expect(pack(page, "Containere STL")).toBeFocused()
})

// Coloanele nu se calcă, iar etichetele și comenzile scenei rămân în ea, fără să se suprapună.
const problems = (page: Page) =>
  page.evaluate(() => {
    type Box = { name: string; r: DOMRect }
    const boxes = (selector: string): Box[] =>
      [...document.querySelectorAll(selector)].map((e) => ({
        name: e.className + " " + e.textContent!.slice(0, 24),
        r: e.getBoundingClientRect(),
      }))
    const found: string[] = []
    const apart = (list: Box[]) =>
      list.forEach((a, i) =>
        list.slice(i + 1).forEach((b) => {
          const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left)
          const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
          if (x > 1 && y > 1) found.push(a.name + " / " + b.name)
        }),
      )
    apart(boxes(".atlas-side, .atlas-stage, .atlas-panel"))
    const inside = boxes(".atlas-label, .atlas-motion, .atlas-legend > div")
    apart(inside)
    const stage = document.querySelector(".atlas-stage")!.getBoundingClientRect()
    for (const { name, r } of inside)
      if (r.left < stage.left - 1 || r.right > stage.right + 1 || r.top < stage.top - 1 || r.bottom > stage.bottom + 1)
        found.push("în afara scenei: " + name)
    const panel = document.querySelector(".atlas-panel")?.getBoundingClientRect()
    if (panel && panel.left < stage.right) found.push("panoul nu este în dreapta scenei")
    if (document.documentElement.scrollWidth > innerWidth) found.push("scroll orizontal")
    if (panel && document.documentElement.scrollHeight > innerHeight) found.push("panoul întinde pagina")
    return found
  })

for (const [width, height] of [
  [901, 800],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
])
  test(`nimic nu se suprapune la ${width} × ${height}, în general și în cele 12 inspecții`, async ({ page }) => {
    await open(page, width, height)
    for (const { title, first } of chapters) {
      await page.locator(".atlas-row", { hasText: title }).click()
      await ready(page)
      expect(await problems(page), title).toEqual([])
      await label(page, first[0]).click()
      const tabs = page.locator(".atlas-switch button")
      for (let i = 0; i < 3; i++) {
        await tabs.nth(i).click()
        expect(await problems(page), `${title}, componenta ${i + 1}`).toEqual([])
      }
      await page.keyboard.press("Escape")
    }
  })

test("pe mobil, pachetul se schimbă din inspecție, iar comanda mișcării stă în colțul scenei", async ({ page }) => {
  await open(page, 390, 844)
  await label(page, "clase").click()
  const fold = page.locator(".atlas-current")
  for (const { title, first } of chapters.slice(1)) {
    await fold.click()
    await pack(page, title).click()
    await ready(page)
    await expect(heading(page, first[1])).toBeVisible()
    await expect(fold).toBeFocused()
    await expect(fold).toHaveAttribute("aria-expanded", "false")
    await expect(pack(page, title)).toBeHidden()

    const box = async (selector: string) => (await page.locator(selector).boundingBox())!
    const [current, square, labels, panel, motion] = [
      await box(".atlas-current"),
      await box(".atlas-square"),
      await box(".atlas-labels"),
      await box(".atlas-panel"),
      await box(".atlas-motion"),
    ]
    // Ordinea: pachet, scenă, etichete, panou.
    expect(current.y + current.height).toBeLessThanOrEqual(square.y + 1)
    expect(square.y + square.height).toBeLessThanOrEqual(labels.y + 1)
    expect(labels.y + labels.height).toBeLessThanOrEqual(panel.y + 1)
    expect([motion.width, motion.height]).toEqual([44, 44])
    expect(motion.y).toBeGreaterThanOrEqual(square.y)
    expect(motion.y + motion.height).toBeLessThanOrEqual(square.y + square.height + 1)
    expect(motion.x + motion.width).toBeLessThanOrEqual(square.x + square.width + 1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  }
})

test("din inspecție, un pachet parțial rămâne inspectat, iar unul fără artefact revine la general", async ({
  page,
}) => {
  await open(page, 1440, 900)
  await page.getByRole("button", { name: "Pachet nou" }).click()
  await page.getByRole("textbox", { name: "Titlu" }).fill("Notițele mele")
  await page.getByRole("button", { name: "Creează pachet" }).click()
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  await approach(page)
  await ready(page)
  await label(page, "clase").click()

  await pack(page, "BAC · Informatică").click()
  await ready(page)
  await expect(page.locator(".atlas-head")).toBeVisible()
  await expect(page.locator('.atlas-label[aria-current="true"]')).toHaveCount(1)

  await pack(page, "Notițele mele").click()
  await expect(page.locator(".atlas-head")).toHaveCount(0)
  await expect(page.locator(".atlas-legend h2")).toHaveText("Notițele mele")
  await expect(page.locator('.atlas-row[aria-current="true"]')).toBeFocused()
})

test("numele piesei active apare o singură dată în panou, iar etichetele înguste își păstrează numele accesibil", async ({
  page,
}) => {
  await open(page, 901, 800)
  const names = { tipuri: "Tipuri", clase: "Clase", referinte: "Referințe" }
  const full = async (id: string) => (await label(page, id).textContent())!.trim()
  const before = Object.fromEntries(await Promise.all(Object.keys(names).map(async (id) => [id, await full(id)])))
  await label(page, "clase").click()
  // Titlul rămâne pentru cititoarele de ecran; vizual, numele este doar în comutator.
  await expect(heading(page, "Clase")).toHaveCount(1)
  const box = (await heading(page, "Clase").boundingBox())!
  expect(box.width * box.height).toBeLessThanOrEqual(1)
  await expect(page.locator('.atlas-switch [aria-pressed="true"]')).toHaveText("Clase")
  for (const [id, name] of Object.entries(names)) {
    await expect(label(page, id)).toHaveAccessibleName(new RegExp(`^${name}\\s*\\S+`))
    expect(await full(id)).toBe(before[id])
    // display: none ar scoate textul din nume.
    await expect(label(page, id).locator("small")).not.toHaveCSS("display", "none")
  }
})

test("două pachete personale cu titluri lungi se deosebesc în banda îngustă", async ({ page }) => {
  await open(page, 1280, 800)
  await label(page, "clase").click()
  // Banda nu taie textul: tot titlul încape în rândul lui.
  const cut = await page.locator(".atlas-short").evaluateAll((all) =>
    all.map((e) => {
      e.textContent = "Structuri ".repeat(9) + "B"
      return e.scrollHeight - e.clientHeight
    }),
  )
  expect(Math.max(...cut)).toBeLessThanOrEqual(1)
})

test("pe mobil, un titlu lung și fără spații se rupe pe rânduri, în general și în inspecție", async ({ page }) => {
  await open(page, 390, 844)
  const title = "W".repeat(90)
  await page.getByLabel("Acțiuni pentru Fundamente C++").click()
  await page.getByRole("button", { name: "Editează", exact: true }).click()
  await page.getByLabel("Titlu", { exact: true }).fill(title)
  await page.getByRole("button", { name: "Salvează" }).click()
  await expect(page.locator(".atlas-current")).toContainText(title)
  // Orice text trebuie să se termine în ecran; main ascunde ce iese, deci scrollWidth nu ajunge.
  const cut = () =>
    page.evaluate(() => {
      const found: string[] = []
      const walk = document.createTreeWalker(document.querySelector(".atlas")!, NodeFilter.SHOW_TEXT)
      while (walk.nextNode()) {
        const range = document.createRange()
        range.selectNodeContents(walk.currentNode)
        const text = walk.currentNode.textContent!
        if (text.includes("WWW"))
          for (const r of range.getClientRects()) if (r.right > innerWidth || r.left < 0) found.push(text.slice(0, 20))
      }
      return found
    })
  expect(await cut()).toEqual([])
  await label(page, "clase").click()
  await expect(page.locator(".atlas-practice small")).toContainText(title)
  expect(await cut()).toEqual([])
  await page.locator(".atlas-current").click()
  await expect(pack(page, title)).toBeVisible()
  expect(await cut()).toEqual([])
})
