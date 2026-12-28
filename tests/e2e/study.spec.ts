import { test, expect, type Page } from "@playwright/test"
import { readFileSync } from "node:fs"
import type { Run } from "../../web/src/services/session"
import { more, openDeck, unfold } from "./library"

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true })
async function setup(p: Page) {
  await p.goto("./")
  await p.locator(".launch").click()
}
async function archive(p: Page) {
  await expect(p.locator(".sync")).toHaveText("Salvat local")
  return p.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const req = indexedDB.open("stacklab")
      req.onsuccess = () => resolve(req.result)
    })
    const entry = await new Promise<string>((resolve) => {
      const request = db.transaction("collection").objectStore("collection").get("current")
      request.onsuccess = () => resolve(request.result.data)
    })
    db.close()
    return JSON.parse(entry)
  })
}
async function run(p: Page): Promise<Run> {
  const data = await archive(p)
  return data.web.runs[data.web.last]
}
async function rest(p: Page) {
  await expect(p.locator(".object")).toHaveClass(/rest/)
}

test("20 de întoarceri, clicuri rapide și reluare în timpul mișcării", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await setup(page)
  await button(page, "Pornește sesiunea").click()
  const before = await archive(page)
  const area = page.locator(".object")
  await page.evaluate(() => document.fonts.ready)
  if (await page.locator(".assessment").count()) {
    if (await page.getByRole("radio").count()) await page.getByRole("radio").first().check()
    else await page.getByLabel("Răspunsul tău").fill("3")
    await area.focus()
  }
  const size = await area.boundingBox()
  for (let n = 0; n < 20; n++) {
    if (n % 4 === 0) await page.keyboard.press("Space")
    else if (n % 4 === 1) await page.keyboard.press("Enter")
    else await page.locator(n % 2 ? ".reverse" : ".front").click({ position: { x: 50, y: 42 } })
    await rest(page)
    const back = n % 2 === 0
    await expect(page.locator(".faces")).toHaveClass(back ? /flipped/ : /^faces$/)
    expect((await area.boundingBox())!.height).toBe(size!.height)
    expect(
      await area.evaluate((el) => {
        const { x, y, width, height } = el.getBoundingClientRect()
        return document.elementFromPoint(x + width / 2, y + height / 2)?.closest(".face")?.className
      }),
    ).toBe(back ? "face reverse" : "face front")
    expect(
      await page.locator(".reverse").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m11),
    ).toBe(-1)
  }
  await area.click({ clickCount: 6,position:{x:52,y:38} })
  await rest(page)
  const r = await run(page)
  expect(r.steps).toHaveLength(1)
  expect(r.steps[0].completed).toBeUndefined()
  expect(r.revealed).toBe(true)
  expect((await archive(page)).decks).toEqual(before.decks)
  await page.keyboard.press("2")
  await page.reload()
  await button(page, "Continuă sesiunea").click()
  const next = await run(page)
  expect(next.steps).toHaveLength(2)
  expect(next.steps[1].difficulty).toBe("medium")
  expect(next.revealed).toBe(false)
  expect(errors).toEqual([])
})

test("niveluri, istoric, semne de carte, recapitulare, final și reluare", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await setup(page)
  await button(page, "Ușor").click()
  await button(page, "Pornește sesiunea").click()
  const bookmark = button(page, "Salvează întrebarea")
  await bookmark.click()
  await button(page, "Pauză").click()
  await page.reload()
  await button(page, "Continuă sesiunea").click()
  await expect(bookmark).toHaveAttribute("aria-pressed", "true")
  for (const [i, l] of ["easy", "medium", "hard", "medium"].entries()) {
    await page.getByRole("button",{name:/Arată soluția cu ajutor|Întoarce cardul/}).click()
    await page.keyboard.press(String([1, 2, 3, 2][i]))
    const r = await run(page)
    expect(r.steps).toHaveLength(i + 2)
    expect(r.steps.at(-1)?.difficulty).toBe(l)
    expect(new Set(r.steps.map((s) => s.id)).size).toBe(i + 2)
    expect(r.revealed).toBe(false)
    expect(
      await page.locator(".object").evaluate((el) => el.getAnimations({ subtree: true }).length),
    ).toBe(0)
  }
  await button(page, "Întrebarea anterioară").click()
  await page.keyboard.press("Space")
  await page.keyboard.press("1")
  await page.reload()
  await button(page, "Continuă sesiunea").click()
  await expect(page.locator(".sessionProgress")).toContainText("Recapitulare")
  await expect(page.locator(".faces")).toHaveClass(/flipped/)
  await button(page, "Înainte").click()
  expect((await run(page)).steps.filter((s) => s.completed)).toHaveLength(4)
  await page.getByRole("button",{name:/Arată soluția cu ajutor|Întoarce cardul/}).click()
  await button(page, "Încheie sesiunea").click()
  await expect(page.locator(".finish h2")).toContainText("5")
  const log = (await archive(page)).web.records[0]
  expect(log.steps.filter((s: Run["steps"][number]) => s.completed)).toHaveLength(5)
  expect(log.steps[3].revisited).toBeTruthy()
  await button(page, "Repetă întrebările salvate").click()
  expect((await run(page)).steps[0].id).toBe(log.steps[0].id)
  await button(page, "Bibliotecă").click()
  await page.locator(".atlas-filters > summary").click()
  await page.getByLabel("Filtrează").selectOption("saved")
  await expect(page.locator(".atlas-row")).toHaveCount(1)
  await page.locator(".atlas-row").click()
  await button(page, "Vezi cardurile").click()
  await button(page, "Doar cardurile salvate").click()
  await expect(page.locator(".cardLine")).toHaveCount(1)
})

