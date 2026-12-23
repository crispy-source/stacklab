import { message } from "./message"
export type { Rating } from "./engine"
import { connect, type Engine, type Rating } from "./engine"
import { openStorage } from "../storage/storage"
import {
  checkLog,
  choose,
  completed,
  difficulty,
  eligible,
  restoreRun,
  visit,
  type Difficulty,
  type Log,
  type Preferences,
  type Run,
  type Visit,
} from "./session"
import {basePacks,catalog,expansion,material,samples} from "../../../content/samples"
import {curriculum5} from "../../../content/curriculum5"
import {beforePilot, beforeReview, forSelection, pilotAmortizat} from "../../../content/revision"
import {earlierText, previous} from "../../../content/previous"
import {accepts, type Exercise} from "../../../content/exercise"

export type Details = {
  difficulty: Difficulty
  exercise?:string
  version?:number
  bookmarked?: boolean
  tags: string[]
  explanation: string
  code: string
  language: string
}
export type Draft = Details & { question: string; answer: string }
export type Card = Draft & { id: number; due: number; history: { rating: Rating; at: number }[] }
export type Deck = {
  id: number
  title: string
  sample: boolean
  color: number
  tags: string[]
  cards: Card[]
}

export function assessmentFor(card: Draft, step?: Visit) {
  const item = card.exercise && catalog.get(card.exercise)
  return item && item.validation !== "none" && step?.exercise === item.id && step.version === item.version
    ? forSelection(item, step.submission?.answer ?? step.draft) : undefined
}

export function completeAnswer(item: Exercise, value = "") {
  if (!value.trim() || value.length > 160) return false
  if (item.options) return item.options.includes(value)
  return item.validation !== "integer" || /^[+-]?\d+$/.test(value.trim())
}

type Archive = {
  version: 1
  nextId: number
  decks: Deck[]
  web?: { curriculum?:number; records?: Log[]; runs: Record<number, Run>; last: number }
}
export const ratings: Rating[] = ["Again", "Hard", "Good", "Easy"]
export const splitTags = (input: string) => [
  ...new Set(
    input
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  ),
]
export const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
export const blank = (): Draft => ({
  difficulty: "medium",
  question: "",
  answer: "",
  code: "",
  language: "cpp",
  explanation: "",
  tags: [],
})
function titleOf(s: string) {
  if (!s.trim()) throw new Error("Completează titlul.")
  return s.trim()
}

function tags(x: unknown): string[] {
  if (x === undefined) return []
  if (!Array.isArray(x) || !x.every((t) => typeof t === "string")) throw new Error("Etichete invalide.")
  return x
}
function optional(x: unknown) {
  if (x === undefined) return ""
  if (typeof x !== "string") throw new Error("Conținut suplimentar invalid.")
  return x
}

// Prima migrare a adăugat „punct” între „maxim” și „ramuri”.
// ID-urile sunt monotone. O ștergere lasă un gol, chiar după adăugări ulterioare.
function earlyFundamentals(doc: Archive) {
  if (doc.web?.curriculum !== 1) return
  const allocated = doc.decks.reduce((n, d) => n + 1 + d.cards.length, 0)
  if (allocated !== doc.nextId - 1) return
  return doc.decks.find(d => {
    if (!d.sample || d.title !== "Fundamente C++") return false
    const start = d.cards.find(c => c.exercise === "egalitate")?.id
    const sequence = ["egalitate", "sau", "negatie", "prag", "maxim", "punct", "ramuri"]
    return start !== undefined && sequence.every((key, i) =>
      d.cards.some(c => c.id === start + i && c.exercise === key))
  })
}

export class Lab {
  decks: Deck[] = []
  runs: Record<number, Run> = {}
  records: Log[] = []
  last = 0
  status = "Salvat local"
  error = ""
  refresh = () => {}
  // Semnal tranzitoriu pentru prima afișare, exclus din arhivă.
  newVisit?: Visit
  beforeClose?: () => void
  private pending = 0
  constructor(
    readonly engine: Engine,
    private storage: Awaited<ReturnType<typeof openStorage>>,
  ) {}

