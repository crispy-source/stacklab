import { test, expect, type Page } from "@playwright/test"
import { catalog, material } from "../../content/samples"
import { topics } from "../../content/exercise"
export async function lesson(page: Page, key: string) {
  const e = catalog.get(key)!
  const data = {
    version: 1,
    nextId: 3,
    decks: [{ id: 1, title: topics[e.topic][0], cards: [{ ...material(e), id: 2, history: [] }] }],
    web: { curriculum: 1, last: 1, runs: {} },
  }
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  await page
    .locator('input[type="file"]')
    .setInputFiles({
      name: "lectie.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    })
  await page.getByText("Importă JSON", { exact: true }).click()
  await page.getByRole("navigation").getByText("Studiu").click()
  await page.getByText("Pornește sesiunea").click()
  await expect(page.locator(".front h2")).toHaveText(e.question)
  return e
}
const check = (page: Page) => page.getByRole("button", { name: /Verifică răspunsul/ })

test("toate cele șase formate acceptă corectarea ciornei și arată verdictul doar pe verso", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (err) => errors.push(err.message))
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text())
  })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const formats = new Set<string>()
  for (const fail of [false, true]) {
    await page.setViewportSize(fail ? { width: 390, height: 844 } : { width: 1366, height: 768 })
    for (const id of ["impartire", "bule", "erase", "const-move", "temperatura", "rotire"]) {
      const e = await lesson(page, id)
      formats.add(e.format)
      await expect(check(page)).toBeDisabled()
      await expect(page.locator(".assessment button")).toHaveCount(0)
      await page.keyboard.press("Space")
      await expect(page.locator(".reverse")).toBeHidden()
      const wrong = e.options?.find((o) => o !== e.answer) ?? "42"
      const answer = fail ? wrong : e.answer
      const fill = async (value: string) => {
        if (e.options) await page.getByRole("radio").nth(e.options.indexOf(value)).check()
        else await page.getByLabel("Răspunsul tău").fill(value)
      }
      if (!e.options) {
        await fill(e.validation === "integer" ? "-" : "  ")
        await expect(check(page)).toBeDisabled()
      }
      await fill(fail ? e.answer : wrong)
      await fill(answer)
      await expect(page.locator(".front .verdict")).toHaveCount(0)
      await expect(page.locator(".reverse")).toBeHidden()
      await page.evaluate(() => document.fonts.ready)
      const height = (await page.locator(".object").boundingBox())!.height
      if (id === "erase")
        await page.screenshot({
          path: "build/25d1/front-" + (fail ? "mobile" : "desktop") + ".png",
          fullPage: true,
        })
      await check(page).click()
      await expect(page.locator(".reverse .verdict")).toHaveText(fail ? "Greșit" : "Corect")
      await expect(page.locator(".reverse .verdict svg")).toBeVisible()
      await expect(page.locator(".reverse h2")).toHaveText(e.answer)
      await expect(page.locator(".reverse p")).toHaveText(e.explanation)
      if (fail) await expect(page.locator(".answerDetail strong")).toHaveText(answer)
      if (e.format === "fill") await expect(page.locator(".reverse code")).toContainText(e.answer)
      expect((await page.locator(".object").boundingBox())!.height).toBe(height)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (id === "erase")
        await page.screenshot({
          path: "build/25d1/back-" + (fail ? "mobile" : "desktop") + ".png",
          fullPage: true,
        })
    }
  }
  expect(formats.size).toBe(6)
  await lesson(page, "clasa")
  await expect(page.locator(".assessment")).toHaveCount(0)
  await page.keyboard.press("Space")
  await expect(page.locator(".reverse")).toBeVisible()
  expect(errors).toEqual([])
})

