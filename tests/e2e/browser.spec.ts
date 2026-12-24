import { expect, test } from "@playwright/test"
import { readFileSync } from "node:fs"

test("modul WASM real, sesiune din tastatură și reîncărcare", async ({ page }) => {
  const failures: string[] = []
  page.on("pageerror", e => failures.push(e.message))
  page.on("console", msg => { if (msg.type() === "error") failures.push(msg.text()) })
  page.on("requestfailed", request => failures.push(request.url()))
  page.on("response", response => { if (response.status() >= 400) failures.push(response.url()) })
  const wasm = page.waitForResponse("**/stacklab.wasm")
  await page.goto("./demo.html")
  const bytes = await (await wasm).body()
  expect([...bytes.subarray(0, 4)]).toEqual([0, 97, 115, 109])
  const show = page.getByRole("button", { name: "Arată răspunsul" })
  await expect(show).toBeVisible()
  await page.keyboard.press("Tab")
  await expect(show).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByText(/Lista începe de la 0/)).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(page.getByRole("button", { name: "Din nou" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByText(/Următoarea repetare/)).toBeFocused()
  await page.getByRole("button", { name: "Repetă acum" }).click()
  await expect(show).toBeFocused()
  await page.reload()
  await expect(page.getByRole("status")).toContainText("Repetări: 1")
  expect(failures).toEqual([])
})

test("același JSON v1 ca în CTest, erori și scadență calculată în C++", async ({ page }) => {
  await page.goto("./demo.html")
  const result = await page.evaluate(async data => {
    const path = "./stacklab.mjs"
    const factory = (await import(path)).default
    const module = await factory()
    const engine = new module.Engine()
    const send = (request: object) => JSON.parse(engine.call(JSON.stringify(request)))
    try {
      const bad = JSON.parse(engine.call("{"))
      const loaded = send({ op: "import", data })
      const before = send({ op: "search", deck: 1, text: "păstrează" })
      const start = send({ op: "start", deck: 1, seed: 1 })
      const rate = { op: "rate", rating: "Hard", at: 800000 }
      const early = send(rate)
      const reveal = send({ op: "reveal" })
      const done = send(rate)
      const saved = JSON.parse(send({ op: "export" }).value)
      const id = send({ op: "add", deck: 1, question: "Q", answer: "A" }).value
      const edited = send({ op: "edit", id, question: "Q", answer: "Șir" })
      const removed = send({ op: "remove", id })
      return { bad, loaded, before, start, early, reveal, done, saved, id, edited, removed }
    } finally { engine.delete() }
  }, readFileSync("tests/integration/v1.json", "utf8"))
  expect(result.bad.ok).toBe(false)
  expect(result.loaded.ok).toBe(true)
  expect(result.before.value[0].due).toBe(200000 + 6 * 86400)
  expect(result.start.value.answer).toBeUndefined()
  expect(result.early.ok).toBe(false)
  expect(result.reveal.value.answer).toBe("Elemente în ordine.")
  expect(result.done.value).toEqual({ remaining: 0, nextDue: 800000 + 7 * 86400 })
  expect(result.saved.decks[0].cards[0].history).toHaveLength(3)
  expect(result.id).toBe(10)
  expect(result.edited.ok && result.removed.ok).toBe(true)
})

test("fără modul nu există o simulare JavaScript", async ({ page }) => {
  await page.route("**/stacklab.wasm", route => route.abort())
  await page.goto("./demo.html")
  await expect(page.getByRole("alert")).toContainText("Modulul C++ WebAssembly")
  await expect(page.getByRole("button")).toHaveCount(0)
})

test("mobil și rearanjare la o lățime de 320 px", async ({ page }) => {
  await page.goto("./demo.html")
  await page.getByRole("button", { name: "Arată răspunsul" }).click()
  for (const width of [390, 320, 640, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true)
    for (const button of await page.getByRole("button").all())
      expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(44)
  }
  await page.getByRole("button", { name: "Ușor" }).click()
  await expect(page.getByRole("status")).toContainText("salvată")
})

test("salvarea invalidă rămâne intactă", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("stacklab.example.v1", "{invalid"))
  await page.goto("./demo.html")
  await expect(page.getByRole("alert")).toContainText("JSON invalid")
  await expect(page.getByRole("button")).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem("stacklab.example.v1"))).toBe("{invalid")
})
