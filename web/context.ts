import { createContext, useContext } from "react"
import { type Lab, type Deck, type Card } from "./model"

export const pages = {
  home: "Observator",
  library: "Bibliotecă",
  study: "Studiu",
  editor: "Editor",
  terminal: "Terminal",
  deck: "Pachet",
}
export type Page = keyof typeof pages
export type Overlay =
  | { type: "deck"; deck?: Deck }
  | { type: "search" | "help" }
  | { type: "confirm"; title: string; body: string; action: string; run: () => void }
export type Controller = {
  lab: Lab
  deck?: Deck
  card?: Card
  go: (page: Page, d?: Deck, c?: Card) => void
  start: (d: Deck, all?: boolean) => void
  modal: (item?: Overlay) => void
  notify: (message: string) => void
  removeDeck: (d: Deck) => void
  download: () => void
}
export const Context = createContext<Controller>(null!)
export const useLab = () => useContext(Context)
export const number = (n: number) => String(n).padStart(2, "0")
export const count = (n: number) => (n === 1 ? "1 card" : n + " carduri")
export function date(t: number) {
  return new Date(t * 1000).toLocaleString("ro-RO", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}
export const message = (e: unknown) => (e instanceof Error ? e.message : "Acțiune eșuată.")
