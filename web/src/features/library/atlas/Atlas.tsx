// Biblioteca în vederea Atlas (pilot, activ numai cu ?atlas).
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type RefObject } from "react"
import {
  ChevronDown,
  Download,
  Ellipsis,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
} from "lucide-react"
import { useLab } from "../../../context"
import { Welcome } from "../../../components/collection"
import { Provenance } from "../../../components/source"
import type { Deck } from "../../../services/model"
import { details, Filter, useCollection, useImport, useRemoveSamples } from "../collection"
import { badgeOf, chapterOf, pieceCards, viewOf, type Family, type Piece } from "./pieces"
import { Stage } from "./Stage"
import { Body, Head } from "./Inspector"
import { cards } from "./text"
import { useMedia } from "./media"
import { demonstration } from "./memory/demo"
import { soundFor, type SoundName } from "./memory/sound"
import { SoundControl, useSound } from "./memory/SoundControl"
import { useDemos } from "./memory/useDemos"
import { simulation, useSims } from "./sims/Sim"
import "./atlas.css"
import { Overview } from "./Overview"
import { libraryView } from "../../../components/library-view"
import "./fx.css"
import "./far.css"

// Se încarcă numai cu ?atlas&debug.
const Debug = lazy(() => import("./Debug"))
const debug = new URLSearchParams(location.search).has("debug")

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

// Același prag ca în atlas.css.
const narrowQuery = "(max-width: 900px)"

// Sunetul fiecărei familii: la selectarea unei piese și la un pas din demonstrația ei.
const voices: Record<Family["id"], [select: SoundName, step: SoundName]> = {
  core: ["chip", "chipStep"],
  memory: ["select", "access"],
  logic: ["sap", "sapStep"],
  nexus: ["star", "starStep"],
}

// Aceleași valori ca --ease din atlas.css, ca scena și camera să se miște împreună.
const glide = { duration: 520, easing: "cubic-bezier(0.2, 0.7, 0.22, 1)" }

