// Biblioteca în vederea Atlas (pilot, activ numai cu ?atlas).
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { ChevronDown, Download, Ellipsis, Pencil, Play, Plus, SlidersHorizontal, Trash2, Upload } from "lucide-react"
import { useLab } from "../../../context"
import { Welcome } from "../../../components/collection"
import { Provenance } from "../../../components/source"
import type { Deck } from "../../../services/model"
import { details, Filter, useCollection, useImport, useRemoveSamples } from "../collection"
import { pieceCards, sampleIndex, viewOf, type Piece } from "./pieces"
import { Stage } from "./Stage"
import { Body, Head } from "./Inspector"
import { cards } from "./text"
import "./atlas.css"

// Alegerile țin doar cât este deschisă pagina; nimic nou nu ajunge în stocare.
let remembered: number | undefined
let stopped = false

const reducedQuery = "(prefers-reduced-motion: reduce)"

function useMotion() {
  const [off, set] = useState(stopped)
  const [reduced, reduce] = useState(() => matchMedia(reducedQuery).matches)
  const [hidden, hide] = useState(document.hidden)
  useEffect(() => {
    const media = matchMedia(reducedQuery)
    const change = () => reduce(media.matches)
    const visibility = () => hide(document.hidden)
    media.addEventListener("change", change)
    document.addEventListener("visibilitychange", visibility)
    return () => {
      media.removeEventListener("change", change)
      document.removeEventListener("visibilitychange", visibility)
    }
  }, [])
  const toggle = () => {
    if (reduced) return
    stopped = !off
    set(stopped)
  }
  return { quiet: off || reduced, reduced, hidden, toggle }
}

