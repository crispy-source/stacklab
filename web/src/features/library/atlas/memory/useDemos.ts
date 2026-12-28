// Stările demonstrațiilor, pe componentă, cât este deschisă inspecția.
import { useLayoutEffect, useRef, useState } from "react"
import {
  dequeStart,
  mapStart,
  vectorStart,
  type DequeState,
  type MapState,
  type State,
  type Step,
  type VectorState,
} from "./model"

type States = { vector: VectorState; deque: DequeState; map: MapState }
export type Id = keyof States
const starts: States = { vector: vectorStart, deque: dequeStart, map: mapStart }

export type Demo<S extends State = State> = {
  readonly state: S
  // Ultimul pas executat; lipsește la început și după resetare.
  readonly step?: Step<S>
  // Crește la fiecare pas și la resetare: desenul animă numai ce apare cât este pe ecran.
  readonly serial: number
  // Alegerile din panou (de exemplu indexul i).
  readonly inputs: Readonly<Record<string, number>>
}
type All = { [K in Id]?: Demo<States[K]> }

// onStep: singurul loc prin care trece fiecare pas executat, inclusiv cele refuzate.
export function useDemos(open: boolean, onStep?: (step: Step) => void) {
  const [all, set] = useState<All>({})
  // Starea logică este imediată: clicurile rapide pornesc din ultima stare, chiar înaintea redesenării.
  const latest = useRef(all)
  const commit = (next: All) => set((latest.current = next))
  useLayoutEffect(() => {
    if (!open && Object.keys(latest.current).length) commit({})
  }, [open])

  const read = <K extends Id>(id: K): Demo<States[K]> =>
    (latest.current[id] as Demo<States[K]> | undefined) ?? { state: starts[id], serial: 0, inputs: {} }
  const write = <K extends Id>(id: K, demo: Demo<States[K]>) => commit({ ...latest.current, [id]: demo } as All)

  return {
    read,
    run<K extends Id>(id: K, operation: (state: States[K]) => Step<States[K]>) {
      const demo = read(id)
      const step = operation(demo.state)
      write(id, { ...demo, state: step.after, step, serial: demo.serial + 1 })
      onStep?.(step)
    },
    choose(id: Id, name: string, value: number) {
      const demo = read(id)
      write(id, { ...demo, inputs: { ...demo.inputs, [name]: value } })
    },
    reset<K extends Id>(id: K) {
      write(id, { state: starts[id], serial: read(id).serial + 1, inputs: {} })
    },
  }
}

export type Demos = ReturnType<typeof useDemos>
