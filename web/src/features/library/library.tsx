import { Provenance, sourceLabel } from "../../components/source"
import { useLayoutEffect, useRef, useState } from "react"
import { ArrowLeft, Pencil, Trash2, Play, Layers3 } from "lucide-react"
import { count, useLab } from "../../context"
import { Empty, NewCard } from "../../components/collection"
import { normalize } from "../../services/model"
import { formats } from "../../../../content/exercise"
import { names } from "../../services/session"
import { details, Filter, useFilters } from "./collection"

export function DeckView() {
  const { lab, deck, card, topic, go, start, solve, modal, notify, removeDeck } = useLab()
  const d = deck!
  const rows = useRef<HTMLDivElement>(null)
  const offsets = useRef(new Map<Element, number>())
  useLayoutEffect(() => {
    if (!rows.current) return
    const next = new Map<Element, number>()
    for (const row of Array.from(rows.current.children)) {
      const top = row.getBoundingClientRect().top + window.scrollY
      const previous = offsets.current.get(row)
      if (
        previous !== undefined &&
        previous > top &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        row.animate([{ transform: "translateY(" + (previous - top) + "px)" }, { transform: "none" }], {
          duration: 240,
          easing: "ease-out",
        })
      next.set(row, top)
    }
    offsets.current = next
  }, [d.cards])
  useLayoutEffect(() => {
    rows.current?.querySelector(".updated")?.scrollIntoView({ block: "nearest" })
  }, [card])
  const [q, set] = useState("")
  const [saved, onlySaved] = useState(false)
  const criteria=useFilters(d.cards, topic)
  const list = d.cards.filter(
    (c) =>
      criteria.matches(c)&&(!saved || c.bookmarked) &&
      normalize([c.question, c.answer, c.code, c.explanation, sourceLabel(details(c).source), ...c.tags].join(" ")).includes(
        normalize(q),
      ),
  )
  return (
    <>
      <button className="link back" onClick={() => go("library")}>
        <ArrowLeft />
        Bibliotecă
      </button>
      <div className="line pageHeading">
        <h1>{d.title}</h1>
        <div className="actions">
          <button
            className="icon"
            aria-label="Editează pachetul"
            onClick={() => modal({ type: "deck", deck: d })}
          >
            <Pencil />
          </button>
          <button className="icon delete" aria-label="Șterge pachetul" onClick={() => removeDeck(d)}>
            <Trash2 />
          </button>
          <NewCard />
        </div>
      </div>
      <div className="line deckTools">
        <div className="meta">
          <Layers3 />
          {count(d.cards.length)}
          <i />
          {list.length===1?"1 afișat":list.length+" afișate"}
        </div>
        {!!d.cards.length && (
          <div className="actions">
            {lab.runs[d.id] && <button onClick={() => start(d, true)}>Sesiune nouă</button>}
            <button onClick={() => start(d)}>
              <Play />
              {lab.runs[d.id] ? "Continuă sesiunea" : "Studiază"}
            </button>
          </div>
        )}
      </div>
      {d.cards.length ? (
        <><Filter value={q} change={set} />{criteria.menu}</>
      ) : (
        <Empty>
          <h2>Pachet gol</h2>
          <p>Adaugă prima întrebare pentru a începe.</p>
        </Empty>
      )}
      {!!d.cards.length && !list.length && <p>Niciun card găsit.</p>}
      {(saved || d.cards.some((c) => c.bookmarked)) && (
        <button className="link" aria-pressed={saved} onClick={() => onlySaved(!saved)}>
          {saved ? "Toate cardurile" : "Doar cardurile salvate"}
        </button>
      )}
      <div ref={rows} className="cardList">
        {list.map((c) => (
          <div className={"line cardLine" + (card?.id === c.id ? " updated" : "")} key={c.id}>
            <div className="cardEntry">
            <button onClick={() => go("editor", d, c)}>
              <span className="mono">#{c.id}</span>
              <span>
                {c.question}
                <small>
                  {c.bookmarked ? "Salvat · " : ""}
                  {[...c.tags,formats[details(c).format],details(c).standard&&"C++"+details(c).standard].filter(Boolean).join(" · ")}
                </small>
              </span>
            </button>
            <Provenance source={details(c).source} />
            </div>
            <span className={c.difficulty==="easy"?"lime":c.difficulty==="hard"?"orange":"cyan"}>{names[c.difficulty]}</span>
            <button className="icon" aria-label={"Rezolvă cardul " + c.id} title="Rezolvă" onClick={() => solve(d, c)}>
              <Play />
            </button>
            <button
              className="icon"
              aria-label={"Editează cardul " + c.id}
              onClick={() => go("editor", d, c)}
            >
              <Pencil />
            </button>
            <button
              className="icon delete"
              aria-label={"Șterge cardul " + c.id}
              onClick={() =>
                modal({
                  type: "confirm",
                  title: "Ștergi cardul?",
                  body: c.question,
                  action: "Șterge",
                  run: () => {
                    lab.remove(d, c.id)
                    lab.save()
                    notify("Card șters")
                  },
                })
              }
            >
              <Trash2 />
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
