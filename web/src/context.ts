import { createContext, useContext } from "react"
import { type Lab, type Deck, type Card } from "./services/model"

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
  | { type: "help" }
  | { type: "tiers"; topic: string }
  | { type: "confirm"; title: string; body: string; action: string; run: () => void }
export type Controller = {
  lab: Lab
  deck?: Deck
  card?: Card
  go: (page: Page, d?: Deck, c?: Card, topic?: string) => void
  start: (d: Deck, all?: boolean, topic?: string) => void
  // Deschide la rezolvat exact cardul ales.
  solve: (d: Deck, c: Card) => void
  // Tema cerută de Atlas pentru pregătirea sesiunii sau pentru lista de carduri.
  topic?: string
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
export { message } from "./services/message"
