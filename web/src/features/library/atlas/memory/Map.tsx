// Demonstrația map: comenzile din panou și nodurile din cavitatea bazei.
import { useLayoutEffect, useRef } from "react"
import { mapCenter, nodeWidth, nodeX } from "./geometry"
import {
  declarations,
  mapAccess,
  mapAssign,
  mapComparisons,
  mapFind,
  mapInsert,
  type MapState,
  type Step,
} from "./model"
import { Panel } from "./Panel"
import type { Demos } from "./useDemos"

// Alegerile din panou: cheia și valoarea.
const limits = {
  k: { min: 1, max: 9, step: 1, start: 3, name: "cheia k" },
  v: { min: 0, max: 90, step: 10, start: 30, name: "valoarea v" },
} as const
type Choice = keyof typeof limits

// Citite la apăsare, ca două clicuri rapide să nu pornească din aceeași valoare.
function chosen(demos: Demos) {
  const { k = limits.k.start, v = limits.v.start } = demos.read("map").inputs
  return { k, v }
}

function Stepper({ demos, id }: { demos: Demos; id: Choice }) {
  const { min, max, step, name } = limits[id]
  const value = chosen(demos)[id]
  const move = (by: number) => demos.choose("map", id, Math.max(min, Math.min(max, chosen(demos)[id] + by)))
  return (
    <div className="atlas-demo-stepper" role="group" aria-label={name[0].toUpperCase() + name.slice(1)}>
      <span aria-hidden="true">{id}</span>
      <button aria-label={"Scade " + name} aria-disabled={value <= min} onClick={() => move(-step)}>
        −
      </button>
      <output>{value}</output>
      <button aria-label={"Crește " + name} aria-disabled={value >= max} onClick={() => move(step)}>
        +
      </button>
    </div>
  )
}

export function MapPanel({ demos }: { demos: Demos }) {
  const { state, step } = demos.read("map")
  const { k, v } = chosen(demos)
  const action = (op: string, label: string, operation: (s: MapState, k: number, v: number) => Step<MapState>) => (
    <button
      className="atlas-demo-action"
      // Numele se schimbă cu alegerile; data-op rămâne.
      data-op={op}
      onClick={() => {
        const { k, v } = chosen(demos)
        demos.run("map", (s) => operation(s, k, v))
      }}
    >
      {label}
    </button>
  )
  return (
    <Panel
      name="map"
      declaration={declarations.map}
      state={state}
      step={step}
      meters={[["size", state.items.length]]}
      notice={
        <p className="atlas-demo-caption">
          Noduri separate, în ordinea cheilor; căutarea durează un timp logaritmic. Linia din desen arată ordinea, nu
          structura din memorie, care ține de implementare.
        </p>
      }
      reset={() => demos.reset("map")}
    >
      <div className="atlas-demo-choices">
        <Stepper demos={demos} id="k" />
        <Stepper demos={demos} id="v" />
      </div>
      {action("insert", `m.insert({${k}, ${v}})`, mapInsert)}
      {action("at", `m.at(${k}) = ${v}`, mapAssign)}
      {action("find", `m.find(${k})`, mapFind)}
      {action("access", `m[${k}]`, mapAccess)}
    </Panel>
  )
}

// Ce arată desenul despre ultimul pas: nodurile marcate și un rând scurt sub ele.
function reading(step?: Step<MapState>) {
  const lit: number[] = []
  let compared: number[] = []
  let fresh: number | undefined
  let text = ""
  for (const event of step?.events ?? []) {
    if (event.type === "insert") {
      fresh = event.at
      text = `nou: {${event.at}, ${event.value}}`
    } else if (event.type === "access") {
      lit.push(event.at)
      if (event.previous !== undefined) text = `${event.previous} → ${event.value}`
      else if (fresh === undefined)
        text = step!.op === "insert" ? `${event.at} există deja` : `m[${event.at}] → ${event.value}`
    } else if (event.type === "search") {
      compared = mapComparisons(step!.before, event.key)
      if (event.found) lit.push(event.key)
      text = `${compared.join(" → ")}: ${event.found ? "găsit" : "end()"}`
    }
  }
  return { lit, compared, fresh, text }
}

