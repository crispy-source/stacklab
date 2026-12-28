// Demonstrațiile CORE, LOGIC și NEXUS: numai date și funcții pure.
// Fiecare spune ce operații are, ce cod execută, ce explică și ce valori se văd pe artefact.

export type Step<S> = {
  readonly code: string
  readonly note: string
  readonly before: S
  readonly after: S
  readonly refused?: true
}
type Result<S> = { code: string; note: string; after?: S }

// O celulă de pe artefact, în coordonatele ilustrației. Aceeași cheie înseamnă aceeași valoare, deci poate aluneca.
export type Cell = {
  key: string
  x: number
  y: number
  value: string | number
  // lit: folosită acum; done: deja prelucrată; dim: scoasă din calcul.
  mark?: "lit" | "done" | "dim"
  // Al câtelea se aprinde, când pasul vizitează mai multe celule.
  order?: number
  width?: number
  size?: number
}

export type Sim<S> = {
  declaration: (state: S) => string
  start: S
  show: (state: S) => string
  meters?: (state: S) => [string, number][]
  steppers?: { key: keyof S & string; name: string; min: number; max: number; step?: number; change?: (s: S) => S }[]
  actions: { id: string; label: (s: S) => string; run: (s: S) => Result<S> }[]
  cells: (state: S) => Cell[]
  // Linii subțiri între celule; „beam” este cea folosită acum.
  links?: (state: S) => { d: string; beam?: boolean }[]
}

const define = <S>(sim: Sim<S>) => sim

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const list = (items: readonly (number | string)[]) => `{${items.join(", ")}}`

// Un rând de celule centrat în (x, y).
const row = (
  values: readonly (number | string)[],
  [x, y]: [number, number],
  each: (i: number) => Partial<Cell> = () => ({}),
  width = 72,
): Cell[] =>
  values.map((value, i) => ({
    key: String(i),
    x: x + (i - (values.length - 1) / 2) * (width + 6),
    y,
    value,
    width,
    ...each(i),
  }))

// CORE

type Types = { a: number; b: number; result: string }
const divide = (s: Types, code: string, result: string, note: string) => ({
  code: `${code};  // ${result}`,
  note,
  after: { ...s, result },
})

const types = define<Types>({
  declaration: (s) => `int a = ${s.a}, b = ${s.b};`,
  start: { a: 7, b: 2, result: "" },
  show: (s) => `a = ${s.a}, b = ${s.b}${s.result && " · rezultat " + s.result}`,
  steppers: [
    { key: "a", name: "a", min: 1, max: 20, change: (s) => ({ ...s, result: "" }) },
    { key: "b", name: "b", min: 1, max: 9, change: (s) => ({ ...s, result: "" }) },
  ],
  actions: [
    {
      id: "int",
      label: () => "a / b",
      run: (s) =>
        divide(s, "a / b", String(Math.trunc(s.a / s.b)), "Ambii operanzi sunt int, deci și câtul este int: partea zecimală se pierde."),
    },
    {
      id: "rest",
      label: () => "a % b",
      run: (s) => divide(s, "a % b", String(s.a % s.b), "Operatorul % dă restul împărțirii întregi."),
    },
    {
      id: "double",
      label: () => "double(a) / b",
      run: (s) =>
        divide(
          s,
          "double(a) / b",
          String(+(s.a / s.b).toFixed(2)),
          "Un operand double îl convertește și pe celălalt, așa că partea zecimală rămâne.",
        ),
    },
  ],
  cells: (s) => [
    { key: "a", x: 150, y: 430, value: s.a, width: 96 },
    { key: "b", x: 150, y: 520, value: s.b, width: 96 },
    ...(s.result
      ? [{ key: "result" + s.result, x: 150, y: 775, value: s.result, width: 130, mark: "lit" as const }]
      : []),
  ],
})

type Chips = { a: number; b: number }
const faster = (id: "a" | "b") => ({
  id,
  label: () => `${id}.MHz += 200`,
  run: (s: Chips) =>
    s[id] >= 1600
      ? { code: `${id}.MHz += 200;`, note: "Demonstrația se oprește la 1600 MHz. Resetează ca să o iei de la capăt." }
      : {
          code: `${id}.MHz += 200;`,
          note: `Se schimbă numai obiectul ${id}: fiecare obiect are propria copie a datelor.`,
          after: { ...s, [id]: s[id] + 200 },
        },
})
const classes = define<Chips>({
  declaration: () => "class Cip { public: int MHz; };\nCip a{800}, b{800};",
  start: { a: 800, b: 800 },
  show: (s) => `a = ${s.a} MHz · b = ${s.b} MHz`,
  actions: [faster("a"), faster("b")],
  // Valorile stau în etichetele de sub procesor (Stage).
  cells: () => [],
})

