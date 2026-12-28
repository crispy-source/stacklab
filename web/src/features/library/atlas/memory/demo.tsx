// Ce demonstrație are fiecare componentă: panoul, desenul din strat și zonele de clic de pe artefact.
import type { ReactNode } from "react"
import { DequeArt, DequePanel } from "./Deque"
import { MapArt, MapPanel } from "./Map"
import type { Demos } from "./useDemos"
import { VectorArt, VectorHits, VectorPanel } from "./Vector"

export type Demonstration = {
  panel: ReactNode
  // „least”: cel mai mic text citibil (12 px pe ecran), în unitățile ilustrației.
  art: (least: number) => ReactNode
  hits?: ReactNode
}

// Celulele și nodurile au mărime fixă: un text mai mare ar ieși din ele și din conturul stratului.
// Contează numai în scene foarte mici, unde aceleași date se citesc în panou.
const fitted = (least: number) => Math.min(Math.max(32, least), 40)
// Textele ajutătoare sunt mai mici decât valorile, ca elementele să rămână în prim-plan.
const minor = (least: number) => Math.max(22, least)

// „still”: mișcare oprită, redusă sau pagină ascunsă; apare direct starea finală.
export function demonstration(piece: string, demos: Demos, still: boolean): Demonstration | undefined {
  if (piece === "vector")
    return {
      panel: <VectorPanel demos={demos} />,
      art: (least) => <VectorArt demos={demos} still={still} font={Math.max(28, least)} minor={minor(least)} />,
      hits: <VectorHits demos={demos} still={still} />,
    }
  if (piece === "deque")
    return {
      panel: <DequePanel demos={demos} />,
      art: (least) => <DequeArt demos={demos} still={still} font={fitted(least)} minor={minor(least)} />,
    }
  if (piece === "map")
    return {
      panel: <MapPanel demos={demos} />,
      art: (least) => <MapArt demos={demos} still={still} font={fitted(least)} minor={minor(least)} />,
    }
}
