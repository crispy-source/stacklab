import { test, expect, type Page } from "@playwright/test"
import { readFileSync } from "node:fs"
import { more, openDeck } from "./library"

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true })
}
async function open(page: Page) {
  await page.goto("./")
  await expect(page.locator("main")).toBeVisible()
}
async function command(page: Page, line: string) {
  const field = page.getByLabel("Comandă", { exact: true })
  await field.fill(line)
  await field.press("Enter")
}
test("sesiune, reluare pe verso, tastatură și protecție la avansarea dublă", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await open(page)
  await expect(page.locator(".dial strong")).toHaveText("340")
  await button(page, "Pachetul următor").click()
  await expect(page.locator(".pitch h2")).toHaveText("Containere STL")
  await button(page, "Începe studiul").click()
  await button(page, "Pornește sesiunea").click()
  const front = await page.locator(".front h2").innerText()
  await page.getByRole("button",{name:/Arată soluția cu ajutor|Întoarce cardul/}).click()
  await expect(page.locator(".choices")).toBeVisible()
  await expect(page.locator(".sync")).toHaveText("Salvat local")
  await page.reload()
  await button(page, "Continuă sesiunea").click()
  await expect(page.locator(".front h2")).toHaveText(front)
  await expect(page.locator(".choices")).toBeVisible()
  await page.keyboard.press("3")
  await page.keyboard.press("3")
  await expect(page.locator(".sessionProgress")).toContainText("02 / 05")
  await expect(page.locator(".object")).toHaveClass(/rest/)
  await expect(page.locator(".front h2")).not.toHaveText(front)
  await page.keyboard.press("Escape")
  await expect(page.locator(".weekTop strong")).toHaveText("0")
  await expect(page.locator(".dial strong")).toHaveText("340")
  await button(page, "Terminal").click()
  await command(page, "stats")
  await expect(page.getByRole("log")).toContainText("0 evalu")
  expect(errors).toEqual([])
})

test("bibliotecă, editor, import și export cu metadate", async ({ page }) => {
  await open(page)
  await button(page, "Bibliotecă").click()
  await more(page, "Elimină pachetele demonstrative")
  await button(page, "Elimină exemplele").click()
  await page.reload()
  await expect(page.getByText("Începe cu un pachet")).toBeVisible()
  await button(page, "Pachet nou").click()
  await page.getByLabel("Titlu", { exact: true }).fill("Recapitulare")
  await page.getByLabel(/Etichete,/).fill("examen, C++")
  await button(page, "Creează pachet").click()
  await button(page, "Editează pachetul").click()
  await page.getByLabel("Titlu", { exact: true }).fill("Memorie")
  await button(page, "Salvează").click()
  await button(page, "Card nou").click()
  await page.getByRole("textbox", { name: "Întrebare", exact: true }).fill("   ")
  await page.getByRole("textbox", { name: "Răspuns", exact: true }).fill("Un alias.")
  await button(page, "Salvează cardul").click()
  await expect(page.getByRole("alert")).toBeVisible()
  await page.getByRole("textbox", { name: "Întrebare", exact: true }).fill("Ce este o referință?")
  await page
    .getByRole("textbox", { name: "Explicație (opțional)", exact: true })
    .fill("Desemnează obiectul inițial.")
  await page.getByRole("textbox", { name: "Cod (opțional)", exact: true }).fill("int& y = x;")
  await page.getByLabel(/Etichete,/).fill("alias")
  await expect(page.locator(".preview code")).toHaveText("int& y = x;")
  await button(page, "Salvează cardul").click()
  await page.locator(".cardLine button").first().click()
  await page.getByRole("textbox", { name: "Răspuns", exact: true }).fill("Un alt nume.")
  await button(page, "Salvează cardul").click()
  await button(page, "Studiază").click()
  await button(page, "Personalizat").click()
  await page.getByRole("spinbutton").fill("1")
  await button(page, "Pornește sesiunea").click()
  await button(page, "Arată răspunsul Spațiu").click()
  await expect(page.locator(".reverse h2")).toHaveText("Un alt nume.")
  await button(page, "Încheie sesiunea").click()
  await expect(page.getByText("Sesiune încheiată")).toBeVisible()
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  await page.locator(".atlas-filters > summary").click()
  await page.getByLabel("Etichetă", { exact: true }).selectOption("examen")
  await page.getByLabel("Căutare", { exact: true }).fill("referinta")
  await expect(page.locator(".atlas-title")).toHaveText("Memorie")
  const download = page.waitForEvent("download")
  await more(page, "Exportă")
  const data = readFileSync(await (await download).path(), "utf8")
  const card = JSON.parse(data).decks[0].cards[0]
  expect(card.history).toEqual([])
  expect(card.difficulty).toBe("medium")
  expect(JSON.parse(data).web.records[0].steps[0].completed).toBeGreaterThan(0)
  expect(card.code).toBe("int& y = x;")
  const remove = async () => {
    const actions = page.locator('summary[aria-label="Acțiuni pentru Memorie"]')
    if (!(await actions.evaluate((el) => (el.parentElement as HTMLDetailsElement).open))) await actions.click()
    await button(page, "Șterge").click()
  }
  await remove()
  await button(page, "Anulează").click()
  await remove()
  await button(page, "Șterge pachetul").click()
  const upload = (s: string) =>
    page
      .locator('input[type="file"]')
      .setInputFiles({ name: "test.json", mimeType: "application/json", buffer: Buffer.from(s) })
  await upload("{")
  await expect(page.getByRole("alert")).toContainText("JSON invalid")
  await upload(data)
  await button(page, "Importă JSON").click()
  await page.reload()
  await button(page, "Bibliotecă").click()
  await openDeck(page, "Memorie")
  await expect(page.locator(".cardLine")).toContainText("#" + card.id)
  await button(page, "Șterge cardul " + card.id).click()
  await button(page, "Șterge").click()
  await expect(page.getByText("Pachet gol")).toBeVisible()
})

