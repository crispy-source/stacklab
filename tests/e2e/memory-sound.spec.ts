// Sunetele MEMORY (SPEC-ATLAS-MEMORY, secțiunea 7): randare, gesturi, limite, comenzi și ciclul de viață.
import { test, expect, type Page } from "./fixtures"
import { approach } from "./fixtures"
import type { durations, output, SoundName, sounds } from "../../web/src/features/library/atlas/memory/sound"
import { button, label, panel, press, ready, result, tab } from "./memory-page"

type Probe = {
  sounds: typeof sounds
  durations: typeof durations
  output: typeof output
  play: (name: SoundName) => boolean
  played: { name: SoundName; at: number }[]
}
type Hooked = Window & { atlasSound: Probe }
type Traced = Window & { traced: { context: AudioContext; calls: string[] }[] }

const key = "stacklab.atlas.sound"

let errors: string[] = []
test.beforeEach(({ page }) => {
  errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

// Ține minte fiecare AudioContext creat și apelurile lui. OfflineAudioContext nu intră aici.
const trace = (page: Page) =>
  page.addInitScript(() => {
    const list: Traced["traced"] = []
    ;(window as unknown as Traced).traced = list
    const Real = window.AudioContext
    window.AudioContext = function () {
      const context = new Real()
      const calls: string[] = []
      for (const name of ["suspend", "resume", "close"] as const) {
        const real = context[name].bind(context)
        context[name] = () => {
          calls.push(name)
          return real()
        }
      }
      list.push({ context, calls })
      return context
    } as unknown as typeof AudioContext
  })
const contexts = (page: Page) => page.evaluate(() => (window as unknown as Traced).traced.length)
const state = (page: Page) => page.evaluate(() => (window as unknown as Traced).traced[0].context.state)
const calls = (page: Page) => page.evaluate(() => (window as unknown as Traced).traced[0].calls)

const played = (page: Page) => page.evaluate(() => (window as unknown as Hooked).atlasSound.played)
const names = async (page: Page) => (await played(page)).map((p) => p.name)

const mute = (page: Page) => page.getByRole("button", { name: "Oprește sunetul", exact: true })
const unmute = (page: Page) => page.getByRole("button", { name: "Pornește sunetul", exact: true })
const volume = (page: Page) => page.getByRole("slider", { name: "Volumul sunetului" })

async function choose(page: Page, title: string) {
  const fold = page.locator(".atlas-current")
  if (await fold.isVisible()) await fold.click()
  await page.locator(".atlas-row", { hasText: title }).click()
  await ready(page)
}
// Biblioteca deschisă pe MEMORY, cu mișcarea oprită.
async function open(page: Page, { query = "?atlas&debug", width = 1280, height = 800 } = {}) {
  await page.setViewportSize({ width, height })
  await page.goto("./" + query)
  await ready(page)
  await page.getByRole("button", { name: "Oprește mișcarea" }).click()
  await choose(page, "Containere STL")
  await page.evaluate(() => document.fonts.ready)
}

test("fiecare sunet randat are semnal, vârf mic, durata din specificație și se stinge; cele cinci diferă", async ({
  page,
}) => {
  await page.goto("./?atlas&debug")
  await ready(page)
  const report = await page.evaluate(async () => {
    const { sounds, durations, output } = (window as unknown as Hooked).atlasSound
    const rate = 44100
    const loudest = (data: Float32Array) => data.reduce((max, v) => Math.max(max, Math.abs(v)), 0)
    // „chain”: prin volum maxim și compresor, ca în aplicație; altfel sunetul singur.
    const render = async (name: SoundName, seconds: number, chain: boolean) => {
      const context = new OfflineAudioContext(1, Math.round(rate * seconds), rate)
      sounds[name](context, chain ? output(context, 1) : context.destination, 0)
      return (await context.startRendering()).getChannelData(0)
    }
    const all = Object.keys(sounds) as SoundName[]
    const bare: Float32Array[] = []
    const measured = []
    for (const name of all) {
      const duration = durations[name]
      const alone = await render(name, duration, false)
      const long = await render(name, 0.8, false)
      const chained = await render(name, 0.8, true)
      bare.push(long)
      let first = -1
      let last = -1
      long.forEach((v, i) => {
        if (Math.abs(v) <= 0.001) return
        if (first < 0) first = i
        last = i
      })
      measured.push({
        name,
        duration,
        peak: loudest(long),
        chainPeak: loudest(chained),
        finite: [alone, long, chained].every((data) => data.every((v) => Number.isFinite(v))),
        audible: (last - first) / rate,
        tail: loudest(alone.slice(-Math.round(rate * 0.01))),
        after: Math.max(loudest(long.slice(alone.length)), loudest(chained.slice(alone.length))),
        attack: loudest(long.slice(0, Math.round(rate * 0.001))),
      })
    }
    // Diferența dintre două sunete, raportată la energia lor: 0 înseamnă identice.
    const energy = (data: Float32Array) => data.reduce((sum, v) => sum + v * v, 0)
    const apart = bare.flatMap((a, i) =>
      bare.slice(i + 1).map((b) => energy(a.map((v, n) => v - b[n])) / (energy(a) + energy(b))),
    )
    return { measured, apart }
  })
  expect(report.measured.map((m) => m.name).sort()).toEqual(
    ["access", "chip", "chipStep", "insert", "reallocate", "remove", "sap", "sapStep", "select", "star", "starStep"],
  )
  for (const m of report.measured) {
    const limit = { reallocate: 0.52, sap: 0.55, star: 0.75, starStep: 0.4 }[m.name as string] ?? 0.26
    expect(m.finite, m.name).toBe(true)
    expect(m.peak, m.name).toBeGreaterThan(0.05)
    expect(m.peak, m.name).toBeLessThanOrEqual(0.5)
    expect(m.chainPeak, m.name).toBeGreaterThan(0.05)
    expect(m.chainPeak, m.name).toBeLessThanOrEqual(0.5)
    expect(m.duration, m.name).toBeLessThanOrEqual(limit)
    expect(m.audible, m.name).toBeGreaterThanOrEqual(0.06)
    expect(m.audible, m.name).toBeLessThanOrEqual(m.duration)
    expect(m.tail, m.name).toBeLessThan(0.001)
    expect(m.after, m.name).toBeLessThan(0.001)
    expect(m.attack, m.name).toBeLessThan(0.25)
  }
  expect(report.apart).toHaveLength(55)
  for (const difference of report.apart) expect(difference).toBeGreaterThan(0.3)
})

test("fără ?debug nu se expune nimic global", async ({ page }) => {
  await open(page, { query: "?atlas" })
  await label(page, "vector").click()
  await expect(panel(page, "vector")).toBeVisible()
  expect(await page.evaluate(() => "atlasSound" in window)).toBe(false)
})

test("AudioContext apare numai la primul gest pe artefact sau pe comenzi, iar controlul apare la toate familiile", async ({
  page,
}) => {
  await trace(page)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("./?atlas")
  await ready(page)
  await expect(mute(page)).toBeVisible()
  await page.getByRole("button", { name: "Oprește mișcarea" }).click()
  expect(await contexts(page)).toBe(0)
  // Fiecare familie are controlul și sună la selectare, într-un singur context.
  for (const [title, piece] of [
    ["Fundamente C++", "clase"],
    ["Iteratori și algoritmi", "cautare"],
    ["Complexitate și dispatch", "on"],
  ]) {
    await choose(page, title)
    await expect(mute(page)).toBeVisible()
    await label(page, piece).click()
    await expect(page.locator(".atlas-head")).toBeVisible()
    await expect.poll(() => contexts(page)).toBe(1)
    await page.keyboard.press("Escape")
    await expect(page.locator(".atlas-head")).toHaveCount(0)
  }
  await choose(page, "Containere STL")
  await expect(mute(page)).toBeVisible()
  await label(page, "vector").hover()
  await label(page, "vector").click()
  await expect.poll(() => contexts(page)).toBe(1)
  await button(page, "vector", "push_back").click()
  await tab(page, "deque").click()
  await button(page, "deque", "push_back").click()
  expect(await contexts(page)).toBe(1)
})

test("selectarea componentelor și fiecare pas au sunetul lor; refuzul folosește pulsul neutru", async ({ page }) => {
  await open(page)
  const expected: SoundName[] = []
  const heard = async (action: () => Promise<unknown>, name: SoundName) => {
    // Mai mult decât pauza de 45 ms dintre două sunete identice.
    await page.waitForTimeout(70)
    await action()
    expected.push(name)
    await expect.poll(() => names(page)).toEqual(expected)
  }
  await heard(() => label(page, "vector").click(), "select")
  await heard(() => button(page, "vector", "v[0]").click(), "access") // refuzat: vector gol
  await heard(() => button(page, "vector", "push_back").click(), "reallocate")
  await heard(() => tab(page, "deque").click(), "select")
  await heard(() => button(page, "deque", "push_front").click(), "insert")
  await heard(() => button(page, "deque", "pop_back").click(), "remove")
  await heard(() => tab(page, "map").click(), "select")
  await heard(() => press(page, ["find"]), "access")
  await heard(() => press(page, ["insert"]), "insert")
  await heard(() => press(page, ["insert"]), "access") // cheia există deja
  // Componenta deja aleasă și resetarea nu sună.
  await tab(page, "map").click()
  await button(page, "map", "Resetează").click()
  expect(await names(page)).toEqual(expected)
})

test("clicurile rapide respectă limita de 4 voci și pauza de 45 ms, fără să piardă operații", async ({ page }) => {
  await open(page)
  await label(page, "vector").click()
  await press(page, Array(8).fill("push_back"))
  await expect(result(page, "vector").size).toHaveText("8")
  // Sunete diferite, unul după altul, în aceeași sarcină.
  await page.evaluate(async () => {
    const click = (name: string, root: string) =>
      [...document.querySelectorAll<HTMLElement>(root + " button")].find((b) => b.textContent!.trim() === name)!.click()
    click("v[0]", ".atlas-demo-panel")
    click("deque", ".atlas-switch")
    while (!document.querySelector('[aria-label="Demonstrație deque"]')) await Promise.resolve()
    for (const name of ["push_front", "pop_back", "push_back", "pop_front"]) click(name, ".atlas-demo-panel")
  })
  const log = await played(page)
  const durations = await page.evaluate(() => (window as unknown as Hooked).atlasSound.durations)
  expect(log.filter((p) => p.name === "reallocate").length).toBeGreaterThan(0)
  for (const [i, sound] of log.entries()) {
    const before = log.slice(0, i)
    const voices = before.filter((p) => p.at + durations[p.name] * 1000 > sound.at).length + 1
    expect(voices).toBeLessThanOrEqual(4)
    for (const other of before)
      if (other.name === sound.name) expect(sound.at - other.at).toBeGreaterThanOrEqual(45)
  }
  // Cele 8 apeluri push_back și cele două inserări din deque nu au pornit fiecare un sunet.
  expect(log.filter((p) => p.name === "insert" || p.name === "reallocate").length).toBeLessThan(8)
})

test("al cincilea sunet simultan și repetarea sub 45 ms sunt refuzate", async ({ page }) => {
  await open(page)
  const play = (list: SoundName[]) =>
    page.evaluate((all) => all.map((name) => (window as unknown as Hooked).atlasSound.play(name)), list)
  expect(await play(["reallocate", "remove", "insert", "access", "select"])).toEqual([true, true, true, true, false])
  // După cea mai lungă durată, toate vocile sunt libere.
  await page.waitForTimeout(600)
  expect(await play(["select", "select"])).toEqual([true, false])
  await page.waitForTimeout(70)
  expect(await play(["select"])).toEqual([true])
})

test("vocile oprite de mut rămân numărate la reluare", async ({ page }) => {
  await trace(page)
  await open(page)
  const play = (list: SoundName[]) =>
    page.evaluate((all) => all.map((name) => (window as unknown as Hooked).atlasSound.play(name)), list)
  // Ceasul contextului merge abia după ce ieșirea audio a pornit.
  await play(["select"])
  await expect.poll(() => state(page)).toBe("running")
  await page.waitForTimeout(600)
  // În aceeași sarcină: patru voci, mut, apoi mai mult decât durata lor cu contextul oprit.
  const again = await page.evaluate(async () => {
    const { atlasSound, traced } = window as unknown as Hooked & Traced
    const button = (name: string) => document.querySelector<HTMLElement>(`[aria-label="${name}"]`)!
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    const started = ["reallocate", "remove", "insert", "access"].map((n) => atlasSound.play(n as SoundName))
    button("Oprește sunetul").click()
    const { context } = traced[0]
    while (context.state !== "suspended") await wait(5)
    const left = context.currentTime
    await wait(700)
    const stopped = context.currentTime === left
    button("Pornește sunetul").click()
    // Numai vocea lungă este sigur neterminată: încap cel mult alte trei.
    await wait(50)
    const next = ["remove", "insert", "access", "select"].map((n) => atlasSound.play(n as SoundName))
    return { started, stopped, next }
  })
  expect(again.started).toEqual([true, true, true, true])
  expect(again.stopped).toBe(true)
  expect(again.next.filter(Boolean).length).toBeLessThanOrEqual(3)
})

test("mutul și volumul merg din tastatură, iar preferința rămâne după reîncărcare", async ({ page }) => {
  await trace(page)
  await open(page)
  await expect(volume(page)).toHaveValue("50")
  await volume(page).focus()
  await page.keyboard.press("ArrowRight")
  await expect(volume(page)).toHaveValue("55")
  await page.keyboard.press("Tab")
  await expect(mute(page)).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(unmute(page)).toBeFocused()
  await page.keyboard.press("Space")
  await expect(mute(page)).toBeFocused()
  await page.keyboard.press("Space")
  await page.keyboard.press("Tab")
  await expect(page.getByRole("button", { name: "Pornește mișcarea" })).toBeFocused()
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key)).toEqual({ muted: true, volume: 0.55 })

  await page.reload()
  await ready(page)
  await choose(page, "Containere STL")
  await expect(volume(page)).toHaveValue("55")
  await expect(unmute(page)).toBeVisible()
  // Mut: niciun context și niciun sunet.
  await label(page, "vector").click()
  await button(page, "vector", "push_back").click()
  await expect(result(page, "vector").size).toHaveText("1")
  expect(await contexts(page)).toBe(0)
  expect(await names(page)).toEqual([])
})

