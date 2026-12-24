import { test, expect } from "@playwright/test"
import { lesson } from "./lesson"
import { catalog } from "../../content/samples"
import { insertion, vectors } from "../../web/src/features/interactive/vector"
import { fibonacci, trees } from "../../web/src/features/interactive/tree"
import { graphs, traversal } from "../../web/src/features/interactive/graph"
import { machines, loops } from "../../web/src/features/interactive/inspect"
import { limits, recorder } from "../../web/src/features/interactive/trace"

import { sequences } from "../../web/src/features/interactive/sequences"
const pilots = { ...sequences, ...vectors, ...trees, ...graphs, ...machines }
test("trasee canonice, deterministe și imuabile", () => {
  expect(Object.keys(pilots)).toHaveLength(39)
  for (const [id, build] of Object.entries(pilots)) {
    const item = catalog.get(id)!
    expect(item.version).toBe(1)
    const t = build(item.answer)
    expect(t.result).toBe(item.answer)
    expect(t).toEqual(build(item.answer))
    expect(() => build("invalid")).toThrow()
    expect(t.steps.every((s) => Object.isFrozen(s.state) && t.lines[s.line] && s.why)).toBeTruthy()
    console.log(id, t.steps.length, t.bytes)
  }
  const t = vectors["adm-inversiuni"]("4")
  expect(t.steps[0].state.values).toEqual([4, 1, 3, 2, 5])
  expect(t.steps.at(-1)!.state.values).toEqual([1, 2, 3, 4, 5])
  expect(() => t.steps[0].state.values.reverse()).toThrow()
  expect(
    vectors["adm-fereastra"]("11")
      .steps.filter((s) => s.line === 2)
      .map((s) => s.state.metric.split(" ")[1]),
  ).toEqual(["9", "11", "9"])
  const fib = trees["fib-apeluri"]("2Fₙ₊₁ − 1")
  const last = fib.steps.at(-1)!.state
  expect(last.frames).toHaveLength(0)
  expect(last.nodes).toHaveLength(15)
  expect(last.nodes[0].value).toBe("5")
  expect(fib.steps.filter((s) => s.line === 1)).toHaveLength(8)
  expect(trees["adm-permutari"]("31").steps.every((s) => !s.state.frames.length)).toBe(true)
  expect(
    trees["bac-parole"]("bab")
      .steps.at(-1)!
      .state.nodes.filter((n) => n.status === "solution")
      .map((n) => n.label),
  ).toEqual(["aba", "abc", "aca", "acb", "bab"])
  const bfs = graphs["adm-bfs"]("123546")
  expect(bfs.steps.some((s) => s.state.work.join("") === "54")).toBe(true)
  expect(bfs.steps.filter((s) => s.state.vars.v !== undefined)).toHaveLength(36)
  for (const { state: s } of bfs.steps) {
    expect(s.vars.dr - s.vars.st + 1).toBe(s.work.length)
    expect(s.vars.st).toBe(s.order.length + 1)
    if (s.vars.v)
      expect(s.current >= 0).toBe(
        s.edges.some((e) => s.vars.u !== s.vars.v && e.includes(s.vars.u) && e.includes(s.vars.v)),
      )
  }
  const dfs = graphs["dfs-componente"]("Θ(n + m)").steps.at(-1)!.state
  expect(dfs.metric).toContain("6 · Vecini 8 · Componente 3")
  expect(dfs.done).toEqual([3, 2, 1, 5, 4, 6])
  expect(machines["ubb-putere"]("6").steps.at(-1)!.state.vars).toEqual({ b: 256, e: 0, r: 8192 })
  expect(machines["adm-armonic"]("Θ(n log n)").steps.at(-1)!.state.count).toBe(20)
  expect(machines["cursor-comun"]("Θ(n)").steps.at(-1)!.state.count).toBe(4)
})
test("sumele exclud poziția curentă și capetele rămân incluse", () => {
  const sums = vectors["ub-balans"](catalog.get("ub-balans")!.answer).steps
  expect(sums.filter((s) => s.line === 3).map((s) => s.state.metric)).toEqual([
    "st = 0 · dr = 11",
    "st = 4 · dr = 4",
    "st = 4 · dr = 3",
    "st = 4 · dr = 0",
  ])
  expect(sums.map((s) => s.line)).toEqual([0, 3, 4, 2, 3, 2, 3, 2, 3])
  const pairs = vectors["pereche-sortata"](catalog.get("pereche-sortata")!.answer).steps
  expect(
    pairs
      .filter((s) => s.line === 2 || s.line === 3)
      .map(
        ({
          state: {
            marks: { i, j },
            values,
            range,
          },
        }) => {
          expect(range).toEqual([i, j + 1])
          return [i, j, values[i] + values[j]]
        },
      ),
  ).toEqual([
    [0, 4, 11],
    [1, 4, 14],
    [1, 3, 12],
    [2, 3, 13],
  ])
})