test("filtre, epuizarea nivelului, selecție și copiere de cod", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.emulateMedia({ reducedMotion: "reduce" })
  await setup(page)
  await page.getByLabel("Temă").selectOption("Referințe")
  await button(page, "20 de întrebări").click()
  await expect(page.locator(".availability")).toContainText("se vor repeta")
  await button(page, "Ușor").click()
  await button(page, "Pornește sesiunea").click()
  const h = page.locator(".front h2")
  const box = await h.boundingBox()
  await page.mouse.move(box!.x + 5, box!.y + 10)
  await page.mouse.down()
  await page.mouse.move(box!.x + 130, box!.y + 10, { steps: 10 })
  await page.mouse.up()
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBeTruthy()
  expect((await run(page)).revealed).toBe(false)
  await button(page, "Arată soluția cu ajutor").click()
  await page.locator(".reverse pre").click()
  await page.locator(".reverse code").evaluate((el) => getSelection()?.selectAllChildren(el))
  await page.keyboard.press("Control+c")
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("int x")
  expect((await run(page)).revealed).toBe(true)
  await page.keyboard.press("Escape")
  await page.locator(".launch").click()
  await page.keyboard.press("1")
  const r = await run(page)
  expect(r.steps[1].id).toBe(r.steps[0].id)
  expect(r.steps[1].topics).toContain("Referințe")
})

test("migrare v1 idempotentă, istoric intact și niveluri absente", async ({ page }) => {
  const data = JSON.parse(readFileSync("tests/integration/v1.json", "utf8"))
  data.web = { last: 1, runs: { 1: { ratings: ["Good"], order: [3], revealed: true } } }
  await page.addInitScript((s) => localStorage.setItem("stacklab.example.v1", s), JSON.stringify(data))
  await page.goto("./")
  for (let i = 0; i < 2; i++) {
    await button(page, "Continuă sesiunea").click()
    await expect(page.locator(".sessionProgress")).toContainText("02 / 02")
    expect((await archive(page)).decks[0].cards[0].history).toEqual(data.decks[0].cards[0].history)
    if (!i) await page.reload()
  }
  await button(page, "Încheie sesiunea").click()
  await button(page, "Continuă studiul").click()
  await button(page, "Greu").click()
  await expect(page.locator(".availability")).toContainText("Alege Mixt")
  await expect(button(page, "Pornește sesiunea")).toBeDisabled()
  await button(page, "Mixt").click()
  await button(page, "Studiu continuu").click()
  await button(page, "Pornește sesiunea").click()
  await page.keyboard.press("Space")
  await rest(page)
  await expect(page.locator(".choices button").first()).toBeDisabled()
  await page.keyboard.press("1")
  expect((await run(page)).steps).toHaveLength(1)
  await button(page, "Încheie sesiunea").click()
  await expect(page.locator(".finish")).toBeVisible()
})

test("preferințe, ieșire confirmată și revenire în Observator", async ({ page }) => {
  await setup(page)
  await button(page, "Personalizat").click()
  await page.getByRole("spinbutton").fill("3")
  await page.getByLabel("Temă").selectOption("Referințe")
  await button(page, "Greu").click()
  await button(page, "Pornește sesiunea").click()
  await page.getByRole("button",{name:/Arată soluția cu ajutor|Întoarce cardul/}).click()
  await page.keyboard.press("Escape")
  await page.reload()
  await button(page, "Continuă sesiunea").click()
  await expect(page.locator(".faces")).toHaveClass(/flipped/)
  await button(page, "Comenzi rapide").click()
  await page.keyboard.press("Escape")
  await expect(page.locator(".study")).toBeVisible()
  await button(page, "Ieși din sesiune").click()
  await button(page, "Închide sesiunea").click()
  await page.locator(".launch").click()
  await expect(page.getByRole("spinbutton")).toHaveValue("3")
  await expect(page.getByLabel("Temă")).toHaveValue("Referințe")
  await expect(button(page, "Greu")).toHaveAttribute("aria-pressed", "true")
  const data = await archive(page)
  expect(data.web.records[0].steps[0].completed).toBeUndefined()
  expect(data.web.runs).toEqual({})
})

