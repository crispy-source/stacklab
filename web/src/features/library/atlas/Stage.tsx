// Artefactul: ilustrația aprobată, piesele ei, zonele de clic și etichetele.
// Camera și depărtarea pieselor sunt proprietăți CSS înregistrate; numai ele au tranziție. Imaginea, contururile,
// ancorele și liniile se calculează din aceleași valori interpolate, deci rămân lipite și la întreruperi.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react"
import { labelHeights } from "./labels"
import { useMedia } from "./media"
import type { Demonstration } from "./memory/demo"
import type { Family, Piece, Point } from "./pieces"

const pct = (n: number) => +(n / 12.54).toFixed(3) + "%"
const round = (n: number) => +n.toFixed(2)
const at = ([x, y]: Point) => ({ "--x": x / 12.54, "--y": y / 12.54 }) as CSSProperties

// Împărțiri ale întregului PNG: decupajele nu pierd nimic din ilustrație.
const cuts: Record<string, string> = {
  tipuri: "polygon(0 0,46% 0,46% 26%,35% 26%,29.4% 32.8%,29.4% 66%,35% 74%,46% 74%,46% 100%,0 100%)",
  clase: "polygon(29.4% 32.8%,35% 26%,63% 26%,69.7% 34.6%,69.7% 66%,63% 74%,35% 74%,29.4% 66%)",
  referinte: "polygon(100% 0,54% 0,54% 26%,63% 26%,69.7% 34.6%,69.7% 66%,63% 74%,54% 74%,54% 100%,100% 100%)",
}

// MEMORY: deplasarea verticală a straturilor (vector, deque, map) pentru fiecare piesă aleasă, în limitele
// specificației. Aceleași limite sunt în atlas.css, unde se adaugă parallaxul.
const apart: Record<string, Record<string, number>> = {
  vector: { vector: -38, deque: 6, map: 14 },
  deque: { vector: -44, deque: 0, map: 40 },
  map: { vector: -16, deque: -8, map: 40 },
}
// Mijlocul fiecărui strat: scala stratului ales pornește din el, deci nu îl mută în sus sau în jos.
const middles: Record<string, number> = { vector: 310, deque: 619.5, map: 920 }

// Depărtarea pieselor în inspector. Aceleași valori mută decupajele, contururile și ancorele.
// oy: înălțimea din care se scalează piesa; implicit centrul procesorului.
function spread(id: string, selected?: string): { dx: number; dy: number; k: number; oy?: number } {
  const still = { dx: 0, dy: 0, k: 1 }
  if (id in middles)
    return { dx: 0, dy: apart[selected ?? ""]?.[id] ?? 0, k: selected === id ? 1.02 : 1, oy: middles[id] }
  if (!selected) return still
  if (id === "clase") return { ...still, k: selected === "clase" ? 1.4 : 1 }
  if (id !== "tipuri" && id !== "referinte") return still
  // Depărtare mică: între banda de pachete și panou, piesele laterale trebuie să rămână în scenă.
  const share = selected === "clase" ? 0.06 : 0.04
  return { ...still, dx: (id === "tipuri" ? -share : share) * 1254 }
}

const slide = (id: string, selected?: string) => {
  const { dx, dy, k, oy } = spread(id, selected)
  return { "--part-x": round(dx), "--part-y": round(dy), "--part-k": k, "--oy": oy } as CSSProperties
}
const rest = { x: 627, y: 627, z: 1 }
// Cât stă numărul deasupra ancorei pe mobil.
const reach = 95
const aim = ({ x, y, z }: Piece["camera"]) =>
  ({ "--cam-x": round((627 - x) * z), "--cam-y": round((627 - y) * z), "--cam-z": z }) as CSSProperties

// Unde ajunge un punct al piesei după depărtare și apropiere; aceeași formulă ca în atlas.css (--px, --py).
function moved([x, y]: Point, id: string, selected?: Piece): Point {
  const { dx, dy, k, oy = 619.5 } = spread(id, selected?.id)
  const px = 627 + (x - 627) * k + dx
  const py = oy + (y - oy) * k + dy
  const camera = selected?.camera ?? rest
  return [round(627 + (px - camera.x) * camera.z), round(627 + (py - camera.y) * camera.z)]
}