test("terminalul modifică aceeași colecție și respinge comenzi arbitrare", async ({ page }) => {
  await open(page)
  await button(page, "Terminal").click()
  await command(page, "deck create Sisteme")
  const log = page.getByRole("log")
  const id = (await log.innerText()).match(/#(\d+)/)![1]
  await command(page, "card add " + id + " Cum? | Corect.")
  await command(page, "card list " + id)
  await expect(log).toContainText("Cum? → Corect.")
  await command(page, "window.alert(1)")
  await expect(log).toContainText("Comandă necunoscută")
  await command(page, "clear")
  await expect(log).toBeEmpty()
  await command(page, "study start " + id)
  await button(page, "Pornește sesiunea").click()
  await expect(page.locator(".front h2")).toHaveText("Cum?")
  await page.keyboard.press("Escape")
  await page.keyboard.press("Control+k")
  await page.getByRole("combobox", { name: "Caută în colecție" }).fill("Cum?")
  await page.getByRole("option").filter({ hasText: "Sisteme" }).click({ modifiers: ["Shift"] })
  await expect(page.getByRole("textbox", { name: "Răspuns", exact: true })).toHaveValue("Corect.")
})

test("salvarea veche este migrată și sesiunile invalide nu înlocuiesc datele", async ({ page }) => {
  await page.addInitScript(
    (data) => localStorage.setItem("stacklab.example.v1", data),
    readFileSync("tests/integration/v1.json", "utf8"),
  )
  await open(page)
  await button(page, "Bibliotecă").click()
  await expect(page.locator(".atlas-row")).toHaveCount(8)
  const data = JSON.parse(readFileSync("tests/integration/v1.json", "utf8"))
  data.web = { runs: { 1: { ratings: [], order: [3, 3], revealed: false } } }
  await page.locator('input[type="file"]').setInputFiles({
    name: "test.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data)),
  })
  await button(page, "Importă JSON").click()
  await expect(page.getByRole("alert")).toContainText("repetat")
  await page.reload()
  await expect(page.locator(".deckRow")).toHaveCount(8)
})

test("conflict între file și export pentru recuperare", async ({ page, context }) => {
  await open(page)
  const other = await context.newPage()
  await open(other)
  await button(page, "Terminal").click()
  await command(page, "deck create Prima filă")
  await expect(page.locator(".sync")).toHaveText("Salvat local")
  await button(other, "Terminal").click()
  await command(other, "deck create A doua filă")
  await expect(other.getByRole("alert")).toContainText("altă filă")
  const download = other.waitForEvent("download")
  await button(other, "Export JSON").click()
  expect(readFileSync(await (await download).path(), "utf8")).toContain("A doua filă")
  await page.reload()
  await expect(page.locator(".rows")).toContainText("Prima filă")
  await expect(page.locator(".rows")).not.toContainText("A doua filă")
})

test("atingere și reluare pe un ecran îngust", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } })
  try {
    await open(page)
    await button(page, "Începe studiul").tap()
    await button(page, "Pornește sesiunea").tap()
    await page.getByRole("button",{name:/Arată soluția cu ajutor|Întoarce cardul/}).tap()
    await expect(page.locator(".choices button").last()).toBeInViewport({ ratio: 1 })
    await page.locator(".choices button").nth(1).tap()
    await expect(page.locator(".sessionProgress")).toContainText("02 / 05")
    await page.reload()
    await button(page, "Continuă sesiunea").tap()
    await expect(page.locator(".sessionProgress")).toContainText("02 / 05")
  } finally {
    await page.close()
  }
})

test("aplicația anunță lipsa modulului C++", async ({ page }) => {
  await page.route("**/stacklab.wasm", (route) => route.abort())
  await page.goto("./")
  await expect(page.getByRole("alert")).toContainText("Nu am putut deschide colecția")
  await expect(page.locator("main")).toHaveCount(0)
})