import {curriculum5} from "../../content/curriculum5"
import { beforePilot, beforeReview, pilotAmortizat } from "../../content/revision"
import { previous, earlierText } from "../../content/previous"
import { exercises, basePacks as samples, samples as current, material, expansion } from "../../content/samples"

test("actualizare 2.5A o singură dată, inclusiv într-o sesiune în curs",async({page})=>{
 const history=[{rating:"Good",at:1200}]
 const personal={...previous.get("constructor")!,id:3,language:"cpp",answer:"Textul meu",history:[]}
 const run={steps:[{id:2,viewed:100,difficulty:"easy",topics:["Clase"],revealed:120}],order:[2],ratings:[],elapsed:200,topic:"Clase",revealed:true,limit:5}
 const data={version:1,nextId:8,decks:[{id:1,title:"Fundamente C++",sample:true,cards:[
 {...previous.get("clasa"),id:2,language:"cpp",bookmarked:true,history},personal]},
 {id:5,title:"Pachetul meu",cards:[{id:6,question:"Unde?",answer:"Aici",history}]}],web:{last:1,runs:{1:run},records:[{steps:[{id:6,viewed:0,completed:1,topics:[],difficulty:"medium"}],elapsed:1}]}}
 await page.addInitScript(async input=>{
  const req=indexedDB.open("stacklab",1)
  req.onupgradeneeded=()=>req.result.createObjectStore("collection").put({data:JSON.stringify(input),revision:1},"current")
  req.onsuccess=()=>req.result.close()
 },data)
 await page.goto("./")
 for(let n=0;n<3;n++){
 await expect(page.locator(".launch")).toContainText("Continuă sesiunea")
 const a=await archive(page)
 expect(a.decks.map((d:{title:string})=>d.title)).toEqual(["Fundamente C++","Pachetul meu",...expansion.map(p=>p.title)])
 const cards=a.decks[0].cards
 expect(cards[0]).toMatchObject({exercise:"clasa",id:2,bookmarked:true,history})
 expect(cards[1]).toMatchObject(personal)
 expect(a.decks[1].cards[0]).toMatchObject(data.decks[1].cards[0])
 expect(cards.filter((c:{exercise:string})=>c.exercise==="impartire")).toHaveLength(1)
 expect(cards.some((c:{exercise:string})=>c.exercise==="constructor")).toBeFalsy()
 expect(a.web.records).toEqual(data.web.records)
 expect(a.web.runs[1].steps).toEqual(run.steps)
 await expect(page.locator(".weekTop strong")).toHaveText("0")
 if(n<2)await page.reload()
 }
 await page.locator(".launch").click()
 await expect(page.locator(".faces")).toHaveClass(/flipped/)
 await expect(page.locator(".choices button:enabled")).not.toHaveCount(0)
})
test("dovezi independente, reluare și filtre pe același exercițiu",async({page})=>{
 await page.setViewportSize({width:1366,height:768})
 await page.emulateMedia({reducedMotion:"reduce"})
 await setup(page)
 await page.getByLabel("Temă").selectOption("Variabile")
 await button(page,"Pornește sesiunea").click()
 for(let n=0;n<3;n++){
 await rest(page)
 const q=await page.locator(".front h2").textContent()
 const e=exercises.find(x=>x.question===q)!
 expect(e.topic).toBe("variables")
 if(n===0)await button(page,"Salvează întrebarea").click()
 if(e.options)await page.locator(".assessment label").nth(e.options.indexOf(e.answer)).click()
 else await page.getByLabel("Răspunsul tău").fill(e.answer)
 await page.locator(".assessment").evaluate(form=>{
  for(let i=0;i<4;i++)(form as HTMLFormElement).requestSubmit()
 })
 await expect(page.locator(".reverse .verdict")).toHaveText("Corect")
 await page.locator(".choices button").first().click()
 }
 await button(page,"Arată soluția cu ajutor").click()
 await button(page,"Pauză").click()
 for(let n=0;n<2;n++){
 await expect(page.locator(".weekTop strong")).toHaveText("3")
 await expect(page.locator(".concepts>summary")).toContainText("1 competență demonstrată")
 expect((await run(page)).steps.filter(s=>s.submission)).toHaveLength(3)
 if(!n)await page.reload()
 }
 await page.screenshot({path:"build/25bc/observator.png",fullPage:true})
 await page.locator(".concepts>summary").click()
 await expect(page.locator(".concepts")).toContainText("3 din 3")
 await expect(page.locator(".concepts details").first()).toContainText("Competență demonstrată")
 await page.locator(".concepts details").first().locator("summary").click()
 await page.screenshot({path:"build/25bc/progres.png"})
 await button(page,"Bibliotecă").click()
 // Reimportăm și o copie arhivată a acelorași evenimente.
 const download = page.waitForEvent("download")
 await more(page, "Exportă")
 const data = JSON.parse(readFileSync(await (await download).path(), "utf8"))
 const active = data.web.runs[data.web.last]
 data.web.records.push({steps: active.steps, elapsed: active.elapsed})
 await page.locator('input[type="file"]').setInputFiles({
   name: "progres.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)),
 })
 await button(page, "Importă JSON").click()
 await expect(page.locator(".sync")).toHaveText("Salvat local")
 await page.reload()
 await expect(page.locator(".weekTop strong")).toHaveText("3")
 await expect(page.locator(".concepts>summary")).toContainText("1 competență demonstrată")
 expect((await archive(page)).web.records.at(-1).steps).toEqual(active.steps)
 await button(page,"Bibliotecă").click()
 await page.locator(".atlas-filters > summary").click()
 await page.locator(".criteria summary").click()
 await page.getByRole("combobox",{name:"Temă",exact:true}).selectOption("Variabile")
 await page.getByRole("combobox",{name:"Dificultate",exact:true}).selectOption("easy")
 await page.getByRole("combobox",{name:"Format",exact:true}).selectOption("trace")
 await page.getByLabel("Standard minim").selectOption("98")
 await expect(page.locator(".atlas-row")).toHaveCount(1)
 await page.locator(".matches summary").click()
 await expect(page.locator(".matches button")).toHaveCount(2)
 await page.screenshot({path:"build/25bc/filtre.png",fullPage:true})
 await page.setViewportSize({width:390,height:844})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
 // Pe mobil lista, cu filtrele ei, stă pliată.
 await unfold(page)
 await page.getByRole("combobox",{name:"Dificultate",exact:true}).selectOption("hard")
 await expect(page.getByText("Niciun rezultat")).toBeVisible()
})

