// Panoul și desenul comun pentru demonstrațiile CORE, LOGIC și NEXUS.
import { useLayoutEffect, useRef, useState } from "react"
import { Panel } from "../memory/Panel"
import { sims, type Step } from "./model"
import "./sims.css"

type Run = { state: any; step?: Step<any>; serial: number }

// Stările țin cât este deschisă inspecția, ca la MEMORY.
export function useSims(open: boolean, onStep: () => void) {
  const [all, set] = useState<Record<string, Run>>({})
  // Clicurile rapide pornesc din ultima stare, chiar înaintea redesenării.
  const latest = useRef(all)
  const commit = (next: Record<string, Run>) => set((latest.current = next))
  useLayoutEffect(() => {
    if (!open && Object.keys(latest.current).length) commit({})
  }, [open])
  const read = (id: string): Run => latest.current[id] ?? { state: sims[id].start, serial: 0 }
  const write = (id: string, run: Run) => commit({ ...latest.current, [id]: run })
  return { read, write, onStep }
}
type Sims = ReturnType<typeof useSims>

function SimPanel({ id, store }: { id: string; store: Sims }) {
  const sim = sims[id]
  const { state, step, serial } = store.read(id)
  const move = (key: string, by: number) => {
    const { min, max, change } = sim.steppers!.find((s) => s.key === key)!
    const now = store.read(id)
    const value = Math.max(min, Math.min(max, now.state[key] + by))
    if (value === now.state[key]) return
    const next = { ...now.state, [key]: value }
    store.write(id, { state: change ? change(next) : next, serial: now.serial + 1 })
  }
  return (
    <Panel
      name={id}
      declaration={sim.declaration(state)}
      state={state}
      step={step}
      show={sim.show}
      meters={sim.meters?.(state)}
      reset={() => store.write(id, { state: sim.start, serial: serial + 1 })}
    >
      {sim.steppers && (
        <div className="atlas-demo-choices">
          {sim.steppers.map(({ key, name, min, max, step: by = 1 }) => (
            <div key={key} className="atlas-demo-stepper" role="group" aria-label={name}>
              <span aria-hidden="true">{name}</span>
              <button aria-label={"Scade " + name} aria-disabled={state[key] <= min} onClick={() => move(key, -by)}>
                −
              </button>
              <output>{state[key]}</output>
              <button aria-label={"Crește " + name} aria-disabled={state[key] >= max} onClick={() => move(key, by)}>
                +
              </button>
            </div>
          ))}
        </div>
      )}
      {sim.actions.map((action) => (
        <button
          key={action.id}
          className="atlas-demo-action"
          data-op={action.id}
          onClick={() => {
            const now = store.read(id)
            const { after = now.state, code, note } = action.run(now.state)
            const refused = after === now.state ? (true as const) : undefined
            store.onStep()
            store.write(id, {
              state: after,
              step: { code, note, before: now.state, after, refused },
              serial: now.serial + 1,
            })
          }}
        >
          {action.label(state)}
        </button>
      ))}
    </Panel>
  )
}

// Numai valori, fără texte explicative peste ilustrație.
// Forma unei celule, centrată în origine.
function Shape({ kind, w, h }: { kind: "chip" | "gem" | "star"; w: number; h: number }) {
  const [x, y] = [w / 2, h / 2]
  if (kind === "star")
    return (
      <>
        <circle className="shape" r={x} />
        <ellipse className="trim" rx={x * 1.45} ry={y * 0.5} transform="rotate(-18)" />
      </>
    )
  if (kind === "gem") {
    const tip = Math.min(16, x * 0.4)
    return (
      <>
        <path className="shape" d={`M${-x - 4} 0L${tip - x} ${-y}H${x - tip}L${x + 4} 0L${x - tip} ${y}H${tip - x}Z`} />
        <path className="trim" d={`M${tip - x + 3} ${6 - y}H${x - tip - 3}`} />
      </>
    )
  }
  const cut = 12
  return (
    <>
      <path className="shape" d={`M${cut - x} ${-y}H${x}V${y - cut}L${x - cut} ${y}H${-x}V${cut - y}Z`} />
      <path className="trim" d={[-1, 0, 1].map((i) => `M${i * x * 0.45} ${-y}v-9M${i * x * 0.45} ${y}v9`).join("")} />
    </>
  )
}

const shapes: Record<string, "chip" | "gem" | "star"> = {
  tipuri: "chip",
  referinte: "chip",
  iteratori: "gem",
  cautare: "gem",
  sortare: "gem",
  o1: "star",
  on: "star",
  on2: "star",
}

function SimArt({ id, store, font }: { id: string; store: Sims; font: number }) {
  const { state, serial } = store.read(id)
  return (
    <g style={{ fontSize: font }}>
      {sims[id].links?.(state).map(({ d, beam }, i) => (
        <path key={i + d} className={"sim-link" + (beam ? " beam" : "")} d={d} pathLength={1} />
      ))}
      {sims[id].cells(state).map(({ key, x, y, value, mark, order = 0, width = 72, size = 68 }) => (
        <g key={key} className={"sim-cell " + (mark ?? "")} style={{ transform: `translate(${x}px, ${y}px)` }}>
          {/* Cheia cu numărul pasului repornește aprinderea la fiecare pas. */}
          <g key={mark === "lit" ? serial : "still"} style={{ animationDelay: order * 45 + "ms" }}>
            <Shape kind={shapes[id]} w={width} h={size} />
            <text>{value}</text>
          </g>
        </g>
      ))}
    </g>
  )
}

export function simulation(piece: string, store: Sims) {
  if (!sims[piece]) return
  return {
    panel: <SimPanel id={piece} store={store} />,
    art: (least: number) => <SimArt id={piece} store={store} font={Math.min(Math.max(32, least), 40)} />,
  }
}
