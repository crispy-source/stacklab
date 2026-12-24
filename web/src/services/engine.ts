import type { NativeEngine } from "./stacklab.mjs"

type Card = { question: string; answer: string }
type Filter = { deck: number; dueBy?: number }
type Session = { remaining: number; id?: number; question?: string; answer?: string }
export type Rating = "Again" | "Hard" | "Good" | "Easy"
type Api = {
  order: [Record<string, never>, number[]]
  restore: [{ deck: number; order: number[]; revealed: boolean }, Session]
  intervals: [Record<string, never>, Record<Rating, number>]
  renameDeck: [{ deck: number; title: string }, null]
  removeDeck: [{ deck: number }, null]
  addDeck: [{ title: string }, number]
  add: [Card & { deck: number }, number]
  edit: [Card & { id: number }, null]
  remove: [{ id: number }, null]
  search: [Filter & { text?: string }, (Card & { id: number; due: number; reviews: number })[]]
  start: [Filter & { seed: number }, Session]
  reveal: [Record<string, never>, Session & { answer: string }]
  rate: [{ rating: Rating; at: number }, Session & { nextDue: number }]
  stop: [Record<string, never>, null]
  export: [Record<string, never>, string]
  import: [{ data: string }, null]
}

export class Engine {
  constructor(private readonly native: NativeEngine) {}

  call<K extends keyof Api>(op: K, args: Api[K][0]): Api[K][1] {
    const reply = JSON.parse(this.native.call(JSON.stringify({ ...args, op })))
    if (!reply.ok) throw new Error(reply.error)
    return reply.value
  }

  dispose() {
    this.native.delete()
  }
}

export async function connect() {
  try {
    const url = import.meta.env.BASE_URL + "stacklab.mjs"
    const { default: createModule }: typeof import("./stacklab.mjs") = await import(/* @vite-ignore */ url)
    const module = await createModule()
    return new Engine(new module.Engine())
  } catch (cause) {
    throw new Error("Modulul C++ WebAssembly nu a putut fi inițializat.", { cause })
  }
}