test("migrarea catalogului complet păstrează evaluarea poziției active", async ({page}) => {
  let nextId = 1
  const decks = samples.map(pack => ({
    id: nextId++, title: pack.title, sample: true,
    cards: pack.cards.filter(e => previous.has(e.id)).map(e => ({
      ...previous.get(e.id)!, id: nextId++, language: "cpp", history: [],
    })),
  }))
  const card = decks[0].cards[1]
  expect(card.question).toBe(previous.get("constructor")!.question)
  const step = {id: card.id, viewed: 100, difficulty: card.difficulty, topics: card.tags}
  const run = {steps:[step], order:[card.id], ratings:[], elapsed:20, topic:"", revealed:false, limit:5}
  const data = {version:1, nextId, decks, web:{last:1, runs:{1:run}}}
  await page.addInitScript(s => localStorage.setItem("stacklab.example.v1", s), JSON.stringify(data))
  await page.goto("./")
  await expect(page.locator(".dial strong")).toHaveText("340")
  const migrated = await archive(page)
  expect(migrated.decks.map((d: {cards: unknown[]}) => d.cards.length)).toEqual([90,25,40,55,35,45,50])
  expect(migrated.decks.flatMap((d: {cards: {exercise:string}[]}) => d.cards.map(c=>c.exercise)).sort())
    .toEqual(exercises.map(e=>e.id).sort())
  expect(migrated.web.runs[1].steps[0]).toMatchObject({...step, exercise:"constructor", version:1, event:expect.any(String)})
  await page.reload()
  await page.locator(".launch").click()
  await page.getByRole("radio").first().check()
  await page.getByRole("button",{name:/Verifică răspunsul/}).click()
  expect((await archive(page)).web.runs[1].steps[0].submission.assisted).toBe(false)
})

