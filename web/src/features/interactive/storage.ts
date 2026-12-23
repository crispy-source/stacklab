import { board } from "./lanes"
import { check } from "./trace"

export function copies(answer: string) {
  const t = board("Copii simultane", "16 întregi · intrarea exclusă", [
    "// Intrăm în f(n)",
    "if(n>1){",
    "  // Copiem n/2 întregi",
    "  // Apel prin referință",
    "} // Distrugem copia",
    "return;",
  ])
  const frames: number[] = [],
    blocks: number[] = []
  let peak = 0
  function emit(line: number, why: string) {
    const live = blocks.reduce((a, b) => a + b, 0)
    peak = Math.max(peak, live)
    let offset = 0
    const cuts = blocks.map((v) => (offset += v)).slice(0, -1)
    t.step(
      line,
      why,
      [
        { label: "Cadre · n local", slots: 5, values: frames, focus: [frames.length - 1] },
        {
          label: "Copii · " + (blocks.join(" + ") || "∅"),
          blocks: true,
          slots: 15,
          values: Array(live).fill(""),
          cuts,
          focus: Array.from({ length: blocks.at(-1) ?? 0 }, (_, i) => live - 1 - i),
        },
      ],
      "Memorie auxiliară",
      { cadre: frames.length, vii: live, maxim: peak },
    )
  }
  function call(n: number) {
    frames.push(n)
    emit(0, "Intrăm în f(" + n + "). Parametrul este o referință.")
    if (n > 1) {
      blocks.push(n / 2)
      emit(2, "Copia locală rămâne vie pe durata apelului următor.")
      emit(3, "Transmitem copia prin referință.")
      call(n / 2)
      blocks.pop()
      emit(4, "La ieșirea din bloc se distruge copia locală.")
    }
    frames.pop()
    emit(
      5,
      frames.length
        ? "Revenim în apelul precedent."
        : "Cele n−1 valori copiate domină stiva de adâncime logaritmică.",
    )
  }
  call(16)
  check(peak === 15)
  return t.finish("Θ(n)", answer)
}

export function growth(answer: string) {
  const t = board("Costul realocărilor", "17 inserări · model cu dublare", [
    "if(size==cap){",
    "  cap=cap ? 2*cap : 1;",
    "  total+=size;",
    "}",
    "++size; // element nou",
  ])
  let size = 0,
    cap = 0,
    total = 0
  for (let i = 1; i <= 17; i++) {
    let moved = 0
    function emit(line: number, why: string) {
      t.step(
        line,
        why,
        [
          {
            label: "Capacitate · " + cap,
            slots: 32,
            blocks: true,
            values: Array(cap).fill(""),
            tags: Array.from({ length: cap }, (_, j) => (j < size ? "•" : "")),
            focus: Array.from({ length: line === 2 ? moved : line === 4 ? 1 : 0 }, (_, j) =>
              line === 4 ? size - 1 : j,
            ),
          },
        ],
        "Inserarea " + i + " · mutate " + moved,
        { size, cap, total },
      )
    }
    emit(0, "Verificăm dacă mai există loc.")
    if (size === cap) {
      cap = cap ? 2 * cap : 1
      emit(1, "Rezervăm spațiu conform regulii din exercițiu.")
      moved = size
      total += moved
      emit(2, "Mutăm doar cele " + moved + " elemente vechi.")
    }
    size++
    emit(4, "Scrierea elementului nou nu intră în totalul mutărilor.")
  }
  return t.finish(total, answer)
}

export function queue(answer: string, operations = "++-++---") {
  const t = board("O coadă, două stive", "Vârf la dreapta · A → B", [
    "A.push(x);",
    "// La extragere:",
    "if(B.empty())",
    "  while(!A.empty()){",
    "    x=A.top(); A.pop();",
    "    B.push(x);",
    "  }",
    "B.pop();",
  ])
  const a: number[] = [],
    b: number[] = [],
    out: number[] = []
  const n = operations.split("+").length - 1
  check(n > 0 && n <= 5 && /^[+-]+$/.test(operations))
  const counts = Array<number>(n).fill(0)
  let next = 0,
    push = 0,
    pop = 0
  function emit(line: number, x: number, why: string) {
    counts[x - 1]++
    if (line === 0 || line === 5) push++
    else pop++
    t.step(
      line,
      why,
      [
        { label: "A · intrare", values: a, slots: n, focus: [a.length - 1] },
        { label: "B · ieșire", values: b, slots: n, focus: [b.length - 1] },
        {
          label: "Operații pe element",
          values: counts,
          focus: [x - 1],
          tags: counts.map((_, j) => String(j + 1)),
        },
      ],
      line === 4 ? "În transfer · " + x : "Ieșiri · " + (out.join(" ") || "∅"),
      { push, pop, total: push + pop },
    )
  }
  for (const op of operations) {
    if (op === "+") {
      a.push(++next)
      emit(0, next, "Adăugăm " + next + " în A.")
      continue
    }
    if (!b.length)
      while (a.length) {
        const x = a.pop()!
        emit(4, x, "B era goală la începutul transferului. Scoatem " + x + " din A.")
        b.push(x)
        emit(5, x, "Punem " + x + " în B. Continuăm până se golește A.")
      }
    const x = b.pop()
    check(x === out.length + 1)
    out.push(x)
    emit(
      7,
      x,
      out.length === n
        ? "Fiecare element are două push și două pop, indiferent de ordinea validă."
        : "Extragem " + x + " din B în ordinea sosirii.",
    )
  }
  check(counts.every((c) => c === 4))
  return t.finish((push + pop) / n + "n", answer)
}
