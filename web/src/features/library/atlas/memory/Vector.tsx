// Demonstrația vector: comenzile din panou, desenul pe sticlă și zonele de clic ale sloturilor.
import { useLayoutEffect, useRef } from "react"
import { blockOrigin, slotCenter, slotCorners, type Point } from "./geometry"
import { declarations, vectorLimit, vectorPushBack, vectorRead, type Step, type StepEvent } from "./model"
import { Panel } from "./Panel"
import type { Demos } from "./useDemos"

// Cât din pas ocupă un slot desenat; restul este distanța până la următorul.
const share = 0.9
const points = (corners: Point[]) => corners.join(" ")
const slots = (n: number) => Array.from({ length: n }, (_, i) => i)

const read = (demos: Demos, index: number) => demos.run("vector", (state) => vectorRead(state, index))

export function VectorPanel({ demos }: { demos: Demos }) {
  const { state, step, inputs } = demos.read("vector")
  const index = inputs.i ?? 0
  const full = state.items.length >= vectorLimit
  return (
    <Panel
      name="vector"
      declaration={declarations.vector}
      state={state}
      step={step}
      meters={[
        ["size", state.items.length],
        ["capacity", state.capacity],
      ]}
      notice={
        full && (
          <p className="atlas-demo-limit" id="atlas-demo-limit">
            push_back este oprit: demonstrația ține cel mult {vectorLimit} elemente.
          </p>
        )
      }
      reset={() => demos.reset("vector")}
    >
      {/* La limită rămâne focalizabil; apăsat, modelul refuză și explică. */}
      <button
        className="atlas-demo-action"
        aria-disabled={full}
        aria-describedby={full ? "atlas-demo-limit" : undefined}
        onClick={() => demos.run("vector", vectorPushBack)}
      >
        push_back
      </button>
      <label className="atlas-demo-index">
        i
        <select
          aria-label="Indexul i"
          value={index}
          onChange={(e) => demos.choose("vector", "i", Number(e.target.value))}
        >
          {slots(vectorLimit + 1).map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </label>
      <button className="atlas-demo-action" onClick={() => read(demos, index)}>
        v[{index}]
      </button>
    </Panel>
  )
}

// Sloturile rezervate se pot alege și pe artefact. Stau între contururi, deci au aceleași transformări ca stratul.
export function VectorHits({ demos, still }: { demos: Demos; still: boolean }) {
  const { state, step, serial } = demos.read("vector")
  const { capacity, block } = state
  const root = useRef<SVGGElement>(null)
  const seen = useRef(serial)
  // La realocare, zona fiecărui element pleacă din blocul vechi odată cu valoarea lui.
  useLayoutEffect(() => {
    const fresh = seen.current !== serial
    seen.current = serial
    if (!fresh || still || !step) return
    const running = step.events.flatMap((event) =>
      event.type === "reallocate"
        ? travel(event, block).flatMap(({ index, frames, timing }) =>
            [...root.current!.querySelectorAll(`[data-slot="${index}"]`)].map((slot) => slot.animate(frames, timing)),
          )
        : [],
    )
    return () => running.forEach((a) => a.cancel())
  }, [serial, still])
  const zones = slots(capacity).map((i) => (
    <polygon
      key={i}
      className="atlas-slot"
      data-slot={i}
      points={points(slotCorners(blockOrigin(block), i))}
      onClick={() => {
        demos.choose("vector", "i", i)
        read(demos, i)
      }}
    />
  ))
  return <g ref={root}>{zones}</g>
}

const easing = "cubic-bezier(0.2, 0.7, 0.22, 1)"

const appearing = 200
const moving = 300

// Drumul fiecărui element din blocul vechi în cel nou; același pentru desen și pentru zonele de clic.
function travel({ moves }: Extract<StepEvent, { type: "reallocate" }>, block: number) {
  const [fromX, fromY] = blockOrigin(block - 1)
  const [toX, toY] = blockOrigin(block)
  const gap = moves.length > 1 ? 240 / (moves.length - 1) : 0
  return moves.map((move, i) => ({
    index: move.to.index,
    frames: [{ transform: `translate(${fromX - toX}px, ${fromY - toY}px)` }, { transform: "translate(0px, 0px)" }],
    timing: { delay: appearing + i * gap, duration: moving, easing, fill: "backwards" as const },
  }))
}

// Realocarea, în ordine: apare blocul nou, elementele se mută pe rând, blocul vechi dispare, apoi intră elementul
// nou. Cel mult 1,2 s în total. Elementul are deja locul final în DOM, deci o animație anulată lasă starea corectă.
function animate(node: SVGGElement, step: Step, block: number) {
  const running: Animation[] = []
  const play = (selector: string, frames: Keyframe[], delay: number, duration: number) =>
    node.querySelectorAll(selector).forEach((element) => {
      running.push(element.animate(frames, { delay, duration, easing, fill: "backwards" }))
    })
  const appear = [{ opacity: 0 }, { opacity: 1 }]
  let start = 0
  for (const event of step.events) {
    if (event.type === "reallocate") {
      play(".demo-frames", appear, 0, appearing)
      start = appearing
      const all = travel(event, block)
      if (!all.length) continue
      for (const { index, frames, timing } of all) play(`[data-item="${index}"]`, frames, timing.delay, timing.duration)
      start = all[all.length - 1].timing.delay + moving
      play(".demo-old", [{ opacity: 1 }, { opacity: 0 }], start, 180)
      start += 180
    } else if (event.type === "insert") {
      play(
        `[data-item="${event.at}"]`,
        [
          { opacity: 0, transform: "translate(0px, -34px)" },
          { opacity: 1, transform: "translate(0px, 0px)" },
        ],
        start,
        240,
      )
    } else if (event.type === "access") {
      play(`[data-item="${event.at}"]`, [{ opacity: 0.25 }, { opacity: 1 }], 0, 320)
    }
  }
  return running
}

export function VectorArt({ demos, still, font, minor }: { demos: Demos; still: boolean; font: number; minor: number }) {
  const { state, step, serial } = demos.read("vector")
  const { items, capacity, block } = state
  const root = useRef<SVGGElement>(null)
  // Ultimul pas deja văzut: la revenirea pe vector, desenul apare direct, fără să repete animația.
  const seen = useRef(serial)
  useLayoutEffect(() => {
    const fresh = seen.current !== serial
    seen.current = serial
    if (!fresh || still || !step) return
    const running = animate(root.current!, step, block)
    // Pasul următor, oprirea mișcării sau închiderea sar direct la ultima stare.
    return () => running.forEach((a) => a.cancel())
  }, [serial, still])

  const origin = blockOrigin(block)
  const events: readonly StepEvent[] = step?.events ?? []
  const moved = events.find((e) => e.type === "reallocate")
  const lit = events.find((e) => e.type === "access")?.at
  const frame = (from: Point, i: number) => (
    <polygon key={i} className="demo-free" data-frame={i} points={points(slotCorners(from, i, share))} />
  )
  return (
    <g ref={root} className="demo-vector" style={{ fontSize: font }}>
      {/* În planul sticlei, deasupra blocurilor; „STL” rămâne liber. */}
      <g className="demo-counts" transform="translate(318 280) rotate(-14.7)" style={{ fontSize: minor }}>
        <text data-count="size">size {items.length}</text>
        <text data-count="capacity" x={minor * 5}>
          capacity {capacity}
        </text>
      </g>
      {moved && moved.from > 0 && (
        <g key={"old" + block} className="demo-old">
          {slots(moved.from).map((i) => frame(blockOrigin(block - 1), i))}
        </g>
      )}
      <g key={"frames" + block} className="demo-frames">
        {slots(capacity).map((i) => frame(origin, i))}
      </g>
      {items.map((value, i) => {
        const [x, y] = slotCenter(origin, i, share)
        return (
          <g key={block + ":" + i} className={"demo-item" + (lit === i ? " lit" : "")} data-item={i}>
            <polygon points={points(slotCorners(origin, i, share))} />
            <text x={x} y={y}>
              {value}
            </text>
          </g>
        )
      })}
    </g>
  )
}