test("o preferință stricată este ignorată", async ({ page }) => {
  await open(page)
  for (const broken of [
    "{stricat",
    "null",
    "7",
    '{"muted":"da","volume":0.3}',
    '{"muted":true,"volume":7}',
    '{"muted":true,"volume":"0.3"}',
  ]) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, broken])
    await page.reload()
    await ready(page)
    await choose(page, "Containere STL")
    await expect(volume(page), broken).toHaveValue("50")
    await expect(mute(page), broken).toBeVisible()
  }
})

test("contextul se suspendă la mut și la pagină ascunsă și se închide la ieșirea din Atlas", async ({ page }) => {
  await trace(page)
  await open(page)
  await label(page, "vector").click()
  await expect.poll(() => contexts(page)).toBe(1)

  await mute(page).click()
  await expect.poll(() => state(page)).toBe("suspended")
  let before = (await calls(page)).length
  await unmute(page).click()
  await expect.poll(async () => (await calls(page)).slice(before)).toContain("resume")

  const hide = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => value })
      document.dispatchEvent(new Event("visibilitychange"))
    }, hidden)
  await hide(true)
  await expect.poll(() => state(page)).toBe("suspended")
  const silent = await names(page)
  await tab(page, "deque").click()
  await expect(panel(page, "deque")).toBeVisible()
  expect(await names(page)).toEqual(silent)
  await hide(false)
  before = (await calls(page)).length
  await tab(page, "map").click()
  await expect.poll(async () => (await calls(page)).slice(before)).toContain("resume")
  expect(await names(page)).toEqual([...silent, "select"])

  await page.getByRole("button", { name: "Vezi cardurile conceptului" }).click()
  await expect(page.locator(".atlas")).toHaveCount(0)
  await expect.poll(() => state(page)).toBe("closed")
  expect(await page.evaluate(() => "atlasSound" in window)).toBe(false)

  // La revenire, primul gest creează alt context.
  await page.getByRole("navigation").getByText("Bibliotecă").click()
  await approach(page)
  await ready(page)
  await choose(page, "Containere STL")
  expect(await contexts(page)).toBe(1)
  await label(page, "vector").click()
  await expect.poll(() => contexts(page)).toBe(2)
})

