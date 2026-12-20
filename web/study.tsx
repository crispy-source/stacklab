import { useEffect, useRef, useState } from "react"
import { ArrowLeft, RotateCcw, RotateCw, Save, Pause, Clock3, ArrowRight } from "lucide-react"
import hljs from "highlight.js/lib/core"
import cpp from "highlight.js/lib/languages/cpp"
import python from "highlight.js/lib/languages/python"
import javascript from "highlight.js/lib/languages/javascript"
import typescript from "highlight.js/lib/languages/typescript"
import java from "highlight.js/lib/languages/java"
import rust from "highlight.js/lib/languages/rust"
import "highlight.js/styles/github-dark.css"
import { useLab, number, date, message, count } from "./context"
import { blank, labels, ratings, splitTags, type Rating, type Draft, type Card } from "./model"
import { Figure } from "./art"

const langs = {
  cpp: "C++",
  python: "Python",
  javascript: "JavaScript",
  typescript: "TypeScript",
  java: "Java",
  rust: "Rust",
  text: "Text simplu",
}
for (const [id, language] of Object.entries({ cpp, python, javascript, typescript, java, rust }))
  hljs.registerLanguage(id, language)

function Answer({ card }: { card: Draft }) {
  return (
    <>
      <h2>{card.answer || "Răspunsul va apărea aici."}</h2>
      {card.explanation && <p>{card.explanation}</p>}
      {card.code && (
        <pre tabIndex={0}>
          {hljs.getLanguage(card.language) ? (
            <code
              dangerouslySetInnerHTML={{
                __html: hljs.highlight(card.code, { language: card.language }).value,
              }}
            />
          ) : (
            <code>{card.code}</code>
          )}
        </pre>
      )}
    </>
  )
}
function Faces({ card, reverse, id }: { card: Draft; reverse: boolean; id?: number }) {
  return (
    <div className={"faces" + (reverse ? " flipped" : "")}>
      {[false, true].map((back) => (
        <div
          key={String(back)}
          className={"face " + (back ? "reverse" : "front")}
          inert={back !== reverse}
        >
          <div className="line">
            <span className="eyebrow">{back ? "Răspuns" : "Întrebare"}</span>
            <span className="mono">{id ? "#" + String(id).padStart(4, "0") : "PREVIZUALIZARE"}</span>
          </div>
          <div className="faceBody">
            {back ? <Answer card={card} /> : <h2>{card.question || "Întrebarea va apărea aici."}</h2>}
          </div>
          <div className="tags">
            {card.tags.map((t, i) => (
              <span key={i}>{t}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
function duration(n: number) {
  return n < 86400 ? n / 60 + " min" : n === 86400 ? "1 zi" : n / 86400 + " zile"
}

export function Study() {
  const { lab, deck, go, start, notify } = useLab()
  const d = deck!
  const run = lab.runs[d.id]
  const [results, setResults] = useState<Rating[]>([])
  const [away, leave] = useState<{ card: Card; intervals: Record<Rating, number> }>()
  const [lastDue, due] = useState(0)
  const lock = useRef(false)
  const timer = useRef(0)
  const card = away?.card ?? d.cards.find((c) => c.id === run?.order.at(-1))
  const revealed = !!away || !!run?.revealed
  const previous = card?.history.at(-1)
  const intervals = away?.intervals ?? (card ? lab.engine.call("intervals", {}) : undefined)
  const total = (run?.ratings.length ?? 0) + (run?.order.length ?? 0)
  const region = useRef<HTMLDivElement>(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!away) {
      region.current?.focus({ preventScroll: true })
      if (!revealed) window.scrollTo(0, 0)
    }
  }, [card?.id, revealed])
  function reveal() {
    if (!lock.current && !revealed && run) lab.reveal(d)
  }
  function rate(r: Rating) {
    if (!revealed || lock.current || !card || !intervals) return
    lock.current = true
    try {
      const completed = lab.rate(d, card, r)
      if (!completed) {
        lock.current = false
        return
      }
      due(card.due)
      if (!completed.order.length) setResults([...completed.ratings])
      leave({ card, intervals })
      timer.current = window.setTimeout(
        () => {
          leave(undefined)
          lock.current = false
        },
        matchMedia("(prefers-reduced-motion: reduce)").matches ? 10 : 230,
      )
    } catch (e) {
      lock.current = false
      notify(message(e))
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.querySelector("dialog[open]"))
        return
      if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        reveal()
      }
      if (/^[1-4]$/.test(e.key)) rate(ratings[Number(e.key) - 1])
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  })
  if (!card)
    return (
      <div className="summary panel" role="status">
        <Figure done />
        <div className="eyebrow">{d.title}</div>
        <h1>Sesiune încheiată</h1>
        <p>Ai evaluat {count(results.length)}.</p>
        <div className="results">
          {ratings.map((r) => (
            <div key={r}>
              <b>{results.filter((x) => x === r).length}</b>
              {labels[r]}
            </div>
          ))}
        </div>
        <p>Următoarea repetare pentru ultimul card este pe {date(lastDue)}.</p>
        <div className="actions">
          <button onClick={() => start(d, true)}>
            <RotateCcw />
            Repetă acum
          </button>
          <button className="primary" onClick={() => go("home")}>
            Observator
            <ArrowRight />
          </button>
        </div>
      </div>
    )
  return (
    <section className="study">
      <div className="line">
        <h1>{d.title}</h1>
        <button onClick={() => go("home")}>
          <Pause />
          Pauză
        </button>
      </div>
      <div className="sessionProgress">
        <progress
          value={total - (run?.order.length ?? 0)}
          max={total || 1}
          aria-label="Carduri evaluate"
        />
        {number(away ? (run?.ratings.length ?? results.length) : (run?.ratings.length ?? 0) + 1)} /{" "}
        {number(total || results.length)}
      </div>
      <div
        className={"object" + (away ? " away" : "")}
        key={card.id}
        tabIndex={-1}
        ref={region}
        aria-live="polite"
        onClick={() => {
          if (!window.getSelection()?.toString()) reveal()
        }}
      >
        <Faces card={card} reverse={revealed} id={card.id} />
      </div>
      <div className="previous">
        <Clock3 />
        {previous
          ? "Ultima evaluare · " + labels[previous.rating] + " · " + date(previous.at)
          : "Prima întâlnire cu acest card"}
      </div>
      {!revealed ? (
        <button className="primary reveal" onClick={reveal}>
          <RotateCw />
          Arată răspunsul <kbd>Spațiu</kbd>
        </button>
      ) : (
        <div className="rates">
          {ratings.map((r, i) => (
            <button key={r} disabled={!!away} onClick={() => rate(r)}>
              <kbd>{i + 1}</kbd>
              {labels[r]}
              <small>{duration(intervals![r])}</small>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

export function Editor() {
  const { lab, deck, card, go, notify } = useLab()
  const [selected, select] = useState(deck!.id)
  const [data, set] = useState<Draft>(card ?? blank())
  const [tagInput, tags] = useState(data.tags.join(", "))
  const [back, flip] = useState(false)
  const [error, warn] = useState("")
  const d = lab.deck(selected)
  function change(field: keyof Draft, s: string) {
    set({ ...data, [field]: s })
    if (field !== "language") flip(field !== "question")
  }
  return (
    <>
      <button className="link back" onClick={() => go("deck", d)}>
        <ArrowLeft />
        {d.title}
      </button>
      <div className="line pageHeading">
        <h1>{card ? "Editează cardul" : "Card nou"}</h1>
        <button form="edit" className="primary">
          <Save />
          Salvează cardul
        </button>
      </div>
      <div className="editGrid">
        <form
          id="edit"
          className="editor"
          onSubmit={(e) => {
            e.preventDefault()
            try {
              lab.write(d, data, card)
              lab.save()
              go("deck", d, card ?? d.cards.at(-1))
              notify(card ? "Card actualizat" : "Card adăugat")
            } catch (e) {
              warn(message(e))
            }
          }}
        >
          <label>
            Pachet
            <select disabled={!!card} value={selected} onChange={(e) => select(Number(e.target.value))}>
              {lab.decks.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Întrebare
            <textarea
              required
              rows={2}
              value={data.question}
              onChange={(e) => change("question", e.target.value)}
            />
          </label>
          <label>
            Răspuns
            <textarea
              required
              rows={2}
              value={data.answer}
              onChange={(e) => change("answer", e.target.value)}
            />
          </label>
          <label>
            Explicație (opțional)
            <textarea
              rows={2}
              value={data.explanation}
              onChange={(e) => change("explanation", e.target.value)}
            />
          </label>
          <label>
            Limbaj
            <select value={data.language} onChange={(e) => change("language", e.target.value)}>
              {Object.entries(langs).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            Cod (opțional)
            <textarea
              spellCheck={false}
              rows={3}
              className="code"
              value={data.code}
              onChange={(e) => change("code", e.target.value)}
            />
          </label>
          <label>
            Etichete, separate prin virgulă
            <input
              value={tagInput}
              onChange={(e) => {
                tags(e.target.value)
                set({ ...data, tags: splitTags(e.target.value) })
              }}
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <div className="actions">
            <button className="primary">
              <Save />
              Salvează
            </button>
            <button type="button" onClick={() => go("deck", d)}>
              Anulează
            </button>
          </div>
        </form>
        <section className="preview">
          <div className="line">
            <h2>Previzualizare</h2>
            <button onClick={() => flip(!back)}>
              <RotateCw />
              {back ? "Întrebare" : "Răspuns"}
            </button>
          </div>
          <div className="object">
            <Faces card={data} reverse={back} id={card?.id} />
          </div>
        </section>
      </div>
    </>
  )
}
