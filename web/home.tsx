import { useState, useEffect } from "react"
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Plus,
  Play,
  Layers3,
  History,
  Activity,
  ScanLine,
  Clock3,
  MoveUpRight,
} from "lucide-react"
import { useLab, number, count, date } from "./context"
import { now, ready, type Deck } from "./model"
import { Category, Figure, Stack, colors } from "./art"

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <section className="empty">
      <Figure />
      {children}
    </section>
  )
}
export function NewCard() {
  const { go, deck } = useLab()
  return (
    <button className="primary" onClick={() => go("editor", deck)}>
      <Plus />
      Card nou
    </button>
  )
}
export function Welcome() {
  const { modal } = useLab()
  return (
    <Empty>
      <h2>Începe cu un pachet</h2>
      <p>Grupează întrebările pe care vrei să le exersezi.</p>
      <button className="primary" onClick={() => modal({ type: "deck" })}>
        <Plus />
        Pachet nou
      </button>
    </Empty>
  )
}
function Featured({ decks }: { decks: Deck[] }) {
  const { lab, start, go } = useLab()
  const preferred =
    decks.find((d) => d.id === lab.last && (lab.runs[d.id] || ready(d).length)) ??
    decks.find((d) => lab.runs[d.id]) ??
    decks.find((d) => ready(d).length) ??
    decks.find((d) => d.id === lab.last)
  const [index, set] = useState(
    Math.max(
      0,
      decks.findIndex((d) => d === preferred),
    ),
  )
  const d = decks[index] ?? decks[0]
  const run = lab.runs[d.id]
  const next = () => set((index + 1) % decks.length)
  return (
    <section
      className="feature panel"
      aria-label="Pachet pentru studiu"
      style={{ "--tint": colors[d.color] } as React.CSSProperties}
    >
      <div className="gridArt" />
      <div className="pitch" aria-live="polite">
        <div className="eyebrow">
          <span className="signal" />
          {run ? "Sesiune în curs" : d.sample ? "Pachet demonstrativ" : "Pachet selectat"}
        </div>
        <h2>{d.title}</h2>
        <div className="meta">
          <Layers3 />
          {count(d.cards.length)}
          <i />
          {run ? run.order.length + " rămase" : ready(d).length + " de studiat"}
        </div>
        {d.cards.length ? (
          <button className="primary launch" onClick={() => start(d)}>
            <Play fill="currentColor" />
            {run ? "Continuă sesiunea" : ready(d).length ? "Începe studiul" : "Repetă pachetul"}
          </button>
        ) : (
          <button className="primary" onClick={() => go("editor", d)}>
            <Plus />
            Adaugă un card
          </button>
        )}
      </div>
      <button
        className="machine"
        key={d.id}
        aria-label={
          "Deschide " +
          d.title +
          " · SL / 0" +
          (d.color + 1) +
          " " +
          ["C++", "STL", "it", "O(n)"][d.color]
        }
        onClick={() => go("deck", d)}
      >
        <Stack color={d.color} />
      </button>
      {decks.length > 1 && (
        <div className="pager">
          <button
            aria-label="Pachetul anterior"
            onClick={() => set((index + decks.length - 1) % decks.length)}
          >
            <ChevronLeft />
          </button>
          <span>
            {number(index + 1)} <b>/ {number(decks.length)}</b>
          </span>
          <button aria-label="Pachetul următor" onClick={next}>
            <ChevronRight />
          </button>
        </div>
      )}
      <span className="serial">SL — {String(d.id).padStart(3, "0")}</span>
    </section>
  )
}

