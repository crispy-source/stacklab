// Inspectorul de concept: explicație, micro-laborator, nivel real și exerciții.
import { useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import hljs from "highlight.js/lib/core"
import cpp from "highlight.js/lib/languages/cpp"
import "highlight.js/styles/github-dark.css"
import { useLab } from "../../../context"
import type { Deck } from "../../../services/model"
import { overview, stages } from "../../../services/knowledge"
import { topics, type Topic } from "../../../../../content/exercise"
import { conceptCards, type Family, type Piece } from "./pieces"
import { cards, exercises } from "./text"

hljs.registerLanguage("cpp", cpp)

const roman = ["I", "II", "III", "IV", "V"]

export const highlighted = (code: string) => hljs.highlight(code, { language: "cpp" }).value

export function Head({
  family,
  pieces,
  piece,
  select,
  close,
}: {
  family: Family
  pieces: Piece[]
  piece: Piece
  select: (p: Piece) => void
  close: () => void
}) {
  return (
    <section className="atlas-head">
      <button className="link atlas-back" onClick={close}>
        <ArrowLeft />
        Înapoi
      </button>
      <div className="atlas-switch" role="group" aria-label="Piese">
        {pieces.map((p) => (
          <button key={p.id} aria-pressed={p.id === piece.id} onClick={() => select(p)}>
            {p.name}
          </button>
        ))}
      </div>
      <h1>{piece.name}</h1>
      <p className="atlas-where">
        {piece.part && piece.part + " · "}
        {family.title}
      </p>
    </section>
  )
}

export function Body({
  deck,
  piece,
  children,
}: {
  deck: Deck
  piece: Piece
  // Panoul demonstrației; pe mobil stă sub artefact, nu aici.
  children?: ReactNode
}) {
  const { lab, go, start } = useLab()
  const [chosen, choose] = useState<Topic>(piece.concepts[0])
  const nodes = overview(lab).nodes
  const node = (id: Topic) => nodes.find((n) => n.id === id)!
  const current = node(chosen)
  const name = topics[chosen][0]
  const available = conceptCards(deck, chosen).length
  // Containerele și complexitatea au un singur nivel pentru toate cele trei piese.
  const shared = chosen === "containers" || chosen === "cost"
  return (
    <section className="atlas-body">
      <p className="atlas-text">{piece.text}</p>
      {children}
      {piece.concepts.length > 1 && (
        <ul className="atlas-concepts" aria-label="Concepte">
          {piece.concepts.map((id) => (
            <li key={id}>
              <button aria-pressed={id === chosen} onClick={() => choose(id)}>
                <span>{topics[id][0]}</span>
                <small>
                  Nivel {roman[node(id).highestStage]} · {cards(conceptCards(deck, id).length)}
                </small>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="atlas-level">
        <p>
          {shared ? `Nivelul conceptului ${name}, comun celor trei piese` : `Nivelul conceptului ${name}`}
        </p>
        <div
          className="atlas-scale"
          role="img"
          aria-label={`Nivel ${roman[current.highestStage]} din V: ${stages[current.highestStage]}`}
        >
          {roman.map((r, i) => (
            <span key={r} className={i <= current.highestStage ? "on" : ""}>
              {r}
            </span>
          ))}
        </div>
        <small>
          {stages[current.highestStage]}
          {current.stage !== current.highestStage && " · Competența actuală: " + stages[current.stage]}
        </small>
      </div>
      <div className="atlas-practice">
        <button className="primary" disabled={!available} onClick={() => start(deck, true, name)}>
          Exersează <ArrowRight />
        </button>
        {available > 0 && <span className="atlas-count">din {exercises(available)}</span>}
        <button className="link" disabled={!available} onClick={() => go("deck", deck, undefined, name)}>
          Vezi cardurile conceptului
        </button>
        <small>
          {available
            ? `${name}, în ${deck.title}. Lungimea sesiunii se stabilește în configurare.`
            : `Pachetul „${deck.title}” nu are carduri pentru ${name}.`}
        </small>
      </div>
    </section>
  )
}
