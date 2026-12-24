import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import type { Trace } from "./trace"
import { usePlayback } from "./playback"
import { attachMaterial } from "./material"
import "./panel.css"
function highlight(code: string) {
  return code
    .split(/(\/\/.*|\b(?:if|for|else|while|return|int|void|string|char|continue)\b|\d+|'[a-z]'|\w+(?=\())/g)
    .map((token, i) =>
      i % 2 ? (
        <span
          key={i}
          className={token.startsWith("//") ? "comment" : /^[0-9']/.test(token) ? "number" : "keyword"}
        >
          {token}
        </span>
      ) : (
        token
      ),
    )
}

export function Indicators({ values, names }: { values: Record<string, number>; names: string[] }) {
  return (
    <div className="simVars">
      {names.map((name) => (
        <Indicator key={name} name={name} value={values[name]} />
      ))}
    </div>
  )
}
function Indicator({ name, value }: { name: string; value?: number }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    if (
      !el.closest("dialog[open]") ||
      value === undefined ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return
    const duration = parseFloat(getComputedStyle(el).getPropertyValue("--motion")) || 360
    const pulse = el.previousElementSibling!.animate(
      [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }],
      duration,
    )
    const animation = el.animate(
      [
        { opacity: 0.55, transform: "translateY(4px)" },
        { opacity: 1, transform: "none" },
      ],
      {
        duration,
      },
    )
    return () => {
      animation.cancel()
      pulse.cancel()
    }
  }, [value])
  return (
    <div>
      {name}
      <i aria-hidden="true" />
      <b ref={ref}>{value ?? "—"}</b>
    </div>
  )
}

export function Panel<S>({
  trace,
  family,
  visual,
  details,
}: {
  trace: Trace<S>
  family: string
  visual: (s: S, previous?: S) => ReactNode
  details?: (s: S, previous: S | undefined, seek: (n: number) => void) => ReactNode
}) {
  const [expanded, expand] = useState(false)
  const { steps, lines } = trace,
    last = steps.length - 1
  const { index, running, speed, setSpeed, toggle, seek, move } = usePlayback(last)
  const { state, line, why } = steps[index],
    previous = steps[index - 1]?.state
  const header = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => attachMaterial(header.current!.closest<HTMLElement>(".simShell")!), [])
  useLayoutEffect(() => {
    const dialog = header.current!.closest("dialog")!
    dialog.style.setProperty("--motion", Math.min(450, 360 / speed) + "ms")
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.defaultPrevented ||
        (e.target instanceof Element && e.target.closest("input,select,textarea,[contenteditable]"))
      )
        return
      switch (e.key) {
        case " ":
          if (!e.repeat) toggle()
          break
        case "ArrowLeft":
          move(-1)
          break
        case "ArrowRight":
          move(1)
          break
        case "Home":
          seek(0)
          break
        default:
          return
      }
      e.preventDefault()
    }
    dialog.addEventListener("keydown", key)
    return () => dialog.removeEventListener("keydown", key)
  })
  return (
    <>
      <div className="simMetal" aria-hidden="true" />
      <div className="simReflection" aria-hidden="true" />
      <div className="simHead" data-complete={index === last} ref={header}>
        <b>STACKLAB</b>
        <span>
          {index + 1} / {steps.length}
          <span className="simSegments" aria-hidden="true">
            {Array.from({ length: Math.min(steps.length, 10) }, (_, i) => (
              <i key={i} data-on={i < Math.ceil(((index + 1) * Math.min(steps.length, 10)) / steps.length)} />
            ))}
          </span>
        </span>
      </div>
      <div className="simTitle">
        <small>{family}</small>
        <h2>{trace.title}</h2>
      </div>
      <div className="simScroll" tabIndex={0} role="region" aria-label="Simulare și instrucțiuni">
        <div className="simWorkspace">
          <div className="simStage">
            <div className="simContext">{trace.context}</div>
            {visual(state, previous)}
          </div>
          <div className="simRail">
            <div className="simCode" data-expanded={expanded}>
              <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
                {expanded ? "Restrânge" : "Cod +"}
              </button>

              <section className="simListing">
                <i aria-hidden="true" style={{ transform: "translateY(" + line * 100 + "%)" }} />
                {lines.map((code, i) => (
                  <div key={i} aria-current={i === line ? "step" : undefined}>
                    <code>{highlight(code)}</code>
                  </div>
                ))}
              </section>
            </div>
            {details?.(state, previous, seek)}
          </div>
        </div>
      </div>
      <div className="simWhy" role="status" tabIndex={0}>
        <small>{index === last ? "Rezultat · " + trace.result : "Pasul " + (index + 1)}</small>
        <span>
          {why
            .split(/(\b[a-zA-Z]+\(\d+\)|a\[\d+\](?:\[\d+\])?|\d+)/g)
            .map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}
        </span>
      </div>
      <div className="simControls">
        <div className="simButtons">
          <button title="Resetare · Home" aria-label="Resetare" onClick={() => seek(0)}>
            <RotateCcw />
          </button>
          <button title="Pas înapoi · ←" aria-label="Pas înapoi" disabled={!index} onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <button
            title={(running ? "Pauză" : "Redare") + " · Space"}
            aria-label={running ? "Pauză" : "Redare"}
            className="primary"
            onClick={toggle}
          >
            {running ? <Pause /> : <Play />}
          </button>
          <button
            title="Pas înainte · →"
            aria-label="Pas înainte"
            disabled={index === last}
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
          <select aria-label="Viteză" value={speed} onChange={(e) => setSpeed(+e.target.value)}>
            {[0.5, 1, 1.5, 2].map((n) => (
              <option key={n} value={n}>
                {String(n).replace(".", ",")}×
              </option>
            ))}
          </select>
        </div>
        <div className="simTrack">
          <i style={{ transform: "scaleX(" + index / last + ")" }} />
          <input
            type="range"
            min={0}
            max={last}
            value={index}
            aria-label="Pas"
            aria-valuetext={index + 1 + " din " + steps.length}
            onChange={(e) => seek(+e.target.value)}
          />
        </div>
      </div>
    </>
  )
}
