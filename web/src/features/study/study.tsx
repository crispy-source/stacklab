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
import { Faces } from "../../components/faces"
import { useLab, number, message } from "../../context"
import { assessmentFor, completeAnswer, type Card } from "../../services/model"
import { completed, eligible, levels, names, type Difficulty, type Run, type Visit } from "../../services/session"
import {knowledge} from "../../services/knowledge"
import { Setup } from "./setup"
import "./study.css"

function Summary({ run }: { run: Run }) {
  const { lab, deck, go, start } = useLab()
  const d = deck!
  const report=knowledge([run])
  const saved = d.cards.filter((c) => c.bookmarked && run.steps.some((s) => s.id === c.id))
  const topics = [...new Set(run.steps.flatMap((s) => s.topics))]
  const seconds = Math.floor(run.elapsed / 1000)
  return (
    <section className="finish panel" role="status">
      <Check className="seal" />
      <h1>Sesiune încheiată</h1>
      <p>
        {d.title} · {Math.floor(seconds / 60)} min {number(seconds % 60)} s
      </p>
      <h2>Întrebări studiate · {run.steps.length + run.ratings.length}</h2>
      {report.attempts.length>0&&<p>Răspunsuri corecte fără ajutor · {report.correct} din {report.attempts.length}</p>}
      <div className="distribution">
        {levels.map((l) => (
          <span key={l}>
            {names[l]} <b>{run.steps.filter((s) => s.difficulty === l).length}</b>
          </span>
        ))}
      </div>
      {!!run.ratings.length && <p>Fără nivel în versiunea anterioară · {run.ratings.length}</p>}
      <p>Teme practicate · {topics.join(", ") || d.title}</p>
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

type Motion = "rest" | "turn" | "advance"
function Session({ finish }: { finish: (run: Run) => void }) {
  const { lab, deck, go, notify, modal } = useLab()
  const d = deck!
  const r = lab.runs[d.id]
  const [motion, setMotion] = useState<Motion>("rest")
  const [old, leave] = useState<{card: Card; step: Visit}>()
  const cursor = r.review?.index
  const back = !!r.review?.back
  const region = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const lock = useRef(false)
  const since = useRef(performance.now())
  const live = cursor === undefined
  const index = cursor ?? r.steps.length - 1
  const step = r.steps[index]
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
  }, [motion, index])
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
      if (lab.submitAndFlip(d, step)) animate("turn")
    } catch (e) {
      notify(message(e))
    }
  }
  function flip() {
    if (lock.current) return
    try {
      tick()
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
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) leave({card, step})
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
        onPointerLeave={neutral}
        onPointerDown={neutral}
        onPointerMove={(e) => {
          if (
            e.pointerType !== "mouse" ||
            e.buttons ||
            lock.current ||
            window.getSelection()?.toString() ||
            !matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)")
              .matches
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
            pending || (e.target as Element).closest("form,a,button,input,textarea,select,pre,[contenteditable]") ||
            window.getSelection()?.toString()
          )
            return
          region.current?.focus({ preventScroll: true })
          flip()
        }}
      >
        <div className="tilt" key={index} onAnimationEnd={e => {
          if (e.target === e.currentTarget && lock.current) settled()
        }}>
          <Faces card={card} reverse={revealed} id={card.id} step={step} confirm={primary} live={live&&!revealed&&motion==="rest"} />
        </div>
        {old && (
          <div className="leaving" inert>
            <Faces card={old.card} reverse id={old.card.id} step={old.step} />
          </div>
        )}
      </div>
      <div className="controls">
        {!live ? (
          <button onClick={() => move(1)}>
            Înainte <ArrowRight />
          </button>
        ) : !revealed ? (
          <button className="primary" disabled={motion !== "rest" || (!!pending && !completeAnswer(pending, step.draft))} onClick={primary}>
            <FlipHorizontal2 />
            {pending ? "Verifică și întoarce" : step.submission ? "Vezi soluția" : "Arată răspunsul"} <kbd>Spațiu</kbd>
          </button>
        ) : last ? (
          <button className="primary" disabled={motion === "turn"} onClick={() => advance()}>
            <Check />
            Încheie sesiunea
          </button>
        ) : (
          <>
            <h2>Ce dificultate alegi pentru următoarea întrebare?</h2>
            <div className="choices">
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
