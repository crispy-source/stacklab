// Ce demonstrație are fiecare componentă: panoul, desenul din strat și zonele de clic de pe artefact.
import type { ReactNode } from "react"
import type { Demos } from "./useDemos"
import { VectorArt, VectorHits, VectorPanel } from "./Vector"

export type Demonstration = {
  panel: ReactNode
  // „font”: mărimea textului din desen, în unitățile ilustrației.
  art: (font: number) => ReactNode
  hits: ReactNode
}

// „still”: mișcare oprită, redusă sau pagină ascunsă; apare direct starea finală.
export function demonstration(piece: string, demos: Demos, still: boolean): Demonstration | undefined {
  if (piece !== "vector") return
  return {
    panel: <VectorPanel demos={demos} />,
    art: (font) => <VectorArt demos={demos} still={still} font={font} />,
    hits: <VectorHits demos={demos} />,
  }
}
