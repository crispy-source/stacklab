import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  FlipHorizontal2,
  Keyboard,
  LogOut,
  Pause,
  Check,
} from "lucide-react"
import type { Presentation } from "./artifact"
import { Faces } from "../../components/faces"
import { useLab, number, message } from "../../context"
import { assessmentFor, type Card, type Lab } from "../../services/model"
import {
  completed,
  eligible,
  levels,
  names,
  type Difficulty,
  type Run,
  type Visit,
} from "../../services/session"
import { catalog } from "../../../../content/samples"
import { knowledge, overview } from "../../services/knowledge"
import { Setup } from "./setup"
import "./study.css"

function Summary({ run }: { run: Run }) {
  const { lab, deck, go, start } = useLab()
  const d = deck!
  const report = knowledge([run])
  const saved = d.cards.filter((c) => c.bookmarked && run.steps.some((s) => s.id === c.id))
  const topics = [...new Set(run.steps.flatMap((s) => s.topics))]
  const seconds = Math.floor(run.elapsed / 1000)
  return (
    <section className="finish panel" role="status">
      <header>
        <Check className="seal" />
        <div>
          <h1>Sesiune încheiată</h1>
          <p>{d.title}</p>
        </div>
      </header>
      <div className="metrics">
        <h2>
          Întrebări studiate <b>{run.steps.length + run.ratings.length}</b>
        </h2>
        {report.attempts.length > 0 && (
          <div>
            Corecte fără ajutor{" "}
            <b>
              {report.correct} <small>din {report.attempts.length}</small>
            </b>
            <span className="gauge" aria-hidden="true">
              <i style={{ width: `${(100 * report.correct) / report.attempts.length}%` }} />
            </span>
          </div>
        )}
        <div>
          Durată{" "}
          <b>
            {Math.floor(seconds / 60)} <small>min</small> {number(seconds % 60)} <small>s</small>
          </b>
        </div>
      </div>
      <div className="distribution">
        <span className="gauge" aria-hidden="true">
          {levels.map((l) => (
            <i key={l} className={l} style={{ flexGrow: run.steps.filter((s) => s.difficulty === l).length }} />
          ))}
        </span>
        {levels.map((l) => (
          <span key={l} className={l}>
            {names[l]} <b>{run.steps.filter((s) => s.difficulty === l).length}</b>
          </span>
        ))}
      </div>
      {!!run.ratings.length && <p>Fără nivel în versiunea anterioară · {run.ratings.length}</p>}
      <h3>Teme practicate</h3>
      <ul className="topics">
        {(topics.length ? topics : [d.title]).map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <details>
        <summary>Întrebări salvate · {saved.length}</summary>
        {saved.map((c) => (
          <p key={c.id}>{c.question}</p>
        ))}
      </details>
      <div className="actions">
        <button className="primary" onClick={() => start(d, true)}>
          Continuă studiul
        </button>
        <button
          disabled={!saved.length}
          onClick={() => {
            lab.begin(
              d,
              { deck: d.id, topic: "", initial: "mixed", limit: saved.length, custom: true },
              saved.map((c) => c.id),
            )
            start(d)
          }}
        >
          Repetă întrebările salvate
        </button>
        <button className="link" onClick={() => go("home")}>
          Înapoi la observator
        </button>
      </div>
    </section>
  )
}

export function Study({ setup }: { setup: boolean }) {
  const [result, finish] = useState<Run>()
  if (setup) return <Setup />
  if (result) return <Summary run={result} />
  return <Session finish={finish} />
}

// Recalculăm doar la vizită sau confirmare, niciodată la fiecare tastă.
function achievement(lab: Lab, step: Visit, prior?: Presentation): Presentation {
  const item = step.exercise && catalog.get(step.exercise)
  const node = item && overview(lab).nodes.find((n) => n.id === item.topic)
  const peak = node ? node.highestStage : 0
  const current = node ? node.stage : 0
  const known = node && step.event && item && item.version === step.version
  const attempts = node ? node.attempts : []
  const index = attempts.findIndex((a) => a.id === step.event + "/answer")
  // Vizita validă înseamnă deja „În explorare”. Fără identificator nu deducem o promovare.
  let before = known ? 1 : peak
  if (known) {
    for (const [i, a] of attempts.entries()) {
      if (i === index || a.at > step.viewed) break
      before = a.highestStage
    }
  }
  before = prior?.before ?? before
  const after = index >= 0 ? attempts[index].highestStage : before
  const rose = index >= 0 && after > (attempts[index - 1]?.highestStage ?? 1) && after > before
  // Nivelul III cere doar o încercare fără ajutor; după o greșeală nu îl prezentăm ca promovare.
  const earned = rose && attempts[index].correct
  const recorded = rose && !earned
  const firstView = lab.newVisit === step && node && node.views === 1 && peak === 1
  const activate =
    !!(prior ? earned && peak > prior.peak : firstView) &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  return { before, after, current, peak, earned, recorded, activate }
}

type Motion = "rest" | "turn" | "advance"
function Session({ finish }: { finish: (run: Run) => void }) {
  const { lab, deck, go, notify, modal } = useLab()
  const d = deck!
  const r = lab.runs[d.id]
  const [motion, setMotion] = useState<Motion>("rest")
  const [old, leave] = useState<{ card: Card; step: Visit; visual: Presentation }>()
  const cursor = r.review?.index
  const back = !!r.review?.back
  const region = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const lock = useRef(false)
  const since = useRef(performance.now())
  const live = cursor === undefined
  const index = cursor ?? r.steps.length - 1
  const step = r.steps[index]
  const [visual, setVisual] = useState(() => achievement(lab, step))
  useEffect(() => {
    lab.newVisit = undefined
    if (!visual.activate) return
    const id = window.setTimeout(() => setVisual({ ...visual, activate: false }), 1250)
    return () => clearTimeout(id)
  }, [visual])
  const card = d.cards.find((c) => c.id === step.id)!
  const revealed = live ? r.revealed : back
  const pending = live && !revealed && !step.submission ? assessmentFor(card, step) : undefined
  const done = completed(r)
  const pool = eligible(d, r)
  const last = !!r.limit && done + 1 === r.limit
  const missing = levels.filter((l) => !pool.some((c) => c.difficulty === l))
  function tick() {
    const t = performance.now()
    if (since.current >= 0) r.elapsed += t - since.current
    since.current = document.hidden ? -1 : t
  }
  useEffect(() => {
    function flush() {
      if (lab.runs[d.id] === r) {
        tick()
        lab.save()
      }
    }
    // La închiderea paginii salvăm jurnalul înainte de eliberarea motorului.
    function close() {
      document.removeEventListener("visibilitychange", flush)
      flush()
      lab.beforeClose = undefined
    }
    lab.beforeClose = close
    document.addEventListener("visibilitychange", flush)
    return () => {
      clearTimeout(timer.current)
      if (lab.beforeClose === close) close()
    }
  }, [])
  useEffect(() => {
    if (motion === "rest" && !document.querySelector("dialog[open]")) {
      region.current?.focus({ preventScroll: true })
    }
  }, [motion, index, revealed])
  const choices = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (motion !== "rest" || !matchMedia("(max-width: 800px)").matches) return
    const meta = region.current?.querySelector(".face:not([inert]) .lessonMeta")
    if (!meta) return
    // Păstrăm începutul explicației la vedere chiar dacă soluția depășește ecranul.
    const top = meta.getBoundingClientRect().top - 78
    const bottom = choices.current?.getBoundingClientRect().bottom
    const delta = Math.min(top, bottom ? Math.max(0, bottom + 88 - innerHeight) : 0)
    if (delta)
      window.scrollBy({
        top: delta,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      })
  }, [motion, revealed, index])
  function neutral() {
    const el = region.current
    if (el) {
      el.style.removeProperty("--x")
      el.style.removeProperty("--y")
      el.style.removeProperty("--light")
    }
  }
  function settled() {
    clearTimeout(timer.current)
    leave(undefined)
    lock.current = false
    setMotion("rest")
  }
  function animate(kind: Motion) {
    neutral()
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    lock.current = true
    setMotion(kind)
    // Rezervă pentru cazul în care browserul întrerupe animația.
    timer.current = window.setTimeout(settled, 700)
  }
  function primary() {
    if (!pending) return flip()
    if (lock.current) return
    try {
      tick()
      if (lab.submitAndFlip(d, step)) {
        setVisual(achievement(lab, step, visual))
        animate("turn")
      }
    } catch (e) {
      notify(message(e))
    }
  }
  function flip() {
    if (lock.current) return
    try {
      tick()
      if (visual.activate) setVisual({ ...visual, activate: false })
      if (live) lab.flip(d)
      else {
        r.review!.back = !back
        if (!back) step.revealed ??= Date.now()
        lab.save()
      }
      animate("turn")
    } catch (e) {
      notify(message(e))
    }
  }
  function advance(level?: Difficulty) {
    if (lock.current || !live || !revealed) return
    if (level && missing.includes(level)) {
      notify("Nivel indisponibil pentru tema curentă. Alege un alt nivel.")
      return
    }
    try {
      tick()
      const updated = lab.advance(d, done, level)
      if (!updated) return
      if (!lab.runs[d.id]) {
        finish(updated)
        return
      }
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) leave({ card, step, visual })
      setVisual(achievement(lab, updated.steps.at(-1)!))
      animate("advance")
      window.scrollTo(0, 0)
    } catch (e) {
      notify(message(e))
    }
  }
  function neighbor(direction: number) {
    let i = index + direction
    while (r.steps[i] && !d.cards.some((c) => c.id === r.steps[i].id)) i += direction
    return i
  }
  function move(direction: number) {
    if (lock.current) return
    const i = neighbor(direction)
    if (!r.steps[i]) return
    neutral()
    setVisual(achievement(lab, r.steps[i]))
    r.steps[i].revisited = Date.now()
    r.review = i === r.steps.length - 1 ? undefined : { index: i, back: false }
    tick()
    lab.save()
  }
  function bookmark() {
    card.bookmarked = !card.bookmarked
    if (card.bookmarked) step.bookmarked = Date.now()
    tick()
    lab.save()
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector("dialog[open]") ||
        (e.target instanceof Element && e.target.closest("form,input,textarea,select,pre,[contenteditable]"))
      )
        return
      if (e.key === " " || e.key === "Enter") {
        if (e.target instanceof HTMLButtonElement) {
          if (e.repeat) e.preventDefault()
          return
        }
        e.preventDefault()
        if (!e.repeat) primary()
      } else if (!e.repeat && /^[1-3]$/.test(e.key) && !last) advance(levels[+e.key - 1])
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  })
  const tools = [
    {
      icon: ArrowLeft,
      name: "Întrebarea anterioară",
      action: () => move(-1),
      disabled: neighbor(-1) < 0,
    },
    { icon: Bookmark, name: "Salvează întrebarea", action: bookmark, pressed: !!card.bookmarked },
    { icon: FlipHorizontal2, name: pending ? "Arată soluția cu ajutor" : "Întoarce cardul", action: flip },
    { icon: Pause, name: "Pauză", action: () => go("home") },
    {
      icon: LogOut,
      name: "Ieși din sesiune",
      action: () =>
        modal({
          type: "confirm",
          title: "Închizi sesiunea?",
          body: "Întrebările parcurse rămân în istoric. Sesiunea nu va mai putea fi reluată.",
          action: "Închide sesiunea",
          run: () => {
            tick()
            lab.archive(d)
            lab.save()
            go("home")
          },
        }),
    },
    { icon: Keyboard, name: "Comenzi rapide", action: () => modal({ type: "help" }) },
  ]
  return (
    <section className="study">
      <div className="studyHead">
        <h1>{d.title}</h1>
        <div className="tools" role="group" aria-label="Comenzi de studiu">
          {tools.map(({ icon: Icon, name, action, disabled, pressed }) => (
            <button
              key={name}
              disabled={disabled || (motion === "advance" && pressed !== undefined)}
              aria-label={name}
              title={name}
              aria-pressed={pressed}
              onClick={action}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
      <div className="sessionProgress">
        {!!r.limit && (
          <div
            role="progressbar"
            aria-label="Întrebări parcurse"
            aria-valuenow={done}
            aria-valuemax={r.limit}
          >
            <i style={{ transform: "scaleX(" + done / r.limit + ")" }} />
          </div>
        )}
        {live
          ? number(done + 1) + (r.limit ? " / " + number(r.limit) : " · Studiu continuu")
          : "Recapitulare · " + number(index + 1 + r.ratings.length)}
      </div>
      <div
        className={"object " + motion}
        tabIndex={0}
        role="group"
        aria-label="Card de studiu"
        aria-live="polite"
        ref={region}
        onFocusCapture={neutral}
        onPointerLeave={neutral}
        onPointerDown={neutral}
        onPointerMove={(e) => {
          if (
            e.pointerType !== "mouse" ||
            e.buttons ||
            e.currentTarget.querySelector("input:focus,textarea:focus,[contenteditable]:focus") ||
            lock.current ||
            window.getSelection()?.toString() ||
            !matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches
          )
            return
          const el = e.currentTarget,
            rect = el.getBoundingClientRect()
          const x = (e.clientX - rect.left) / rect.width - 0.5
          el.style.setProperty("--x", x * 3 + "deg")
          el.style.setProperty("--y", ((e.clientY - rect.top) / rect.height - 0.5) * -2 + "deg")
          el.style.setProperty("--light", String(0.035 + x * 0.07))
        }}
        onClick={(e) => {
          if (
            pending ||
            (e.target as Element).closest("form,a,button,input,textarea,select,pre,[contenteditable]") ||
            window.getSelection()?.toString()
          )
            return
          region.current?.focus({ preventScroll: true })
          flip()
        }}
      >
        <div
          className="tilt"
          key={index}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && lock.current) settled()
          }}
        >
          <Faces
            card={card}
            reverse={revealed}
            id={card.id}
            step={step}
            visual={visual}
            review={!live}
            turn={flip}
            confirm={primary}
            live={live && !revealed && motion === "rest"}
          />
        </div>
        {old && (
          <div className="leaving" inert>
            <Faces
              card={old.card}
              reverse
              id={old.card.id}
              step={old.step}
              visual={{ ...old.visual, activate: false }}
            />
          </div>
        )}
      </div>
      <div className="controls">
        {!live ? (
          <button onClick={() => move(1)}>
            Înainte <ArrowRight />
          </button>
        ) : !revealed ? null : last ? (
          <button className="primary" disabled={motion === "turn"} onClick={() => advance()}>
            <Check />
            Încheie sesiunea
          </button>
        ) : (
          <>
            <h2>Ce dificultate alegi pentru următoarea întrebare?</h2>
            <div className="choices" ref={choices}>
              {levels.map((l, i) => (
                <button
                  key={l}
                  disabled={motion === "turn" || missing.includes(l)}
                  onClick={() => advance(l)}
                >
                  <kbd>{i + 1}</kbd>
                  {names[l]}
                  <span className="level" aria-hidden>
                    {levels.map((v, j) => (
                      <i key={v} className={j <= i ? "lit" : ""} />
                    ))}
                  </span>
                </button>
              ))}
            </div>
            {!!missing.length && (
              <small>
                Fără carduri pentru {missing.map((l) => names[l]).join(", ")} în selecția curentă.{" "}
                {missing.length < 3 ? "Alege un nivel disponibil." : "Încheie sesiunea."}
              </small>
            )}
            {(!r.limit || missing.length === 3) && (
              <button className="link" onClick={() => advance()}>
                Încheie sesiunea
              </button>
            )}
          </>
        )}
      </div>
    </section>
  )
}