test("colecția salvată cu 139 de carduri păstrează selecția și editările personale", async ({page}) => {
  let nextId = 1
  const decks = samples.map(pack => ({
    id: nextId++, title: pack.title, sample: true,
    cards: pack.cards.filter(e => !["constructor","alias"].includes(e.id)).map(e => ({
      ...material({...e,...curriculum5.get(e.id),...beforeReview.get(e.id)}), ...earlierText.get(e.id), id: nextId++, history: [], bookmarked:true,
    })),
  }))
  const personal = decks[0].cards.find(c => c.exercise === "litri")!
  personal.question = "Întrebarea mea"
  const data = {version:1, nextId, decks, web:{curriculum:1,last:1,runs:{}}}
  await page.addInitScript(s => localStorage.setItem("stacklab.example.v1", s), JSON.stringify(data))
  await page.goto("./")
  for (let i=0; i<2; i++) {
    if (i) await page.reload()
    await expect(page.locator(".dial strong")).toHaveText("338")
    const saved = await archive(page)
    const cards = saved.decks.flatMap((d: typeof decks[number]) => d.cards)
    expect(cards.filter((c:{id:number})=>c.id<nextId).map((c:{id:number})=>c.id)).toEqual(decks.flatMap(d=>d.cards.map(c=>c.id)))
    expect(cards.find((c:{id:number})=>c.id===personal.id)).toMatchObject({
      question:personal.question, explanation:personal.explanation, bookmarked:true,
    })
    for (const e of exercises.filter(e=>earlierText.has(e.id) && e.id!=="litri")) {
      expect(cards.find((c:{exercise:string})=>c.exercise===e.id)).toMatchObject({...material(e),bookmarked:true})
    }
  }
})

test("catalogul inițial cu 139 primește și cele două exerciții omise, o singură dată", async ({ page }) => {
  let nextId = 1
  const decks = samples.map(pack => {
    const list = pack.cards.filter(e => !["interval-inchis", "if-vid", "punct"].includes(e.id))
    const index = list.findIndex(e => e.id === "ramuri")
    if (index >= 0) list.splice(index, 0, exercises.find(e => e.id === "punct")!)
    return {
      id: nextId++, title: pack.title, sample: true,
      cards: list.map(e => {
        const { exercise, version, ...fields } = material({...e,...curriculum5.get(e.id),...beforeReview.get(e.id)})
        const old = earlierText.get(e.id)
        return {
          ...fields, ...(old ?? {exercise, version}), id: nextId++, history: [], bookmarked: true,
        }
      }),
    }
  })
  const personal = decks[0].cards[0]
  personal.explanation = "Explicația mea"
  const data = {version:1, nextId, decks, web:{curriculum:1,last:1,runs:{}}}
  await page.addInitScript(s => localStorage.setItem("stacklab.example.v1", s), JSON.stringify(data))
  await page.goto("./")
  await expect(page.locator(".dial strong")).toHaveText("340")
  const saved = await archive(page)
  expect(saved.decks[0].cards.slice(84,86).map((c:{exercise:string})=>c.exercise))
    .toEqual(["interval-inchis", "if-vid"])
  expect(saved.decks[0].cards[0]).toMatchObject(personal)
  expect(saved.decks[0].cards[0].exercise).toBeUndefined()
  for (const e of exercises.filter(e=>earlierText.has(e.id) && e.id!=="litri")) {
    expect(saved.decks.flatMap((d: {cards:unknown[]})=>d.cards).find((c:{exercise:string})=>c.exercise===e.id))
      .toMatchObject({...material(e),bookmarked:true})
  }
  await page.reload()
  expect(await archive(page)).toEqual(saved)

  // O ștergere păstrează contorul nextId, inclusiv în salvările vechi.
  saved.web.curriculum = 1
  saved.decks[0].cards.splice(85,1)
  await button(page,"Bibliotecă").click()
  await page.locator('input[type="file"]').setInputFiles({
    name:"selectie.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(saved)),
  })
  await button(page,"Importă JSON").click()
  await expect(page.locator(".sync")).toHaveText("Salvat local")
  await page.reload()
  await expect(page.locator(".dial strong")).toHaveText("339")
})