function Monitor({ decks }: { decks: Deck[] }) {
  const { go } = useLab()
  const cards = decks.flatMap((d) => d.cards)
  const unseen = cards.filter((c) => !c.history.length).length
  const queue = decks.flatMap(ready).length
  const due = queue - unseen
  const learned = cards.length - queue
  const events = decks
    .flatMap((d) => d.cards.flatMap((c) => c.history.map((r) => ({ ...r, c, d }))))
    .sort((a, b) => b.at - a.at)
  const today = new Date()
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today)
    day.setDate(day.getDate() - 6 + i)
    const n = events.filter((e) => new Date(e.at * 1000).toDateString() === day.toDateString()).length
    return { day, n }
  })
  const total = week.reduce((s, v) => s + v.n, 0)
  const max = Math.max(1, ...week.map((v) => v.n))
  const recent = [...new Set(events.map((e) => e.d))].slice(0, 3)
  return (
    <aside>
      <section className="panel queue">
        <div className="line">
          <h2>De studiat azi</h2>
          <ScanLine />
        </div>
        <div className="meter">
          <div className="dial">
            <svg viewBox="0 0 144 144" aria-hidden="true">
              {Array.from({ length: 60 }, (_, i) => {
                const n = (i * cards.length) / 60
                return (
                  <path
                    key={i}
                    d="M72 4V16"
                    stroke={
                      cards.length
                        ? n < due
                          ? "#ffb454"
                          : n < queue
                            ? "#c2fa56"
                            : "#55d6d0"
                        : "#343a42"
                    }
                    strokeWidth="3.6"
                    transform={`rotate(${i * 6} 72 72)`}
                  />
                )
              })}
            </svg>
            <div>
              <strong>{queue}</strong>
              <span>{queue === 1 ? "card" : "carduri"}</span>
            </div>
          </div>
          <div className="legend">
            {["Noi", "Scadente", "Învățate"].map((s, i) => (
              <div key={s}>
                <i style={{ background: [colors[0], colors[2], colors[1]][i] }} />
                {s}
                <b>{[unseen, due, learned][i]}</b>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="panel activity">
        <div className="line">
          <h2>Activitate</h2>
          <Activity />
        </div>
        <div className="weekTop">
          <strong>{total}</strong> {total === 1 ? "evaluare" : "evaluări"} în ultimele 7 zile
        </div>
        <div className="week">
          {week.map(({ day, n }, i) => (
            <div
              key={i}
              className={i === 6 ? "today" : ""}
              title={day.toLocaleDateString("ro-RO") + " · " + n + " evaluări"}
            >
              <span
                role="img"
                aria-label={
                  day.toLocaleDateString("ro-RO") + " · " + n + (n === 1 ? " evaluare" : " evaluări")
                }
              >
                <i style={{ height: (n / max) * 100 + "%" }} />
              </span>
              {["Du", "Lu", "Ma", "Mi", "Jo", "Vi", "Sâ"][day.getDay()]}
            </div>
          ))}
        </div>
      </section>
      <section className="recent">
        <div className="line">
          <h2>Studiate recent</h2>
          <History />
        </div>
        {recent.length ? (
          recent.map((d) => (
            <button key={d.id} onClick={() => go("deck", d)}>
              <Category index={d.color} />
              <span>
                {d.title}
                <small>{date(events.find((e) => e.d === d)!.at)}</small>
              </span>
              <MoveUpRight />
            </button>
          ))
        ) : (
          <div className="recentEmpty">
            <Clock3 />
            Aici vor apărea pachetele studiate după prima evaluare.
          </div>
        )}
      </section>
    </aside>
  )
}

export function Home() {
  const { lab, go, start } = useLab()
  const [, tick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => tick((x) => x + 1), 30000)
    return () => clearInterval(timer)
  }, [])
  const h = new Date().getHours()
  const today = new Date().toLocaleDateString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  return (
    <>
      <div className="line pageHeading">
        <div>
          <h1>{h < 5 || h >= 18 ? "Bună seara" : h < 12 ? "Bună dimineața" : "Bună ziua"}!</h1>
          <div className="date">
            <CalendarDays />
            {today[0].toUpperCase() + today.slice(1)}
          </div>
          <span className="mobileCount">{lab.decks.flatMap(ready).length} de studiat azi</span>
        </div>
        {lab.decks.length > 0 && <NewCard />}
      </div>
      <div className="dashboard">
        <div className="workspace">
          {lab.decks.length ? (
            <>
              <Featured decks={lab.decks} />
              <div className="line collection">
                <h2>
                  Colecția mea <small>{number(lab.decks.length)}</small>
                </h2>
                <button className="link" onClick={() => go("library")}>
                  Vezi biblioteca <ArrowRight />
                </button>
              </div>
              <div className="rows">
                {lab.decks.map((d) => {
                  const n = d.cards.filter((c) => c.due > now()).length
                  return (
                    <div key={d.id} className="deckRow">
                      <button className="rowMain" onClick={() => go("deck", d)}>
                        <Category index={d.color} />
                        <span>
                          {d.title}
                          <small>
                            {count(d.cards.length)} · {ready(d).length} de studiat
                          </small>
                        </span>
                      </button>
                      <div className="rowProgress">
                        <progress
                          value={n}
                          max={d.cards.length || 1}
                          aria-label={"Învățate din " + d.title}
                        />
                        {Math.round((n * 100) / (d.cards.length || 1))}%
                      </div>
                      <button
                        className="icon play"
                        aria-label={(d.cards.length ? "Studiază " : "Editează ") + d.title}
                        onClick={() => (d.cards.length ? start(d) : go("editor", d))}
                      >
                        {d.cards.length ? <Play /> : <Plus />}
                      </button>
                    </div>
                  )
                })}
              </div>
            </>
          ) : (
            <Welcome />
          )}
        </div>
        <Monitor decks={lab.decks} />
      </div>
    </>
  )
}
