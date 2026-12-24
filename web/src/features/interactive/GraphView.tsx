import { useState } from "react"
import { Panel, Indicators } from "./Panel"
import { graphs, type GraphState } from "./graph"
const standard = [
  [0, 0],
  [53, 132],
  [177, 57],
  [177, 207],
  [337, 207],
  [337, 57],
  [455, 132],
]
const layouts = {
  bfs: [
    [0, 0],
    [53, 132],
    [180, 57],
    [330, 57],
    [455, 132],
    [255, 207],
  ],
  vizitat: [
    [0, 0],
    [53, 132],
    [255, 57],
    [255, 207],
    [455, 132],
  ],
  "bfs-matrice": [
    [0, 0],
    [53, 132],
    [134, 57],
    [215, 207],
    [296, 57],
    [377, 207],
    [458, 132],
  ],
}
function name(s: GraphState, v: number) {
  return s.lesson === "bfs" || s.lesson === "vizitat" ? String.fromCharCode(64 + v) : String(v)
}
function Network({ s, previous }: { s: GraphState; previous?: GraphState }) {
  const points = s.lesson ? layouts[s.lesson] : standard
  const [dfsPath, compare] = useState(false)
  return (
    <>
      <svg
        className="simDiagram"
        viewBox="0 0 510 264"
        role="img"
        aria-label={"Muchii " + s.edges.map((e) => e.map((v) => name(s, v)).join("–")).join(", ")}
      >
        {s.edges.map(([a, b], i) => {
          const [x, y] = points[a],
            [u, v] = points[b]
          const d = `M${x} ${y} Q${(x + u) / 2} ${(y + v) / 2 + (x === u ? 0 : y + v < 264 ? -24 : 24)} ${u} ${v}`
          const descending = s.dfs && s.used.includes(i) && !previous?.used.includes(i)
          const reverse = s.active === (descending ? a : b)
          return (
            <g
              key={a + "-" + b}
              className={
                "simEdge " +
                (dfsPath
                  ? i < 3
                    ? "lit"
                    : ""
                  : i === s.current
                    ? "lit flow"
                    : s.used.includes(i)
                      ? "taken"
                      : "") +
                (reverse ? " returning" : "")
              }
            >
              <path d={d} pathLength={100} />
              <path d={d} pathLength={100} className="spark" />
            </g>
          )
        })}
        {points.slice(1).map(([x, y], i) => {
          const v = i + 1
          const status =
            s.active === v ? "active" : s.done.includes(v) ? "done" : s.work.includes(v) ? "seen" : ""
          return (
            <g key={v} transform={"translate(" + x + " " + y + ")"} className={status}>
              <circle r="26" />
              <circle className="simHalo" aria-hidden="true" r="26" />
              <text y="7">{name(s, v)}</text>
              <text className="simCaption" y={y === 57 ? -36 : 46}>
                {s.lesson === "bfs" && s.distance[v] >= 0
                  ? "d=" +
                    s.distance[v] +
                    (s.parent[v] ? " · " + name(s, s.parent[v]) + "→" + name(s, v) : "")
                  : {
                      active: "Activ",
                      done: "Procesat",
                      seen: s.dfs ? "În stivă" : "În coadă",
                      "": "Nevizitat",
                    }[status]}
              </text>
            </g>
          )
        })}
      </svg>
      {s.lesson === "bfs" && (
        <button className="simCompare" aria-pressed={dfsPath} onClick={() => compare(!dfsPath)}>
          Evidențiază DFS prin B
        </button>
      )}
      {s.lesson === "bfs-matrice" && (
        <div className="simMatrix" role="group" aria-label="Linia matricei">
          {s.row.map((cell, i) => (
            <span key={i} aria-current={s.vars.v === i + 1 ? "step" : undefined}>
              {s.active ? cell : "–"}
            </span>
          ))}
        </div>
      )}
      <div className="simMetric">{dfsPath ? "DFS · A → B → C → D · 3 muchii" : s.metric}</div>
    </>
  )
}
export default function GraphView({ id, answer }: { id: keyof typeof graphs; answer: string }) {
  const [late, setLate] = useState(false)
  return (
    <Panel
      family="Graph Explorer"
      trace={id === "vizitat" ? graphs[id](answer, late) : graphs[id](answer)}
      visual={(s, previous) => <Network s={s} previous={previous} />}
      details={(s, previous, seek) => (
        <div className="simNetwork">
          {id === "vizitat" && (
            <button
              className="simCompare"
              aria-pressed={late}
              onClick={() => {
                seek(0)
                setLate(!late)
              }}
            >
              Marcare la extragere · {late ? "Da" : "Nu"}
            </button>
          )}
          <Indicators names={s.dfs ? ["u"] : ["st", "dr", "u", "v"]} values={s.vars} />
          <div className="simQueue">
            <small>{s.dfs ? "Stivă · nod / vecini" : "Coadă"}</small>
            <div className="simTokens">
              {!s.work.length && "∅"}
              {standard.slice(1).map((_, k) => {
                const duplicate = s.late && k === 4,
                  v = duplicate ? 4 : k + 1,
                  position = (work: number[]) => work.indexOf(v, duplicate ? work.indexOf(v) + 1 : 0),
                  i = position(s.work),
                  exit = position(previous?.work ?? [])
                return (
                  <span
                    key={v}
                    aria-hidden={i < 0}
                    style={{
                      transform:
                        i < 0
                          ? "translate(" + Math.max(0, exit) * 100 + "%, -12px) scale(.8)"
                          : "translateX(" + i * 100 + "%)",
                    }}
                  >
                    {name(s, v)}
                    {s.dfs ? " / " + (s.cursors[i] ?? 0) : ""}
                  </span>
                )
              })}
            </div>
          </div>
          <div className="simOrder">
            <small>{s.dfs ? "Intrare" : "Extragere"}</small>
            {s.order.map((v) => name(s, v)).join(" → ") || "—"}
          </div>
        </div>
      )}
    />
  )
}