test("afișare, cadre și valori la revenire", () => {
  for (const [id, result, printed] of [
    ["revenire", "123", ["1", "12", "123"]],
    ["bac-ordine", "4213", ["4", "42", "421", "4213"]],
    ["adm-ordine", "1231", ["1", "12", "123", "1231"]],
  ] as const) {
    const steps = trees[id](result).steps
    expect([...new Set(steps.map((s) => s.state.metric))]).toEqual([
      "Afișat · ∅",
      ...printed.map((x) => "Afișat · " + x),
    ])
    expect(steps.at(-1)!.state.nodes.every((n) => n.value === "void")).toBeTruthy()
  }
  const digits = trees["ubb-cifre"]("30").steps.at(-1)!.state.nodes
  expect(digits.map((n) => [n.label, n.value])).toEqual([
    ["f2032", "30"],
    ["f203", "3"],
    ["f20", "0"],
    ["f2", "0"],
    ["f0", "0"],
  ])
})
test("apeluri distincte, frunze și prefixe valide", () => {
  const doubled = trees["arbore-apel"]("7").steps
  expect(Math.max(...doubled.map((s) => s.state.frames.length))).toBe(3)
  expect(doubled.at(-1)!.state.nodes.map((n) => n.parent)).toEqual([-1, 0, 1, 1, 0, 4, 4])
  const branches = trees["adm-ramuri"]("8").steps.at(-1)!.state
  expect(branches.nodes).toHaveLength(15)
  expect(branches.nodes.filter((n) => ["f0", "f1"].includes(n.label))).toHaveLength(8)
  expect(branches.nodes.every((n) => n.value === "void")).toBeTruthy()
  const prefixes = trees["fara-vecini"]("32").steps.at(-1)!.state.nodes
  expect(prefixes[0].label).toBe("ε")
  const labels = prefixes.slice(1).map((n) => n.label)
  expect(new Set(labels).size).toBe(31)
  expect(labels.every((p) => /^[01]+$/.test(p) && !p.includes("11"))).toBeTruthy()
  expect([1, 2, 3, 4, 5].map((k) => labels.filter((p) => p.length === k).length)).toEqual([2, 3, 5, 8, 13])
  expect(prefixes.filter((n) => n.status === "solution")).toHaveLength(13)
})
test("baze, limite și buget", () => {
  for (const a of [[], [1], [1, 1, 2, 4]])
    for (let x = 0; x <= 5; x++) {
      const t = insertion(a, x, String(a.filter((v) => v < x).length))
      for (const {
        state: {
          marks: { st, dr, m },
        },
      } of t.steps)
        expect(st >= 0 && st <= dr && dr <= a.length && (m === undefined || (st <= m && m < dr))).toBeTruthy()
    }
  for (const n of [0, 1]) expect(fibonacci(n, "2Fₙ₊₁ − 1").steps.at(-1)!.state.nodes[0].value).toBe(String(n))
  expect(loops(false, 1, "Θ(n)").steps.at(-1)!.state.count).toBe(1)
  expect(() => loops(false, 0, "")).toThrow()
  expect(() => traversal(false, [[1, 7]], "")).toThrow()
  expect(() => insertion([2, 1], 1, "")).toThrow()
  expect(() => fibonacci(8, "")).toThrow()
  const t = recorder("", "", ["a"])
  for (let i = 0; i < limits.steps; i++) t.add(0, "test", {})
  expect(() => t.add(0, "test", {})).toThrow()
  expect(() => recorder("", "", ["a"]).add(0, "test", "a".repeat(limits.bytes))).toThrow()
})

