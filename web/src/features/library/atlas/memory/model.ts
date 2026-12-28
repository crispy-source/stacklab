// Modelul demonstrațiilor MEMORY (SPEC-ATLAS-MEMORY, secțiunea 5): numai funcții pure.
// O operație nu modifică starea primită; întoarce un pas cu starea de dinainte și cea de după.

export type VectorState = {
  readonly kind: "vector"
  readonly items: readonly number[]
  readonly capacity: number
  // Al câtelea bloc alocat este cel curent (0: niciunul). Se schimbă la fiecare realocare.
  readonly block: number
}
export type DequeState = {
  readonly kind: "deque"
  readonly items: readonly number[]
  // Poziția primului element în șirul conceptual de blocuri; poate fi negativă.
  // Un element își păstrează poziția cât timp rămâne în deque.
  readonly first: number
  // Câte inserări s-au făcut: alege următoarea valoare din listă.
  readonly pushed: number
  // Primul bloc din fereastra desenată (dequeView blocuri). Se mută numai la pop, când altfel n-ar mai rămâne
  // loc pentru inserări la ambele capete; o inserare nu o mută niciodată.
  readonly view: number
}
export type Pair = { readonly key: number; readonly value: number }
export type MapState = {
  readonly kind: "map"
  // Mereu în ordinea cheilor.
  readonly items: readonly Pair[]
}
export type State = VectorState | DequeState | MapState

export type End = "front" | "back"
export type Op = "push_back" | "push_front" | "pop_back" | "pop_front" | "operator[]" | "insert" | "at" | "find"
export type Slot = { readonly block: number; readonly index: number }

// „at” este indexul în vector, poziția din blocuri în deque și cheia în map.
export type StepEvent =
  | { readonly type: "insert"; readonly at: number; readonly value: number; readonly end?: End }
  | { readonly type: "remove"; readonly at: number; readonly value: number; readonly end?: End }
  // „previous” există numai când valoarea a fost modificată.
  | { readonly type: "access"; readonly at: number; readonly value: number; readonly previous?: number }
  | {
      readonly type: "reallocate"
      // Capacitatea veche și cea nouă.
      readonly from: number
      readonly to: number
      readonly moves: readonly { readonly from: Slot; readonly to: Slot; readonly value: number }[]
    }
  | { readonly type: "search"; readonly key: number; readonly found: boolean }

export type Step<S extends State = State> = {
  readonly op: Op
  readonly code: string
  readonly before: S
  readonly after: S
  // Explicația pentru panou; la un pas refuzat spune de ce.
  readonly note: string
  readonly events: readonly StepEvent[]
  readonly refused?: true
}

export const vectorStart: VectorState = { kind: "vector", items: [], capacity: 0, block: 0 }
export const dequeStart: DequeState = { kind: "deque", items: [4, 7], first: 1, pushed: 0, view: -2 }
export const mapStart: MapState = {
  kind: "map",
  items: [
    { key: 2, value: 20 },
    { key: 5, value: 50 },
  ],
}
export const declarations = {
  vector: "std::vector<int> v;",
  deque: "std::deque<int> d{4, 7};",
  map: "std::map<int, int> m{{2, 20}, {5, 50}};",
} as const

export const vectorLimit = 8
export const dequeLimit = 8
export const mapLimit = 6
export const blockSize = 4
export const dequeView = 5
export const dequeCaption = "Reprezentare conceptuală: mărimea și așezarea blocurilor depind de implementare"

const vectorValues = [3, 8, 1, 6, 4, 9, 2, 7]
const dequeValues = [2, 9, 5, 1, 8, 3, 6]

// Starea ca text, pentru „înainte → după”.
export function show(state: State) {
  const size = state.items.length
  if (state.kind === "map")
    return `m = {${state.items.map((p) => `{${p.key}, ${p.value}}`).join(", ")}} · size ${size}`
  const list = `{${state.items.join(", ")}}`
  return state.kind === "vector"
    ? `v = ${list} · size ${size}, capacity ${state.capacity}`
    : `d = ${list} · size ${size}`
}

// Blocurile ocupate; celula c din blocul id este la poziția id * blockSize + c.
export function dequeBlocks({ items, first }: DequeState) {
  if (!items.length) return []
  const from = Math.floor(first / blockSize)
  const to = Math.floor((first + items.length - 1) / blockSize)
  return Array.from({ length: to - from + 1 }, (_, b) => ({
    id: from + b,
    cells: Array.from({ length: blockSize }, (_, c) => items[(from + b) * blockSize + c - first] ?? null),
  }))
}

const done = <S extends State>(
  op: Op,
  code: string,
  before: S,
  after: S,
  note: string,
  events: StepEvent[],
): Step<S> => ({ op, code, before, after, note, events })

const refuse = <S extends State>(op: Op, code: string, state: S, note: string): Step<S> => ({
  op,
  code,
  before: state,
  after: state,
  note,
  events: [],
  refused: true,
})

// vector

