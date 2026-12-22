import { CircleCheck, CircleX } from "lucide-react"
import { useEffect, useRef } from "react"
import { useLab } from "../../context"
import type { Exercise, Family } from "../../../../content/exercise"
import { completeAnswer } from "../../services/model"
import type { Visit } from "../../services/session"
import "./artifact.css"

const paths: Record<Family, string> = {
  CORE: "M9 8h20v20H9z M14 13h10v10H14z M4 11h5m-5 7h5m-5 7h5m20-14h5m-5 7h5m-5 7h5M12 3v5m7-5v5m7-5v5M12 28v5m7-5v5m7-5v5",
  MEMORY: "M5 6h28v6H5z M5 15h28v6H5z M5 24h28v6H5z M10 8v2m4-2v2m-4 7v2m4-2v2m-4 7v2m4-2v2",
  LOGIC: "M4 17h8l10-10h11m-21 10 11 11h10M17 17h16m-3-3 3 3-3 3m0-16 3 3-3 3m0 15 3 3-3 3",
  NEXUS: "M16 7h6v6h-6zM5 23h6v6H5zM27 23h6v6h-6zM17 13l-8 10m12-10 8 10m-18 3h16M16 10H6v7m16-7h10v7",
}
export function Stamp({ family }: { family: Family }) {
  return (
    <span className="stamp">
      <svg width="38" height="36" viewBox="0 0 38 36" aria-hidden="true">
        <path d={paths[family]} fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
      {family}
    </span>
  )
}
export function Feedback({ step }: { step: Visit }) {
  const s = step.submission
  if (!s) return <span className="verdict">Practică asistată</span>
  const Icon = s.result === "correct" ? CircleCheck : CircleX
  return (
    <span className={"verdict " + s.result}>
      <Icon aria-hidden="true" strokeWidth={2.25} />
      {s.result === "correct" ? "Corect" : "Greșit"}
      {s.assisted && <small> · cu ajutor</small>}
    </span>
  )
}

export function Assessment({
  item,
  step,
  live,
  confirm,
}: {
  item: Exercise
  step: Visit
  live: boolean
  confirm?: () => void
}) {
  const { lab } = useLab()
  const timer = useRef(0)
  const value = step.submission?.answer ?? step.draft ?? ""
  const disabled = !live || !!step.submission
  useEffect(() => () => clearTimeout(timer.current), [disabled])
  function change(v: string) {
    step.draft = v
    lab.refresh()
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => lab.save(), 200)
  }
  return (
    <form
      className="assessment"
      data-answered={step.submission ? "" : undefined}
      onSubmit={(ev) => {
        ev.preventDefault()
        if (!disabled && completeAnswer(item, step.draft)) confirm?.()
      }}
    >
      {item.options ? (
        <fieldset
          className={item.options.some((o) => o.length > 18) ? "longOptions" : undefined}
          disabled={disabled}
          aria-label="Variante de răspuns"
        >
          {item.options.map((o, i) => (
            <label key={o}>
              <input
                type="radio"
                name="raspuns"
                checked={o === value}
                onChange={() => change(o)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" || (ev.key === " " && o === value)) {
                    ev.preventDefault()
                    if (!ev.repeat && o === value) confirm?.()
                  }
                }}
              />
              <span>{String.fromCharCode(65 + i)}</span>
              {o}
            </label>
          ))}
        </fieldset>
      ) : (
        <input
          disabled={disabled}
          maxLength={160}
          aria-label="Răspunsul tău"
          autoComplete="off"
          spellCheck={false}
          placeholder={item.format === "output" ? "Ce se afișează?" : "Răspunsul tău"}
          value={value}
          onChange={(ev) => change(ev.target.value)}
        />
      )}
    </form>
  )
}
