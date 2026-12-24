import { test, expect } from "@playwright/test"
import { catalog } from "../../content/samples"
import { lesson } from "./lesson"
import { graphs } from "../../web/src/features/interactive/graph"
import { sequences } from "../../web/src/features/interactive/sequences"

const answer = (id: string) => catalog.get(id)!.answer
test("divizori, paritate și revenirea din apel", () => {
  const steps = sequences["vest-comutari"]("5").steps
  const history = steps.at(-1)!.state.history!
  expect(history[11]).toEqual([1, 2, 3, 4, 6, 12])
  expect(history.flatMap((h, i) => (h.length % 2 ? [i + 1] : []))).toEqual([1, 4, 9, 16, 25])
  expect(steps.slice(1, -1).every(({ state: s }) => s.history![s.vars.m - 1].at(-1) === s.vars.k)).toBe(true)
  const costs = sequences["cost-alternant"](answer("cost-alternant")).steps
  expect(costs.at(-1)!.state.rows[0].values).toEqual([1, 2, 9, 4, 25, 6, 49, 8, 81, 10])
  for (const fix of [false, true]) {
    const states = sequences["revenire-back"](answer("revenire-back"), fix).steps.map((s) => s.state)
    expect(states.at(-1)!.rows[1].values).toEqual(fix ? [0, 0] : [1, 1])
    expect(states.at(-1)!.vars.soluții).toBe(fix ? 2 : 1)
    expect(states.at(-1)!.frames).toEqual([])
    expect(states.some((s) => s.frames!.length === 3 && s.rows[0].values.join("") === "21")).toBe(fix)
  }
})
test("comparații și copieri la interclasare și partiționare", () => {
  const steps = sequences["merge-exact"]("49").steps
  expect(steps.filter((s) => s.line === 4)).toHaveLength(49)
  expect(steps.filter((s) => s.line === 8).map((s) => s.state.vars.local)).toEqual([
    1, 1, 1, 1, 1, 1, 1, 1, 3, 3, 3, 3, 7, 7, 15,
  ])
  expect(steps.at(-1)!.state.rows[0].values).toEqual(Array.from({ length: 16 }, (_, i) => i + 1))
  const parts = sequences["pivot-extrem"]("n(n−1)/2").steps.filter((s) => s.line === 8)
  expect(parts.map((s) => s.state.vars.total)).toEqual([4, 7, 9, 10])
  expect(parts.map((s) => s.state.rows[1].values)).toEqual([[2, 3, 4, 5], [3, 4, 5], [4, 5], [5]])
})
test("distanțe, marcaje, inspecții și frontiera BFS", () => {
  const bfs = graphs.bfs(answer("bfs")).steps
  expect(bfs.find((s) => s.state.distance[4] === 2)!.state.parent[4]).toBe(5)
  for (const late of [false, true]) {
    const steps = graphs.vizitat(answer("vizitat"), late).steps
    expect(steps.some((s) => s.state.work.join("") === "44")).toBe(late)
    expect(steps.at(-1)!.state.order).toEqual(late ? [1, 2, 3, 4, 4] : [1, 2, 3, 4])
  }
  const cells = graphs["bfs-matrice"]("Θ(n²)").steps.filter((s) => s.state.vars.v)
  expect(cells).toHaveLength(36)
  expect(cells.filter(({ state: s }) => s.row[s.vars.v - 1])).toHaveLength(10)
  const tree = sequences["frontiera-arbore"]("64").steps
  expect(tree.filter((s) => s.line === 2)).toHaveLength(127)
  expect(tree.filter((s) => s.line === 4 || s.line === 5)).toHaveLength(126)
  expect(tree.find((s) => s.state.vars.maxim === 64)!.state.rows[0].values).toEqual([0, 0, 0, 0, 0, 0, 64])
  expect(tree.at(-1)!.state.vars.lungime).toBe(0)
})
for (const id of [
  "vest-comutari",
  "revenire-back",
  "merge-exact",
  "pivot-extrem",
  "bfs",
  "vizitat",
  "bfs-matrice",
  "frontiera-arbore",
  "cost-alternant",
]) {
  test("simulare " + id, async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text())
    })
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto("./")
    const e = await lesson(page, id)
    if (e.options) await page.getByRole("radio").nth(e.options.indexOf(e.answer)).check()
    else await page.getByLabel("Răspunsul tău").fill(e.answer)
    await page.getByText("Verifică răspunsul").click()
    const open = page.getByText("Explorează vizual")
    await open.click()
    const dialog = page.getByRole("dialog"),
      slider = dialog.getByRole("slider")
    await slider.waitFor()
    const nodes = await dialog
      .locator(
        ".simCells b,.simVars b,.simDiagram g,.simFrame,.simLights button,.simMatrix span,.simRatios span",
      )
      .elementHandles()
    await slider.press("End")
    await expect(dialog.locator(".simWhy")).toContainText(e.answer)
    expect(
      await page.evaluate((nodes) => nodes.length > 0 && nodes.every((el) => el.isConnected), nodes),
    ).toBe(true)
    for (const width of [1440, 390]) {
      if (width === 390) {
        await page.emulateMedia({ reducedMotion: "reduce" })
        await page.setViewportSize({ width, height: 844 })
        await expect(dialog.locator(".simShell")).toHaveCSS("transform", "none")
      }
      await slider.press("ArrowLeft")
      await slider.press("ArrowRight")
      expect(
        await dialog
          .locator(".simShell,.simScroll,.simStage,.simRail,.simWhy")
          .evaluateAll((els) => els.every((el) => el.scrollWidth <= el.clientWidth + 1)),
      ).toBe(true)
      if (
        process.env.STACKLAB_CAPTURE &&
        ((width === 390 && id === "merge-exact") || (width === 1440 && id === "bfs"))
      ) {
        await page.waitForTimeout(500)
        await dialog.screenshot({ path: "build/expansion/" + id + ".png" })
      }
    }
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
    const issues = await dialog.evaluate(async (el) =>
      (await (window as unknown as { axe: typeof import("axe-core") }).axe.run(el)).violations.map((v) => [
        v.id,
        v.nodes.map((n) => n.target),
      ]),
    )
    expect(issues).toEqual([])
    if (id === "vizitat" || id === "revenire-back") {
      await dialog.locator(".simCompare,.simSchedule").press("Enter")
      await expect(slider).toHaveValue("0")
      await slider.press("End")
      await expect(dialog.locator(".simOrder,.simMetric").last()).toContainText(
        id === "vizitat" ? "D → D" : "12, 21",
      )
    }
    if (id === "vest-comutari") {
      await dialog.getByRole("button", { name: "Becul 16 aprins" }).click()
      await expect(dialog.locator(".simLights")).toContainText("1 · 2 · 4 · 8 · 16")
    }
    if (id === "cost-alternant") {
      await dialog.locator(".simWhy").focus()
      await expect(dialog.locator(".simWhy")).toBeFocused()
      await dialog.getByText("Raport · T(n) / n²").click()
      await dialog.getByText("n · Toate").click()
      await expect(dialog.locator('.simRatios span[aria-hidden="false"]')).toHaveText([
        "1",
        "1",
        "1",
        "1",
        "1",
      ])
    }
    if (id === "bfs") {
      await dialog.locator(".simCompare").click()
      await expect(dialog.locator(".simMetric")).toContainText("3 muchii")
    }
    await page.keyboard.press("Escape")
    await expect(open).toBeFocused()
    expect(errors).toEqual([])
  })
}