const growth =
  "Dublarea capacității este comportamentul libstdc++, folosit aici ca exemplu; standardul C++ nu garantează un factor de creștere."

export function vectorPushBack(state: VectorState): Step<VectorState> {
  const { items, capacity, block } = state
  const size = items.length
  const value = vectorValues[size % vectorValues.length]
  const code = `v.push_back(${value});`
  if (size >= vectorLimit)
    return refuse(
      "push_back",
      code,
      state,
      `Demonstrația se oprește la ${vectorLimit} elemente. std::vector poate crește și mai departe.`,
    )
  const full = size === capacity
  const after: VectorState = {
    kind: "vector",
    items: [...items, value],
    capacity: full ? Math.max(1, 2 * capacity) : capacity,
    block: full ? block + 1 : block,
  }
  const events: StepEvent[] = []
  if (full)
    events.push({
      type: "reallocate",
      from: capacity,
      to: after.capacity,
      moves: items.map((item, index) => ({
        from: { block, index },
        to: { block: after.block, index },
        value: item,
      })),
    })
  events.push({ type: "insert", at: size, value, end: "back" })
  let note = !full
    ? `Era loc rezervat: ${value} ocupă următorul slot, iar capacity rămâne ${capacity}. Elementele nu se mută; numai iteratorul end() vechi devine invalid.`
    : capacity === 0
      ? `Vectorul nu avea memorie rezervată, așa că alocă un bloc pentru un element. ${growth}`
      : `Nu mai era loc: capacity crește de la ${capacity} la ${after.capacity}. Elementele sunt mutate într-un bloc nou, iar iteratorii, pointerii și referințele vechi devin invalide. ${growth}`
  if (after.items.length === vectorLimit) note += ` Demonstrația se oprește aici, la ${vectorLimit} elemente.`
  return done("push_back", code, state, after, note, events)
}

export function vectorRead(state: VectorState, index: number): Step<VectorState> {
  const size = state.items.length
  const code = `int x = v[${index}];`
  if (!Number.isInteger(index) || index < 0 || index >= size)
    return refuse(
      "operator[]",
      code,
      state,
      `Indexul ${index} este în afara vectorului (size este ${size}): v[${index}] are comportament nedefinit, deci demonstrația nu îl execută. v.at(${index}) ar arunca std::out_of_range.`,
    )
  const value = state.items[index]
  return done(
    "operator[]",
    code,
    state,
    state,
    `v[${index}] citește direct elementul de la indexul ${index}, adică ${value}, fără să modifice vectorul.`,
    [{ type: "access", at: index, value }],
  )
}

// deque

// Fereastra cuprinde toate blocurile la care se mai poate ajunge numai prin inserări, la oricare capăt.
function viewAfter(view: number, first: number, size: number) {
  const lowest = Math.floor((first + size - dequeLimit) / blockSize)
  const highest = Math.floor((first + dequeLimit - 1) / blockSize)
  return Math.min(Math.max(view, highest - dequeView + 1), lowest)
}

export function dequePush(state: DequeState, end: End): Step<DequeState> {
  const { items, first, pushed } = state
  const op = end === "front" ? "push_front" : "push_back"
  const value = dequeValues[pushed % dequeValues.length]
  const code = `d.${op}(${value});`
  if (items.length >= dequeLimit)
    return refuse(
      op,
      code,
      state,
      `Demonstrația se oprește la ${dequeLimit} elemente. std::deque poate crește și mai departe.`,
    )
  const after: DequeState = {
    kind: "deque",
    items: end === "front" ? [value, ...items] : [...items, value],
    first: end === "front" ? first - 1 : first,
    pushed: pushed + 1,
    view: state.view,
  }
  const at = end === "front" ? after.first : first + items.length
  let note = `${value} intră la ${end === "front" ? "început" : "sfârșit"}.`
  if (dequeBlocks(after).length > dequeBlocks(state).length && items.length)
    note += " A fost nevoie de un bloc nou."
  note += " Referințele la elementele existente rămân valabile, dar iteratorii vechi devin invalizi."
  if (after.items.length === dequeLimit) note += ` Demonstrația se oprește aici, la ${dequeLimit} elemente.`
  return done(op, code, state, after, note, [{ type: "insert", at, value, end }])
}

export function dequePop(state: DequeState, end: End): Step<DequeState> {
  const { items, first, pushed } = state
  const op = end === "front" ? "pop_front" : "pop_back"
  const code = `d.${op}();`
  if (!items.length)
    return refuse(
      op,
      code,
      state,
      `Deque-ul este gol: ${op}() are aici comportament nedefinit, deci demonstrația nu îl execută.`,
    )
  const value = end === "front" ? items[0] : items[items.length - 1]
  const after: DequeState = {
    kind: "deque",
    items: end === "front" ? items.slice(1) : items.slice(0, -1),
    first: end === "front" ? first + 1 : first,
    pushed,
    view: viewAfter(state.view, end === "front" ? first + 1 : first, items.length - 1),
  }
  const at = end === "front" ? first : first + items.length - 1
  let rest = after.items.length
    ? "Referințele la elementele rămase sunt în continuare valabile."
    : "Deque-ul a rămas gol."
  if (after.items.length && after.view !== state.view)
    rest += " Desenul a alunecat ca să rămână loc la ambele capete; elementele nu se mută în memorie."
  return done(
    op,
    code,
    state,
    after,
    `${op}() elimină ${end === "front" ? "primul" : "ultimul"} element, ${value}, fără să îl returneze. ${rest}`,
    [{ type: "remove", at, value, end }],
  )
}