  deck(id: number) {
    const d = this.decks.find((d) => d.id === id)
    if (!d) throw new Error("Pachet inexistent.")
    return d
  }
  save() {
    this.pending++
    this.status = "Se salvează…"
    this.refresh()
    return this.storage
      .save(this.serialize())
      .then(() => {
        if (--this.pending === 0) this.status = "Salvat local"
        this.refresh()
      })
      .catch((e) => {
        this.error = "Salvare eșuată. Descarcă o copie JSON. " + message(e)
        this.refresh()
      })
  }
  serialize() {
    const source: Archive = JSON.parse(this.engine.call("export", {}))
    const decks = this.decks.map((d) => ({ ...d, cards: d.cards.map(({ due, ...c }) => c) }))
    return JSON.stringify({
      ...source,
      decks,
      web: { curriculum:6,records: this.records, last: this.last, runs: this.runs },
    })
  }
  load(data: string) {
    // Dacă eșuează validarea metadatelor, restaurăm și motorul anterior.
    const backup = this.engine.call("export", {})
    try {
      this.engine.call("import", { data })
      const doc: Archive = JSON.parse(data)
      const runs: Record<number, Run> = {}
      const early = earlyFundamentals(doc)
      const review = (doc.web?.curriculum ?? 0) < 3
      let updatedText = false
      const decks = doc.decks.map((d, i) => {
        const due = new Map(this.engine.call("search", { deck: d.id }).map((c) => [c.id, c.due]))
        const cards = d.cards.map((c) => {
          // Actualizăm doar exemplarele originale. O editare din editor elimină ID-ul.
          const matchesOriginal = (item: Exercise) => {
            const pilot = beforePilot.get(item.id)
            const old = beforeReview.get(item.id)
            const first = earlierText.get(item.id)
            if (item.version !== 1) return false
            const change = curriculum5.get(item.id)
            const last = { ...item, ...change }
            const prior = { ...last, ...old }
            const sameText = (source: Pick<Exercise, "question" | "explanation">) =>
              c.question === source.question && c.explanation === source.explanation
            const matchesLast = change && (change.question || change.explanation || change.answer || change.difficulty) &&
              c.exercise === item.id && c.answer === last.answer &&
              sameText(last) && c.difficulty === last.difficulty
            const matchesPilot = c.exercise === item.id && c.answer === last.answer &&
              ((pilot && sameText(pilot)) || (item.id === "amortizat" && sameText(pilotAmortizat)))
            const matchesReview = review && c.answer === prior.answer &&
              ((old && c.exercise === item.id && sameText(prior)) || (first && sameText({ ...prior, ...first })))
            return (matchesLast || ((matchesPilot || matchesReview) && c.difficulty === last.difficulty)) &&
              c.code === item.code &&
              c.language === "cpp" && JSON.stringify(c.tags) === JSON.stringify(material(item).tags)
          }
          let e = c.exercise ? catalog.get(c.exercise) : undefined
          // Doar cele șapte formulări pierdute în salvările intermediare pot fi recuperate fără ID.
          if (early && d.sample && c.exercise === undefined && c.version === undefined) {
            e = samples.find(s => s.title === d.title)?.cards.find(item =>
              earlierText.has(item.id) && matchesOriginal(item))
          }
          if (d.sample && e && (c.version === e.version || c.exercise === undefined) &&
              matchesOriginal(e)) {
            this.engine.call("edit", { id:c.id, question:e.question, answer:e.answer })
            Object.assign(c, material(e))
            updatedText = true
          }
          const canonical = e && e.version === c.version && e.answer === c.answer &&
            e.code === c.code && e.difficulty === c.difficulty &&
            e.question === c.question && e.explanation === c.explanation
          const topics=tags(c.tags)
          return {
            exercise:canonical?c.exercise:undefined,version:canonical?c.version:undefined,
            difficulty: c.difficulty===undefined?"medium":difficulty(c.difficulty),
            bookmarked: c.bookmarked === true,
            id: c.id,
            question: c.question,
            answer: c.answer,
            history: c.history,
            due: due.get(c.id)!,
            tags: topics,
            code: optional(c.code),
            language: optional(c.language) || "cpp",
            explanation: optional(c.explanation),
          }
        })
        const r = doc.web?.runs?.[d.id]
        if (r) {
          if (
            !Array.isArray(r.ratings) ||
            !r.ratings.every((t) => ratings.includes(t)) ||
            !r.order?.length
          )
            throw new Error("Sesiune invalidă.")
          this.engine.call("restore", { deck: d.id, order: r.order, revealed: r.revealed })
          runs[d.id] = restoreRun(r, cards)
        }
        return {
          id: d.id,
          title: d.title,
          sample: d.sample === true,
          tags: tags(d.tags),
          cards,
          color: [0, 1, 2, 3].includes(d.color) ? d.color : i % 4,
        }
      })
      const records = doc.web?.records ?? []
      records.forEach(checkLog)
      const migrate=doc.web?.curriculum===undefined
      if (early) {
        const deck = decks.find(d => d.id === early.id)!
        for (const key of ["interval-inchis", "if-vid"]) {
          const item = catalog.get(key)!
          if (!deck.cards.some(c => c.exercise === key || c.question === item.question))
            this.addExercise(deck, key)
        }
      }
      if(migrate){
       for(const d of decks){
        const pack=basePacks.find(s=>s.title===d.title)
        if(!d.sample||!pack)continue
        // Fixăm selecția veche înainte de redenumirea temelor.
        const active=runs[d.id]
        if(active?.topic){
          active.subset=eligible(d,active).map(c=>c.id)
          active.topic=""
        }
        for(const e of pack.cards){
         const old=previous.get(e.id)
         if(!old){
          if(!d.cards.some(c=>c.exercise===e.id||c.question===e.question))this.addExercise(d,e.id)
          continue
         }
         const candidate=d.cards.find(c=>c.question===old.question&&c.answer===old.answer&&c.explanation===old.explanation&&c.code===old.code&&c.language==="cpp")
         if(!candidate)continue
         const original=doc.decks.find(x=>x.id===d.id)!.cards.find(x=>x.id===candidate.id)!
         const expected=original.difficulty===undefined?old.tags.slice(0,1):old.tags
         if((original.difficulty!==undefined&&original.difficulty!==old.difficulty)||JSON.stringify(candidate.tags)!==JSON.stringify(expected))continue
         this.engine.call("edit",{id:candidate.id,question:e.question,answer:e.answer})
         Object.assign(candidate,material(e))
         // Numai poziția curentă poate primi un răspuns după migrare.
         const step = active?.steps.at(-1)
         if (step?.id === candidate.id && !step.exercise && !step.submission && e.validation !== "none") {
           step.exercise = e.id
           step.version = e.version
           step.event ??= crypto.randomUUID()
           if (active.revealed) step.revealed ??= step.viewed
         }
        }
       }
      }
      // Nu reintroducem pachetele demonstrative eliminate sau cardurile șterse după actualizare.
      const expand = (doc.web?.curriculum ?? 0) < 6 && decks.some(d => d.sample)
      if (expand) {
        const existing = new Set(decks.flatMap(d => d.cards.map(c => c.exercise)))
        for (const pack of samples) {
          const introduce = (doc.web?.curriculum ?? 0) < 4 && expansion.some(p => p.title === pack.title)
          const ids = new Set(pack.cards.map(e => e.id))
          const deck = decks.find(d => d.sample && d.cards.some(c => c.exercise && ids.has(c.exercise)))
            ?? decks.find(d => d.sample && d.title === pack.title)
            ?? (introduce ? this.appendDeck(decks, pack.title, pack.tags, true) : undefined)
          if (!deck) continue
          const additions = (doc.web?.curriculum ?? 0) < 5 ? [...pack.added, ...pack.newest] : pack.newest
          for (const item of introduce ? pack.cards : additions) {
            if (!existing.has(item.id) && !deck.cards.some(c => c.question === item.question))
              this.addExercise(deck, item.id)
          }
        }
      }
      this.records = records
      this.decks = decks
      this.runs = runs
      this.last = decks.find((d) => d.id === doc.web?.last)?.id ?? decks[0]?.id ?? 0
      return expand || review || updatedText
    } catch (e) {
      this.engine.call("import", { data: backup })
      throw e
    } finally {
      this.engine.call("stop", {})
    }
  }
  private appendDeck(decks: Deck[], title: string, tags: string[], sample: boolean) {
    const id = this.engine.call("addDeck", { title: titleOf(title) })
    const deck: Deck = { id, title: title.trim(), tags: [...tags], sample, color: decks.length % 4, cards: [] }
    decks.push(deck)
    return deck
  }
  create(title: string, tags: string[], sample = false) {
    const deck = this.appendDeck(this.decks, title, tags, sample)
    if (!this.last) this.last = deck.id
    return deck
  }
  rename(d: Deck, title: string, tags: string[]) {
    this.engine.call("renameDeck", { deck: d.id, title: titleOf(title) })
    Object.assign(d, { title: title.trim(), tags })
  }
  removeDeck(d: Deck) {
    this.engine.call("removeDeck", { deck: d.id })
    this.decks = this.decks.filter((x) => x.id !== d.id)
    this.archive(d)
    if (this.last === d.id) this.last = this.decks[0]?.id ?? 0
  }
  write(d: Deck, input: Draft, card?: Card) {
    const { question, answer, code, language, explanation, tags } = input
    const values = { difficulty: input.difficulty, question, answer, code, language, explanation, tags }
    if (!question.trim() || !answer.trim()) throw new Error("Întrebarea și răspunsul sunt obligatorii.")
    if (card) {
      this.engine.call("edit", { id: card.id, question, answer })
      if(card.exercise && (Object.entries(values).some(([k,v])=>JSON.stringify(card[k as keyof Draft])!==JSON.stringify(v)))){
        delete card.exercise
        delete card.version
      }
      Object.assign(card, values)
      const r = this.runs[d.id]
      if (r?.order.at(-1) === card.id) {
        r.revealed = false
        Object.assign(r.steps.at(-1)!, { difficulty: card.difficulty, topics: [...card.tags] })
      }
    } else {
      const id = this.engine.call("add", { deck: d.id, question, answer })
      d.cards.push({ ...values, id, due: 0, history: [] })
    }
  }
  remove(d: Deck, id: number) {
    this.engine.call("remove", { id })
    d.cards = d.cards.filter((c) => c.id !== id)
    const r = this.runs[d.id]
    if (r) {
      if (r.review && r.steps[r.review.index].id === id) delete r.review
      if (r.order.at(-1) === id) {
        const previous = r.steps.slice(0, -1)
        const replacement = choose(eligible(d, r), "mixed", previous)
        if (replacement) {
          this.records.push({steps:r.steps.slice(-1),elapsed:0})
          r.steps = [...previous, visit(replacement)]
          r.order = [replacement.id]
          r.revealed = false
        } else this.archive(d)
        return
      }
      r.order = r.order.filter((v) => v !== id)
      if (!r.order.length) delete this.runs[d.id]
    }
  }
  archive(d: Deck) {
    const r = this.runs[d.id]
    if (!r) return
    this.records.push({ steps: r.steps, elapsed: r.elapsed })
    delete this.runs[d.id]
  }
  begin(d: Deck, p: Preferences, subset?: number[]) {
    const card = choose(eligible(d, { topic: p.topic, subset }), p.initial, [])
    if (!card) throw new Error("Nu există carduri pentru aceste filtre.")
    const order = [card.id]
    this.engine.call("restore", { deck: d.id, order, revealed: false })
    this.archive(d)
    this.runs[d.id] = {
      order,
      steps: [visit(card)],
      elapsed: 0,
      limit: p.limit,
      topic: p.topic,
      subset,
      ratings: [],
      revealed: false,
    }
    this.newVisit = this.runs[d.id].steps[0]
    this.last = d.id
    this.save()
  }
  resume(d: Deck) {
    const r = this.runs[d.id]
    this.engine.call("restore", { deck: d.id, order: r.order, revealed: r.revealed })
    this.last = d.id
    this.save()
  }
  flip(d: Deck) {
    const r = this.runs[d.id]
    if (r.revealed) this.engine.call("restore", { deck: d.id, order: r.order, revealed: false })
    else {
      this.engine.call("reveal", {})
      r.steps.at(-1)!.revealed ??= Date.now()
    }
    r.revealed = !r.revealed
    this.save()
  }
  advance(d: Deck, expected: number, level?: Difficulty) {
    const r = this.runs[d.id]
    if (!r || !r.revealed || completed(r) !== expected) return
    const step = r.steps.at(-1)!
    if (step.completed !== undefined) return
    const last = r.limit && expected + 1 === r.limit
    if (level && !last) {
      const next = choose(eligible(d, r), level, r.steps)
      if (!next) return
      const order = [next.id]
      this.engine.call("restore", { deck: d.id, order, revealed: false })
      r.order = order
      r.revealed = false
      this.newVisit = visit(next)
      r.steps.push(this.newVisit)
    } else {
      this.engine.call("stop", {})
      this.archive(d)
    }
    step.completed = Date.now()
    this.save()
    return r
  }
  submitAndFlip(d: Deck, step: Visit) {
    const r = this.runs[d.id]
    if (!r || r.review || r.revealed || r.steps.at(-1) !== step || step.submission) return false
    const card = d.cards.find(c => c.id === step.id)
    const item = card && assessmentFor(card, step)
    const answer = step.draft ?? ""
    if (!item || !completeAnswer(item, answer)) return false

    // Jurnalul și fața vizibilă se salvează împreună, după confirmarea motorului.
    this.engine.call("reveal", {})
    const at = Date.now()
    step.submission = {
      answer, at, assisted: step.revealed !== undefined,
      result: accepts(item, answer) ? "correct" : "incorrect",
    }
    step.revealed ??= at
    r.revealed = true
    this.save()
    return true
  }
  private addExercise(d:Deck,key:string){
    const values=material(catalog.get(key)!)
    const id=this.engine.call("add",{deck:d.id,question:values.question,answer:values.answer})
    d.cards.push({...values,id,due:0,history:[]})
  }
  seed(){
    for(const s of samples){
      const d=this.create(s.title,s.tags,true)
      for(const e of s.cards)this.addExercise(d,e.id)
    }
  }
}

export async function initialize() {
  const engine = await connect()
  try {
    const storage = await openStorage()
    const lab = new Lab(engine, storage)
    if (storage.initial !== undefined) {
      const migrated=lab.load(storage.initial)
      if (migrated||storage.retry) await lab.save()
    } else {
      const legacy = localStorage.getItem("stacklab.example.v1")
      if (legacy !== null) lab.load(legacy)
      if(legacy===null||(!JSON.parse(legacy).web&&!lab.decks.some(d=>d.sample)))lab.seed()
      await lab.save()
    }
    window.addEventListener("pagehide", (e) => {
      if (!e.persisted) {
        lab.beforeClose?.()
        storage.close()
        engine.dispose()
      }
    })
    return lab
  } catch (e) {
    engine.dispose()
    throw e
  }
}
