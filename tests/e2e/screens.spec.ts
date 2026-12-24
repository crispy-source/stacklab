import type { AxeResults } from "axe-core"
import { test, expect } from "@playwright/test"

const sizes = [
  [390, 844],
  [768, 1024],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
]
for (const [width, height] of sizes) {
  test("ecrane la " + width + " × " + height, async ({ page }) => {
    const issues: string[] = []
    page.on("pageerror", (error) => issues.push(error.message))
    page.on("requestfailed", (req) => issues.push(req.url()))
    page.on("console", (msg) => {
      if (msg.type() === "error") issues.push(msg.text())
    })
    page.on("response", (r) => {
      if (r.status() >= 400) issues.push(r.url())
    })
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("./")
    if (width === 1440) await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
    const nav = async (name: string) => page.getByRole("navigation").getByText(name).click()
    const capture = async (name: string, fullPage = false) => {
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if (width === 1440) {
        const violations = await page.evaluate(async () => {
          const axe = (window as unknown as { axe: { run: (options: object) => Promise<AxeResults> } })
            .axe
          const audit = await axe.run({
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
          })
          return audit.violations.map(
            (v) => v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "),
          )
        })
        issues.push(...violations.map((v) => name + " " + v))
      }
      await page.screenshot({
        path: "build/captures/" + name + "-" + width + ".png",
        fullPage,
        animations: "disabled",
      })
    }
    await expect(page.locator(".feature")).toBeVisible()
    await capture("observator")
    await nav("Bibliotecă")
    await capture("biblioteca")
    await page.getByText("Fundamente C++", { exact: true }).click()
    await capture("pachet")
    await page.getByText("Ce este o clasă în C++?").click()
    await page.getByRole("button", { name: "Răspuns", exact: true }).click()
    await capture("editor", width >= 1366)
    await nav("Terminal")
    const field = page.getByRole("textbox", { name: "Comandă" })
    for (const cmd of ["deck list", "stats", "deck create Referințe în C++"]) {
      await field.fill(cmd)
      await field.press("Enter")
    }
    await capture("terminal")
    await nav("Bibliotecă")
    await page.getByText("Referințe în C++", { exact: true }).click()
    await page.getByText("Card nou", { exact: true }).click()
    await page
      .getByRole("textbox", { name: "Întrebare" })
      .fill("Ce se întâmplă când modifici o valoare printr-o referință?")
    await page.getByRole("textbox", { name: "Răspuns" }).fill("Se modifică obiectul original.")
    await page
      .getByRole("textbox", { name: /Explicație/ })
      .fill("Referința este un alt nume pentru același obiect. Nu se creează o copie.")
    await page
      .getByRole("textbox", { name: /Cod/ })
      .fill("int x = 10;\nint& ref = x;\nref = 42;  // x devine 42")
    await page.getByRole("textbox", { name: /Etichete/ }).fill("C++20, Referințe")
    await page.getByRole("button", { name: "Salvează cardul" }).click()
    await page.getByRole("button", { name: "Studiază", exact: true }).click()
    await capture("configurare")
    await page.getByText("Personalizat", { exact: true }).click()
    await page.getByRole("spinbutton").fill("1")
    await page.getByText("Pornește sesiunea").click()
    await capture("studiu")
    await page.locator(".front").click()
    await expect(page.getByText("Încheie sesiunea")).toBeVisible()
    await capture("raspuns")
    await page.getByText("Încheie sesiunea").click()
    await expect(page.getByText("Sesiune încheiată")).toBeVisible()
    await capture("rezumat")
    await nav("Observator")
    await expect(page.locator(".weekTop strong")).toHaveText("0")
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%"
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(issues).toEqual([])
  })
}