for (const [name, broken] of [
  ["fără Web Audio", false],
  ["cu un AudioContext care nu pornește", true],
] as const)
  test(`${name}, totul funcționează în tăcere`, async ({ page }) => {
    await page.addInitScript((fails) => {
      const replaced = fails
        ? function () {
            throw new Error("fără dispozitiv audio")
          }
        : undefined
      Object.defineProperty(window, "AudioContext", { configurable: true, value: replaced })
    }, broken)
    await open(page)
    await label(page, "vector").click()
    await button(page, "vector", "push_back").click()
    await expect(result(page, "vector").size).toHaveText("1")
    await mute(page).click()
    await unmute(page).click()
    await volume(page).focus()
    await page.keyboard.press("ArrowLeft")
    await expect(volume(page)).toHaveValue("45")
    await tab(page, "deque").click()
    await button(page, "deque", "pop_front").click()
    await expect(result(page, "deque").size).toHaveText("1")
    expect(await names(page)).toEqual([])
  })

test("stocarea indisponibilă nu produce erori", async ({ page }) => {
  await page.addInitScript((blocked) => {
    for (const method of ["getItem", "setItem"] as const) {
      const real = Storage.prototype[method] as (...args: string[]) => string | null
      Storage.prototype[method] = function (this: Storage, ...args: string[]) {
        if (args[0] === blocked) throw new Error("stocare indisponibilă")
        return real.apply(this, args)
      } as never
    }
  }, key)
  await open(page)
  await expect(volume(page)).toHaveValue("50")
  await mute(page).click()
  await expect(unmute(page)).toBeVisible()
})