export default function Atlas() {
  const { lab, go, start, modal, download, removeDeck } = useLab()
  const collection = useCollection()
  const transfer = useImport()
  const removeSamples = useRemoveSamples()
  const motion = useMotion()
  const [picked, pick] = useState(remembered)
  const [piece, inspect] = useState<Piece>()
  const [boosted, boost] = useState(false)
  const [unfolded, unfold] = useState(false)
  const [link, connect] = useState("")
  const root = useRef<HTMLDivElement>(null)
  const origin = useRef("")

  const { list, narrowed } = collection
  const deck = list.find((d) => d.id === picked) ?? list[0] ?? lab.decks.find((d) => d.id === picked) ?? lab.decks[0]
  const view = deck && viewOf(deck)
  const open = piece && view?.pieces.includes(piece) ? piece : undefined
  const numbered = [...lab.decks].sort((a, b) => a.id - b.id)
  const number = (d: Deck) => String(numbered.indexOf(d) + 1).padStart(2, "0")

  function select(p: Piece) {
    // Reselectarea piesei active nu schimbă nimic, nici demonstrația a/b.
    if (p === open) return
    if (!open) origin.current = p.id
    boost(false)
    inspect(p)
  }
  function close() {
    inspect(undefined)
    boost(false)
  }

  const opened = !!open
  const was = useRef(false)
  useEffect(() => {
    if (opened) {
      root.current?.querySelector<HTMLElement>(".atlas-back")?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    } else if (was.current) {
      root.current?.querySelector<HTMLElement>(`[data-piece="${origin.current}"]`)?.focus()
    }
    was.current = opened
  }, [opened])

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return
      const menu = root.current?.querySelector<HTMLDetailsElement>("details[open]")
      if (menu) {
        menu.open = false
        menu.querySelector("summary")?.focus()
      } else if (opened) close()
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  })

  // Legătura în cot dintre rândul ales și obiect.
  function measure() {
    const box = root.current
    const row = box?.querySelector('.atlas-row[aria-current="true"]')
    const square = box?.querySelector(".atlas-square")
    if (!box || !row || !square || !view) return connect("")
    const base = box.getBoundingClientRect()
    const from = row.getBoundingClientRect()
    const to = square.getBoundingClientRect()
    const x = from.right - base.left
    const y = from.top + from.height / 2 - base.top
    const end = to.left - base.left + (to.width * view.family.entry[0]) / 1254
    const level = to.top - base.top + (to.height * view.family.entry[1]) / 1254
    connect(`M${x} ${y}H${x + 14}L${x + 30} ${level}H${Math.max(x + 30, end)}`)
  }
  useLayoutEffect(measure)
  useEffect(() => {
    const observer = new ResizeObserver(() => measure())
    observer.observe(root.current!)
    return () => observer.disconnect()
  })

  const chapter = (d: Deck) => sampleIndex(d) >= 0 && sampleIndex(d) < 4
  // O sortare aleasă ordonează toată lista, deci grupele dispar.
  const groups: [string, Deck[]][] =
    collection.sort === "id"
      ? [
          ["Capitole", list.filter((d) => d.sample && chapter(d))],
          ["Colecții", list.filter((d) => d.sample && !chapter(d))],
          ["Personale", list.filter((d) => !d.sample)],
        ]
      : [["Toate pachetele", list]]
  const total = lab.decks.reduce((n, d) => n + d.cards.length, 0)

  return (
    <div
      ref={root}
      className={
        "atlas" + (open ? " inspecting" : "") + (motion.quiet ? " quiet" : "") + (motion.hidden ? " paused" : "")
      }
      style={{ "--accent": view?.family.accent ?? "#bef264" } as CSSProperties}
    >
      {/* Fără pachete nu există buton de pliere, deci importul și exportul rămân la vedere. */}
      {!open && (
        <section className={"atlas-side" + (unfolded || !deck ? " unfolded" : "")} aria-label="Cuprins">
          <h1>Bibliotecă</h1>
          <p className="atlas-totals">
            {lab.decks.length === 1 ? "1 pachet" : lab.decks.length + " pachete"} · {cards(total)}
          </p>
          {deck && (
            <button className="atlas-current" aria-expanded={unfolded} onClick={() => unfold(!unfolded)}>
              <span>{number(deck)}</span>
              {deck.title}
              <ChevronDown />
            </button>
          )}
          <div className="atlas-index">
            {transfer.input}
            {transfer.error && <p role="alert">{transfer.error}</p>}
            {!!lab.decks.length && (
              <div className="atlas-tools">
                <Filter value={collection.query} change={collection.filter} />
                <details className="atlas-filters">
                  <summary>
                    <SlidersHorizontal className="lucide" />
                    Filtre
                  </summary>
                  <div>
                    {collection.selects}
                    {collection.criteria.menu}
                  </div>
                </details>
              </div>
            )}
            {!!lab.decks.length && !list.length && (
              <div className="atlas-none">
                <p>Niciun rezultat</p>
                <button onClick={collection.reset}>Resetează filtrele</button>
              </div>
            )}
            {groups.map(
              ([title, decks]) =>
                !!decks.length && (
                  <div key={title} className="atlas-group">
                    <h2>{title}</h2>
                    <ol>
                      {decks.map((d) => (
                        <li key={d.id}>
                          <button
                            className="atlas-row"
                            aria-current={d === deck}
                            onClick={() => {
                              remembered = d.id
                              pick(d.id)
                              unfold(false)
                            }}
                          >
                            <span className="atlas-order">{number(d)}</span>
                            <span>{d.title}</span>
                            <span className="atlas-total">{d.cards.length}</span>
                          </button>
                          {narrowed && (
                            <details className="matches">
                              <summary>
                                Vezi rezultatele · {d.cards.filter(collection.matches).length}
                              </summary>
                              {d.cards.filter(collection.matches).map((c) => (
                                <div key={c.id}>
                                  <button onClick={() => go("editor", d, c)}>{c.question}</button>
                                  <Provenance source={details(c).source} />
                                </div>
                              ))}
                            </details>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                ),
            )}
            <div className="atlas-manage">
              <button className="link atlas-new" onClick={() => modal({ type: "deck" })}>
                <Plus />
                Pachet nou
              </button>
              <details>
                <summary>Mai multe</summary>
                <div>
                  <button onClick={transfer.open}>
                    <Upload className="lucide" />
                    Importă
                  </button>
                  <button onClick={download}>
                    <Download className="lucide" />
                    Exportă
                  </button>
                  {lab.decks.some((d) => d.sample) && (
                    <button onClick={removeSamples}>
                      <Trash2 className="lucide" />
                      Elimină pachetele demonstrative
                    </button>
                  )}
                </div>
              </details>
            </div>
          </div>
        </section>
      )}
      {open && view && (
        <Head family={view.family} pieces={view.pieces} piece={open} select={select} close={close} />
      )}
      {deck ? (
        <section className="atlas-stage" aria-label={"Artefactul pachetului " + deck.title}>
          {view && (
            <button className="atlas-motion" aria-disabled={motion.reduced} onClick={motion.toggle}>
              {motion.reduced ? "Mișcare redusă de sistem" : motion.quiet ? "Pornește mișcarea" : "Oprește mișcarea"}
            </button>
          )}
          {view ? (
            <Stage
              key={view.family.id}
              family={view.family}
              pieces={view.pieces}
              notes={
                view.partial
                  ? Object.fromEntries(view.pieces.map((p) => [p.id, cards(pieceCards(deck, p).length)]))
                  : undefined
              }
              selected={open}
              boosted={boosted}
              select={select}
            />
          ) : (
            <div className="atlas-neutral">
              {deck.cards.length ? (
                <ol>
                  {deck.cards.slice(0, 3).map((c) => (
                    <li key={c.id}>{c.question}</li>
                  ))}
                </ol>
              ) : (
                <p>Pachet gol. Adaugă prima întrebare pentru a începe.</p>
              )}
            </div>
          )}
          {!open && (
            <div className="atlas-legend">
              <div>
                <p className="atlas-eyebrow">
                  {view?.family.title ?? (deck.sample ? "Colecție" : "Personal")} / {number(deck)}
                </p>
                <h2>{deck.title}</h2>
                <p>{cards(deck.cards.length)}</p>
                {view?.partial && (
                  <p className="atlas-note">Ilustrația marchează doar conceptele care apar în pachet.</p>
                )}
              </div>
              <div className="atlas-actions">
                {deck.cards.length ? (
                  <button className="primary" onClick={() => start(deck)}>
                    <Play />
                    {lab.runs[deck.id] ? "Continuă sesiunea" : "Începe studiul"}
                  </button>
                ) : (
                  <button className="primary" onClick={() => go("editor", deck)}>
                    <Plus />
                    Card nou
                  </button>
                )}
                <button className="link" onClick={() => go("deck", deck)}>
                  Vezi cardurile
                </button>
                <details key={deck.id}>
                  <summary aria-label={"Acțiuni pentru " + deck.title}>
                    <Ellipsis className="lucide" />
                  </summary>
                  <div>
                    <button onClick={() => modal({ type: "deck", deck })}>
                      <Pencil className="lucide" />
                      Editează
                    </button>
                    <button onClick={() => removeDeck(deck)}>
                      <Trash2 className="lucide" />
                      Șterge
                    </button>
                  </div>
                </details>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="atlas-stage">
          <Welcome />
        </section>
      )}
      {open && deck && <Body key={open.id} deck={deck} piece={open} boosted={boosted} boost={boost} />}
      {!open && (
        <svg className="atlas-link" aria-hidden="true">
          <path d={link} />
        </svg>
      )}
    </div>
  )
}