test("revizia 2.5D.2 păstrează colecția, selecția și istoricul la reîncărcare", async ({page}) => {
  let nextId = 1
  const decks = samples.map(pack => ({
    id: nextId++, title: pack.title, sample: true,
    cards: pack.cards.map(item => ({
      ...material({...item,...curriculum5.get(item.id), ...beforeReview.get(item.id)}), id: nextId++,
      history: [{rating:"Good", at:1200}], bookmarked:true,
    })),
  }))
  const first = decks[0]
  first.title = "Fundamentele mele"
  const active = first.cards.find(c => c.exercise === "constanta")!
  expect(active.answer).toBe("Limita este constantă.")
  const step = {id:active.id, exercise:active.exercise, version:1, event:"draft", viewed:100,
    draft:active.answer, topics:active.tags, difficulty:active.difficulty}
  const run = {steps:[step], order:[active.id], ratings:[], elapsed:20, topic:"", revealed:false, limit:1}
  const records = [{elapsed:10, steps:[{...step,event:"first",completed:110,
    submission:{answer:active.answer,at:105,result:"correct",assisted:false}}]}]
  const data = {version:1,nextId,decks,web:{curriculum:2,last:1,runs:{1:run},records}}
  await page.addInitScript(async input => {
    const req = indexedDB.open("stacklab",1)
    req.onupgradeneeded = () => req.result.createObjectStore("collection")
      .put({data:JSON.stringify(input),revision:1},"current")
    req.onsuccess = () => req.result.close()
  },data)
  await page.goto("./")
  await expect(page.locator(".dial strong")).toHaveText("340")
  const saved = await archive(page)
  expect(saved.web).toEqual({...data.web,curriculum:6})
  expect(saved.nextId).toBe(nextId+202)
  for(const [i,d] of decks.entries()){
    expect(saved.decks[i].title).toBe(d.title)
    expect(saved.decks[i].cards.slice(0,d.cards.length)).toEqual(d.cards.map((c,j)=>({...c,...material(samples[i].cards[j])})))
  }
  await page.reload()
  expect(await archive(page)).toEqual(saved)
  await page.locator(".launch").click()
  await expect(page.locator(".front h2")).toHaveText(active.question)
  await expect(page.getByRole("radio",{checked:true})).toHaveCount(1)
  await page.getByRole("button",{name:/Verifică răspunsul/}).click()
  await expect(page.locator(".verdict")).toContainText("Corect")
  await expect(page.locator(".reverse h2")).toHaveText(active.answer)
})

test("revizia nu reface ștergerile și nu înlocuiește textele personale", async ({page}) => {
  const original = exercises.find(e=>e.id==="distincte")!
  const old = material({...original,...beforeReview.get(original.id)})
  const {exercise,version,...personal} = old
  const cards = [
    {...old,id:2,explanation:"Explicația mea",history:[]},
    {...personal,id:4,history:[]},
    {...personal,id:5,question:"Întrebarea mea",answer:"Răspunsul meu",history:[]},
  ]
  const data = {version:1,nextId:6,decks:[{id:1,title:"Iteratori și algoritmi",sample:true,cards}],
    web:{curriculum:2,last:1,runs:{}}}
  await page.addInitScript(s=>localStorage.setItem("stacklab.example.v1",s),JSON.stringify(data))
  await page.goto("./")
  await expect(page.locator(".dial strong")).toHaveText("138")
  const saved = await archive(page)
  expect(saved.decks[0].cards.slice(0,3)).toEqual(cards.map(({id,...c})=>({...c,id,bookmarked:false,
    exercise:undefined,version:undefined})))
  await page.reload()
  expect(await archive(page)).toEqual(saved)
})

test("pilotul editorial păstrează istoricul, răspunsul în curs și editările personale", async ({page}) => {
  const items = exercises.filter(e => beforePilot.has(e.id))
  expect(items).toHaveLength(24)
  const cards = items.map((item, i) => ({
    ...material({...item,...curriculum5.get(item.id)}), ...beforePilot.get(item.id), id:i+2,
    history:[{rating:"Good", at:1200}], bookmarked:true,
  }))
  const active = cards.find(c => c.exercise === "amortizat")!
  const personal = {...active, id:26, explanation:"Exemplul meu"}
  const step = {id:active.id, exercise:active.exercise, version:1, event:"draft", viewed:100,
    draft:active.answer, topics:active.tags, difficulty:active.difficulty}
  const run = {steps:[step], order:[active.id], ratings:[], elapsed:20, topic:"", revealed:false, limit:1}
  const data = {version:1,nextId:27,decks:[{id:1,title:"Pilot",sample:true,cards:[...cards,personal]}],
    web:{curriculum:3,last:1,runs:{1:run}, records:[]}}
  await page.addInitScript(s=>localStorage.setItem("stacklab.example.v1",s),JSON.stringify(data))
  await page.goto("./")
  const saved = await archive(page)
  expect(saved.decks[0].cards.slice(0,24)).toEqual(cards.map((c,i)=>({...c,...material(items[i])})))
  expect(saved.decks[0].cards[24]).toMatchObject({explanation:personal.explanation, question:personal.question})
  expect(saved.web).toEqual({...data.web,curriculum:6})
  await page.reload()
  expect(await archive(page)).toEqual(saved)
  await page.locator(".launch").click()
  await expect(page.getByRole("radio",{checked:true})).toHaveCount(1)
})

