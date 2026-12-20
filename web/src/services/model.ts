import { message } from "./message"
export type { Rating } from "./engine"
import { connect, type Engine, type Rating } from "./engine"
import { openStorage } from "../storage/storage"
import { samples } from "../../../content/samples"

export type Details = { tags: string[]; explanation: string; code: string; language: string }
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
export type Run = { order: number[]; revealed: boolean; ratings: Rating[] }
type Archive = {
  version: 1
  nextId: number
  decks: Deck[]
  web?: { runs: Record<number, Run>; last: number }
}
export const ratings: Rating[] = ["Again", "Hard", "Good", "Easy"]
export const labels = { Again: "Din nou", Hard: "Greu", Good: "Bine", Easy: "Ușor" }
export const now = () => Math.floor(Date.now() / 1000)
export const ready = (d: Deck) => d.cards.filter((c) => c.due <= now())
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

export class Lab {
  decks: Deck[] = []
  runs: Record<number, Run> = {}
  last = 0
  status = "Salvat local"
  error = ""
  refresh = () => {}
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
    return JSON.stringify({ ...source, decks, web: { last: this.last, runs: this.runs } })
  }
  load(data: string) {
    // Dacă eșuează validarea metadatelor, restaurăm și motorul anterior.
    const backup = this.engine.call("export", {})
    try {
      this.engine.call("import", { data })
      const doc: Archive = JSON.parse(data)
      const runs: Record<number, Run> = {}
      const decks = doc.decks.map((d, i) => {
        const due = new Map(this.engine.call("search", { deck: d.id }).map((c) => [c.id, c.due]))
        const cards = d.cards.map((c) => ({
          id: c.id,
          question: c.question,
          answer: c.answer,
          history: c.history,
          due: due.get(c.id)!,
          tags: tags(c.tags),
          code: optional(c.code),
          language: optional(c.language) || "cpp",
          explanation: optional(c.explanation),
        }))
        const r = doc.web?.runs?.[d.id]
        if (r) {
          if (
            !Array.isArray(r.ratings) ||
            !r.ratings.every((t) => ratings.includes(t)) ||
            !r.order?.length
          )
            throw new Error("Sesiune invalidă.")
          this.engine.call("restore", { deck: d.id, order: r.order, revealed: r.revealed })
          runs[d.id] = r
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
      this.decks = decks
      this.runs = runs
      this.last = decks.find((d) => d.id === doc.web?.last)?.id ?? decks[0]?.id ?? 0
    } catch (e) {
      this.engine.call("import", { data: backup })
      throw e
    } finally {
      this.engine.call("stop", {})
    }
  }
  create(title: string, tags: string[], sample = false) {
    const id = this.engine.call("addDeck", { title: titleOf(title) })
    const deck: Deck = { id, title: title.trim(), tags, sample, color: this.decks.length % 4, cards: [] }
    this.decks.push(deck)
    if (!this.last) this.last = id
    return deck
  }
  rename(d: Deck, title: string, tags: string[]) {
    this.engine.call("renameDeck", { deck: d.id, title: titleOf(title) })
    Object.assign(d, { title: title.trim(), tags })
  }
  removeDeck(d: Deck) {
    this.engine.call("removeDeck", { deck: d.id })
    this.decks = this.decks.filter((x) => x.id !== d.id)
    delete this.runs[d.id]
    if (this.last === d.id) this.last = this.decks[0]?.id ?? 0
  }
  write(d: Deck, input: Draft, card?: Card) {
    const { question, answer, code, language, explanation, tags } = input
    const values = { question, answer, code, language, explanation, tags }
    if (!question.trim() || !answer.trim()) throw new Error("Întrebarea și răspunsul sunt obligatorii.")
    if (card) {
      this.engine.call("edit", { id: card.id, question, answer })
      Object.assign(card, values)
      const r = this.runs[d.id]
      if (r?.order.at(-1) === card.id) r.revealed = false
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
      if (r.order.at(-1) === id) r.revealed = false
      r.order = r.order.filter((v) => v !== id)
      if (!r.order.length) delete this.runs[d.id]
    }
  }
  start(d: Deck, all = false) {
    const deck = d.id
    if (this.runs[deck] && !all) {
      const { order, revealed } = this.runs[deck]
      this.engine.call("restore", { deck, order, revealed })
    } else {
      const seed = crypto.getRandomValues(new Uint32Array(1))[0]
      this.engine.call("start", { deck, seed, ...(!all && ready(d).length ? { dueBy: now() } : {}) })
      const order = this.engine.call("order", {})
      if (!order.length) throw new Error("Adaugă întâi un card.")
      this.runs[deck] = { order, revealed: false, ratings: [] }
    }
    this.last = deck
    this.save()
  }
  reveal(d: Deck) {
    this.engine.call("reveal", {})
    this.runs[d.id].revealed = true
    this.save()
  }
  rate(d: Deck, card: Card, rating: Rating) {
    const r = this.runs[d.id]
    if (!r?.revealed || r.order.at(-1) !== card.id) return
    const at = now()
    const result = this.engine.call("rate", { rating, at })
    card.due = result.nextDue
    card.history.push({ at, rating })
    r.ratings.push(rating)
    r.order = this.engine.call("order", {})
    r.revealed = false
    if (!r.order.length) delete this.runs[d.id]
    this.save()
    return r
  }
  seed() {
    for (const s of samples) {
      const d = this.create(s.title, s.tags, true)
      for (const [question, answer, explanation, code] of s.cards)
        this.write(d, { ...blank(), question, answer, explanation, code: code ?? "", tags: [s.tags[0]] })
    }
  }
}

export async function initialize() {
  const engine = await connect()
  try {
    const storage = await openStorage()
    const lab = new Lab(engine, storage)
    if (storage.initial !== undefined) {
      lab.load(storage.initial)
      if (storage.retry) await lab.save()
    } else {
      const legacy = localStorage.getItem("stacklab.example.v1")
      if (legacy !== null) lab.load(legacy)
      lab.seed()
      await lab.save()
    }
    window.addEventListener("pagehide", (e) => {
      if (!e.persisted) {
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
