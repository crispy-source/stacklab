import { CallStack } from "./CallStack"
import { useState } from "react"
import { Indicators, Panel } from "./Panel"
import type { Lane } from "./lanes"
import { sequences } from "./sequences"
import "./sequence.css"

function Strip({ row }: { row: Lane }) {
  const { label, slots, values, focus, tags, order, cuts, links, blocks } = row
  const count = slots ?? values.length
  const cells = Array.from({ length: count }, (_, i) => i)
  const width = 100 / count + "%"
  function status(i: number) {
    if (i < 0 || i >= values.length) return "vacant"
    return focus?.includes(i) ? "compare" : ""
  }
  return (
    <div className="simStrip" data-dense={count >= 10} data-blocks={blocks} role="group" aria-label={label}>
      <div>{label}</div>
      <div className="simCells">
        {cells.map((i) => (
          <div key={i} className={status(i)} data-cut={cuts?.includes(i)}>
            <span aria-hidden={i >= values.length}>{tags?.[i]}</span>
            {links && i < count - 1 && <small>→</small>}
          </div>
        ))}
        {!blocks &&
          cells.map((id) => {
            const i = order ? order.indexOf(id) : id
            return (
              <b
                key={"token" + id}
                className={status(i)}
                style={{ width, transform: "translateX(" + 100 * (i < 0 ? id : i) + "%)" }}
              >
                {values[i]}
              </b>
            )
          })}
      </div>
    </div>
  )
}

export default function SequenceView({ id, answer }: { id: keyof typeof sequences; answer: string }) {
  const [batch, setBatch] = useState(false)
  const [fix, setFix] = useState(false)
  const trace =
    id === "revenire-back"
      ? sequences[id](answer, fix)
      : id === "coada-stive" && batch
        ? sequences[id](answer, "++++----")
        : sequences[id](answer)
  const names = [...new Set(trace.steps.flatMap((step) => Object.keys(step.state.vars)))]
  const slots = new Map<number, number>()
  for (const step of trace.steps) step.state.frames?.forEach((frame, i) => slots.set(frame.id, i))
  return (
    <Panel
      family="Algorithm Visualizer"
      trace={trace}
      visual={(s) => (
        <>
          {s.history && <Lights history={s.history} current={s.vars.m} />}
          {id === "cost-alternant" && <Ratios costs={s.rows[0].values} />}
          {s.rows.map((row, i) => (
            <Strip key={i} row={row} />
          ))}
          <div className="simMetric">{s.metric}</div>
        </>
      )}
      details={(s, _, seek) => (
        <>
          {s.frames && (
            <>
              <button
                className="simSchedule"
                aria-pressed={fix}
                onClick={() => {
                  seek(0)
                  setFix(!fix)
                }}
              >
                Anulare la revenire · {fix ? "Da" : "Nu"}
              </button>
              <CallStack frames={s.frames} slots={slots} depth={3} />
            </>
          )}
          {id === "coada-stive" && (
            <button className="simSchedule" aria-pressed={batch} onClick={() => setBatch(!batch)}>
              Toate inserările la început · {batch ? "Da" : "Nu"}
            </button>
          )}
          <Indicators names={names} values={s.vars} />
        </>
      )}
    />
  )
}

function Lights({ history, current }: { history: number[][]; current: number }) {
  const [selected, select] = useState(12)
  const h = history[selected - 1]
  return (
    <div className="simLights">
      <div>
        {history.map((divisors, i) => {
          const lit = divisors.length % 2 === 1
          return (
            <button
              key={i}
              data-lit={lit}
              aria-current={current === i + 1 ? "step" : undefined}
              aria-pressed={selected === i + 1}
              aria-label={"Becul " + (i + 1) + (lit ? " aprins" : " stins")}
              onClick={() => select(i + 1)}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
      Bec {selected} · Divizori întâlniți
      <br />
      {h.join(" · ") || "—"}
    </div>
  )
}

function Ratios({ costs }: { costs: Lane["values"] }) {
  const [linear, setLinear] = useState(false)
  const [filter, setFilter] = useState(0)
  return (
    <div className="simRatios">
      <div>
        {Array.from({ length: 10 }, (_, i) => {
          const n = i + 1
          const show = i < costs.length && (!filter || filter === (n % 2) + 1)
          const ratio = Number(costs[i] ?? 0) / (linear ? n : n * n)
          return (
            <span
              key={n}
              aria-hidden={!show}
              style={{ opacity: show ? 1 : 0, height: ratio * (linear ? 9 : 90) + "%" }}
            >
              {ratio < 1 ? "1/" + n : ratio}
            </span>
          )
        })}
      </div>
      <button className="simSchedule" onClick={() => setLinear(!linear)}>
        Raport · T(n) / {linear ? "n" : "n²"}
      </button>
      <button className="simSchedule" onClick={() => setFilter((filter + 1) % 3)}>
        n · {["Toate", "Pare", "Impare"][filter]}
      </button>
    </div>
  )
}