// Trasee de sevă peste trunchiul și ramurile desenate, de la rădăcini spre coroană.
// Cele două rădăcini de pe cip se unesc la baza trunchiului, în (626, 766).
const roots = [
  "M628 873 C630 852 652 838 650 820 C648 800 628 788 626 766 ",
  "M607 866 C608 860 612 856 612 849 C604 842 574 818 604 804 C616 790 625 782 626 766 ",
]
const trunk =
  "C628 746 648 733 668 719 C696 700 712 680 710 650 C698 612 660 598 625 575 C590 550 568 520 556 490 "
const sap: Record<string, string[]> = {
  iteratori: [
    roots[0] +
      trunk +
      "C548 450 580 405 625 378 C680 345 745 335 792 292 C822 264 820 235 795 205 C775 185 745 175 720 165",
    roots[1] + trunk + "C530 470 480 462 440 440 C405 418 395 380 360 350 C335 325 300 310 260 292",
    "M792 292 C840 260 870 250 905 240 C950 222 990 205 1040 200",
  ],
  cautare: ["M710 650 C705 610 725 580 765 558 C805 548 845 535 880 512 C910 495 950 492 995 495"],
  sortare: [
    "M265 857 C330 850 380 836 440 826 C520 815 590 800 632 762 C660 735 690 705 705 680",
    "M975 858 C900 850 860 825 800 815 C740 800 715 750 710 690",
    "M375 915 C420 895 440 880 470 866 C540 835 600 800 632 762",
  ],
}

// Impulsurile dintre straturile MEMORY stau în golurile dintre plăci și urcă de la bază spre sticlă.
const impulses = [
  "M215 748V634",
  "M215 505V372",
  "M1045 758V638",
  "M1045 508V374",
  "M545 880V800",
  "M720 880V800",
]

const galaxies = [
  { id: "o1", x: 385, y: 181, r: 190, ratio: 0.4, angle: -13, hue: -32, star: "#a9d4ff", turn: 46 },
  { id: "on2", x: 727, y: 421, r: 330, ratio: 0.46, angle: -9, hue: 0, star: "#d6b4ff", turn: 90 },
  { id: "on", x: 622, y: 718, r: 250, ratio: 0.16, angle: 7, hue: 34, star: "#ffb9d8", turn: 62 },
]

// Zonele luminate au margini moi, fără decupaje dreptunghiulare.
const glow = (spots: [number, number, number, number][]) =>
  spots.map(([x, y, rx, ry]) => `radial-gradient(ellipse ${pct(rx)} ${pct(ry)} at ${pct(x)} ${pct(y)}, #000 62%, transparent)`).join()
const lit: Record<string, string> = {
  iteratori: glow([
    [280, 310, 300, 200],
    [860, 205, 330, 200],
    [600, 450, 130, 190],
  ]),
  cautare: glow([[905, 505, 290, 150]]),
  sortare: glow([[627, 910, 540, 270]]),
}

// Copiile colorate ale galaxiilor înlocuiesc zonele lor din ilustrație: suprapuse, lumina semitransparentă s-ar aduna.
const galaxyZone = (g: (typeof galaxies)[number]): [number, number, number, number] => [
  g.x,
  g.y,
  g.r * 1.2,
  Math.max(95, g.r * g.ratio * 1.25),
]
const outside = galaxies
  .map(galaxyZone)
  .map(([x, y, rx, ry]) => `radial-gradient(ellipse ${pct(rx)} ${pct(ry)} at ${pct(x)} ${pct(y)}, transparent 62%, #000)`)
  .join()

