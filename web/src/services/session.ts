import type { Card, Deck, Rating } from "./model"

export const levels = ["easy", "medium", "hard"] as const
export type Difficulty = (typeof levels)[number]
export const names = { easy: "Ușor", medium: "Mediu", hard: "Greu", mixed: "Mixt" }
export type Preferences = {
  limit: number
  initial: Difficulty | "mixed"
  topic: string
  deck: number
  custom: boolean
}
export type Visit = {
  id: number
  difficulty: Difficulty
  topics: string[]
  event?:string
  exercise?:string
  version?:number
  draft?:string
  viewed: number
  revealed?: number
  revisited?: number
  bookmarked?: number
  completed?: number
  submission?: { assisted?:boolean; answer: string; at: number; result?: "correct" | "incorrect" }
}
export type Log = { steps: Visit[]; elapsed: number }
export type Run = Log & {
  order: number[]
  revealed: boolean
  ratings: Rating[]
  limit: number
  topic: string
  review?: { index: number; back: boolean }
  subset?: number[]
}
export const completed = (r: Run) => r.ratings.length + r.steps.length - 1
export const eligible = (d: Deck, r: Pick<Run, "topic" | "subset">) =>
  d.cards.filter((c) => (!r.topic || c.tags.includes(r.topic)) && (!r.subset || r.subset.includes(c.id)))

export function choose(pool: Card[], level: Preferences["initial"], history: Visit[]) {
  const matches = pool.filter((c) => level === "mixed" || c.difficulty === level)
  if (matches.length < 2) return matches[0]
  // Tragere la sorți între cardurile cel mai rar întâlnite, fără vecini identici.
  const seen = new Map<number, number>()
  for (const s of history) seen.set(s.id, (seen.get(s.id) ?? 0) + 1)
  const options = matches.filter((c) => c.id !== history.at(-1)?.id)
  const frequency = (c: Card) => seen.get(c.id) ?? 0
  const min = options.reduce((n, c) => Math.min(n, frequency(c)), Infinity)
  const group = options.filter((c) => frequency(c) === min)
  return group[Math.floor(Math.random() * group.length)]
}
export function visit(card: Card): Visit {
  return {event:crypto.randomUUID(),exercise:card.exercise,version:card.version, id: card.id, difficulty: card.difficulty, topics: [...card.tags], viewed: Date.now() }
}
function invalid(): never {
  throw new Error("Sesiune invalidă.")
}
export function difficulty(value: Difficulty) {
  return levels.includes(value) ? value : invalid()
}
export function checkLog(log: Log) {
  if (!Number.isFinite(log.elapsed) || log.elapsed < 0 || !Array.isArray(log.steps)) invalid()
  for (const s of log.steps) {
    if (
      !Number.isSafeInteger(s.id) ||
      !Array.isArray(s.topics) ||
      !s.topics.every((t) => typeof t === "string") ||
      !Number.isFinite(s.viewed) ||
      [s.revealed, s.revisited, s.bookmarked, s.completed].some(
        (t) => t !== undefined && !Number.isFinite(t),
      )
    )
      invalid()
    if(s.event!==undefined&&typeof s.event!=="string"||s.exercise!==undefined&&typeof s.exercise!=="string"||s.draft!==undefined&&typeof s.draft!=="string")invalid()
    if(s.submission && (typeof s.submission.answer!=="string"||!Number.isFinite(s.submission.at)||typeof s.submission.assisted!=="boolean"||!["correct","incorrect"].includes(s.submission.result??"")))invalid()
    difficulty(s.difficulty)
  }
  return log
}
export function restoreRun(r: Run, cards: Card[]) {
  const card = cards.find((c) => c.id === r.order.at(-1))
  if (!card || typeof r.revealed !== "boolean") invalid()
  if (r.steps === undefined) {
    const first = visit(card)
    if (r.revealed) first.revealed = first.viewed
    return {
      ...r,
      steps: [first],
      elapsed: 0,
      limit: r.ratings.length + r.order.length,
      topic: "",
      subset: [...r.order],
    }
  }
  checkLog(r)
  if (r.review !== undefined) {
    const { index, back } = r.review
    if (
      !Number.isSafeInteger(index) ||
      index < 0 ||
      index >= r.steps.length - 1 ||
      typeof back !== "boolean"
    )
      invalid()
    if (!cards.some((c) => c.id === r.steps[index].id)) delete r.review
  }
  if (
    typeof r.topic !== "string" ||
    !Number.isSafeInteger(r.limit) ||
    r.limit < 0 ||
    (r.limit && completed(r) >= r.limit) ||
    r.steps.at(-1)?.id !== card.id ||
    r.steps.some((s, i) => (s.completed !== undefined) !== i < r.steps.length - 1) ||
    (r.subset !== undefined && (!Array.isArray(r.subset) || !r.subset.every(Number.isSafeInteger)))
  )
    invalid()
  return r
}