type Refs = { pins: number; copy: number | null; last: string }
const references = define<Refs>({
  declaration: () => "int pini = 8;\nint& alias = pini;",
  start: { pins: 8, copy: null, last: "" },
  show: (s) => `pini = ${s.pins}, alias = ${s.pins}${s.copy === null ? "" : ", copie = " + s.copy}`,
  actions: [
    {
      id: "alias",
      label: () => "alias += 4",
      run: (s) => ({
        code: "alias += 4;",
        note: "alias este alt nume pentru pini, deci s-a modificat pini.",
        after: { ...s, pins: s.pins + 4, last: "pins" },
      }),
    },
    {
      id: "copy",
      label: () => "int copie = pini",
      run: (s) => ({
        code: "int copie = pini;",
        note: "copie este un obiect nou, cu aceeași valoare de acum.",
        after: { ...s, copy: s.pins, last: "copy" },
      }),
    },
    {
      id: "change",
      label: () => "copie += 1",
      run: (s) =>
        s.copy === null
          ? { code: "copie += 1;", note: "Variabila copie nu există încă: creează mai întâi copia." }
          : {
              code: "copie += 1;",
              note: "Se schimbă numai copia; pini și alias rămân la fel.",
              after: { ...s, copy: s.copy + 1, last: "copy" },
            },
    },
  ],
  cells: (s) => [
    { key: "pins", x: 1105, y: 560, value: s.pins, width: 110, mark: s.last === "pins" ? "lit" : undefined },
    ...(s.copy === null
      ? []
      : [{ key: "copy", x: 1105, y: 700, value: s.copy, width: 110, mark: s.last === "copy" ? ("lit" as const) : undefined }]),
  ],
})

// LOGIC

const walked = [4, 1, 7, 3, 9]
type Walk = { at: number; sum: number }
const iterators = define<Walk>({
  declaration: () => `std::vector<int> v${list(walked)};\nauto it = v.begin();\nint s = 0;`,
  start: { at: 0, sum: 0 },
  show: (s) => `it → ${s.at === walked.length ? "end()" : "v[" + s.at + "]"} · s = ${s.sum}`,
  meters: (s) => [["s", s.sum]],
  actions: [
    {
      id: "add",
      label: () => "s += *it++",
      run: (s) =>
        s.at === walked.length
          ? { code: "s += *it++;", note: "it este end(): nu arată spre niciun element, deci nu poate fi citit." }
          : {
              code: "s += *it++;",
              note: `Se adună ${walked[s.at]}, apoi iteratorul trece la poziția următoare.${
                s.at + 1 === walked.length ? " Ai ajuns la end(), după ultimul element." : ""
              }`,
              after: { at: s.at + 1, sum: s.sum + walked[s.at] },
            },
    },
    {
      id: "back",
      label: () => "--it",
      run: (s) =>
        s.at === 0
          ? { code: "--it;", note: "it este begin(): înaintea primului element nu există altă poziție." }
          : { code: "--it;", note: "Iteratorul vectorului merge și înapoi. Suma nu se schimbă.", after: { ...s, at: s.at - 1 } },
    },
  ],
  // Ultima celulă, goală, este poziția end().
  cells: (s) =>
    row([...walked, ""], [520, 330], (i) => ({
      mark: i === s.at ? "lit" : i < s.at ? "done" : i === walked.length ? "dim" : undefined,
    })),
})

