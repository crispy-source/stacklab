import { test, expect } from "@playwright/test"
import { catalog, material } from "../../content/samples"

for (const width of [390, 1440])
  test("surse în bibliotecă și studiu la " + width, async ({ page }, info) => {
    const errors: string[] = []
    page.on("pageerror", (err) => errors.push(err.message))
    page.on("requestfailed", (req) => errors.push(req.url()))
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text())
    })
    await page.setViewportSize({ width, height: 900 })
    await page.goto("./")
    await page.getByRole("navigation").getByText("Bibliotecă").click()
    await page.getByRole("button", { name: "Admitere · Informatică", exact: true }).click()
    const row = page.locator(".cardLine").filter({ hasText: "UniBuc 2026" }).first()
    await expect(row.locator(".cardSource a")).toHaveCount(2)
    await row.scrollIntoViewIfNeeded()
    if (width === 1440) expect(await row.locator(".mono").evaluate((el) => el.clientHeight)).toBeLessThan(30)
    await page.screenshot({ path: info.outputPath("library.png") })
    await expect(page.locator(".cardLine .cardSource")).toHaveCount(45)
    await expect(page.locator(".cardLine .cardSource").filter({hasText:"Original STACKLAB"})).toHaveCount(15)
    await page.getByLabel("Căutare", { exact: true }).fill("UniBuc")
    await expect(page.locator(".cardLine")).toHaveCount(7)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.getByRole("navigation").getByText("Bibliotecă").click()
    const item = catalog.get(width === 390 ? "bac-euler" : "iasi-izomorf")!
    const data = {
      version: 1,
      nextId: 3,
      decks: [{ id: 1, title: "Test", cards: [{ ...material(item), id: 2, history: [] }] }],
      web: { curriculum: 4, last: 1, runs: {} },
    }
    await page
      .locator('input[type="file"]')
      .setInputFiles({
        name: "test.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(data)),
      })
    await page.getByText("Importă JSON", { exact: true }).click()
    await page.getByRole("navigation").getByText("Studiu").click()
    await page.getByText("Pornește sesiunea").click()
    for (const face of ["front", "reverse"]) {
      const link = page.locator("." + face + " .cardSource a").first()
      await expect(link).toBeVisible()
      await expect(link).toHaveAccessibleName(/Adaptat/)
      if (item.source?.kind === "adapted") await expect(link).toHaveAttribute("href", item.source.url)
      await link.focus()
      await expect(link).toBeFocused()
      await page.waitForTimeout(600)
      await page.locator(".object").screenshot({ path: info.outputPath(face + ".png") })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (face === "front") {
        await page.getByRole("radio", { name: width === 390 ? /Fals/ : /Adevărat/ }).check()
        await page.getByRole("button", { name: /Verifică răspunsul/ }).press("Enter")
        await expect(page.locator(".verdict")).toContainText(width === 390 ? "Corect" : "Greșit")
      }
    }
    expect(errors).toEqual([])
  })

for (const width of [390, 1440])
  test("3.0B.3 afișează originalul fără link pe ambele fețe la " + width, async ({page},info)=>{
    const item=catalog.get("cpp-destructor")!
    await page.setViewportSize({width,height:900})
    await page.emulateMedia({reducedMotion:"reduce"})
    const data={version:1,nextId:3,decks:[{id:1,title:"Aprofundare C++",cards:[{...material(item),id:2,history:[]}]}],
      web:{curriculum:5,last:1,runs:{}}}
    await page.addInitScript(s=>localStorage.setItem("stacklab.example.v1",s),JSON.stringify(data))
    await page.goto("./")
    await page.locator(".launch").click()
    await page.getByText("Pornește sesiunea").click()
    for(const face of ["front","reverse"]){
      const label=page.locator("."+face+" .cardSource")
      await expect(label).toBeVisible()
      await expect(label).toHaveText("Original STACKLAB")
      await expect(label.locator("a")).toHaveCount(0)
      await page.locator(".object").screenshot({path:info.outputPath(face+".png")})
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
      if(face==="front"){
        await page.getByRole("radio",{name:new RegExp(item.answer)}).check()
        await page.getByRole("button",{name:/Verifică răspunsul/}).press("Enter")
        await expect(page.locator(".verdict")).toContainText("Corect")
      }
    }
  })