// Controlul rămâne în scenă și nu calcă peste etichete, ancore, numere sau celelalte comenzi.
const problems = (page: Page) =>
  page.evaluate(() => {
    const boxes = (selector: string) =>
      [...document.querySelectorAll(selector)]
        .map((e) => ({
          name: e.getAttribute("aria-label") ?? e.getAttribute("data-anchor") ?? e.textContent!.slice(0, 24),
          r: e.getBoundingClientRect(),
        }))
        .filter((b) => b.r.width && b.r.height)
    const controls = boxes(".atlas-sound input, .atlas-sound button")
    const others = boxes(
      ".atlas-label, .atlas-motion, .atlas-legend > div, .atlas-side, .atlas-panel, .atlas-current, " +
        ".atlas-demo-panel, [data-anchor], .atlas-dot",
    )
    const stage = document.querySelector(".atlas-stage")!.getBoundingClientRect()
    const found: string[] = controls.length === 2 ? [] : ["lipsesc comenzile"]
    controls.forEach((a, i) => {
      for (const b of [...others, ...controls.slice(i + 1)]) {
        const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left)
        const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
        if (x > 1 && y > 1) found.push(a.name + " / " + b.name)
      }
      if (a.r.left < stage.left - 1 || a.r.right > stage.right + 1 || a.r.top < stage.top - 1)
        found.push("în afara scenei: " + a.name)
      if (a.r.height < 43.5 || a.r.width < 43.5) found.push("țintă mică: " + a.name)
    })
    if (document.documentElement.scrollWidth > innerWidth) found.push("scroll orizontal")
    return found
  })

for (const [width, height] of [
  [1440, 900],
  [1280, 800],
  [390, 844],
])
  test(`la ${width} px, controlul sunetului nu se suprapune cu nimic`, async ({ page }) => {
    await open(page, { width, height })
    await expect.poll(() => problems(page), "vedere generală").toEqual([])
    await label(page, "vector").click()
    for (const id of ["vector", "deque", "map"]) {
      await tab(page, id).click()
      await expect(panel(page, id)).toBeVisible()
      await expect.poll(() => problems(page), id).toEqual([])
    }
  })
