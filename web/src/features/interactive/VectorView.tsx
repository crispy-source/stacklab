import { Panel, Indicators } from "./Panel"
import { vectors, type VectorState } from "./vector"

function Band({
  s,
  previous,
  initial,
  names,
  swap,
}: {
  s: VectorState
  previous?: VectorState
  initial: number[]
  names: string[]
  swap: boolean
}) {
  const {
    values,
    range: [lo, hi],
    focus,
    marks,
  } = s
  const width = 100 / values.length + "%"
  return (
    <>
      <div className="simBand" data-size={values.length}>
        <div className="simCells">
          {initial.map((_, i) => (
            <div key={i} className={i < lo || i >= hi ? "excluded" : focus.includes(i) ? "compare" : ""}>
              <span>{i}</span>
            </div>
          ))}
          {initial.map((value, id) => {
            // Only the sorting pilot moves values, all unique in this permutation.
            const i = swap ? values.indexOf(value) : id
            return (
              <b
                key={"value" + id}
                className={i < lo || i >= hi ? "excluded" : focus.includes(i) ? "compare" : ""}
                style={{ width, transform: "translateX(" + 100 * i + "%)" }}
              >
                {value}
              </b>
            )
          })}
          {"st" in marks && (
            <em aria-hidden="true" style={{ transform: "translateX(" + lo * 100 + "%)", width }} />
          )}
          <i
            style={{
              transform:
                "translateX(" + (100 * lo) / values.length + "%) scaleX(" + (hi - lo) / values.length + ")",
            }}
          />
        </div>
        {names.map((name) => {
          const i = marks[name] ?? previous?.marks[name] ?? 0
          const edge = name === "dr" || name === "st"
          return (
            <strong
              aria-hidden={marks[name] === undefined}
              key={name}
              className={name}
              data-closed={lo === hi}
              style={{
                width,
                transform: "translateX(" + (100 * i - (edge ? 50 : 0)) + "%)",
              }}
            >
              <span>
                {name} = {i}
              </span>
            </strong>
          )
        })}
      </div>
      <div className="simMetric">
        {s.metric}
        {"dr" in marks ? " · dr exclus" : ""}
      </div>
    </>
  )
}
export default function VectorView({ id, answer }: { id: keyof typeof vectors; answer: string }) {
  const trace = vectors[id](answer)
  const names = [...new Set(trace.steps.flatMap((step) => Object.keys(step.state.marks)))]
  return (
    <Panel
      family="Algorithm Visualizer"
      trace={trace}
      visual={(s, previous) => (
        <Band
          s={s}
          previous={previous}
          names={names}
          initial={trace.steps[0].state.values}
          swap={id === "adm-inversiuni"}
        />
      )}
      details={(s) => <Indicators names={names} values={s.marks} />}
    />
  )
}
