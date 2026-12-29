import { Plus } from "lucide-react"
import { useLab } from "../context"
import { Figure } from "./art"

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <section className="empty">
      <Figure />
      {children}
    </section>
  )
}
export function NewCard({ secondary }: { secondary?: boolean }) {
  const { go, deck } = useLab()
  return (
    <button className={secondary ? "outline" : "primary"} onClick={() => go("editor", deck)}>
      <Plus />
      Card nou
    </button>
  )
}
export function Welcome() {
  const { modal } = useLab()
  return (
    <Empty>
      <h2>Începe cu un pachet</h2>
      <p>Grupează întrebările pe care vrei să le exersezi.</p>
      <button className="primary" onClick={() => modal({ type: "deck" })}>
        <Plus />
        Pachet nou
      </button>
    </Empty>
  )
}
