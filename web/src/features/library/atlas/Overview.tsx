// Biblioteca văzută de departe: toate artefactele odată. Alegerea unuia apropie camera de el.
import { useEffect, type CSSProperties } from "react"
import type { Deck } from "../../../services/model"
import { badgeOf, chapterOf, families } from "./pieces"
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
  // Ilustrațiile mari vin în fundal, după cele mici, ca apropierea să le găsească gata.
  useEffect(() => {
    const wait = setTimeout(() => {
      for (const src of families.flatMap((f) => (f.layers ? Object.values(f.layers) : [f.image!]))) {
        const image = new Image()
        image.fetchPriority = "low"
        image.src = src
      }
    }, 300)
    return () => clearTimeout(wait)
  }, [])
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
                <img src={family.far} alt="" draggable={false} />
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
