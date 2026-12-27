// Artefactul: ilustrația aprobată, piesele ei, zonele de clic și etichetele.
import { useState, type CSSProperties } from "react"
import type { Family, Piece, Point } from "./pieces"

const pct = (n: number) => (n / 12.54).toFixed(3) + "%"
const polygon = (p: Point[]) => "polygon(" + p.map(([x, y]) => pct(x) + " " + pct(y)).join(",") + ")"
const at = ([x, y]: Point) => ({ "--x": x / 12.54, "--y": y / 12.54 }) as CSSProperties

// Împărțire a întregului PNG CORE: decupajele nu pierd nimic din ilustrație.
const coreCuts: Record<string, string> = {
  tipuri: "polygon(0 0,46% 0,46% 26%,35% 26%,29.4% 32.8%,29.4% 66%,35% 74%,46% 74%,46% 100%,0 100%)",
  clase: "polygon(29.4% 32.8%,35% 26%,63% 26%,69.7% 34.6%,69.7% 66%,63% 74%,35% 74%,29.4% 66%)",
  referinte: "polygon(100% 0,54% 0,54% 26%,63% 26%,69.7% 34.6%,69.7% 66%,63% 74%,54% 74%,54% 100%,100% 100%)",
}

// Depărtarea pieselor CORE în inspector. Aceleași valori mută decupajele, contururile și ancorele.
function spread(id: string, selected?: string) {
  if (!selected) return { dx: 0, k: 1 }
  if (id === "clase") return { dx: 0, k: selected === "clase" ? 1.4 : 1 }
  const share = selected === "clase" ? 0.12 : 0.04
  return { dx: (id === "tipuri" ? -share : share) * 1254, k: 1 }
}
// Centrul în jurul căruia se mărește procesorul.
const chip = [627, 619.5] as const

const partTransform = (id: string, selected?: string) => {
  const { dx, k } = spread(id, selected)
  return k !== 1 ? `scale(${k})` : dx ? `translateX(${pct(dx)})` : undefined
}
// Aceeași mișcare în unitățile desenului SVG.
const zoneTransform = (id: string, selected?: string) => {
  const { dx, k } = spread(id, selected)
  return k !== 1
    ? `translate(${chip[0]}px, ${chip[1]}px) scale(${k}) translate(${-chip[0]}px, ${-chip[1]}px)`
    : dx
      ? `translate(${dx}px, 0)`
      : undefined
}
const viewTransform = (selected?: Piece) =>
  selected &&
  `translate(627px, 627px) scale(${selected.camera.z}) translate(${-selected.camera.x}px, ${-selected.camera.y}px)`

// Unde ajunge un punct al piesei după depărtare și apropiere.
function moved([x, y]: Point, id: string, selected?: Piece): Point {
  if (!selected) return [x, y]
  const { dx, k } = spread(id, selected.id)
  const px = k !== 1 ? chip[0] + (x - chip[0]) * k : x + dx
  const py = k !== 1 ? chip[1] + (y - chip[1]) * k : y
  const { camera } = selected
  return [627 + (px - camera.x) * camera.z, 627 + (py - camera.y) * camera.z]
}

// Trasee de sevă preluate din demonstratorul V2.1.
const trunk = "M590 1011 L615 993 L613 936 L629 852 C608 771 630 731 683 700 C733 664 701 620 654 602 Q616 590 582 552 "
const sap: Record<string, string[]> = {
  iteratori: [
    trunk + "C527 471 605 452 649 408 S730 403 788 324 Q830 269 758 248 Q703 224 682 174",
    trunk + "Q535 474 464 465 Q413 460 394 393 T324 303",
    "M787 325 Q857 288 870 243 T996 182 L1050 211",
  ],
  cautare: ["M706 619 Q706 558 776 550 T871 530 T1016 519"],
  sortare: ["M350 914 L497 861 Q615 813 630 746 Q674 700 683 700", "M975 839 L769 779 Q683 742 700 674"],
}

const galaxies = [
  { id: "o1", x: 385, y: 181, r: 190, ratio: 0.4, angle: -13, core: [9, 6] },
  { id: "on2", x: 727, y: 421, r: 330, ratio: 0.46, angle: -9, core: [11, 7] },
  { id: "on", x: 622, y: 718, r: 250, ratio: 0.16, angle: 7, core: [10, 3.5] },
]