const easing = "cubic-bezier(0.2, 0.7, 0.22, 1)"
const still = "translate(0px, 0px)"

// Nodul are deja locul final în DOM, deci o animație anulată lasă starea corectă.
function animate(node: SVGGElement, step: Step<MapState>) {
  const running: Animation[] = []
  const play = (selector: string, frames: Keyframe[], duration: number, delay = 0) =>
    node.querySelectorAll(selector).forEach((element) => {
      running.push(element.animate(frames, { delay, duration, easing, fill: "backwards" }))
    })
  const appear = [{ opacity: 0 }, { opacity: 1 }]
  const { compared, fresh } = reading(step)
  if (fresh !== undefined) {
    // Nodurile vechi alunecă din locurile lor, iar cel nou coboară între ele.
    const { before, after } = step
    before.items.forEach(({ key }, i) => {
      const to = after.items.findIndex((p) => p.key === key)
      const by = nodeX(i, before.items.length) - nodeX(to, after.items.length)
      play(`[data-key="${key}"]`, [{ transform: `translate(${by}px, 0px)` }, { transform: still }], 360)
    })
    play(
      `[data-key="${fresh}"]`,
      [
        { opacity: 0, transform: "translate(0px, -34px)" },
        { opacity: 1, transform: still },
      ],
      320,
      160,
    )
    play(".demo-link", appear, 300, 300)
    return running
  }
  // Comparațiile se aprind pe rând, apoi apare rezultatul.
  compared.forEach((key, i) => play(`[data-key="${key}"] .demo-ring`, appear, 160, i * 180))
  const after = compared.length * 180
  if (compared.length) {
    play(".demo-result", appear, 200, after)
    return running
  }
  for (const event of step.events)
    if (event.type === "access")
      play(
        `[data-key="${event.at}"] ${event.previous === undefined ? ".demo-ring" : '[data-part="value"]'}`,
        [{ opacity: 0.1 }, { opacity: 1 }],
        360,
      )
  return running
}

export function MapArt({ demos, still: quiet, font, minor }: { demos: Demos; still: boolean; font: number; minor: number }) {
  const { state, step, serial } = demos.read("map")
  const root = useRef<SVGGElement>(null)
  // Ultimul pas deja văzut: la revenirea pe map, desenul apare direct, fără să repete animația.
  const seen = useRef(serial)
  useLayoutEffect(() => {
    const fresh = seen.current !== serial
    seen.current = serial
    if (!fresh || quiet || !step) return
    const running = animate(root.current!, step)
    return () => running.forEach((a) => a.cancel())
  }, [serial, quiet])

  const { lit, compared, fresh, text } = reading(step)
  const [center, y] = mapCenter
  const half = font * 1.25
  const count = state.items.length
  const left = (i: number) => nodeX(i, count) - nodeWidth / 2
  return (
    <g ref={root} className="demo-map" style={{ fontSize: font }}>
      {state.items.slice(1).map((pair, i) => (
        <line key={pair.key} className="demo-link" x1={left(i) + nodeWidth} y1={y} x2={left(i + 1)} y2={y} />
      ))}
      {state.items.map(({ key, value }, i) => {
        const mark = fresh === key ? " fresh" : lit.includes(key) ? " lit" : ""
        const x = nodeX(i, count)
        return (
          <g key={key} className={"demo-node" + mark + (compared.includes(key) ? " compared" : "")} data-key={key}>
            <rect className="demo-box" x={left(i)} y={y - half} width={nodeWidth} height={2 * half} rx={8} />
            <rect className="demo-ring" x={left(i)} y={y - half} width={nodeWidth} height={2 * half} rx={8} />
            <line x1={left(i) + 6} y1={y} x2={left(i) + nodeWidth - 6} y2={y} />
            <text data-part="key" x={x} y={y - font * 0.6}>
              {key}
            </text>
            <text data-part="value" x={x} y={y + font * 0.64}>
              {value}
            </text>
          </g>
        )
      })}
      {text && (
        <text className="demo-result" x={center} y={y + half + minor * 0.9} style={{ fontSize: minor }}>
          {text}
        </text>
      )}
    </g>
  )
}