test("3.0B.2A actualizează o colecție de 141 din IndexedDB o singură dată", async ({page}) => {
  let nextId = 1
  const decks = samples.map(pack => ({
    id: nextId++, title: pack.title, sample:true, tags:pack.tags,
    cards:pack.cards.map(item => ({
      ...material(item), ...(item.id==="amortizat" ? pilotAmortizat : {}),
      id:nextId++, history:[{rating:"Good",at:1200}], bookmarked:true,
    })),
  }))
  decks[0].title = "Bazele mele"
  const first = decks[0].cards[0]
  const personal = {...first, exercise:undefined, version:undefined, question:"Întrebarea mea despre clase"}
  Object.assign(first,personal)
  const active = decks[3].cards.find(c=>c.exercise==="amortizat")!
  const step = {id:active.id,exercise:active.exercise,version:1,event:"pilot",viewed:100,
    draft:"O(1)",topics:active.tags,difficulty:active.difficulty}
  const run = {steps:[step],order:[active.id],ratings:[],elapsed:20,topic:"",revealed:false,limit:1}
  const records = [{elapsed:10,steps:[{...step,event:"old",completed:110,
    submission:{answer:"O(1)",at:105,result:"correct",assisted:false}}]}]
  const web = {curriculum:3,last:decks[3].id,runs:{[decks[3].id]:run},records}
  await page.addInitScript(input=>{
    const req=indexedDB.open("stacklab",1)
    req.onupgradeneeded=()=>req.result.createObjectStore("collection").put({data:JSON.stringify(input),revision:1},"current")
    req.onsuccess=()=>req.result.close()
  },{version:1,nextId,decks,web})
  await page.goto("./")
  await expect(page.locator(".dial strong")).toHaveText("340")
  const saved = await archive(page)
  expect(saved.web).toEqual({...web,curriculum:6})
  expect(saved.decks[0].title).toBe(decks[0].title)
  expect(saved.decks[0].cards[0]).toEqual(personal)
  expect(saved.decks[3].cards.find((c:typeof active)=>c.id===active.id)).toEqual({
    ...active,...material(exercises.find(e=>e.id==="amortizat")!),
  })
  expect(saved.decks.slice(4).map((d:{cards:{exercise:string}[]})=>d.cards.map(c=>c.exercise)))
    .toEqual(current.slice(4).map(d=>d.cards.map(e=>e.id)))
  await page.reload()
  expect(await archive(page)).toEqual(saved)
  await page.locator(".launch").click()
  await expect(page.getByRole("radio",{checked:true})).toHaveCount(1)
})

test("3.0B.2A respectă ștergerile după migrare și nu dublează sursele existente", async ({page})=>{
  const card = {...material(expansion[0].cards[0]),id:2,history:[]}
  const data = {version:1,nextId:3,decks:[{id:1,title:"Pregătire",sample:true,cards:[card]}],
    web:{curriculum:3,last:1,runs:{}}}
  await page.addInitScript(s=>localStorage.setItem("stacklab.example.v1",s),JSON.stringify(data))
  await page.goto("./")
  await expect(page.locator(".dial strong")).toHaveText("130")
  await button(page,"Bibliotecă").click()
  await openDeck(page,"Pregătire")
  await expect(page.locator(".cardLine")).toHaveCount(35)
  await button(page,"Șterge cardul 2").click()
  await page.getByRole("dialog").getByRole("button",{name:"Șterge",exact:true}).click()
  await expect(page.locator(".cardLine")).toHaveCount(34)
  await expect(page.locator(".sync")).toHaveText("Salvat local")
  await page.reload()
  await expect(page.locator(".dial strong")).toHaveText("129")
  expect((await archive(page)).decks[0].cards.some((c:typeof card)=>c.exercise===card.exercise)).toBe(false)
})

test("3.0B.3 migrează 201 → 340 o singură dată și păstrează sesiunea și istoricul", async ({page})=>{
  let nextId=1
  const decks=[...samples,...expansion].map(pack=>({
    id:nextId++,title:pack.title,tags:pack.tags,sample:true,
    cards:pack.cards.map(e=>({...material(e),id:nextId++,history:[{rating:"Good",at:1200}],bookmarked:true}))
  }))
  expect(nextId).toBe(209)
  decks[6].title="C++ în profunzime"
  decks[6].tags=["Semestrul II"]
  const active=decks[6].cards[0]
  const step={id:active.id,exercise:active.exercise,version:1,event:"activ",viewed:200,
    draft:active.answer,topics:active.tags,difficulty:active.difficulty}
  const run={steps:[step],order:[active.id],ratings:[],elapsed:20,topic:"",revealed:false,limit:1}
  const records=[{elapsed:10,steps:[{...step,event:"trecut",viewed:100,completed:110,
    submission:{answer:active.answer,at:105,result:"correct",assisted:false}}]}]
  const web={curriculum:4,last:decks[6].id,runs:{[decks[6].id]:run},records}
  await page.addInitScript(input=>{
    const req=indexedDB.open("stacklab",1)
    req.onupgradeneeded=()=>req.result.createObjectStore("collection").put({data:JSON.stringify(input),revision:1},"current")
    req.onsuccess=()=>req.result.close()
  },{version:1,nextId,decks,web})
  await page.goto("./")
  await expect(page.locator(".dial strong")).toHaveText("340")
  const saved=await archive(page)
  expect(saved.nextId).toBe(nextId+139)
  expect(saved.web).toEqual({...web,curriculum:6})
  expect(saved.decks).toHaveLength(7)
  for(const [i,d] of decks.entries()){
    const updated=saved.decks[i]
    expect({...updated,cards:updated.cards.slice(0,d.cards.length)}).toMatchObject(d)
    expect(updated.cards.map((c:{exercise:string})=>c.exercise)).toEqual(current[i].cards.map(e=>e.id))
  }
  await page.reload()
  expect(await archive(page)).toEqual(saved)
  await page.locator(".launch").click()
  await expect(page.getByLabel("Răspunsul tău")).toHaveValue(active.answer)
})

