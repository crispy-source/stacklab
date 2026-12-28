// Demonstrația deque: comenzile din panou și blocurile de pe placă.
import { useLayoutEffect, useRef } from "react"
import { blockCorners, blockStep, cellCorners, cellStart, cellWidth, dequeAxis, traces } from "./geometry"
import {
  blockSize,
  declarations,
  dequeBlocks,
  dequeCaption,
  dequeLimit,
  dequePop,
  dequePush,
  type DequeState,
  type End,
  type Step,
} from "./model"
import { Panel } from "./Panel"
import type { Demos } from "./useDemos"

const ends: End[] = ["front", "back"]

export function DequePanel({ demos }: { demos: Demos }) {
  const { state, step } = demos.read("deque")
  const full = state.items.length >= dequeLimit
  const empty = !state.items.length
  // La limită butonul rămâne focalizabil; apăsat, modelul refuză și explică.
  const action = (name: string, off: boolean, operation: (s: DequeState) => Step<DequeState>) => (
    <button
      className="atlas-demo-action"
      aria-disabled={off}
      aria-describedby={off ? "atlas-demo-limit" : undefined}
      onClick={() => demos.run("deque", operation)}
    >
      {name}
    </button>
  )
  return (
    <Panel
      name="deque"
      declaration={declarations.deque}
      state={state}
      step={step}
      meters={[["size", state.items.length]]}
      notice={
        <>
          <p className="atlas-demo-caption">{dequeCaption}</p>
          {(full || empty) && (
            <p className="atlas-demo-limit" id="atlas-demo-limit">
              {full
                ? `push_front și push_back sunt oprite: demonstrația ține cel mult ${dequeLimit} elemente.`
                : "Deque-ul este gol: pop_front și pop_back ar avea comportament nedefinit."}
            </p>
          )}
        </>
      }
      reset={() => demos.reset("deque")}
    >
      {/* Coloana din stânga lucrează la front, cea din dreapta la back, ca pe placă. */}
      <div className="atlas-demo-ends">
        {ends.map((end) => (
          <div key={"push" + end}>{action("push_" + end, full, (s) => dequePush(s, end))}</div>
        ))}
        {ends.map((end) => (
          <div key={"pop" + end}>{action("pop_" + end, empty, (s) => dequePop(s, end))}</div>
        ))}
      </div>
    </Panel>
  )
}

const easing = "cubic-bezier(0.2, 0.7, 0.22, 1)"
const still = "translate(0px, 0px)"
const aside = (x: number) => `translate(${x}px, 0px)`

// Elementul are deja locul final în DOM, deci o animație anulată lasă starea corectă.
function animate(node: SVGGElement, step: Step<DequeState>) {
  const running: Animation[] = []
  const play = (selector: string, frames: Keyframe[], duration: number) =>
    node.querySelectorAll(selector).forEach((element) => {
      running.push(element.animate(frames, { duration, easing, fill: "backwards" }))
    })
  const event = step.events[0]
  if (event?.type !== "insert" && event?.type !== "remove") return running
  // Fereastra mutată (numai la pop): blocurile și elementele alunecă împreună.
  const shift = (step.after.view - step.before.view) * blockStep
  if (shift) play(".demo-block, .demo-item", [{ transform: aside(shift) }, { transform: still }], 360)
  // Spre ce parte este capătul folosit.
  const outward = event.end === "front" ? -36 : 36
  // Impulsul vine spre cip la inserare și pleacă la eliminare.
  const travel = traces[event.end!].map(([x, y]) => ({ opacity: 1, transform: `translate(${x}px, ${y}px)` }))
  play(`[data-pulse="${event.end}"]`, event.type === "insert" ? travel : travel.reverse(), 520)
  if (event.type === "insert")
    play(
      `[data-item="${event.at}"]`,
      [
        { opacity: 0, transform: aside(outward) },
        { opacity: 1, transform: still },
      ],
      320,
    )
  else
    play(
      ".demo-old",
      [
        { opacity: 1, transform: still },
        { opacity: 0, transform: aside(outward) },
      ],
      320,
    )
  return running
}

export function DequeArt({ demos, still: quiet, font, minor }: { demos: Demos; still: boolean; font: number; minor: number }) {
  const { state, step, serial } = demos.read("deque")
  const root = useRef<SVGGElement>(null)
  // Ultimul pas deja văzut: la revenirea pe deque, desenul apare direct, fără să repete animația.
  const seen = useRef(serial)
  useLayoutEffect(() => {
    const fresh = seen.current !== serial
    seen.current = serial
    if (!fresh || quiet || !step) return
    const running = animate(root.current!, step)
    return () => running.forEach((a) => a.cancel())
  }, [serial, quiet])

  const event = step?.events[0]
  // Cifrele sunt îngustate cât să încapă în celulă; înălțimea lor rămâne cea a fontului.
  const narrow = Math.min(1, (cellWidth * 0.82) / (font * 0.6))
  const cell = (position: number, view: number, value: number) => {
    const block = Math.floor(position / blockSize)
    const slot = block - view
    const index = position - block * blockSize
    const [x] = cellStart(slot, index)
    return (
      <>
        <polygon points={cellCorners(slot, index).join(" ")} />
        <text transform={`translate(${x + cellWidth / 2} ${dequeAxis}) scale(${narrow} 1)`}>{value}</text>
      </>
    )
  }
  return (
    <g ref={root} className="demo-deque" style={{ fontSize: font }}>
      {ends.map((end) => (
        <g key={end} className="demo-pulse" data-pulse={end}>
          <circle r={20} />
          <circle r={9} />
        </g>
      ))}
      <g style={{ fontSize: minor }}>
        <text x={400} y={608}>
          front
        </text>
        <text x={860} y={608}>
          back
        </text>
        <text x={630} y={662}>
          reprezentare conceptuală
        </text>
      </g>
      {dequeBlocks(state).map(({ id, cells }) => (
        <g key={id} className="demo-block" data-block={id}>
          <polygon className="demo-block-frame" points={blockCorners(id - state.view).join(" ")} />
          {cells.map(
            (value, i) =>
              value === null && (
                <polygon key={i} className="demo-free" points={cellCorners(id - state.view, i).join(" ")} />
              ),
          )}
        </g>
      ))}
      {state.items.map((value, i) => {
        const position = state.first + i
        const lit = event?.type === "insert" && event.at === position
        return (
          <g key={position} className={"demo-item" + (lit ? " lit" : "")} data-item={position}>
            {cell(position, state.view, value)}
          </g>
        )
      })}
      {/* Elementul scos se vede numai cât pleacă, în locul în care era. */}
      {event?.type === "remove" && (
        <g key={serial} className="demo-old">
          {cell(event.at, step!.before.view, event.value)}
        </g>
      )}
    </g>
  )
}
