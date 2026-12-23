import { Panel, Indicators } from "./Panel"
import { machines, type Machine } from "./inspect"
function Growth({ growth, n }: { growth: Machine["growth"]; n: number }) {
  const harmonic = growth === "harmonic"
  const f = (n: number) => (harmonic ? n * Math.log2(n) : n)
  return (
    <div className="simGrowth">
      <small>
        Model asimptotic · <span>{harmonic ? "n log₂ n" : "n"}</span>
      </small>
      <svg viewBox="0 0 300 92" role="img" aria-label="Funcție de referință, fără constante">
        <path d="M30 4V72H290" fill="none" stroke="#90a0b7" />
        {[0, 8, 16].map((n) => (
          <g key={n}>
            <text x="15" y={76 - n * 4}>
              {(n * f(16)) / 16}
            </text>
            <text x={30 + n * 15} y="88">
              {n}
            </text>
          </g>
        ))}
        <text x="288" y="88">
          n
        </text>
        <polyline
          points={Array.from(
            { length: 16 },
            (_, i) => 45 + 15 * i + "," + (72 - (64 * f(i + 1)) / f(16)),
          ).join(" ")}
          fill="none"
          stroke="var(--lime)"
          strokeWidth="2.5"
        />
        <circle
          cx={30 + n * 15}
          cy={72 - (64 * f(n)) / f(16)}
          r="5"
          fill="var(--lime)"
          stroke="#070a0f"
          strokeWidth="2"
        />
      </svg>
    </div>
  )
}
export default function InspectorView({ id, answer }: { id: keyof typeof machines; answer: string }) {
  return (
    <Panel
      family="Execution & Complexity Inspector"
      trace={machines[id](answer)}
      visual={(s) => (
        <>
          {s.grid ? (
            <div
              className="simGrid"
              style={{
                gridTemplateColumns: "repeat(" + (s.grid.length + 1) + ",1fr)",
              }}
            >
              <span>i∖j</span>
              {s.grid.map((_, j) => (
                <span className={s.grid?.some((row) => row[j] && row[j] === s.count) ? "axis" : ""} key={j}>
                  {j + s.origin!}
                </span>
              ))}
              {s.grid.flatMap((row, i) => [
                <span className={s.count && row.includes(s.count) ? "axis" : ""} key={"i" + i}>
                  {i + s.origin!}
                </span>,
                ...row.map((v, j) => (
                  <b key={i + "-" + j} className={v ? (v === s.count ? "latest" : "visited") : ""}>
                    {v || ""}
                  </b>
                )),
              ])}
            </div>
          ) : (
            <Indicators names={s.grid ? ["n", "i", "j"] : ["b", "e", "r"]} values={s.vars} />
          )}
          <div className="simMetric">
            {s.unit} · total exact {s.count}
            {s.grid && "   /   Ordinea vizitelor"}
          </div>
        </>
      )}
      details={(s) =>
        s.grid && (
          <>
            <Indicators names={s.grid ? ["n", "i", "j"] : ["b", "e", "r"]} values={s.vars} />
            <Growth growth={s.growth} n={s.vars.n} />
          </>
        )
      }
    />
  )
}
