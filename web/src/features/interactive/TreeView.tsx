import { useLayoutEffect, useRef } from "react"
import { Panel } from "./Panel"
import { CallStack } from "./CallStack"
import { trees, type TreeState } from "./tree"
// Compute coordinates once from the complete topology. Only revealed branches are drawn.
function layout(nodes: TreeState["nodes"]) {
  const points: { x: number; y: number }[] = []
  let leaf = 0,
    depth = 0
  function place(i: number, d: number): number {
    depth = Math.max(depth, d)
    const children = nodes.flatMap((n, j) => (n.parent === i ? [place(j, d + 1)] : []))
    const x = children.length ? (children[0] + children.at(-1)!) / 2 : leaf++ * 74 + 40
    points[i] = { x, y: 30 + d * 70 }
    return x
  }
  place(0, 0)
  const width = leaf * 74 + 6
  for (const p of points)
    p.x = leaf === 1 ? 250 : ((p.x - 40) * (Math.max(500, width) - 80)) / (width - 80 || 1) + 40
  return {
    nodes,
    points,
    width: Math.max(500, width),
    height: depth * 70 + 60,
  }
}
function TreeCanvas({ s, geometry }: { s: TreeState; geometry: ReturnType<typeof layout> }) {
  const route = new Set<number>()
  for (let id = s.active; id >= 0; id = s.nodes[id].parent) route.add(id)
  const ref = useRef<HTMLDivElement>(null)
  const { width, height, points } = geometry
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || s.active < 0) return
    const x = (points[s.active].x * el.scrollWidth) / width
    if (x < el.scrollLeft + 34 || x > el.scrollLeft + el.clientWidth - 34)
      el.scrollLeft = x - el.clientWidth / 2
  }, [s.active, points])
  return (
    <div ref={ref} role="region" className="simTree" tabIndex={0} aria-label="Arbore, derulare locală">
      <svg
        className="simDiagram"
        viewBox={"0 0 " + width + " " + height}
        style={{ minWidth: width * 0.73 }}
        role="img"
        aria-label={s.nodes
          .map(
            (n, i) =>
              (i === s.active ? "curent " : "") +
              n.label +
              (n.value ? " " + n.value : "") +
              {
                open: " deschis",
                done: " terminat",
                solution: " soluție",
                cut: " eliminat",
              }[n.status],
          )
          .join(", ")}
      >
        {geometry.nodes.map(({ parent }, i) => {
          if (parent < 0) return null
          const a = points[parent],
            b = points[i],
            mid = (a.y + b.y) / 2
          const d = `M${a.x} ${a.y + 19} C${a.x} ${mid + 3} ${b.x} ${mid - 3} ${b.x} ${b.y - 19}`
          return (
            <g
              key={"e" + i}
              aria-hidden={!s.nodes[i]}
              className={
                "simEdge " +
                (route.has(i) ? "lit " : "") +
                (i === s.active ? "flow " : "") +
                (s.nodes[i]?.value ? "returning" : "")
              }
            >
              <path d={d} pathLength={100} />
              <path d={d} pathLength={100} className="spark" />
            </g>
          )
        })}
        {geometry.nodes.map(({ label }, i) => {
          const { status, value } = s.nodes[i] ?? {}
          return (
            <g
              key={i}
              aria-hidden={!s.nodes[i]}
              className={
                (status ?? "") + (route.has(i) ? " ancestor" : "") + (s.active === i ? " active" : "")
              }
              transform={"translate(" + points[i].x + " " + points[i].y + ")"}
            >
              <rect x="-33" y="-22" width="66" height="44" rx="11" />
              <rect className="simHalo" aria-hidden="true" x="-33" y="-22" width="66" height="44" rx="11" />
              <text y={value ? 0 : 6}>
                {status === "cut" ? "×" : status === "solution" ? "✓" : ""}
                {label}
              </text>

              <text className="simCaption" y="17">
                {!value ? "" : s.blocks ? value : "→ " + value}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
export default function TreeView({ id, answer }: { id: keyof typeof trees; answer: string }) {
  const trace = trees[id](answer)
  const geometry = layout(trace.steps.at(-1)!.state.nodes)
  const depth = Math.max(...trace.steps.map((x) => x.state.frames.length))
  const slots = new Map<number, number>()
  for (const step of trace.steps) step.state.frames.forEach((f, i) => slots.set(f.id, i))
  return (
    <Panel
      family="Recursion Explorer"
      trace={trace}
      visual={(s) => (
        <>
          <TreeCanvas s={s} geometry={geometry} />
          <div className="simMetric">{s.metric}</div>
        </>
      )}
      details={(s) => (
        <>
          {s.blocks ? (
            <div>
              <small>Blocuri sărite</small>
              <div className="simBlocks">
                {geometry.nodes
                  .filter((n) => n.status === "cut")
                  .map((n) => (
                    <span aria-hidden={!s.nodes.some((x) => x.label === n.label)} key={n.label}>
                      {n.label}… {n.value}
                    </span>
                  ))}
              </div>
            </div>
          ) : (
            <CallStack slots={slots} frames={s.frames} depth={depth} />
          )}
          <div className="simLegend">
            {s.blocks
              ? "× bloc anterior · ✓ țintă"
              : "Contur luminos · pas curent   → retur   ✓ soluție   × respins"}
          </div>
        </>
      )}
    />
  )
}
