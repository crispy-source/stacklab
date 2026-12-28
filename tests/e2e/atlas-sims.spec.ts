// Demonstrațiile CORE, LOGIC și NEXUS: logica pură și prezența lor în inspecție.
import { expect, test } from "@playwright/test"
import { sims } from "../../web/src/features/library/atlas/sims/model"

function play(id: string, ...actions: string[]) {
  let state = sims[id].start
  for (const action of actions) state = sims[id].actions.find((a) => a.id === action)!.run(state).after ?? state
  return state
}

test("CORE: împărțire, obiecte independente, alias și copie", () => {
  expect(play("tipuri", "int").result).toBe("3")
  expect(play("tipuri", "rest").result).toBe("1")
  expect(play("tipuri", "double").result).toBe("3.5")
  expect(play("clase", "a")).toEqual({ a: 1000, b: 800 })
  expect(play("referinte", "change").copy).toBeNull()
  expect(play("referinte", "copy", "alias", "change")).toMatchObject({ pins: 12, copy: 9 })
})

test("LOGIC: parcurgerea se oprește la end(), căutarea găsește sau golește intervalul, sortarea ordonează", () => {
  expect(play("iteratori", ...Array(7).fill("add"))).toEqual({ at: 5, sum: 24 })
  const step = sims.cautare.actions[0]
  for (let x = 0; x <= 14; x++) {
    let state = { ...sims.cautare.start, x }
    for (let i = 0; i < 6; i++) state = step.run(state).after ?? state
    expect(state.over, String(x)).toBe(true)
    expect(state.lo < state.hi, String(x)).toBe([1, 3, 5, 7, 9, 11, 13].includes(x))
  }
  expect(play("sortare", "step", "step", "step", "step").items).toEqual([1, 2, 4, 5, 8])
  expect(play("sortare", "all").items).toEqual([1, 2, 4, 5, 8])
})

test("NEXUS: un pas, n pași și n · n pași", () => {
  expect(play("o1", "end").steps).toBe(1)
  expect(play("on", "run").steps).toBe(4)
  expect(play("on2", "run").steps).toBe(9)
})

for (const [deck, pieces] of [
  ["Fundamente", ["tipuri", "clase", "referinte"]],
  ["Algoritmi", ["iteratori", "cautare", "sortare"]],
  ["Complexitate", ["o1", "on2", "on"]],
] as const)
  test(`fiecare piesă din ${deck} are panou, execută un pas și se resetează`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto("./?atlas")
    await page.locator(".atlas-row", { hasText: deck }).first().click()
    for (const id of pieces) {
      await page.locator(`[data-piece="${id}"]`).click()
      const panel = page.getByRole("region", { name: "Demonstrație " + id })
      await panel.locator(".atlas-demo-action").first().click()
      await expect(panel.locator(".atlas-demo-note")).toBeVisible()
      await panel.getByRole("button", { name: "Resetează" }).click()
      await expect(panel.locator(".atlas-demo-note")).toHaveCount(0)
    }
  })

for (const [deck, id] of [
  ["Fundamente", "tipuri"],
  ["Containere STL", "vector"],
  ["Algoritmi", "iteratori"],
  ["Complexitate", "o1"],
] as const)
  test(`clic pe fundal lasă numai artefactul apropiat, iar piesa readuce panoul: ${id}`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 })
    await page.goto("./?atlas")
    await page.locator(".atlas-row", { hasText: deck }).first().click()
    await page.locator(`[data-piece="${id}"]`).click()
    const panel = page.locator(".atlas-panel")
    const figures = page.locator(".atlas-demo").first()
    await expect(panel).toBeVisible()
    // Colțul de jos al scenei este fundal.
    const stage = (await page.locator(".atlas-stage").boundingBox())!
    await page.mouse.click(stage.x + 12, stage.y + stage.height - 12)
    await expect(panel).toBeHidden()
    await expect(figures).toBeHidden()
    await expect(page.locator(".atlas")).toHaveClass(/inspecting/)
    await page.locator(`[data-piece="${id}"]`).click()
    await expect(panel).toBeVisible()
    await expect(page.locator(".atlas")).not.toHaveClass(/bare/)
    // Al doilea clic pe rândul activ închide inspecția.
    await page.locator('.atlas-row[aria-current="true"]').click()
    await expect(panel).toHaveCount(0)
  })