// map

const badKey = "Demonstrația folosește numai chei întregi de la 1 la 9."
const fullMap = `Demonstrația ține cel mult ${mapLimit} perechi. std::map nu are această limită.`
const isKey = (key: number) => Number.isInteger(key) && key >= 1 && key <= 9
const lookup = (state: MapState, key: number) => state.items.find((p) => p.key === key)
const added = (state: MapState, key: number, value: number): MapState => ({
  kind: "map",
  items: [...state.items, { key, value }].sort((a, b) => a.key - b.key),
})

export function mapInsert(state: MapState, key: number, value: number): Step<MapState> {
  const code = `m.insert({${key}, ${value}});`
  if (!isKey(key)) return refuse("insert", code, state, badKey)
  const pair = lookup(state, key)
  if (pair)
    return done(
      "insert",
      code,
      state,
      state,
      `Cheia ${key} există deja: insert nu schimbă valoarea, care rămâne ${pair.value}.`,
      [{ type: "access", at: key, value: pair.value }],
    )
  if (state.items.length >= mapLimit) return refuse("insert", code, state, fullMap)
  return done(
    "insert",
    code,
    state,
    added(state, key, value),
    `Cheia ${key} nu exista: insert adaugă perechea {${key}, ${value}} la locul ei, în ordinea cheilor.`,
    [{ type: "insert", at: key, value }],
  )
}

export function mapAssign(state: MapState, key: number, value: number): Step<MapState> {
  const code = `m.at(${key}) = ${value};`
  if (!isKey(key)) return refuse("at", code, state, badKey)
  const pair = lookup(state, key)
  if (!pair)
    return refuse(
      "at",
      code,
      state,
      `Cheia ${key} nu există: m.at(${key}) aruncă std::out_of_range, deci atribuirea nu are loc și map-ul rămâne neschimbat.`,
    )
  const after: MapState = {
    kind: "map",
    items: state.items.map((p) => (p.key === key ? { key, value } : p)),
  }
  return done(
    "at",
    code,
    state,
    after,
    `m.at(${key}) dă acces la valoarea cheii ${key}: ${pair.value} devine ${value}. Cheia și ordinea rămân aceleași.`,
    [{ type: "access", at: key, value, previous: pair.value }],
  )
}

// Cheile comparate la căutare, într-un arbore echilibrat: înjumătățirea cheilor ordonate. Este un exemplu
// conceptual; structura din spatele std::map ține de implementare.
export function mapComparisons({ items }: MapState, key: number) {
  const seen: number[] = []
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = (low + high) >> 1
    seen.push(items[middle].key)
    if (items[middle].key === key) break
    if (items[middle].key < key) low = middle + 1
    else high = middle - 1
  }
  return seen
}

export function mapFind(state: MapState, key: number): Step<MapState> {
  const code = `auto it = m.find(${key});`
  if (!isKey(key)) return refuse("find", code, state, badKey)
  const pair = lookup(state, key)
  const result = pair
    ? `find găsește cheia ${key}: it indică perechea {${key}, ${pair.value}}.`
    : `Cheia ${key} nu există: find întoarce m.end().`
  return done(
    "find",
    code,
    state,
    state,
    `${result} Căutarea durează un timp logaritmic și nu modifică map-ul. Chei comparate, într-un arbore echilibrat luat ca exemplu: ${mapComparisons(state, key).join(", apoi ")}.`,
    [{ type: "search", key, found: !!pair }],
  )
}

export function mapAccess(state: MapState, key: number): Step<MapState> {
  const code = `int x = m[${key}];`
  if (!isKey(key)) return refuse("operator[]", code, state, badKey)
  const pair = lookup(state, key)
  if (pair)
    return done(
      "operator[]",
      code,
      state,
      state,
      `Cheia ${key} există: m[${key}] dă valoarea ${pair.value}, fără să schimbe map-ul.`,
      [{ type: "access", at: key, value: pair.value }],
    )
  if (state.items.length >= mapLimit)
    return refuse("operator[]", code, state, `Cheia ${key} lipsește, iar m[${key}] ar insera-o. ${fullMap}`)
  return done(
    "operator[]",
    code,
    state,
    added(state, key, 0),
    `Cheia ${key} nu exista: m[${key}] a inserat-o cu valoarea 0. Dacă vrei numai să cauți, folosește find.`,
    [
      { type: "insert", at: key, value: 0 },
      { type: "access", at: key, value: 0 },
    ],
  )
}