function Sap({ selected }: { selected?: string }) {
  return (
    <svg className="atlas-fx atlas-pulse" viewBox="0 0 1254 1254">
      {Object.entries(sap).map(([id, paths]) => (
        <g key={id} className={!selected ? "" : selected === id ? "on" : "off"}>
          {paths.map((d, i) => (
            <path key={i} className="atlas-sap" d={d} pathLength={1000} style={{ animationDelay: -i * 1.3 + "s" }} />
          ))}
        </g>
      ))}
    </svg>
  )
}

function Stars({ selected }: { selected?: string }) {
  return (
    <svg className="atlas-fx atlas-pulse" viewBox="0 0 1254 1254">
      {galaxies.map((g) => (
        <g
          key={g.id}
          className={selected && selected !== g.id ? "off" : ""}
          transform={`translate(${g.x} ${g.y}) rotate(${g.angle}) scale(1 ${g.ratio})`}
        >
          <g className="atlas-orbit">
            {Array.from({ length: 46 }, (_, i) => {
              const radius = g.r * Math.sqrt((i + 3) / 49)
              const turn = i * 2.4
              return (
                <circle
                  key={i}
                  cx={Math.cos(turn) * radius}
                  cy={Math.sin(turn) * radius}
                  r={1 + (i % 4) * 0.7}
                  fill={i % 3 ? "#d6b4ff" : "#fff"}
                  opacity={0.35 + (i % 5) * 0.13}
                />
              )
            })}
          </g>
        </g>
      ))}
    </svg>
  )
}

