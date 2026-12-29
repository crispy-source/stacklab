import {
  Component,
  lazy,
  Suspense,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type ComponentType,
} from "react"
import { createPortal } from "react-dom"
import { ScanLine, X } from "lucide-react"
import { topics, type Exercise } from "../../../../content/exercise"
import type { Draft } from "../../services/model"
import type { vectors } from "./vector"
import type { trees } from "./tree"
import type { graphs } from "./graph"
import type { machines } from "./inspect"
import type { sequences } from "./sequences"

const Sequence = lazy(() => import("./SequenceView"))
const Vector = lazy(() => import("./VectorView"))
const Tree = lazy(() => import("./TreeView"))
const Graph = lazy(() => import("./GraphView"))
const Inspector = lazy(() => import("./InspectorView"))
type Keys =
  | keyof typeof vectors
  | keyof typeof trees
  | keyof typeof graphs
  | keyof typeof machines
  | keyof typeof sequences
function connect<K extends Keys>(id: K, View: ComponentType<{ id: K; answer: string }>, version = 1) {
  return {
    id,
    version,
    render: (answer: string) => <View id={id} answer={answer} />,
  }
}
const registry = new Map(
  [
    connect("vest-comutari", Sequence),
    connect("revenire-back", Sequence),
    connect("merge-exact", Sequence),
    connect("pivot-extrem", Sequence),
    connect("frontiera-arbore", Sequence),
    connect("cost-alternant", Sequence),
    connect("bfs", Graph),
    connect("vizitat", Graph),
    connect("bfs-matrice", Graph),
    connect("rotire", Sequence),
    connect("erase", Sequence),
    connect("alg-remove", Sequence),
    connect("ferestre-negative", Sequence),
    connect("adm-capacitate", Sequence),
    connect("copii-active", Sequence),
    connect("coada-stive", Sequence),
    connect("push-copii", Sequence),
    connect("cost-lista", Sequence),
    connect("cpp-alias", Sequence),
    connect("ub-balans", Vector),
    connect("pereche-sortata", Vector),
    connect("revenire", Tree),
    connect("bac-ordine", Tree),
    connect("ubb-cifre", Tree),
    connect("arbore-apel", Tree),
    connect("adm-ramuri", Tree),
    connect("adm-ordine", Tree),
    connect("fara-vecini", Tree),
    connect("ubb-insertie", Vector),
    connect("adm-inversiuni", Vector),
    connect("adm-fereastra", Vector),
    connect("fib-apeluri", Tree),
    connect("bac-parole", Tree),
    connect("adm-permutari", Tree),
    connect("adm-bfs", Graph),
    connect("dfs-componente", Graph),
    connect("cursor-comun", Inspector),
    connect("ubb-putere", Inspector),
    connect("adm-armonic", Inspector),
  ].map((entry) => [entry.id as string, entry] as const),
)

class Fallback extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <p role="alert">Simularea nu este disponibilă. Închide panoul pentru explicația de pe card.</p>
    ) : (
      this.props.children
    )
  }
}
function Modal({ close, children, family }: { close: () => void; children: ReactNode; family: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return createPortal(
    <dialog
      ref={ref}
      className="explorer"
      data-family={family}
      aria-label="Explorare vizuală"
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="simShell">
        <button
          className="exitExplorer"
          title="Închide · Escape"
          aria-label="Închide simulatorul"
          onClick={close}
        >
          <X />
        </button>
        <div className="simPlate">{family}</div>
        <Fallback>
          <Suspense fallback={<p role="status">Se pregătește simularea…</p>}>{children}</Suspense>
        </Fallback>
      </div>
    </dialog>,
    document.body,
  )
}
function simulation(item: Exercise, card: Draft) {
  const config = registry.get(item.id)
  return !config ||
    config.version !== item.version ||
    card.version !== item.version ||
    card.question !== item.question ||
    card.answer !== item.answer ||
    card.code !== item.code ||
    card.explanation !== item.explanation ||
    card.language !== "cpp"
    ? undefined
    : config
}
export const hasSimulation = (item: Exercise, card: Draft) => !!simulation(item, card)
export function Explore({ item, card, available }: { item: Exercise; card: Draft; available: boolean }) {
  const [open, setOpen] = useState(false)
  const config = simulation(item, card)
  if (!config) return null
  // Păstrăm înălțimea verso-ului înainte de evaluare, fără un control activ.
  if (!available) return <span className="exploreAction" aria-hidden="true" />
  return (
    <>
      <button className="exploreAction" onClick={() => setOpen(true)}>
        <ScanLine />
        Explorează vizual
      </button>
      {open && (
        <Modal family={topics[item.topic][1]} close={() => setOpen(false)}>
          {config.render(item.answer)}
        </Modal>
      )}
    </>
  )
}