function Sap({ selected }: { selected?: string }) {
  return (
    <svg className="atlas-fx atlas-pulse atlas-seva" viewBox="0 0 1254 1254">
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

// Centrul și mărimea aurei aurii pentru fiecare piesă LOGIC.
const halos: Record<string, [number, number, number, number]> = {
  iteratori: [600, 290, 470, 250],
  cautare: [890, 505, 300, 140],
  sortare: [627, 910, 500, 230],
}

// Apare la selecție: două inele care se deschid, o lumină care respiră și scântei care urcă.
function Aura({ id }: { id: string }) {
  const [x, y, rx, ry] = halos[id]
  return (
    <svg className="atlas-fx atlas-pulse atlas-aura" viewBox="0 0 1254 1254">
      <defs>
        <radialGradient id="atlas-gold">
          <stop offset="0" stopColor="#ffe7a3" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#ffb454" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffb454" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="aura-glow" cx={x} cy={y} rx={rx} ry={ry} fill="url(#atlas-gold)" />
      {[0, 1].map((i) => (
        <ellipse key={i} className="aura-ring" cx={x} cy={y} rx={rx} ry={ry} style={{ animationDelay: i * 0.22 + "s" }} />
      ))}
      {Array.from({ length: 28 }, (_, i) => {
        // Spirală de aur: scânteile se împrăștie uniform, fără numere aleatoare.
        const spread = Math.sqrt((i + 1) / 28)
        const turn = i * 2.39996
        return (
          <circle
            key={i}
            className="aura-mote"
            cx={x + Math.cos(turn) * rx * spread * 0.9}
            cy={y + Math.sin(turn) * ry * spread}
            r={2 + (i % 3)}
            style={{ animationDelay: -(i % 9) * 0.42 + "s" }}
          />
        )
      })}
    </svg>
  )
}

function Impulses() {
  return (
    <svg className="atlas-fx atlas-pulse atlas-impulses" viewBox="0 0 1254 1254">
      {impulses.map((d, i) => (
        <g key={d}>
          <path className="atlas-wire" d={d} />
          <path className="atlas-impulse" d={d} pathLength={1000} style={{ animationDelay: -i * 0.47 + "s" }} />
        </g>
      ))}
    </svg>
  )
}

function Stars({ selected }: { selected?: string }) {
  return (
    <svg className="atlas-fx atlas-pulse" viewBox="0 0 1254 1254">
      {galaxies.map((g) => (
        <g key={g.id} className={!selected ? "" : selected === g.id ? "on" : "off"}>
          <g transform={`translate(${g.x} ${g.y}) rotate(${g.angle}) scale(1 ${g.ratio})`}>
            <g className="atlas-orbit" style={{ animationDuration: g.turn + "s" }}>
              {Array.from({ length: 40 }, (_, i) => {
                const radius = g.r * Math.sqrt((i + 3) / 43)
                const turn = i * 2.4
                return (
                  <circle
                    key={i}
                    cx={Math.cos(turn) * radius}
                    cy={Math.sin(turn) * radius}
                    r={1 + (i % 4) * 0.7}
                    fill={i % 3 ? g.star : "#fff"}
                    opacity={0.35 + (i % 5) * 0.13}
                  />
                )
              })}
            </g>
          </g>
        </g>
      ))}
    </svg>
  )
}

function Art({
  family,
  selected,
  chips,
  drawing,
}: {
  family: Family
  selected?: Piece
  chips: { a: number; b: number }
  // Desenul demonstrației piesei alese.
  drawing?: ReactNode
}) {
  const [state, set] = useState<"loading" | "ready" | "failed">("loading")
  // Cu straturi, ilustrația este gata numai după ce au sosit toate.
  const arrived = useRef(0)
  const layer = () => {
    if (++arrived.current === family.pieces.length) set((s) => (s === "failed" ? s : "ready"))
  }
  const image = (className: string, style?: CSSProperties) => (
    <img className={className} style={style} src={family.image} alt="" draggable={false} />
  )
  const part = (p: Piece) => slide(p.id, selected?.id)
  return (
    <div className="atlas-viewport" aria-hidden="true" data-state={state} style={{ "--far": `url("${family.far}")` } as CSSProperties}>
      <div className="atlas-art">
        <div className="atlas-camera">
          <div className={"atlas-float" + (family.id === "core" || family.id === "nexus" ? " atlas-bob" : "")}>
            {!family.layers && (
              <img
                className="atlas-full"
                style={family.id === "nexus" ? { maskImage: outside, maskComposite: "intersect" } : undefined}
                src={family.image}
                alt=""
                draggable={false}
                onLoad={() => set("ready")}
                onError={() => set("failed")}
              />
            )}
            {family.id === "core" &&
              family.pieces.map((p) => (
                <div key={p.id} className={"atlas-part part-" + p.id} style={part(p)}>
                  {image("atlas-cut", { clipPath: cuts[p.id] })}
                  {p.id === "clase" && (
                    <div className={"atlas-boost" + (chips.a > 800 ? " on" : "")}>
                      {image("atlas-die")}
                      <i />
                    </div>
                  )}
                </div>
              ))}
            {family.layers &&
              // De jos în sus, ca placa de deasupra să rămână în față.
              [...family.pieces].reverse().map((p) => (
                <div key={p.id} className={"atlas-part part-" + p.id} style={part(p)}>
                  <div className={"atlas-layer atlas-bob bob-" + p.id}>
                    <img
                      className="atlas-cut"
                      src={family.layers![p.id]}
                      alt=""
                      draggable={false}
                      onLoad={layer}
                      onError={() => set("failed")}
                    />
                    {p.id === "vector" && (
                      <div className="atlas-sheen atlas-pulse">
                        <i />
                      </div>
                    )}
                    {/* Locul demonstrațiilor: desenul se mută odată cu stratul. */}
                    <svg className={"atlas-demo demo-" + p.id} viewBox="0 0 1254 1254" aria-hidden="true">
                      {selected?.id === p.id && drawing}
                    </svg>
                  </div>
                </div>
              ))}
            {family.id === "memory" && <Impulses />}
            {family.id === "logic" &&
              family.pieces.map((p) => (
                <img
                  key={p.id}
                  className={"atlas-lit" + (selected?.id === p.id ? " on" : "")}
                  style={{ maskImage: lit[p.id] }}
                  src={family.image}
                  alt=""
                  draggable={false}
                />
              ))}
            {family.id === "logic" && <Sap selected={selected?.id} />}
            {family.id === "logic" && selected && <Aura key={selected.id} id={selected.id} />}
            {family.id === "nexus" &&
              galaxies.map((g) => (
                <div
                  key={g.id}
                  className={"atlas-lit atlas-galaxy" + (selected?.id === g.id ? " on" : selected ? " off" : "")}
                  style={{ maskImage: glow([galaxyZone(g)]), "--hue": g.hue + "deg" } as CSSProperties}
                >
                  <img
                    style={
                      {
                        transformOrigin: `${pct(g.x)} ${pct(g.y)}`,
                        "--angle": g.angle + "deg",
                        "--flat": Math.max(g.ratio, 0.3),
                      } as CSSProperties
                    }
                    src={family.image}
                    alt=""
                    draggable={false}
                  />
                </div>
              ))}
            {family.id === "nexus" && <Stars selected={selected?.id} />}
            {!family.layers && (
              <svg className="atlas-fx atlas-demo atlas-sim" viewBox="0 0 1254 1254" aria-hidden="true">
                {drawing}
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Sub această latură etichetele CORE nu mai încap în rând: se îngustează și cresc în sus, cu linia oprită sub ele.
const roomy = 590

// Latura scenei și locul ei în secțiune, în px de layout (fără scara din timpul zborului).
function useSize() {
  const frame = useRef<HTMLDivElement>(null)
  const [size, set] = useState({ side: 0, top: 0 })
  const read = () => {
    const { offsetWidth: side, offsetTop: top } = frame.current!
    set((old) => (old.side === side && old.top === top ? old : { side, top }))
  }
  useLayoutEffect(read)
  useEffect(() => {
    const observer = new ResizeObserver(read)
    observer.observe(frame.current!)
    observer.observe(frame.current!.parentElement!)
    return () => observer.disconnect()
  }, [])
  return [frame, size] as const
}

const within = (n: number) => Math.max(-1, Math.min(1, n))

// Parallax la cursor (MEMORY): un singur cadru programat, care se oprește la țintă. Scrie numai --look-x și --look-y,
// între -1 și 1, pe cadru; amplitudinea și limitele fiecărui strat sunt în atlas.css. React nu se redesenează.
function useLook(frame: RefObject<HTMLDivElement | null>, on: boolean) {
  useEffect(() => {
    const node = frame.current
    const scene = node?.parentElement
    if (!on || !node || !scene) return
    const fine = matchMedia("(pointer: fine)")
    const target = [0, 0]
    const now = [0, 0]
    let mouse: number | undefined
    let pending = 0
    let last = 0
    const step = (time: number) => {
      // Netezire după timpul scurs: nu depășește ținta, oricare ar fi rata cadrelor.
      const share = 1 - Math.exp(-(last ? time - last : 16) / 110)
      let moving = false
      target.forEach((goal, i) => {
        now[i] += (goal - now[i]) * share
        if (Math.abs(goal - now[i]) < 0.005) now[i] = goal
        else moving = true
      })
      node.style.setProperty("--look-x", now[0].toFixed(3))
      node.style.setProperty("--look-y", now[1].toFixed(3))
      last = moving ? time : 0
      pending = moving ? requestAnimationFrame(step) : 0
    }
    const aim = (x: number, y: number) => {
      if (x === target[0] && y === target[1]) return
      target[0] = x
      target[1] = y
      pending ||= requestAnimationFrame(step)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !fine.matches) return
      const { left, top, width, height } = node.getBoundingClientRect()
      mouse = e.pointerId
      aim(within(((e.clientX - left) / width) * 2 - 1), within(((e.clientY - top) / height) * 2 - 1))
    }
    // Pe ecrane cu mouse și atingere, ridicarea degetului nu recentrează ce urmărește cursorul.
    const leave = (e: PointerEvent) => {
      if (e.pointerId === mouse) aim(0, 0)
    }
    // Dispozitivul a trecut pe atingere: straturile revin direct, fără să aștepte un pointerleave.
    const change = () => {
      if (fine.matches) return
      cancelAnimationFrame(pending)
      pending = last = 0
      target.fill(0)
      now.fill(0)
      node.style.removeProperty("--look-x")
      node.style.removeProperty("--look-y")
    }
    fine.addEventListener("change", change)
    scene.addEventListener("pointermove", move)
    scene.addEventListener("pointerleave", leave)
    return () => {
      fine.removeEventListener("change", change)
      scene.removeEventListener("pointermove", move)
      scene.removeEventListener("pointerleave", leave)
      cancelAnimationFrame(pending)
      node.style.removeProperty("--look-x")
      node.style.removeProperty("--look-y")
    }
  }, [on])
}

export function Stage({
  family,
  pieces,
  notes,
  selected,
  chips,
  still,
  select,
  demo,
  children,
}: {
  family: Family
  pieces: Piece[]
  // Numărul de carduri pe piesă, numai pentru pachetele fără ilustrație proprie.
  notes?: Record<string, string>
  selected?: Piece
  chips: { a: number; b: number }
  // Mișcare oprită, redusă sau pagină ascunsă: fără parallax.
  still?: boolean
  select: (piece: Piece) => void
  demo?: Demonstration
  // Stă imediat sub artefact, înaintea etichetelor (comenzile demonstrației pe mobil).
  children?: ReactNode
}) {
  const [hot, point] = useState("")
  const [failed, fail] = useState(false)
  const hover = (id: string) => ({
    onPointerEnter: () => point(id),
    onPointerLeave: () => point(""),
  })
  const marked = (id: string) => (hot === id || selected?.id === id ? "hot" : "")
  const [frame, size] = useSize()
  // În ferestrele în care scena trece de „roomy” numai într-una din vederi, eticheta ar sări la intrarea în inspecție.
  const compact = useMedia("(max-width: 1279px)")
  useLook(frame, family.id === "memory" && !still)
  const unit = size.side / 1254
  // Textul din desen rămâne de cel puțin 12 px și în scenele mici; 1,2 este camera înmulțită cu scala stratului.
  const least = unit ? Math.ceil(12.5 / (unit * 1.2)) : 0
  // CORE are etichetele în rând, deasupra obiectului; celelalte familii, într-o coloană în dreapta.
  const column = family.id !== "core"
  // În MEMORY, imaginea depășește pătratul (.atlas-viewport din atlas.css); zonele de clic au aceeași margine.
  const margin = family.layers ? 0.035 * 1254 : 0
  // De jos în sus, ca straturile: ce este acoperit nu primește clicul. Celelalte familii nu se suprapun.
  const stacked = family.layers ? [...pieces].reverse() : pieces
  const tight = !column && unit > 0 && (size.side < roomy || !!notes || compact)
  // Poziția așezată a ancorelor; pe durata tranziției, cx și cy vin din atlas.css.
  const anchors = pieces.map((p) => moved(p.anchor, p.id, selected))
  const wanted = anchors.map(([, y]) => y)
  // Sus rămâne liber rândul comenzii de mișcare. Cu numărul de carduri, etichetele sunt mai înalte.
  // Etichetele levitează cel mult 10 unități în sus sau în jos, fiecare în faza ei: loc pentru asta între ele și la margini.
  const sway = 20 * unit
  const heights =
    column && unit
      ? labelHeights(
          wanted.map((y) => y * unit),
          { top: Math.max(0, 46 - size.top), bottom: size.side },
          (notes ? 88 : 56) + sway,
        ).map((y) => round(y / unit))
      : wanted
  // by: înălțimea etichetei; end și by + drop: capătul liniei dinspre ea.
  const places = pieces.map((p, i) => {
    const [x, y] = p.label
    if (column) return { by: heights[i], end: x - 45, drop: 0 }
    const clase = p.id === "clase"
    const end = clase ? x : x + (x < 627 ? 20 : -20)
    if (!tight) return { by: y, end, drop: clase ? 40 : 42 }
    // Aici by este baza etichetei. În scenele foarte mici, „Clase” urcă peste celelalte două.
    const base = (clase && size.side < 300 ? -150 : y) * unit + (notes ? 30 : 12)
    const floor = clase ? base : (notes ? 130 : 118) - size.top
    return { by: round(Math.max(base, floor) / unit), end, drop: 0 }
  })
  // Capătul liniei pornește din ancoră; levitația îl mută numai pe el (--lift), nu și capătul de lângă etichetă.
  const tie = (p: Piece, i: number) => ({
    className: "atlas-tie bob-" + p.id,
    style: {
      ...slide(p.id, selected?.id),
      "--ax": p.anchor[0],
      "--ay": p.anchor[1],
      "--bx": places[i].end,
      "--by": places[i].by,
      "--drop": places[i].drop,
    } as CSSProperties,
  })
  return (
    <div
      ref={frame}
      className={
        "atlas-frame family-" +
        family.id +
        (selected ? " focus focus-" + selected.id : "") +
        (tight ? " tight" : "")
      }
      style={aim(selected?.camera ?? rest)}
      onErrorCapture={() => fail(true)}
    >
      <div className="atlas-square">
        <Art family={family} selected={selected} chips={chips} drawing={demo?.art(least)} />
        {failed && <p className="atlas-broken">Ilustrația nu s-a putut încărca. Etichetele rămân utilizabile.</p>}
        <svg className="atlas-map" viewBox="0 0 1254 1254" aria-hidden="true">
          {/* Fără CORE, imaginea este decupată la pătratul scenei; zonele de clic au aceleași limite. */}
          {column && (
            <clipPath id="atlas-limits">
              <rect y={-margin} width={1254} height={1254 + 2 * margin} />
            </clipPath>
          )}
          {/* Conturul unui strat nu se desenează peste straturile de deasupra lui. */}
          {family.layers &&
            stacked.slice(0, -1).map((p, i) => (
              <mask key={p.id} id={"atlas-under-" + p.id} maskUnits="userSpaceOnUse" x={-100} y={-100} width={1454} height={1454}>
                <rect x={-100} y={-100} width={1454} height={1454} fill="#fff" />
                {stacked.slice(i + 1).map((above) => (
                  <g key={above.id} className={"atlas-bob bob-" + above.id}>
                    <g className="atlas-zone" style={slide(above.id, selected?.id)}>
                      <polygon points={above.outline.join(" ")} />
                    </g>
                  </g>
                ))}
              </mask>
            ))}
          <g clipPath={column ? "url(#atlas-limits)" : undefined}>
            <g className="atlas-view">
              {stacked.map((p, i) => (
                <g
                  key={p.id}
                  className={marked(p.id)}
                  mask={family.layers && marked(p.id) && i < stacked.length - 1 ? `url(#atlas-under-${p.id})` : undefined}
                >
                  <g className={"atlas-bob bob-" + p.id}>
                    <g className="atlas-zone" style={slide(p.id, selected?.id)}>
                      <polygon data-zone={p.id} points={p.outline.join(" ")} onClick={() => select(p)} {...hover(p.id)} />
                      {selected?.id === p.id && demo?.hits}
                    </g>
                  </g>
                </g>
              ))}
            </g>
          </g>
          {pieces.map((p, i) => (
            <g key={p.id} className={marked(p.id)}>
              <g {...tie(p, i)}>
                {/* Un segment unitate, întins din CSS între ancoră și capătul de lângă etichetă. */}
                <path className="atlas-lead atlas-slope" d="M0 0H1" />
                {/* Segmentul de lângă etichetă; în CORE are lungimea zero. */}
                <path className="atlas-lead atlas-tail" d={column ? "M0 0H39" : "M0 0H0"} />
                {/* Pe mobil, linia scurtă de la ancoră la număr. */}
                <path className="atlas-stub" d={`M0 0V${-reach}`} />
                <circle className="atlas-lead" data-anchor={p.id} cx={anchors[i][0]} cy={anchors[i][1]} r={7} />
              </g>
            </g>
          ))}
        </svg>
        <div className="atlas-marks" aria-hidden="true">
          {pieces.map((p, i) => (
            <div key={p.id} {...tie(p, i)}>
              <span className="atlas-dot" style={{ "--reach": reach } as CSSProperties}>
                {i + 1}
              </span>
            </div>
          ))}
        </div>
        {family.id === "core" && selected?.id === "clase" && (
          <div className="atlas-chips" aria-hidden="true">
            <svg viewBox="0 0 1254 1254">
              <path d="M505 1005V1045 M750 1005V1045" />
            </svg>
            {(["a", "b"] as const).map((id) => (
              <span key={id} className={chips[id] > 800 ? "on" : ""} style={at([id === "a" ? 495 : 760, 1090])}>
                <b>{id}</b>
                {chips[id]} MHz
              </span>
            ))}
          </div>
        )}
      </div>
      {children}
      <ol className="atlas-labels">
        {pieces.map((p, i) => (
          <li key={p.id}>
            <button
              // bob-<id>: aceeași fază de levitație ca ancora piesei.
              className={"atlas-label bob-" + p.id + " " + marked(p.id)}
              data-piece={p.id}
              data-align={p.align}
              aria-current={selected?.id === p.id || undefined}
              style={{ ...at(p.label), ...slide(p.id, selected?.id), "--by": places[i].by } as CSSProperties}
              onClick={() => select(p)}
              onFocus={() => point(p.id)}
              onBlur={() => point("")}
              {...hover(p.id)}
            >
              <span className="atlas-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="atlas-name">{p.name}</span>
              {/* Pachetele parțiale arată, sub explicație, piesa și câte carduri au pentru ea. */}
              {notes && <span className="atlas-hint">{p.hint}</span>}
              <small>
                {notes ? (
                  <>
                    {p.part}
                    <span className="atlas-share">
                      {p.part && " · "}
                      {notes[p.id]}
                    </span>
                  </>
                ) : (
                  p.hint
                )}
              </small>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