function Art({ family, selected, boosted }: { family: Family; selected?: Piece; boosted: boolean }) {
  const [state, set] = useState<"loading" | "ready" | "failed">("loading")
  const image = (className: string, style?: CSSProperties) => (
    <img className={className} style={style} src={family.image} alt="" draggable={false} />
  )
  const camera = selected?.camera
  const galaxy = galaxies.find((g) => g.id === selected?.id)
  return (
    <div className="atlas-viewport" aria-hidden="true" data-state={state}>
      <div className={"atlas-art" + (camera && camera.z > 1.2 ? " zoomed" : "")}>
        <div
          className="atlas-camera"
          style={
            camera && {
              transform: `translate(${pct((627 - camera.x) * camera.z)}, ${pct((627 - camera.y) * camera.z)}) scale(${camera.z})`,
            }
          }
        >
          <div className="atlas-float">
            <img
              className="atlas-full"
              src={family.image}
              alt=""
              draggable={false}
              onLoad={() => set("ready")}
              onError={() => set("failed")}
            />
            {family.id === "core" &&
              family.pieces.map((p) => (
                <div
                  key={p.id}
                  className={"atlas-part part-" + p.id}
                  style={{ transform: partTransform(p.id, selected?.id) }}
                >
                  {image("atlas-cut", { clipPath: coreCuts[p.id] })}
                  {p.id === "clase" && (
                    <div className={"atlas-boost" + (boosted ? " on" : "")}>
                      {image("atlas-die")}
                      <i />
                    </div>
                  )}
                </div>
              ))}
            {family.id === "memory" &&
              // De jos în sus, ca placa de deasupra să rămână în față.
              [...family.pieces].reverse().map((p) => (
                <div key={p.id} className={"atlas-part part-" + p.id}>
                  {image("atlas-cut", { clipPath: polygon(p.outline) })}
                </div>
              ))}
            {family.id === "logic" && selected && image("atlas-lit", { clipPath: polygon(selected.outline) })}
            {family.id === "logic" && <Sap selected={selected?.id} />}
            {family.id === "nexus" &&
              galaxies.map((g) => {
                const mask = `radial-gradient(ellipse ${g.core[0]}% ${g.core[1]}% at ${pct(g.x)} ${pct(g.y)}, #000 45%, transparent)`
                return (
                  <div key={g.id} className="atlas-nucleus" style={{ maskImage: mask }}>
                    <img src={family.image} alt="" draggable={false} style={{ transformOrigin: pct(g.x) + " " + pct(g.y) }} />
                  </div>
                )
              })}
            {family.id === "nexus" &&
              galaxy &&
              (() => {
                const mask = `radial-gradient(ellipse ${pct(galaxy.r * 1.25)} ${pct(Math.max(95, galaxy.r * galaxy.ratio * 1.2))} at ${pct(galaxy.x)} ${pct(galaxy.y)}, #000 55%, transparent)`
                return image("atlas-lit", { maskImage: mask })
              })()}
            {family.id === "nexus" && <Stars selected={selected?.id} />}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Stage({
  family,
  pieces,
  notes,
  selected,
  boosted,
  select,
}: {
  family: Family
  pieces: Piece[]
  // Numărul de carduri pe piesă, numai pentru pachetele fără ilustrație proprie.
  notes?: Record<string, string>
  selected?: Piece
  boosted?: boolean
  select: (piece: Piece) => void
}) {
  const [hot, point] = useState("")
  const [failed, fail] = useState(false)
  const hover = (id: string) => ({
    onPointerEnter: () => point(id),
    onPointerLeave: () => point(""),
  })
  // În CORE piesele rămân marcate și în inspector; la celelalte familii marcajele se ascund.
  const marked = !selected || family.id === "core"
  const anchorOf = (p: Piece) => moved(p.anchor, p.id, selected)
  const labelOf = ({ id, label: [x, y] }: Piece): Point => [x + spread(id, selected?.id).dx * 0.4, y]
  return (
    <div
      className={"atlas-frame family-" + family.id + (selected ? " focus focus-" + selected.id : "")}
      onErrorCapture={() => fail(true)}
    >
      <div className="atlas-square">
        <Art family={family} selected={selected} boosted={!!boosted} />
        {failed && <p className="atlas-broken">Ilustrația nu s-a putut încărca. Etichetele rămân utilizabile.</p>}
        {marked && (
          <svg className="atlas-map" viewBox="0 0 1254 1254" aria-hidden="true">
            {pieces.map((p) => {
              const [x, y] = anchorOf(p)
              const [lx, ly] = labelOf(p)
              const lead =
                p.align === "start"
                  ? `M${x} ${y} L${lx - 45} ${ly} H${lx - 6}`
                  : p.id === "clase"
                    ? `M${x} ${y} V${ly + 40}`
                    : `M${x} ${y} L${lx + (lx < 627 ? 20 : -20)} ${ly + 42}`
              return (
                <g key={p.id} className={hot === p.id || selected?.id === p.id ? "hot" : ""}>
                  <g className="atlas-zone" style={{ transform: viewTransform(selected) }}>
                    <g className="atlas-zone" style={{ transform: zoneTransform(p.id, selected?.id) }}>
                      <polygon
                        data-zone={p.id}
                        points={p.outline.join(" ")}
                        onClick={() => select(p)}
                        {...hover(p.id)}
                      />
                    </g>
                  </g>
                  <path className="atlas-lead" d={lead} />
                  <circle className="atlas-lead" cx={x} cy={y} r={7} />
                </g>
              )
            })}
          </svg>
        )}
        {marked && (
          <div className="atlas-marks" aria-hidden="true">
            {pieces.map((p, i) => (
              <span key={p.id} className="atlas-dot" style={at(anchorOf(p))}>
                {i + 1}
              </span>
            ))}
          </div>
        )}
        {family.id === "core" && selected?.id === "clase" && (
          <div className="atlas-chips" aria-hidden="true">
            <svg viewBox="0 0 1254 1254">
              <path d="M505 1005V1045 M750 1005V1045" />
            </svg>
            <span className={boosted ? "on" : ""} style={at([495, 1090])}>
              <b>a</b>
              {boosted ? 1000 : 800} MHz
            </span>
            <span style={at([760, 1090])}>
              <b>b</b>
              800 MHz
            </span>
          </div>
        )}
      </div>
      {marked && (
        <ol className="atlas-labels">
          {pieces.map((p, i) => (
            <li key={p.id}>
              <button
                className={"atlas-label" + (hot === p.id || selected?.id === p.id ? " hot" : "")}
                data-piece={p.id}
                data-align={p.align}
                aria-current={selected?.id === p.id || undefined}
                style={at(labelOf(p))}
                onClick={() => select(p)}
                onFocus={() => point(p.id)}
                onBlur={() => point("")}
                {...hover(p.id)}
              >
                <span className="atlas-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="atlas-name">{p.name}</span>
                <small>
                  {p.part}
                  {notes && " · " + notes[p.id]}
                </small>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
