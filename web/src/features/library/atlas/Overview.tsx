// Biblioteca văzută de departe: toate artefactele odată. Alegerea unuia apropie camera de el.
import type { CSSProperties } from "react"
import type { Deck } from "../../../services/model"
import { badgeOf, chapterOf } from "./pieces"
import { cards } from "./text"

export function Overview({ decks, open }: { decks: Deck[]; open: (deck: Deck, from: DOMRect) => void }) {
  const chapters = decks.flatMap((d) => {
    const own = chapterOf(d)
    return own ? [{ deck: d, family: own.family }] : []
  })
  const others = decks.flatMap((d) => {
    const badge = !chapterOf(d) && badgeOf(d)
    return badge ? [{ deck: d, badge }] : []
  })
  return (
    <div className="atlas-far">
      <ul className="atlas-worlds" aria-label="Artefacte">
        {chapters.map(({ deck, family }) => (
          <li key={deck.id}>
            <button
              className={"atlas-world world-" + family.id}
              style={{ "--family": family.accent } as CSSProperties}
              onClick={(e) => open(deck, e.currentTarget.querySelector(".atlas-globe")!.getBoundingClientRect())}
            >
              <span className="atlas-globe" aria-hidden="true">
                {/* MEMORY nu are imagine întreagă: straturile, suprapuse de jos în sus. */}
                {(family.layers ? [...family.pieces].reverse().map((p) => family.layers![p.id]) : [family.image!]).map(
                  (src) => (
                    <img key={src} src={src} alt="" draggable={false} />
                  ),
                )}
              </span>
              <strong>{family.title}</strong>
              <span>
                {deck.title} · {cards(deck.cards.length)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!!others.length && (
        <ul className="atlas-moons" aria-label="Colecții">
          {others.map(({ deck, badge }) => (
            <li key={deck.id}>
              <button
                style={{ "--family": badge.accent } as CSSProperties}
                onClick={(e) => open(deck, e.currentTarget.getBoundingClientRect())}
              >
                <img src={badge.thumb} alt="" />
                <strong>{badge.title}</strong>
                <span>{cards(deck.cards.length)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