// Deschiderea inspecției schimbă coloanele, deci și locul scenei. Cadrul pornește din dreptunghiul afișat la clic (FLIP);
// imaginea, contururile, ancorele, liniile și etichetele sunt în el, deci rămân lipite.
function useFlight(root: RefObject<HTMLDivElement | null>, shown: "closed" | "open" | "bare", quiet: boolean) {
  const from = useRef<DOMRect>(undefined)
  const flight = useRef<Animation>(undefined)
  const arrival = useRef<Animation>(undefined)
  const was = useRef(shown)
  const [, land] = useState(0)
  const frame = () => root.current?.querySelector(".atlas-frame")

  // Se cheamă înaintea fiecărei schimbări de pachet sau de componentă.
  const hold = () => {
    from.current = frame()?.getBoundingClientRect()
  }
  useLayoutEffect(() => {
    const start = from.current
    from.current = undefined
    const flying = !!flight.current
    const moved = was.current !== shown
    was.current = shown
    if (!start || !(moved || flying)) return
    flight.current?.cancel()
    flight.current = undefined
    const target = frame()
    if (!target || quiet) return
    // Panoul apare după ce scena i-a eliberat locul; până atunci nu acoperă etichetele și nu le ia clicurile.
    if (moved && shown === "open")
      arrival.current = root.current!.querySelector(".atlas-panel")?.animate(
        [
          { opacity: 0, pointerEvents: "none" },
          { opacity: 0, pointerEvents: "none", offset: 0.6 },
          { opacity: 0, pointerEvents: "auto", offset: 0.6 },
          { opacity: 1, pointerEvents: "auto" },
        ],
        { duration: glide.duration },
      )
    const end = target.getBoundingClientRect()
    const [x, y, k] = [start.left - end.left, start.top - end.top, start.width / end.width]
    if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5 && Math.abs(k - 1) < 0.001) return
    const animation = target.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(${k})`, "--flip": k },
        { transform: "translate(0px, 0px) scale(1)", "--flip": 1 },
      ],
      glide,
    )
    flight.current = animation
    animation.onfinish = () => {
      flight.current = undefined
      land((n) => n + 1)
    }
  })
  useLayoutEffect(() => {
    if (!quiet) return
    flight.current?.finish()
    arrival.current?.finish()
  }, [quiet])
  useEffect(
    () => () => {
      flight.current?.cancel()
      arrival.current?.cancel()
    },
    [],
  )
  return { hold, flying: () => !!flight.current }
}

const packs = (n: number) => (n === 1 ? "1 pachet" : n + " pachete")

export default function Atlas() {
  const { lab, go, start, modal, download, removeDeck } = useLab()
  const collection = useCollection()
  const transfer = useImport()
  const removeSamples = useRemoveSamples()
  const motion = useMotion()
  const [picked, pick] = useState(remembered)
  const [piece, inspect] = useState<Piece>()
  const [unfolded, unfold] = useState(false)
  // Numai artefactul apropiat, fără panou și fără figurile demonstrației.
  const [bare, strip] = useState(false)
  const [link, connect] = useState("")
  const root = useRef<HTMLDivElement>(null)
  // La intrarea în Bibliotecă se văd toate artefactele; alegerea unui pachet apropie camera.
  const [far, set] = useState(libraryView.far)
  const retreat = (value: boolean) => set((libraryView.far = value))
  const zooming = useRef(false)
  const [, settle] = useState(0)
  const approach = useRef<DOMRect>(undefined)
  const origin = useRef("")

  const { list, narrowed } = collection
  const deck = list.find((d) => d.id === picked) ?? list[0] ?? lab.decks.find((d) => d.id === picked) ?? lab.decks[0]
  const view = deck && viewOf(deck)
  const open = piece && view?.pieces.includes(piece) ? piece : undefined
  const numbered = [...lab.decks].sort((a, b) => a.id - b.id)
  const number = (d: Deck) => String(numbered.indexOf(d) + 1).padStart(2, "0")

  const opened = !!open
  // Fără capitole demonstrative nu există ansamblu.
  const overview = far && !open && lab.decks.some((d) => !!chapterOf(d))
  const was = useRef(false)
  // Derularea și focusul au loc înainte ca zborul să măsoare poziția finală.
  useLayoutEffect(() => {
    if (opened) {
      root.current?.querySelector<HTMLElement>(".atlas-back")?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    } else if (was.current) {
      const find = (selector: string) => root.current?.querySelector<HTMLElement>(selector)
      const fold = find(".atlas-current")
      const row = fold?.offsetParent ? fold : find('.atlas-row[aria-current="true"]')
      ;(find(`[data-piece="${origin.current}"]`) ?? row)?.focus()
    }
    was.current = opened
  }, [opened])
  const flight = useFlight(root, !opened ? "closed" : bare ? "bare" : "open", motion.quiet || motion.hidden)
  const sound = useSound()
  const demos = useDemos(opened, (step) => sound.play(soundFor(step)))
  const sims = useSims(opened, () => view && sound.play(voices[view.family.id][1]))
  const narrow = useMedia(narrowQuery)
  const demo = open && (demonstration(open.id, demos, motion.quiet || motion.hidden) ?? simulation(open.id, sims))

  function near(d: Deck, from?: DOMRect) {
    approach.current = from
    remembered = d.id
    pick(d.id)
    // Un pachet ascuns de căutare sau de filtre nu ar putea rămâne ales.
    if (!list.includes(d)) collection.reset()
    retreat(false)
    unfold(false)
  }
  // Apropierea pornește din locul și mărimea artefactului ales în ansamblu.
  useLayoutEffect(() => {
    const start = approach.current
    const target = root.current?.querySelector<HTMLElement>(".atlas-frame")
    approach.current = undefined
    if (!start || !target || motion.quiet) return
    zooming.current = true
    const end = target.getBoundingClientRect()
    const scale = start.width / end.width
    const zoom = target.animate(
      [
        { transformOrigin: "0 0", transform: `translate(${start.left - end.left}px, ${start.top - end.top}px) scale(${scale})`, opacity: 0.4 },
        { transformOrigin: "0 0", transform: "none", opacity: 1 },
      ],
      { ...glide, duration: 700 },
    )
    // Linia din cuprins se măsoară abia după ce artefactul a ajuns la locul lui.
    connect("")
    const done = () => {
      zooming.current = false
      settle((n) => n + 1)
    }
    zoom.onfinish = done
    zoom.oncancel = done
  }, [far])

  function select(p: Piece) {
    // Reselectarea piesei active aduce doar panoul înapoi, dacă era ascuns.
    if (p === open && !bare) return
    if (p === open) {
      flight.hold()
      return strip(false)
    }
    strip(false)
    if (view) sound.play(voices[view.family.id][0])
    flight.hold()
    if (!open) origin.current = p.id
    unfold(false)
    inspect(p)
  }
  // Clic pe fundal în inspecție: rămâne apropierea, dispar panoul și figurile.
  function background(e: MouseEvent) {
    const control = "button, a, input, select, label, summary, details, [data-zone], .atlas-slot, .atlas-panel, .atlas-demo-panel"
    if (!opened || bare || (e.target as Element).closest(control)) return
    flight.hold()
    strip(true)
  }
  function close() {
    flight.hold()
    strip(false)
    inspect(undefined)
    unfold(false)
  }
  // Alt pachet, ales în inspecție: se deschide prima lui componentă; fără artefact, revine vederea generală.
  function jump(d: Deck, row: HTMLElement) {
    // Al doilea clic pe pachetul deschis îl închide: camera se depărtează și revine biblioteca.
    if (d === deck) return close()
    flight.hold()
    const fold = root.current?.querySelector<HTMLElement>(".atlas-current")
    unfold(false)
    strip(false)
    // Pe mobil lista se pliază, deci focusul trece pe butonul ei.
    if (fold?.offsetParent) {
      fold.focus()
      window.scrollTo(0, 0)
    } else row.focus({ preventScroll: true }) // Safari nu focalizează butonul la clic.
    const first = viewOf(d)?.pieces[0]
    remembered = d.id
    pick(d.id)
    // Un pachet ascuns de căutare sau de filtre nu ar putea rămâne ales.
    if (!list.includes(d)) collection.reset()
    origin.current = first?.id ?? ""
    inspect(first)
  }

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
    // Cât zboară scena nu există un capăt stabil; la aterizare componenta se redesenează și linia revine.
    if (overview || opened || zooming.current || flight.flying() || !box || !row || !square || !view) return connect("")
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

  const chapter = (d: Deck) => !!chapterOf(d)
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
  const moving = motion.reduced ? "Mișcare redusă de sistem" : motion.quiet ? "Pornește mișcarea" : "Oprește mișcarea"

  return (
    <div
      ref={root}
      onClick={background}
      className={
        "atlas" + (overview ? " far" : "") + (open ? " inspecting" : "") + (open && bare ? " bare" : "") + (motion.quiet ? " quiet" : "") + (motion.hidden ? " paused" : "")
      }
      style={{ "--accent": view?.family.accent ?? "#bef264" } as CSSProperties}
    >
      {/* Fără pachete nu există buton de pliere, deci importul și exportul rămân la vedere. */}
      {/* În inspecție cuprinsul devine banda îngustă de pachete; pe mobil, aceeași listă pliabilă. */}
      <section
        className={"atlas-side" + (open ? " compact" : "") + (unfolded || !deck ? " unfolded" : "")}
        aria-label="Cuprins"
      >
        {!open && (
          <h1>
            <button className="atlas-home" title="Toate artefactele" onClick={() => retreat(true)}>
              Bibliotecă
            </button>
          </h1>
        )}
        {!open && (
          <p className="atlas-totals" aria-live="polite">
            {collection.narrowed
              ? `${list.length} din ${packs(lab.decks.length)} · ${cards(list.reduce((n, d) => n + collection.found(d).length, 0))}`
              : `${packs(lab.decks.length)} · ${cards(total)}`}
          </p>
        )}
        {deck && (
          <button className="atlas-current" aria-expanded={unfolded} onClick={() => unfold(!unfolded)}>
            <span>{number(deck)}</span>
            {deck.title}
            <ChevronDown />
          </button>
        )}
        {open ? (
          <div className="atlas-index">
            <ol>
              {numbered.map((d) => {
                const own = badgeOf(d)
                return (
                  <li key={d.id}>
                    <button
                      className="atlas-row"
                      aria-current={d === deck}
                      aria-label={d.title}
                      title={d.title}
                      style={own && ({ "--family": own.accent } as CSSProperties)}
                      onClick={(e) => jump(d, e.currentTarget)}
                    >
                      {own && <img src={own.thumb} alt="" />}
                      {own && <span className="atlas-family" data-family={own.title} />}
                      <span className="atlas-short">{own ? own.short : d.title}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        ) : (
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
                    <button className="atlas-reset" disabled={!collection.dirty} onClick={collection.clear}>
                      <RotateCcw className="lucide" />
                      Resetează tot
                    </button>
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
                    <h2 data-count={String(decks.length).padStart(2, "0")}>{title}</h2>
                    <ol>
                      {decks.map((d) => {
                        const own = badgeOf(d)
                        return (
                        <li key={d.id}>
                          <button
                            className={"atlas-row" + (own ? " chapter" : "")}
                            style={own && ({ "--family": own.accent } as CSSProperties)}
                            aria-current={!overview && d === deck}
                            onClick={() => {
                              if (overview) return near(d)
                              remembered = d.id
                              flight.hold()
                              pick(d.id)
                              unfold(false)
                            }}
                          >
                            {own && <img src={own.thumb} alt="" />}
                            <span className="atlas-order">{number(d)}</span>
                            <span className="atlas-title">
                              {own && <span className="atlas-family" data-family={own.title} aria-hidden="true" />}
                              {d.title}
                            </span>
                            <span className="atlas-total">{d.cards.length}</span>
                          </button>
                          {narrowed && (
                            <details className="matches">
                              <summary>
                                Vezi rezultatele · {collection.found(d).length}
                              </summary>
                              {collection.found(d).map((c) => (
                                <div key={c.id}>
                                  <button onClick={() => go("editor", d, c)}>{c.question}</button>
                                  <Provenance source={details(c).source} />
                                </div>
                              ))}
                            </details>
                          )}
                        </li>
                        )
                      })}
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
        )}
      </section>
      {deck ? (
        <section className="atlas-stage" aria-label={"Artefactul pachetului " + deck.title}>
          {view && !overview && <SoundControl sound={sound} />}
          {view && (
            <button
              className="atlas-motion"
              aria-label={moving}
              title={moving}
              aria-disabled={motion.reduced}
              onClick={motion.toggle}
            >
              {motion.quiet ? <Play className="lucide" /> : <Pause className="lucide" />}
            </button>
          )}
          {overview ? (
            <Overview decks={list} open={near} />
          ) : view ? (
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
              chips={sims.read("clase").state}
              still={motion.quiet || motion.hidden}
              select={select}
              demo={demo}
            >
              {narrow && demo?.panel}
            </Stage>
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
          {!open && !overview && (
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
                {lab.decks.some((d) => !!chapterOf(d)) && (
                  <button className="link" onClick={() => retreat(true)}>
                    Toate artefactele
                  </button>
                )}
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
      {open && view && deck && (
        // Alt pachet începe cu panoul derulat sus.
        <div key={deck.id} className="atlas-panel">
          <Head family={view.family} pieces={view.pieces} piece={open} select={select} close={close} />
          <Body key={open.id} deck={deck} piece={open}>
            {!narrow && demo?.panel}
          </Body>
        </div>
      )}
      {!open && (
        <svg className="atlas-link" aria-hidden="true">
          <path d={link} />
        </svg>
      )}
      {debug && (
        <Suspense>
          <Debug />
        </Suspense>
      )}
    </div>
  )
}