const sorted = [1, 3, 5, 7, 9, 11, 13]
type Search = { x: number; lo: number; hi: number; mid: number; over: boolean }
const fresh = (x: number): Search => ({ x, lo: 0, hi: sorted.length, mid: -1, over: false })
const search = define<Search>({
  declaration: (s) => `int v[] = ${list(sorted)};\nint x = ${s.x}, st = 0, dr = ${sorted.length};  // [st, dr)`,
  start: fresh(11),
  show: (s) => `st = ${s.lo}, dr = ${s.hi}${s.mid < 0 ? "" : ", m = " + s.mid}`,
  steppers: [{ key: "x", name: "x", min: 0, max: 14, change: (s) => fresh(s.x) }],
  actions: [
    {
      id: "step",
      label: () => "un pas",
      run: (s) => {
        const code = "int m = (st + dr) / 2;"
        if (s.over || s.lo >= s.hi)
          return { code, note: "Căutarea s-a încheiat. Schimbă x sau resetează." }
        const mid = Math.floor((s.lo + s.hi) / 2)
        const value = sorted[mid]
        if (value === s.x)
          return {
            code: `${code}\n// v[${mid}] == x`,
            note: `Găsit: ${s.x} este la indexul ${mid}.`,
            after: { ...s, mid, over: true },
          }
        const right = value < s.x
        const lo = right ? mid + 1 : s.lo
        const hi = right ? s.hi : mid
        return {
          code: `${code}\n${right ? "st = m + 1" : "dr = m"};`,
          note: `${value} este mai ${right ? "mic" : "mare"} decât ${s.x}, deci rămâne numai jumătatea din ${right ? "dreapta" : "stânga"}.${
            lo >= hi ? ` Intervalul este gol: ${s.x} nu există.` : ""
          }`,
          after: { ...s, lo, hi, mid, over: lo >= hi },
        }
      },
    },
  ],
  cells: (s) =>
    row(
      sorted,
      [700, 520],
      (i) => ({ mark: i === s.mid ? "lit" : i < s.lo || i >= s.hi ? "dim" : undefined }),
      62,
    ),
})

const unsorted = [5, 2, 8, 1, 4]
type Sorting = { items: number[]; done: number; moved: number }
const insert = ({ items, done }: Sorting) => {
  const value = items[done]
  const next = items.slice(0, done)
  let at = next.length
  while (at > 0 && next[at - 1] > value) at--
  next.splice(at, 0, value)
  return { value, at, state: { items: [...next, ...items.slice(done + 1)], done: done + 1, moved: value } }
}
const sorting = define<Sorting>({
  declaration: () => `int v[] = ${list(unsorted)};  // sortare prin inserție`,
  start: { items: unsorted, done: 1, moved: 0 },
  show: (s) => `v = ${list(s.items)}`,
  actions: [
    {
      id: "step",
      label: () => "un pas",
      run: (s) => {
        if (s.done >= s.items.length)
          return { code: "// v este sortat", note: "Toate elementele sunt la locul lor." }
        const { value, at, state } = insert(s)
        return {
          code: `// inserează ${value} în partea sortată`,
          note:
            at === s.done
              ? `${value} este deja după toate cele dinaintea lui, deci rămâne pe loc.`
              : `${value} trece peste valorile mai mari și ajunge la indexul ${at}.`,
          after: state,
        }
      },
    },
    {
      id: "all",
      label: () => "std::sort",
      run: (s) => ({
        code: "std::sort(v, v + 5);",
        note: "Rezultatul este același. std::sort folosește de obicei un algoritm mai rapid, introsort.",
        after: { items: [...s.items].sort((a, b) => a - b), done: s.items.length, moved: 0 },
      }),
    },
  ],
  cells: (s) =>
    s.items.map((value, i) => ({
      key: String(value),
      x: 627 + (i - 2) * 82,
      y: 930,
      value,
      width: 76,
      mark: value === s.moved ? "lit" : i < s.done ? "done" : undefined,
    })),
})

// NEXUS: n și numărul de pași făcuți. „last” reține indexul citit.

type Cost = { n: number; steps: number; last: number }
const size = (max: number) => ({
  key: "n" as const,
  name: "n",
  min: 2,
  max,
  change: (s: Cost): Cost => ({ n: s.n, steps: 0, last: -1 }),
})
const plural = (n: number, one: string, many: string) => (n === 1 ? "1 " + one : n + " " + many)

const access = (id: string, index: (n: number) => number, name: string) => ({
  id,
  label: () => `v[${name}]`,
  run: (s: Cost) => ({
    code: `int x = v[${name}];`,
    note: `Un singur pas, și pentru n = ${s.n}, și pentru un vector de un milion de elemente.`,
    after: { ...s, steps: 1, last: index(s.n) },
  }),
})
// Orbita galaxiei O(1): o elipsă înclinată, ca discul ei.
const orbit = (i: number, n: number): [number, number] => {
  const turn = (i / n) * 2 * Math.PI - Math.PI / 2
  const [x, y] = [Math.cos(turn) * 180, Math.sin(turn) * 88]
  const tilt = (-13 * Math.PI) / 180
  const round = (v: number) => Math.round(v * 10) / 10
  return [round(385 + x * Math.cos(tilt) - y * Math.sin(tilt)), round(190 + x * Math.sin(tilt) + y * Math.cos(tilt))]
}