test("confirmare în timpul studiului, rotație și reîncărcare fără reevaluare", async ({ page }) => {
  await page.goto("/")
  const e = await lesson(page, "temperatura")
  const radio = page.getByRole("radio").nth(e.options!.indexOf(e.answer))
  await radio.click()
  // Urmărim transformarea reală și dimensiunea zonei pe parcursul rotației.
  await page.locator(".object").evaluate((el) => {
    const faces = el.querySelector(".faces")!
    const height = el.getBoundingClientRect().height
    const until = performance.now() + 1500
    const sample = () => {
      if (el.getBoundingClientRect().height !== height) el.setAttribute("data-resized", "true")
      const matrix = new DOMMatrix(getComputedStyle(faces).transform)
      if (Math.abs(matrix.m11) < 0.9) el.setAttribute("data-rotated", "true")
      if (performance.now() < until && (!el.hasAttribute("data-rotated") || el.classList.contains("turn")))
        requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.keyboard.press("Space")
  await expect(page.locator(".object")).toHaveClass(/turn/)
  await page.keyboard.press("Space")
  await page.keyboard.press("Enter")
  await expect(page.locator(".object")).toHaveClass(/rest/)
  await expect(page.locator(".object")).toHaveAttribute("data-rotated", "true")
  await expect(page.locator(".object")).not.toHaveAttribute("data-resized", "true")
  await expect(page.locator(".reverse .verdict")).toHaveText("Corect")
  await page.keyboard.press("Space")
  await expect(page.locator(".object")).toHaveClass(/rest/)
  await expect(radio).toBeDisabled()
  for (const option of await page.getByRole("radio").all()) {
    await expect(option).toHaveCSS("opacity", "0")
  }
  await expect(radio).toBeChecked()
  await page.keyboard.press("Space")
  await page.reload()
  await page.locator(".launch").click()
  await expect(page.locator(".reverse .verdict")).toHaveText("Corect")
  await page.locator(".choices button:enabled").first().click()
  await expect(page.locator(".object")).toHaveClass(/rest/)
  await page.getByLabel("Întrebarea anterioară").click()
  await page.keyboard.press("Space")
  await expect(page.locator(".object")).toHaveClass(/rest/)
  await expect(page.locator(".reverse .verdict")).toHaveText("Corect")
  await page.getByLabel("Pauză").click()
  await expect(page.locator(".weekTop strong")).toHaveText("1")
})

test("dezvăluirea păstrează ciorna și marchează încercarea asistată", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await lesson(page, "impartire")
  const field = page.getByLabel("Răspunsul tău")
  await field.fill("2")
  await page.getByLabel("Arată soluția cu ajutor").click()
  await page.getByLabel("Întoarce cardul").click()
  await expect(field).toHaveValue("2")
  await field.press("End")
  await field.press("Space")
  await expect(field).toHaveValue("2 ")
  await expect(page.locator(".reverse")).toBeHidden()
  await field.fill("3")
  await field.press("Enter")
  await expect(page.locator(".reverse .verdict")).toContainText("cu ajutor")
  await page.reload()
  await page.locator(".launch").click()
  await expect(page.locator(".reverse .verdict")).toContainText("cu ajutor")
  await expect(page.locator(".assessment button")).toHaveCount(0)
  await page.getByLabel("Pauză").click()
  await expect(page.locator(".weekTop strong")).toHaveText("0")
  await expect(page.locator(".concepts>summary")).toContainText("0 competențe demonstrate")
  await page.locator(".concepts>summary").click()
  await expect(page.locator(".concepts details").first()).toContainText("În explorare")
})
test("răspuns cu tastatura și accesibilitatea exercițiilor", async ({ page }) => {
  await page.goto("/")
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
  const audit = async () => {
    const issues = await page.evaluate(async () => {
      const result = await (window as unknown as { axe: typeof import("axe-core") }).axe.run({
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      })
      return result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])
    })
    expect(issues).toEqual([])
  }
  const e = await lesson(page, "erase")
  await audit()
  const radio = page.getByRole("radio").nth(e.options!.indexOf(e.answer))
  await radio.focus()
  await radio.press("Space")
  await expect(radio).toBeChecked()
  await page.keyboard.press("Tab")
  await page.keyboard.press("Enter")
  await expect(page.locator(".reverse .verdict")).toHaveText("Corect")
  await audit()

  await page.getByLabel("Pauză").click()
  await page.locator(".concepts>summary").click()
  await audit()
})

test("o evaluare veche salvată pe față se reia blocată și păstrează verdictul", async ({ page }) => {
  const item = catalog.get("impartire")!
  const at = Date.now()
  const step = {
    id: 2,
    exercise: item.id,
    version: item.version,
    event: "evaluare-veche",
    viewed: at - 100,
    difficulty: item.difficulty,
    topics: [],
    submission: { answer: "9", assisted: false, result: "incorrect", at },
  }
  const run = { steps: [step], order: [2], revealed: false, elapsed: 100, limit: 5, topic: "", ratings: [] }
  const data = {
    version: 1,
    nextId: 3,
    decks: [{ id: 1, title: "Aritmetică", cards: [{ ...material(item), id: 2, history: [] }] }],
    web: { curriculum: 2, last: 1, runs: { 1: run } },
  }
  await page.addInitScript((s) => localStorage.setItem("stacklab.example.v1", s), JSON.stringify(data))
  await page.goto("/")
  await page.locator(".launch").click()
  const field = page.getByLabel("Răspunsul tău")
  await expect(field).toBeDisabled()
  await expect(field).toHaveValue("9")
  await expect(page.locator(".front .verdict")).toHaveCount(0)
  await page.getByRole("button", { name: /Revezi soluția/ }).click()
  await expect(page.locator(".object")).toHaveClass(/rest/)
  await expect(page.locator(".reverse .verdict")).toHaveText("Greșit")
  await expect(page.locator(".answerDetail strong")).toHaveText("9")
  await page.getByLabel("Pauză").click()
  await expect(page.locator(".weekTop strong")).toHaveText("1")
})

for(const width of [390,1440])test("3.0C.1 grile de complexitate la "+width,async({page},info)=>{
  const errors:string[]=[]
  page.on("pageerror",error=>errors.push(error.message))
  page.on("requestfailed",req=>errors.push(req.url()))
  page.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text())})
  await page.setViewportSize({width,height:900})
  await page.emulateMedia({reducedMotion:"reduce"})
  await page.goto("/")
  const e=await lesson(page,width===390?"cost-matrice":"pereche-sortata")
  const option=width===390?"Θ(n)":e.answer
  const radio=page.getByRole("radio").nth(e.options!.indexOf(option))
  await radio.focus()
  await expect(radio).toBeFocused()
  await radio.press("Space")
  await expect(radio).toBeChecked()
  await page.locator(".object").screenshot({path:info.outputPath("question.png")})
  await page.getByRole("button",{name:/Verifică răspunsul/}).press("Enter")
  await expect(page.locator(".verdict")).toContainText(width===390?"Greșit":"Corect")
  await expect(page.locator(".reverse")).toContainText(e.explanation)
  await page.locator(".object").screenshot({path:info.outputPath("solution.png")})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  expect(errors).toEqual([])
})
