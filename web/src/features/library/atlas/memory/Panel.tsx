// Panoul comun al demonstrațiilor MEMORY: comenzi, cod, stare înainte → după și explicație.
import type { ReactNode } from "react"
import { RotateCcw } from "lucide-react"
import { highlighted } from "../Inspector"
import { show as contents } from "./model"
import "./demo.css"

export function Panel<S>({
  name,
  declaration,
  state,
  step,
  meters,
  show = contents as unknown as (state: S) => string,
  notice,
  reset,
  children,
}: {
  name: string
  declaration: string
  state: S
  step?: { code: string; note: string; before: S; after: S; refused?: true }
  show?: (state: S) => string
  // Mărimi citite separat, de exemplu size și capacity.
  meters?: [string, number][]
  notice?: ReactNode
  reset: () => void
  // Butoanele operațiilor.
  children: ReactNode
}) {
  const states: [string, S][] = step
    ? [
        ["Înainte", step.before],
        ["După", step.after],
      ]
    : [["Stare", state]]
  return (
    <section className="atlas-demo-panel" aria-label={"Demonstrație " + name}>
      <div className="atlas-demo-controls" role="group" aria-label="Operații">
        {children}
        <button onClick={reset}>
          <RotateCcw className="lucide" />
          Resetează
        </button>
      </div>
      {notice}
      {meters && (
        <dl className="atlas-demo-meters">
          {meters.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd data-meter={term}>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="atlas-demo-result" aria-live="polite" aria-atomic="true">
        <p className={"atlas-demo-kind" + (step?.refused ? " refused" : "")}>
          {!step ? "Declarație" : step.refused ? "Refuzat: nu se execută" : "Cod executat"}
        </p>
        <pre>
          <code dangerouslySetInnerHTML={{ __html: highlighted(step?.code ?? declaration) }} />
        </pre>
        <dl className="atlas-demo-states">
          {states.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{show(value)}</dd>
            </div>
          ))}
        </dl>
        {step && <p className="atlas-demo-note">{step.note}</p>}
      </div>
    </section>
  )
}