// Constelația O(n): un val care se parcurge de la un capăt la altul.
const wave = (i: number, n: number): [number, number] => [622 + (i - (n - 1) / 2) * 74, 718 + (i % 2 ? -26 : 26)]

// Rețeaua O(n²), culcată în planul discului: rândurile și coloanele sunt diagonale.
const lattice = (row: number, column: number, n: number): [number, number] => [
  727 + (column - row) * 52,
  421 + (column + row - (n - 1)) * 34,
]

const constant = define<Cost>({
  declaration: (s) => `std::vector<int> v(${s.n});`,
  start: { n: 6, steps: 0, last: -1 },
  show: (s) => `n = ${s.n} · pași ${s.steps}`,
  meters: (s) => [["pași", s.steps]],
  steppers: [size(8)],
  actions: [access("first", () => 0, "0"), access("end", (n) => n - 1, "n - 1")],
  // Elementele stau pe o orbită: din centru se ajunge la oricare într-un singur salt.
  cells: (s) =>
    range(s.n).map((i) => {
      const [x, y] = orbit(i, s.n)
      return { key: String(i), x, y, value: i, width: 52, size: 52, mark: i === s.last ? "lit" : undefined }
    }),
  links: (s) => [
    { d: `M${range(48).map((i) => orbit(i, 48).join(" ")).join("L")}Z` },
    ...(s.last < 0 ? [] : [{ d: `M385 190L${orbit(s.last, s.n).join(" ")}`, beam: true }]),
  ],
})

const linear = define<Cost>({
  declaration: (s) => `int n = ${s.n};`,
  start: { n: 4, steps: 0, last: -1 },
  show: (s) => `n = ${s.n} · pași ${s.steps}`,
  meters: (s) => [["pași", s.steps]],
  steppers: [size(8)],
  actions: [
    {
      id: "run",
      label: () => "parcurge",
      run: (s) => ({
        code: "for (int i = 0; i < n; ++i)\n  viziteaza(i);",
        note: `${plural(s.n, "element", "elemente")}, ${plural(s.n, "vizită", "vizite")}. Dacă dublezi n, se dublează și pașii.`,
        after: { ...s, steps: s.n },
      }),
    },
  ],
  cells: (s) =>
    range(s.n).map((i) => {
      const [x, y] = wave(i, s.n)
      return { key: String(i), x, y, value: i, width: 50, size: 50, mark: s.steps ? "lit" : undefined, order: i }
    }),
  links: (s) => [{ d: `M${range(s.n).map((i) => wave(i, s.n).join(" ")).join("L")}`, beam: s.steps > 0 }],
})

const quadratic = define<Cost>({
  declaration: (s) => `int n = ${s.n};`,
  start: { n: 3, steps: 0, last: -1 },
  show: (s) => `n = ${s.n} · pași ${s.steps}`,
  meters: (s) => [["pași", s.steps]],
  steppers: [size(6)],
  actions: [
    {
      id: "run",
      label: () => "parcurge",
      run: (s) => ({
        code: "for (int i = 0; i < n; ++i)\n  for (int j = 0; j < n; ++j)\n    viziteaza(i, j);",
        note: `n · n = ${s.n * s.n} vizite. Dacă dublezi n, pașii devin de patru ori mai mulți.`,
        after: { ...s, steps: s.n * s.n },
      }),
    },
  ],
  cells: (s) =>
    range(s.n * s.n).map((k) => {
      const [x, y] = lattice(Math.floor(k / s.n), k % s.n, s.n)
      return { key: String(k), x, y, value: "", width: 34, size: 34, mark: s.steps ? "lit" : undefined, order: k }
    }),
  links: (s) =>
    range(s.n).flatMap((i) => [
      { d: `M${lattice(i, 0, s.n).join(" ")}L${lattice(i, s.n - 1, s.n).join(" ")}` },
      { d: `M${lattice(0, i, s.n).join(" ")}L${lattice(s.n - 1, i, s.n).join(" ")}` },
    ]),
})

// Cheia este id-ul piesei din pieces.ts.
export const sims: Record<string, Sim<any>> = {
  tipuri: types,
  clase: classes,
  referinte: references,
  iteratori: iterators,
  cautare: search,
  sortare: sorting,
  o1: constant,
  on: linear,
  on2: quadratic,
}
