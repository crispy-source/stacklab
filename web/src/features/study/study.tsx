import { useEffect, useRef, useState } from "react"
import { RotateCcw, RotateCw, Pause, Clock3, ArrowRight } from "lucide-react"
import { Faces } from "../../components/faces"
import { useLab, number, date, message, count } from "../../context"
import { labels, ratings, type Rating, type Card } from "../../services/model"
import { Figure } from "../../components/art"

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
