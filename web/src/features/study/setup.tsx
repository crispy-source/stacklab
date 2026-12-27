import { useState } from "react"
import { ArrowRight, Layers3 } from "lucide-react"
import { useLab, count, message } from "../../context"
import { eligible, levels, names, type Preferences } from "../../services/session"

const key = "stacklab.study.preferences"
function defaults(deck: number,easy:boolean): Preferences {
  const base: Preferences = { deck, limit: 5, initial: easy?"easy":"mixed", topic: "", custom: false }
  try {
    const p = JSON.parse(localStorage.getItem(key) ?? "null")
    if (
      p &&
      Number.isSafeInteger(p.limit) &&
      p.limit >= 0 &&
      p.limit <= 999 &&
      [...levels, "mixed"].includes(p.initial)
    )
      return {
        ...base,
        limit: p.limit,
        custom: !!p.custom,
        initial: p.initial,
        topic: p.deck === deck ? p.topic : "",
      }
  } catch {
    /* Preferințele sunt opționale. */
  }
  return base
}
export function Setup() {
  const { lab, deck, topic: preset, start, notify, modal } = useLab()
  const [p, set] = useState(() => {
    const base = defaults(deck!.id,deck!.sample&&deck!.cards.some(c=>c.difficulty==="easy"))
    if (!preset) return base
    // Tema venită din Atlas: dacă nivelul implicit nu există în temă, sesiunea pornește mixt.
    const pool = eligible(deck!, { topic: preset })
    const fits = base.initial === "mixed" || pool.some(c => c.difficulty === base.initial)
    return { ...base, topic: preset, initial: fits ? base.initial : "mixed" as const }
  })
  const d = lab.deck(p.deck)
  const topics = [...new Set(d.cards.flatMap((c) => c.tags))]
  const topic = topics.includes(p.topic) ? p.topic : ""
  const pool = eligible(d, { topic })
  const available = pool.some((c) => p.initial === "mixed" || c.difficulty === p.initial)
  const active = lab.runs[d.id]
  function begin() {
    try {
      lab.begin(d, { ...p, topic })
      try {
        localStorage.setItem(key, JSON.stringify({ ...p, topic }))
      } catch {
        /* Stocare indisponibilă. */
      }
      start(d)
    } catch (e) {
      notify(message(e))
    }
  }
  return (
    <form
      className="setup panel"
      onSubmit={(e) => {
        e.preventDefault()
        if (!available) return
        if (active)
          modal({
            type: "confirm",
            title: "Începi o sesiune nouă?",
            body: "Păstrezi istoricul, dar nu vei mai putea relua sesiunea în curs.",
            action: "Începe",
            run: begin,
          })
        else begin()
      }}
    >
      <h1>Pregătește sesiunea</h1>
      <div className="filters">
        <label>
          Pachet
          <select
            autoFocus
            value={p.deck}
            onChange={(e) => set({ ...p, deck: +e.target.value, topic: "" })}
          >
            {lab.decks.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Temă
          <select value={topic} onChange={(e) => set({ ...p, topic: e.target.value })}>
            <option value="">Toate temele</option>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset>
        <legend>Lungimea sesiunii</legend>
        <div className="options">
          {[5, 10, 20, -1, 0].map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={p.custom ? n === -1 : n === p.limit}
              onClick={() => set({ ...p, limit: n === -1 ? Math.max(1, p.limit) : n, custom: n === -1 })}
            >
              {n < 0
                ? "Personalizat"
                : n === 0
                  ? "Studiu continuu"
                  : n + (n === 20 ? " de" : "") + " întrebări"}
            </button>
          ))}
        </div>
        {p.custom && (
          <label>
            Număr de întrebări
            <input
              type="number"
              required
              min={1}
              max={999}
              value={p.limit || ""}
              onChange={(e) => set({ ...p, limit: +e.target.value })}
            />
          </label>
        )}
      </fieldset>
      <fieldset>
        <legend>Dificultatea inițială</legend>
        <div className="options">
          {([...levels, "mixed"] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={p.initial === l}
              onClick={() => set({ ...p, initial: l })}
            >
              {names[l]}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="availability" role="status">
        <Layers3 />
        {!pool.length
          ? "Pachet gol. Alege alt pachet sau adaugă un card."
          : !available
            ? "Nu există carduri de nivel „" +
              names[p.initial] +
              "” pentru aceste filtre. Alege Mixt sau schimbă tema."
            : count(pool.length) +
              (pool.length === 1 ? " disponibil" : " disponibile") +
              (!p.limit || p.limit > pool.length ? ". Cardurile se vor repeta." : "")}
      </div>
      <div className="actions">
        {active && (
          <button type="button" onClick={() => start(d)}>
            Continuă sesiunea
          </button>
        )}
        <button disabled={!available} className="primary">
          Pornește sesiunea <ArrowRight />
        </button>
      </div>
    </form>
  )
}
