import { test, expect, type Page } from "@playwright/test"
import { catalog, material } from "../../content/samples"
import { topics } from "../../content/exercise"
import { names, type Visit } from "../../web/src/services/session"

function attempt(id: string, at: number): Visit {
  const item = catalog.get(id)!
  return {
    id: 2,
    exercise: id,
    version: item.version,
    event: "event-" + at,
    viewed: at - 1,
    topics: [],
    difficulty: item.difficulty,
    submission: { answer: item.answer, result: "correct", assisted: false, at },
  }
}

async function resume(page: Page, key: string, records: Visit[], legacy = false) {
  const e = catalog.get(key)!
  const step = { ...attempt(key, Date.now()), submission: undefined, event: legacy ? undefined : "active" }
  const run = { steps: [step], order: [2], revealed: false, elapsed: 0, limit: 5, topic: "", ratings: [] }
  const data = {
    version: 1,
    nextId: 3,
    decks: [{ id: 1, title: "Fundamente C++", cards: [{ ...material(e), id: 2, history: [] }] }],
    web: { curriculum: 3, last: 1, runs: { 1: run }, records: [{ steps: records, elapsed: 0 }] },
  }
  await page.addInitScript((s) => localStorage.setItem("stacklab.example.v1", s), JSON.stringify(data))
  await page.goto("./")
  await page.locator(".launch").click()
  const meta = [topics[e.topic][0], names[e.difficulty], "C++" + e.standard]
  for (const face of ["front", "reverse"])
    await expect(page.locator("." + face + " .lessonMeta span")).toHaveText(meta)
  await page.evaluate(() => document.fonts.ready)
  return e
}