test("3.0B.3 respectă pachetele eliminate și ID-urile deja importate",async({page})=>{
  const cards=[samples[1].cards[0],current[1].added[0]].map((e,i)=>({
    ...material(e),id:i+2,history:[],
  }))
  const data={version:1,nextId:4,decks:[{id:1,title:"Doar STL",sample:true,cards}],
    web:{curriculum:4,last:1,runs:{}}}
  await page.addInitScript(s=>localStorage.setItem("stacklab.example.v1",s),JSON.stringify(data))
  await page.goto("./")
  await expect(page.locator(".dial strong")).toHaveText("16")
  const saved=await archive(page)
  expect(saved.decks).toHaveLength(1)
  expect(saved.decks[0].cards.map((c:{exercise:string})=>c.exercise)).toEqual([
    cards[0].exercise,...current[1].added.map(e=>e.id),
  ])
  await page.reload()
  expect(await archive(page)).toEqual(saved)
})

test("3.0C.1 migrează 300 → 340 o singură dată, inclusiv grila activă cu textul anterior",async({page})=>{
  let nextId=1
  const decks=current.map(pack=>({
    id:nextId++,title:pack.title,tags:pack.tags,sample:true,
    cards:pack.cards.filter(e=>!pack.newest.some(x=>x.id===e.id)).map(e=>({
      ...material({...e,...curriculum5.get(e.id)}),id:nextId++,history:[{rating:"Good",at:1200}],bookmarked:true
    }))
  }))
  expect(nextId).toBe(308)
  const deck=decks[3]
  deck.title="Analiza mea"
  const active=deck.cards.find(c=>c.exercise==="limita")!
  const personal=decks[0].cards[0]
  personal.explanation="Nota mea"
  const step={id:active.id,exercise:active.exercise,version:1,event:"activ",viewed:200,
    draft:active.answer,topics:active.tags,difficulty:active.difficulty}
  const run={steps:[step],order:[active.id],ratings:[],elapsed:20,topic:"",revealed:false,limit:1}
  const records=[{elapsed:10,steps:[{...step,event:"trecut",viewed:100,completed:110,
    submission:{answer:active.answer,at:105,result:"correct",assisted:false}}]}]
  const web={curriculum:5,last:deck.id,runs:{[deck.id]:run},records}
  await page.addInitScript(input=>{
    const req=indexedDB.open("stacklab",1)
    req.onupgradeneeded=()=>req.result.createObjectStore("collection").put({data:JSON.stringify(input),revision:1},"current")
    req.onsuccess=()=>req.result.close()
  },{version:1,nextId,decks,web})
  await page.goto("./")
  await expect(page.locator(".dial strong")).toHaveText("340")
  const saved=await archive(page)
  expect(saved.nextId).toBe(nextId+40)
  expect(saved.web).toEqual({...web,curriculum:6})
  expect(saved.decks[3].title).toBe(deck.title)
  for(const [i,d] of decks.entries()){
    const updated=saved.decks[i].cards
    expect(updated).toHaveLength(current[i].cards.length)
    for(const [j,c] of d.cards.entries()){
      if(c===personal){
        expect(updated[j].explanation).toBe(personal.explanation)
        expect(updated[j].exercise).toBeUndefined()
      }else expect(updated[j]).toEqual({...c,...material(current[i].cards[j])})
    }
  }
  expect(saved.decks[3].cards.slice(15).map((c:typeof active)=>c.exercise)).toEqual(current[3].newest.map(e=>e.id))
  await page.reload()
  expect(await archive(page)).toEqual(saved)
  await page.locator(".launch").click()
  await expect(page.getByRole("radio",{checked:true})).toHaveCount(1)
  await page.getByRole("button",{name:/Verifică răspunsul/}).click()
  await expect(page.locator(".verdict")).toContainText("Corect")
})