for (const [id, view, step] of [
  ["coada-stive", "Sequence", 8],
  ["ubb-insertie", "Vector", 1],
  ["fib-apeluri", "Tree", 21],
  ["adm-bfs", "Graph", 15],
  ["bfs-matrice", "Graph", 4],
  ["adm-armonic", "Inspector", 13],
] as const) {
  test("explorare " + id, async ({ page }) => {
    const errors: string[] = [],
      requests: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text())
    })
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    page.on("request", (r) => {
      if (/View-|\/trace-/.test(r.url())) requests.push(r.url())
    })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto("./")
    const e = await lesson(page, id)
    const open = page.getByText("Explorează vizual")
    await expect(open).toHaveCount(0)
    if (e.options) await page.getByRole("radio").nth(e.options.indexOf(e.answer)).check()
    else await page.getByLabel("Răspunsul tău").fill("0")
    await page.getByText("Verifică răspunsul").click()
    await expect(open).toBeVisible()
    expect(requests).toEqual([])
    await expect(page.locator(".sync")).toHaveText("Salvat local")
    const snapshot = () =>
      page.evaluate(async () => {
        const db = await new Promise<IDBDatabase>((resolve) => {
          const r = indexedDB.open("stacklab")
          r.onsuccess = () => resolve(r.result)
        })
        const str = await new Promise<string>((resolve) => {
          const r = db.transaction("collection").objectStore("collection").get("current")
          r.onsuccess = () => resolve(r.result.data)
        })
        db.close()
        return JSON.parse(str).web.runs
      })
    const before = await snapshot()
    await open.click()
    const dialog = page.getByRole("dialog"),
      slider = dialog.getByRole("slider")
    const btn = (name: string) => dialog.getByRole("button", { name, exact: true })
    await expect(slider).toBeVisible()
    expect(
      requests
        .filter((x) => x.includes("View-") && x.endsWith(".js"))
        .map((x) => x.split("/").pop()!.split("-")[0]),
    ).toEqual([view + "View"])
    const scene = dialog.locator(
      ".simListing i,.simVars b,.simDiagram g,.simDiagram path,.simCells div,.simCells b,.simBand strong,.simGrid b,.simFrame,.simTokens span",
    )
    const original = await scene.elementHandles()
    await btn("Redare").focus()
    await page.keyboard.press("Space")
    await expect(btn("Pauză")).toBeVisible()
    await page.keyboard.press("ArrowRight")
    await expect(slider).toHaveValue("1")
    await page.keyboard.press("ArrowLeft")
    await expect(slider).toHaveValue("0")
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("Home")
    await expect(slider).toHaveValue("0")
    await slider.press("End")
    await slider.press("Home")
    await slider.focus()
    for (let n = 0; n < step; n++) await page.keyboard.press("ArrowRight")
    await expect(slider).toHaveValue(String(step))
    expect(original.length).toBeGreaterThan(5)
    expect(await page.evaluate((nodes) => nodes.every((node) => node.isConnected), original)).toBe(true)
    await slider.blur()
    if (view === "Sequence") {
      const schedule = dialog.locator(".simSchedule")
      await schedule.press("Enter")
      await expect(schedule).toHaveAttribute("aria-pressed", "true")
      await expect(slider).toHaveValue(String(step))
      await schedule.press("Enter")
    }
    const shell = dialog.locator(".simShell")
    const reflection = () =>
      dialog.locator(".simReflection").evaluate((el) => getComputedStyle(el).backgroundImage)
    const surface = await dialog.boundingBox()
    const neutral = await reflection()
    await page.mouse.move(350, 310)
    await expect.poll(reflection).not.toBe(neutral)
    const left = await reflection()
    await page.mouse.move(1090, 585)
    await expect.poll(reflection).not.toBe(left)
    await expect
      .poll(() => shell.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m13))
      .not.toBe(0)
    expect(await dialog.boundingBox()).toEqual(surface)
    await page.mouse.move(2, 2)
    await expect.poll(reflection).toBe(neutral)
    await expect
      .poll(() => shell.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).isIdentity))
      .toBe(true)
    await shell.dispatchEvent("pointermove", { pointerType: "touch", clientX: 440, clientY: 320 })
    await page.waitForTimeout(50)
    expect(await reflection()).toBe(neutral)

    if (view === "Inspector")
      await expect(dialog.locator('.simGrowth text[x="15"]')).toHaveText(["0", "32", "64"])
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
      await page.waitForTimeout(450)
      if (view === "Graph" || view === "Tree") {
        const edges = dialog.locator('.simEdge:not([aria-hidden="true"])')
        await expect(edges).toHaveCount(id === "bfs-matrice" ? 5 : view === "Graph" ? 6 : 8)
        expect(
          await edges.evaluateAll((nodes) =>
            nodes.every((node) => getComputedStyle(node).transform === "none"),
          ),
        ).toBe(true)
        await expect(dialog.locator(".simEdge.flow .spark")).toHaveCSS("stroke", "rgb(255, 255, 255)")
      }
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            Array.from(document.querySelectorAll(".explorer,.simScroll,.simButtons")).every(
              (el) => el.scrollWidth <= el.clientWidth + 1,
            ),
        ),
      ).toBe(true)
      const glow = {
        Sequence: ".simStrip div.compare",
        Vector: ".simCells div.compare",
        Tree: ".active .simHalo",
        Graph: ".active .simHalo",
        Inspector: ".simGrid .latest",
      }[view]
      const opacity = await dialog
        .locator(glow)
        .first()
        .evaluate((el) => getComputedStyle(el, el instanceof SVGElement ? null : "::after").opacity)
      expect(Number(opacity)).toBeGreaterThan(0.8)
      if (view === "Sequence" || process.env.STACKLAB_CAPTURE)
        await page.screenshot({ path: "build/pilot/" + view + width + ".png" })
      const issues = await page.evaluate(async () =>
        (
          await (window as unknown as { axe: typeof import("axe-core") }).axe.run(
            document.querySelector(".explorer")!,
          )
        ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      )
      expect.soft(issues).toEqual([])
    }
    await dialog.getByText("Cod +").click()
    await expect(dialog.locator(".simListing > div").first()).toBeVisible()
    await dialog.getByText("Restrânge").click()
    await page.setViewportSize({ width: 844, height: 390 })
    await btn("Pas înapoi").click()
    await expect(slider).toHaveValue(String(step - 1))
    await btn("Resetare").click()
    await btn("Pas înainte").evaluate((el) => {
      for (let i = 0; i < 5; i++) (el as HTMLButtonElement).click()
    })
    await expect(slider).toHaveValue("5")
    await btn("Redare").click()
    await dialog.getByRole("combobox").selectOption("2")
    await expect(slider).toHaveValue("6")
    await btn("Pauză").click()
    await page.waitForTimeout(870)
    await expect(slider).toHaveValue("6")
    await slider.press("End")
    await btn("Pas înapoi").click()
    await btn("Redare").click()
    await expect(btn("Pas înainte")).toBeDisabled()
    await expect(btn("Redare")).toBeVisible()
    await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el, "::after").opacity)).toBe("1")
    await page.emulateMedia({ reducedMotion: "reduce" })
    await btn("Resetare").click()
    await page.mouse.move(325, 150)
    await expect(shell).toHaveCSS("transform", "none")
    await expect.poll(reflection).toBe(neutral)
    expect(await dialog.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
    await btn("Redare").click()
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    await expect(open).toBeFocused()
    expect(await snapshot()).toEqual(before)
    await open.click()
    await expect(slider).toHaveValue("0")
    await btn("Închide simulatorul").click()
    await expect(page.locator(".faces")).toHaveClass(/flipped/)
    expect(errors).toEqual([])
  })
}
test("celelalte configurații și un card fără simulator", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("./")
  for (const id of [
    ...Object.keys(sequences).filter((id) => id !== "coada-stive"),
    "adm-inversiuni",
    "adm-fereastra",
    "bac-parole",
    "adm-permutari",
    "dfs-componente",
    "cursor-comun",
    "ubb-putere",
    "ub-balans",
    "pereche-sortata",
    "revenire",
    "bac-ordine",
    "ubb-cifre",
    "arbore-apel",
    "adm-ramuri",
    "adm-ordine",
    "fara-vecini",
    "impartire",
  ]) {
    const e = await lesson(page, id)
    if (e.options) await page.getByRole("radio").nth(e.options.indexOf(e.answer)).check()
    else await page.getByLabel("Răspunsul tău").fill(e.answer)
    await page.getByText("Verifică răspunsul").click()
    await expect(page.locator(".reverse .verdict")).toBeVisible()
    const open = page.getByText("Explorează vizual")
    if (id === "impartire") {
      await expect(open).toHaveCount(0)
      continue
    }
    await open.click()
    const slider = page.getByRole("slider")
    await slider.waitFor()
    const elements = await page
      .locator(".simCells b,.simDiagram g,.simVars b,.simGrid b,.simBand strong")
      .elementHandles()
    await slider.press("End")
    expect(elements.length).toBeGreaterThan(0)
    expect(await page.evaluate((nodes) => nodes.every((node) => node.isConnected), elements)).toBe(true)
    if (id === "adm-inversiuni") {
      const first = page.locator(".simCells b").first()
      await expect(first).toHaveText("4")
      expect(await first.evaluate((el) => el.style.transform)).toBe("translateX(300%)")
    }
    await expect(page.locator(".simWhy")).toContainText(e.answer)
    if (id in sequences || id === "pereche-sortata" || id === "fara-vecini") {
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
        if (id === "push-copii") {
          await slider.press("ArrowLeft")
          await page.locator(".simStage").screenshot({ path: "build/pilot/Blocks" + width + ".png" })
          await slider.press("End")
        }
        expect(
          await page
            .locator(".simShell,.simWhy,.simStage,.simRail")
            .evaluateAll((els) => els.every((el) => el.scrollWidth <= el.clientWidth + 1)),
        ).toBe(true)
      }
    }
    await slider.press("Home")
    await expect(slider).toHaveValue("0")
    await page.getByRole("button", { name: "Redare", exact: true }).click()
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { value: true, configurable: true })
      document.dispatchEvent(new Event("visibilitychange"))
    })
    await expect(page.getByRole("button", { name: "Redare", exact: true })).toBeVisible()
    await page.evaluate(() => Reflect.deleteProperty(document, "hidden"))
    await page.keyboard.press("Escape")
  }
})
test("măsurare locală în timpul navigării prin arbore", async ({ page }) => {
  test.setTimeout(60000)
  await page.goto("./")
  const e = await lesson(page, "fib-apeluri")
  await page.getByRole("radio").nth(e.options!.indexOf(e.answer)).check()
  await page.getByText("Verifică răspunsul").click()
  await page.getByText("Explorează vizual").click()
  await page.getByRole("slider").waitFor()
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    const timing = await page.evaluate(async () => {
      const slider = document.querySelector<HTMLInputElement>(".simControls input")!
      const buttons = document.querySelectorAll<HTMLButtonElement>(".simControls button")
      const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve))
      const samples: number[] = []
      await frame()
      let start = await frame()
      for (let n = 0; n < 88; n++) {
        buttons[n < 44 ? 3 : 1].click()
        const end = await frame()
        samples.push(end - start)
        start = end
        if (+slider.value !== (n < 44 ? n + 1 : 87 - n)) throw Error("Pas nesincronizat")
      }
      samples.sort((a, b) => a - b)
      return { median: samples[44], p95: samples[83], max: samples.at(-1) }
    })
    console.log(width, timing)
  }
})