async function checkArt(page: Page, family: string, tier: number) {
  const card = page.locator(".tilt .faces")
  await expect(card).toHaveAttribute("data-family", family)
  await expect(card).toHaveAttribute("data-tier", String(tier))
  const art = card.locator(".face:not([inert]) .optics > img")
  const expected = [
    [[1, 1]],
    [
      [1, 1],
      [3, 0.45],
    ],
    [[3, 1]],
    [
      [3, 1],
      [5, 0.55],
    ],
    [[5, 1]],
  ][tier - 1]
  await expect(art).toHaveCount(expected.length)
  for (const [i, [asset, opacity]] of expected.entries()) {
    const layer = art.nth(i)
    await expect(layer).toHaveAttribute("src", new RegExp(family.toLowerCase() + "-t" + asset))
    await expect(layer).toHaveCSS("opacity", String(opacity))
    await expect(layer).toHaveCSS("object-fit", "contain")
    await layer.evaluate((img) => (img as HTMLImageElement).decode())
  }
  const rect = (await art.first().boundingBox())!
  expect(rect.width).toBeLessThanOrEqual(260)
  expect(rect.width / rect.height).toBeCloseTo(4 / 3, 2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test("nivelul I pentru un jurnal vechi fără dovadă de vizită", async ({ page }) => {
  await resume(page, "litri", [], true)
  await checkArt(page, "CORE", 1)
})
test("prima evaluare independentă activează nivelul III o singură dată", async ({ page }) => {
  const item = await resume(page, "simplu-prim", [])
  await checkArt(page, "LOGIC", 2)
  await page.locator(".front .tierHelp").press("Enter")
  await expect(page.getByRole("dialog")).toContainText("24 de ore")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.getByRole("radio").nth(item.options!.indexOf(item.answer)).check()
  await page.getByRole("button", { name: /Verifică/ }).click()
  await expect(page.locator(".reverse .previousArt")).toHaveCount(1)
  await expect(page.locator(".object")).toHaveClass(/rest/)
  await checkArt(page, "LOGIC", 3)
  await expect(page.locator(".reverse .promotion")).toHaveText("Nivel II → III")
  await page.getByText("Înapoi la întrebare").click()
  await expect(page.locator(".object")).toHaveClass(/rest/)
  await checkArt(page, "LOGIC", 2)
  await page.keyboard.press("Space")
  await expect(page.locator(".reverse .verdict")).toHaveText("Corect")
  await expect(page.locator(".previousArt")).toHaveCount(0)
  await page.reload()
  await page.locator(".launch").click()
  await checkArt(page, "LOGIC", 3)
  await expect(page.locator(".previousArt")).toHaveCount(0)
  await page.locator(".object").screenshot({ path: "build/30a/corect.png" })
  await page.emulateMedia({reducedMotion:"reduce"})
  await page.keyboard.press("Space")
  await checkArt(page,"LOGIC",2)
  await page.reload()
  await page.locator(".launch").click()
  await checkArt(page,"LOGIC",2)
  await page.keyboard.press("Space")
  await checkArt(page,"LOGIC",3)
  await page.locator(".choices button:enabled").first().click()
  await checkArt(page,"LOGIC",3)
  await page.getByLabel("Întrebarea anterioară").click()
  await checkArt(page,"LOGIC",2)
  await page.keyboard.press("Space")
  await checkArt(page,"LOGIC",3)
  await expect(page.locator(".previousArt")).toHaveCount(0)
})

test("o primă încercare greșită nu este prezentată ca promovare", async ({ page }) => {
  const item = await resume(page, "simplu-prim", [])
  await page.getByRole("radio").nth(item.options!.findIndex((o) => o !== item.answer)).check()
  await page.getByRole("button", { name: /Verifică/ }).click()
  await expect(page.locator(".reverse .verdict")).toHaveText("Greșit")
  await expect(page.locator(".promotion")).toHaveCount(0)
  await expect(page.locator(".previousArt")).toHaveCount(0)
  await expect(page.locator(".reverse .formatName")).toContainText("Încercare înregistrată")
})

test("nivelul IV și alegerea multiplă pe mobil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  const item = await resume(page, "realocare", [attempt("find", 20), attempt("interval", 30)])
  await checkArt(page, "NEXUS", 4)
  await page.locator(".front .tierHelp").click()
  await expect(page.getByRole("dialog")).toContainText("Iteratori")
  await page.getByRole("button",{name:"Închide",exact:true}).click()
  const art = page.locator(".front .artifact")
  expect((await art.boundingBox())!.height).toBeLessThanOrEqual(144)
  await page
    .getByRole("radio")
    .nth(item.options!.findIndex((o) => o !== item.answer))
    .check()
  // Spațiu pentru ambele bare fixe în captura întregului card.
  await page.setViewportSize({ width: 390, height: 1050 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.mouse.move(0, 0)
  await page.locator(".object").screenshot({ path: "build/30a/mobil-fata.png" })
  await page.getByRole("button", { name: /Verifică/ }).click()
  await expect(page.locator(".reverse .verdict")).toHaveText("Greșit")
  await checkArt(page, "NEXUS", 4)
  await expect(page.locator(".promotion")).toHaveCount(0)
  await page.mouse.move(0, 0)
  await page.locator(".object").screenshot({ path: "build/30a/mobil-verso.png" })
  await page.setViewportSize({ width: 320, height: 640 })
  await checkArt(page, "NEXUS", 4)
})
test("nivelul V rămâne după o greșeală și reîncărcare", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await resume(page, "adresa", [
    attempt("adresa", 20),
    attempt("offset", 30),
    attempt("nul", 40),
    attempt("offset", 86400040),
  ])
  await checkArt(page, "MEMORY", 5)
  const field = page.getByLabel("Răspunsul tău")
  await field.fill("4")
  await page.mouse.move(650, 420)
  await expect(page.locator(".tilt")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)")
  await page.emulateMedia({ reducedMotion: "reduce" })
  const before = await page.locator(".front .artifact").boundingBox()
  await page.locator(".object").screenshot({ path: "build/30a/desktop-fata.png" })
  await field.press("Enter")
  await expect(page.locator(".reverse .verdict")).toHaveText("Greșit")
  expect(await page.locator(".reverse .artifact").boundingBox()).toEqual(before)
  await page.locator(".object").screenshot({ path: "build/30a/desktop-verso.png" })
  await page.reload()
  await page.locator(".launch").click()
  await checkArt(page, "MEMORY", 5)
  await expect(page.locator(".reverse .formatName")).toContainText("Acum IV · Maxim V")
  await expect(page.locator(".promotion")).toHaveCount(0)
  await expect(page.locator(".previousArt")).toHaveCount(0)
})
