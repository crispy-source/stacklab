import { completed } from "../../services/session"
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
import { useLab, number, count, date } from "../../context"
import { overview } from "../../services/knowledge"
import {topics} from "../../../../content/exercise"
import { type Deck } from "../../services/model"
import { Category, Stack, colors } from "../../components/art"
import { NewCard, Welcome } from "../../components/collection"

function Featured({ decks }: { decks: Deck[] }) {
  const { lab, start, go } = useLab()
  const preferred =
    decks.find((d) => d.id === lab.last && (lab.runs[d.id] || d.cards.length)) ??
    decks.find((d) => lab.runs[d.id]) ??
    decks.find((d) => d.cards.length) ??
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
          {run ? "Sesiune în curs" : "Pachet selectat"}
        </div>
        <h2>{d.title}</h2>
        <div className="meta">
          <Layers3 />
          {count(d.cards.length)}
          <i />
          {run
            ? run.limit
              ? run.limit - completed(run) ===1?"1 întrebare rămasă":run.limit - completed(run) + " rămase"
              : "Studiu continuu"
            : d.sample?"Curriculum C++":"Pachet personal"}
        </div>
        {d.cards.length ? (
          <button className="primary launch" onClick={() => start(d)}>
            <Play fill="currentColor" />
            {run ? "Continuă sesiunea" : "Începe studiul"}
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
          " · " +
          ["C++", "STL", "it", "O(n)"][d.color] +
          " SL / 0" +
          (d.color + 1)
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

type Progress=ReturnType<typeof overview>
function Monitor({ decks,progress }: { decks: Deck[];progress:Progress }) {
  const { go } = useLab()
  const cards = decks.flatMap((d) => d.cards)
  const queue=cards.length
  const learned=cards.filter(c=>progress.completed.has(c.id)).length
  const saved=cards.filter(c=>c.bookmarked).length
  const events=progress.attempts
  const recent=decks.map(d=>({d,at:d.cards.reduce((max,c)=>Math.max(max,progress.recent.get(c.id)??0),0)})).filter(x=>x.at).sort((a,b)=>b.at-a.at).slice(0,3)
  const today = new Date()
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today)
    day.setDate(day.getDate() - 6 + i)
    const n = events.filter((e) => new Date(e.at).toDateString() === day.toDateString()).length
    return { day, n }
  })
  const total = week.reduce((s, v) => s + v.n, 0)
  const max = Math.max(1, ...week.map((v) => v.n))

  return (
    <aside>
      <section className="panel queue">
        <div className="line">
          <h2>Exerciții disponibile</h2>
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
                    stroke={n<learned ? "#55d6d0":"#343a42"}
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
            {["Parcurse", "Rămase", "Salvate"].map((s, i) => (
              <div key={s}>
                <i style={{ background: [colors[1],"#59626e",colors[0]][i] }} />
                {s}
                <b>{[learned,queue-learned,saved][i]}</b>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="panel activity">
        <div className="line">
          <h2>Răspunsuri independente</h2>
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
          recent.map(({d,at}) => (
            <button key={d.id} onClick={() => go("deck", d)}>
              <Category index={d.color} />
              <span>
                {d.title}
                <small>{date(at/1000)}</small>
              </span>
              <MoveUpRight />
            </button>
          ))
        ) : (
          <div className="recentEmpty">
            <Clock3 />
            Aici vor apărea pachetele studiate după prima întrebare.
          </div>
        )}
      </section>
    </aside>
  )
}

function Concepts({progress:p}:{progress:Progress}){
 return <details className="concepts panel">
 <summary>Progres pe concepte <span>{p.explored===1?"1 explorat":p.explored+" explorate"} · {p.demonstrated===1?"1 competență demonstrată":p.demonstrated+" competențe demonstrate"}</span></summary>
 {p.attempts.length>0&&<p>Răspunsuri corecte fără ajutor · {p.correct} din {p.attempts.length}</p>}
 <p>Contează ultima încercare independentă la fiecare exercițiu. Pentru a demonstra o competență, rezolvă corect două exerciții diferite.</p>
 {p.nodes.slice().sort((a,b)=>b.stage-a.stage).map(c=><details key={c.id}>
 <summary>{c.name}<span className={c.stage>=3?"lime":""}>{c.state}</span></summary>
 <p>{c.solved} din {c.available} exerciții rezolvate independent · Practică asistată · {c.assisted}</p>
 {c.stage<3&&<p>Încă nu sunt suficiente dovezi pentru acest concept.</p>}
 {c.stage===3&&<p>Pentru consolidare, rezolvă trei exerciții distincte, inclusiv unul mediu sau greu dacă există. Reușește din nou la unul dintre ele după cel puțin 24 de ore.</p>}
 {c.missing.length>0&&<p>Merită să exersezi mai întâi {c.missing.map(t=>topics[t][0]).join(", ")}.</p>}
 </details>)}
 </details>
}
export function Home() {
  const { lab, go, start } = useLab()
  const progress=overview(lab)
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
          <span className="mobileCount">{progress.explored===1?"1 concept explorat":progress.explored+" concepte explorate"}</span>
        </div>
        {lab.decks.length > 0 && <NewCard />}
      </div>
      <div className="dashboard">
        <div className="workspace">
          {lab.decks.length ? (
            <>
              <Featured decks={lab.decks} />
              <Concepts progress={progress}/>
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
                  const n = d.cards.filter((c) => progress.completed.has(c.id)).length
                  return (
                    <div key={d.id} className="deckRow">
                      <button className="rowMain" onClick={() => go("deck", d)}>
                        <Category index={d.color} />
                        <span>
                          {d.title}
                          <small>
                            {count(d.cards.length)} · {n===1?"1 parcurs":n+" parcurse"}
                          </small>
                        </span>
                      </button>
                      <div className="rowProgress">
                        <progress
                          value={n}
                          max={d.cards.length || 1}
                          aria-label={"Parcurse din " + d.title}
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
        <Monitor decks={lab.decks} progress={progress} />
      </div>
    </>
  )
}
