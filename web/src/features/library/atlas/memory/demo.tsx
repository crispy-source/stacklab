// Ce demonstrație are fiecare componentă: panoul, desenul din strat și zonele de clic de pe artefact.
import type { ReactNode } from "react"
import { DequeArt, DequePanel } from "./Deque"
import { MapArt, MapPanel } from "./Map"
import type { Demos } from "./useDemos"
import { VectorArt, VectorHits, VectorPanel } from "./Vector"

export type Demonstration = {
  panel: ReactNode
  // „font”: mărimea textului din desen, în unitățile ilustrației.
  art: (font: number) => ReactNode
  hits?: ReactNode
}

// Celulele și nodurile au mărime fixă: un text mai mare ar ieși din ele și din conturul stratului.
// Contează numai în scene foarte mici, unde aceleași date se citesc în panou.
const fitted = (font: number) => Math.min(font, 40)

// „still”: mișcare oprită, redusă sau pagină ascunsă; apare direct starea finală.
export function demonstration(piece: string, demos: Demos, still: boolean): Demonstration | undefined {
  if (piece === "vector")
    return {
      panel: <VectorPanel demos={demos} />,
      art: (font) => <VectorArt demos={demos} still={still} font={font} />,
      hits: <VectorHits demos={demos} />,
    }
  if (piece === "deque")
    return {
      panel: <DequePanel demos={demos} />,
      art: (font) => <DequeArt demos={demos} still={still} font={fitted(font)} />,
    }
  if (piece === "map")
    return {
      panel: <MapPanel demos={demos} />,
      art: (font) => <MapArt demos={demos} still={still} font={fitted(font)} />,
    }
}