test("ajutorul exclude simulatorul și după reluare", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("./")
  await lesson(page, "ubb-insertie")
  await page.getByLabel("Arată soluția cu ajutor").click()
  const open = page.getByText("Explorează vizual")
  await expect(open).toHaveCount(0)
  await page.getByLabel("Întoarce cardul").click()
  const field = page.getByLabel("Răspunsul tău")
  await field.fill("3")
  await field.press("Enter")
  await expect(page.locator(".reverse .verdict")).toContainText("cu ajutor")
  await expect(open).toHaveCount(0)
  await expect(page.locator(".sync")).toHaveText("Salvat local")
  await page.reload()
  await page.locator(".launch").click()
  await expect(page.locator(".reverse .verdict")).toContainText("cu ajutor")
  await expect(open).toHaveCount(0)
})

function sequence(id: keyof typeof sequences) {
  const card = catalog.get(id)!
  expect(card.standard).toBe(["alg-remove", "cpp-alias"].includes(id) ? "11" : "98")
  return sequences[id](card.answer).steps
}
test("copiere, alias și compactare stabilă", () => {
  const shift = sequence("rotire")
  expect(shift[2].state.rows[0].tags).toEqual(["a[0]", "a[0]", "a[2]"])
  expect(shift.at(-1)!.state.rows.map((r) => r.values)).toEqual([
    [2, 2, 2],
    [2, 2, 4],
  ])
  const alias = sequence("cpp-alias")
  expect(alias[2].state.vars).toMatchObject({ ref: 0, copie: 3 })
  expect(alias.at(-1)!.state.metric).toBe("Sus 024 · Jos 004")
  const erase = sequence("erase")
  expect(erase.filter((s) => s.line === 2).map((s) => [s.state.vars.it, s.state.rows[0].values])).toEqual([
    [0, [-1, 3]],
    [0, [3]],
  ])
  expect(erase.at(-1)!.state.metric).toBe("it = end()")
  const remove = sequence("alg-remove")
  expect(remove.at(-2)!.state.rows[0].values).toEqual([3, 5, "?", "?", "?"])
  expect(remove.at(-2)!.state.vars).toMatchObject({ stop: 2, size: 5 })
  expect(remove.at(-1)!.state.rows[0].values).toEqual([3, 5])
})
test("intervale, curse și avansări de iterator", () => {
  const windows = sequence("ferestre-negative").filter((s) => s.line === 3)
  expect(windows.map((s) => s.state.rows.map((r) => r.focus!.length))).toEqual([
    [3, 3],
    [2, 2],
    [3, 3],
    [2, 3],
  ])
  expect(windows.at(-1)!.state.vars).toEqual({ st: 1, dr: 2, s: -1 })
  const trials = sequence("adm-capacitate").filter((s) => s.line === 4)
  expect(trials.map((s) => s.state.vars.curse)).toEqual([4, 3])
  expect(trials[1].state.rows.map((r) => r.cuts)).toEqual([
    [2, 3, 4],
    [2, 3],
  ])
  const list = sequence("cost-lista")
  expect(list.filter((s) => s.line === 4).map((s) => s.state.metric)).toEqual([
    "Nod · 5",
    "Nod · 9",
    "Nod · 7",
  ])
  expect(list.at(-1)!.state.vars).toEqual({ n: 0, pași: 9, teste: 3 })
})
test("durata copiilor, dublare și transfer FIFO", () => {
  const copies = sequence("copii-active")
  expect(copies.filter((s) => [2, 4].includes(s.line)).map((s) => s.state.vars.vii)).toEqual([
    8, 12, 14, 15, 14, 12, 8, 0,
  ])
  expect(copies.at(-1)!.state.vars).toEqual({ cadre: 0, vii: 0, maxim: 15 })
  const growth = sequence("push-copii")
  expect(growth.filter((s) => s.line === 2).map((s) => s.state.vars.total)).toEqual([0, 1, 3, 7, 15, 31])
  expect(growth.at(-1)!.state.vars).toEqual({ size: 17, cap: 32, total: 31 })
  for (const steps of [sequence("coada-stive"), sequences["coada-stive"]("4n", "++++----").steps]) {
    expect(steps.at(-1)!.state.metric).toBe("Ieșiri · 1 2 3 4")
    expect(steps.at(-1)!.state.rows[2].values).toEqual([4, 4, 4, 4])
    expect(steps.every((s, i) => s.state.vars.total === i + 1)).toBe(true)
  }
  expect(() => sequences["coada-stive"]("4n", "-+")).toThrow()
})
