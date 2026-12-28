// Modelul demonstrațiilor MEMORY (SPEC-ATLAS-MEMORY, secțiunea 5): funcții pure și comparația cu C++ real.
// Fără pagină: modelul se importă direct.
import { spawnSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { test, expect, type TestInfo } from "@playwright/test"
import {
  declarations,
  dequeBlocks,
  dequeCaption,
  dequePop,
  dequePush,
  dequeStart,
  mapAccess,
  mapAssign,
  mapFind,
  mapInsert,
  mapStart,
  show,
  vectorPushBack,
  vectorRead,
  vectorStart,
  type DequeState,
  type MapState,
  type State,
  type Step,
  type StepEvent,
  type VectorState,
} from "../../web/src/features/library/atlas/memory/model"

const atlas = join(__dirname, "../../web/src/features/library/atlas")

type Command<S extends State> = (state: S) => Step<S>

// Înghețată, o stare modificată din greșeală aruncă TypeError.
function frozen<T>(value: T): T {
  if (value && typeof value === "object") {
    Object.values(value).forEach(frozen)
    Object.freeze(value)
  }
  return value
}

// Aplică o operație și verifică ce trebuie să fie adevărat pentru orice pas.
function apply<S extends State>(state: S, command: Command<S>): Step<S> {
  const copy = JSON.stringify(state)
  const step = command(frozen(state))
  expect(JSON.stringify(state)).toBe(copy)
  expect(step.before).toBe(state)
  expect(step.code).toMatch(/;$/)
  expect(step.note.length).toBeGreaterThan(0)
  if (step.refused) {
    expect(step.after).toBe(state)
    expect(step.events).toEqual([])
  }
  return step
}

function play<S extends State>(start: S, commands: Command<S>[]) {
  let state = start
  return commands.map((command) => {
    const step = apply(state, command)
    state = step.after
    return step
  })
}

const times = <T>(n: number, item: T) => Array<T>(n).fill(item)

const pushFront: Command<DequeState> = (s) => dequePush(s, "front")
const pushBack: Command<DequeState> = (s) => dequePush(s, "back")
const popFront: Command<DequeState> = (s) => dequePop(s, "front")
const popBack: Command<DequeState> = (s) => dequePop(s, "back")
const read =
  (i: number): Command<VectorState> =>
  (s) =>
    vectorRead(s, i)
const insert =
  (k: number, v: number): Command<MapState> =>
  (s) =>
    mapInsert(s, k, v)
const assign =
  (k: number, v: number): Command<MapState> =>
  (s) =>
    mapAssign(s, k, v)
const find =
  (k: number): Command<MapState> =>
  (s) =>
    mapFind(s, k)
const access =
  (k: number): Command<MapState> =>
  (s) =>
    mapAccess(s, k)

const pairs = (s: MapState) => s.items.map((p) => [p.key, p.value])

test("modelul nu importă nimic și nu atinge DOM-ul", () => {
  const source = readFileSync(join(atlas, "memory/model.ts"), "utf8")
  expect(source).not.toMatch(/^\s*import\b|\bfrom\s+["']|\brequire\(|\bimport\(/m)
  expect(source).not.toMatch(/\b(document|window|localStorage)\./)
})

test("stările inițiale se afișează ca text", () => {
  expect(show(vectorStart)).toBe("v = {} · size 0, capacity 0")
  expect(show(dequeStart)).toBe("d = {4, 7} · size 2")
  expect(show(mapStart)).toBe("m = {{2, 20}, {5, 50}} · size 2")
})

test("vector: push_back dublează capacitatea numai când nu mai e loc", () => {
  const steps = play(vectorStart, times(8, vectorPushBack))
  expect(steps.map((s) => s.after.capacity)).toEqual([1, 2, 4, 4, 8, 8, 8, 8])
  expect(steps.map((s) => s.after.items.length)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  for (const [i, step] of steps.entries()) {
    expect(step.refused).toBeUndefined()
    expect(step.op).toBe("push_back")
    expect(step.code).toBe(`v.push_back(${step.after.items[i]});`)
    const grew = [0, 1, 2, 4].includes(i)
    expect(step.events.map((e) => e.type)).toEqual(grew ? ["reallocate", "insert"] : ["insert"])
    expect(step.after.block).toBe(step.before.block + (grew ? 1 : 0))
    if (!grew) continue
    expect(step.note).toContain("libstdc++")
    expect(step.note).toContain("ca exemplu")
    expect(step.note).toContain("standardul C++ nu garantează un factor")
    const realloc = step.events[0] as Extract<StepEvent, { type: "reallocate" }>
    expect([realloc.from, realloc.to]).toEqual([step.before.capacity, step.after.capacity])
    expect(realloc.moves).toEqual(
      step.before.items.map((value, index) => ({
        from: { block: step.before.block, index },
        to: { block: step.after.block, index },
        value,
      })),
    )
    if (i) expect(step.note).toContain("referințele vechi devin invalide")
  }
  expect(steps[7].note).toContain("se oprește aici, la 8 elemente")
  const ninth = apply(steps[7].after, vectorPushBack)
  expect(ninth.refused).toBe(true)
  expect(ninth.note).toContain("se oprește la 8 elemente")
})

test("vector: v[i] citește, iar în afara limitelor este refuzat", () => {
  const full = play(vectorStart, times(3, vectorPushBack))[2].after
  for (const [i, value] of full.items.entries()) {
    const step = apply(full, read(i))
    expect(step.refused).toBeUndefined()
    expect(step.after).toBe(full)
    expect(step.code).toBe(`int x = v[${i}];`)
    expect(step.events).toEqual([{ type: "access", at: i, value }])
  }
  // Indexul 3 este rezervat (capacity 4), dar nu ocupat.
  for (const [state, i] of [
    [full, 3],
    [full, 8],
    [full, -1],
    [vectorStart, 0],
  ] as const) {
    const step = apply(state, read(i))
    expect(step.refused).toBe(true)
    expect(step.note).toContain("comportament nedefinit")
    expect(step.note).toContain(`v.at(${i}) ar arunca std::out_of_range`)
  }
})

test("deque: inserări și eliminări la ambele capete", () => {
  const steps = play(dequeStart, [pushFront, pushBack, popFront, popBack])
  expect(steps.map((s) => s.after.items)).toEqual([[2, 4, 7], [2, 4, 7, 9], [4, 7, 9], [4, 7]])
  expect(steps.map((s) => s.code)).toEqual(["d.push_front(2);", "d.push_back(9);", "d.pop_front();", "d.pop_back();"])
  expect(steps.map((s) => s.events)).toEqual([
    [{ type: "insert", at: 0, value: 2, end: "front" }],
    [{ type: "insert", at: 3, value: 9, end: "back" }],
    [{ type: "remove", at: 0, value: 2, end: "front" }],
    [{ type: "remove", at: 3, value: 9, end: "back" }],
  ])
})

test("deque: cel mult 8 elemente, iar pop pe gol este refuzat", () => {
  const steps = play(dequeStart, [...times(3, pushFront), ...times(3, pushBack)])
  const full = steps[5].after
  expect(full.items).toHaveLength(8)
  expect(steps[5].note).toContain("la 8 elemente")
  for (const push of [pushFront, pushBack]) {
    const step = apply(full, push)
    expect(step.refused).toBe(true)
    expect(step.note).toContain("se oprește la 8 elemente")
  }
  const empty = play(full, times(8, popFront))[7]
  expect(empty.after.items).toEqual([])
  expect(empty.note).toContain("a rămas gol")
  expect(dequeBlocks(empty.after)).toEqual([])
  for (const pop of [popFront, popBack]) {
    const step = apply(empty.after, pop)
    expect(step.refused).toBe(true)
    expect(step.note).toContain("comportament nedefinit")
  }
  expect(apply(empty.after, pushBack).after.items).toHaveLength(1)
})

test("deque: blocuri conceptuale de câte 4 poziții, cu elementele pe loc", () => {
  expect(dequeCaption).toBe("Reprezentare conceptuală: mărimea și așezarea blocurilor depind de implementare")
  expect(dequeBlocks(dequeStart)).toEqual([{ id: 0, cells: [null, 4, 7, null] }])
  const steps = play(dequeStart, [pushFront, pushFront, pushBack, pushBack])
  expect(dequeBlocks(steps[3].after)).toEqual([
    { id: -1, cells: [null, null, null, 9] },
    { id: 0, cells: [2, 4, 7, 5] },
    { id: 1, cells: [1, null, null, null] },
  ])
  expect(steps[1].note).toContain("bloc nou")
  expect(steps[3].note).toContain("bloc nou")
  for (const step of steps) expect(step.note).not.toContain("contigu")
})

test("map: insert adaugă în ordinea cheilor și nu schimbă o cheie existentă", () => {
  const steps = play(mapStart, [insert(3, 30), insert(1, 10), insert(9, 90), insert(2, 99)])
  expect(pairs(steps[2].after)).toEqual([
    [1, 10],
    [2, 20],
    [3, 30],
    [5, 50],
    [9, 90],
  ])
  expect(steps[0].code).toBe("m.insert({3, 30});")
  expect(steps[0].events).toEqual([{ type: "insert", at: 3, value: 30 }])
  const existing = steps[3]
  expect(existing.after).toBe(existing.before)
  expect(existing.note).toContain("nu schimbă valoarea, care rămâne 20")
  expect(existing.events).toEqual([{ type: "access", at: 2, value: 20 }])
})

test("map: m.at(k) = v modifică numai o cheie existentă", () => {
  const step = apply(mapStart, assign(5, 55))
  expect(step.code).toBe("m.at(5) = 55;")
  expect(pairs(step.after)).toEqual([
    [2, 20],
    [5, 55],
  ])
  expect(step.events).toEqual([{ type: "access", at: 5, value: 55, previous: 50 }])
  const missing = apply(mapStart, assign(3, 30))
  expect(missing.refused).toBe(true)
  expect(missing.note).toContain("std::out_of_range")
})

test("map: find nu schimbă niciodată starea", () => {
  for (let key = 0; key <= 10; key++) {
    const step = apply(mapStart, find(key))
    expect(step.after).toBe(mapStart)
    expect(step.code).toBe(`auto it = m.find(${key});`)
    expect(!!step.refused).toBe(key < 1 || key > 9)
    if (step.refused) continue
    const found = key === 2 || key === 5
    expect(step.events).toEqual([{ type: "search", key, found }])
    if (!found) expect(step.note).toContain("m.end()")
  }
})

test("map: m[k] citește, iar pentru o cheie lipsă inserează 0", () => {
  const found = apply(mapStart, access(2))
  expect(found.after).toBe(mapStart)
  expect(found.events).toEqual([{ type: "access", at: 2, value: 20 }])
  const missing = apply(mapStart, access(4))
  expect(missing.code).toBe("int x = m[4];")
  expect(pairs(missing.after)).toEqual([
    [2, 20],
    [4, 0],
    [5, 50],
  ])
  expect(missing.events.map((e) => e.type)).toEqual(["insert", "access"])
  expect(missing.note).toContain("a inserat-o cu valoarea 0")
})

test("map: cel mult 6 perechi și numai chei de la 1 la 9", () => {
  const full = play(mapStart, [insert(1, 10), insert(3, 30), insert(4, 40), insert(6, 60)])[3].after
  expect(full.items).toHaveLength(6)
  for (const command of [insert(7, 70), access(7)]) {
    const step = apply(full, command)
    expect(step.refused).toBe(true)
    expect(step.note).toContain("cel mult 6 perechi")
  }
  for (const command of [insert(1, 11), assign(1, 11), find(1), access(1)])
    expect(apply(full, command).refused).toBeUndefined()
  for (const key of [0, 10, 1.5])
    for (const command of [insert(key, 1), assign(key, 1), find(key), access(key)]) {
      const step = apply(mapStart, command)
      expect(step.refused).toBe(true)
      expect(step.note).toContain("de la 1 la 9")
    }
})

// Comparația cu C++ real.

const flags = [
  "-std=c++20",
  "-Wall",
  "-Wextra",
  "-Werror",
  "-D_GLIBCXX_ASSERTIONS",
  "-fsanitize=address,undefined",
]

// Compilează și rulează un program; întoarce liniile afișate.
function execute(source: string, name: string, info: TestInfo) {
  const file = info.outputPath(name + ".cpp")
  const binary = info.outputPath(name)
  writeFileSync(file, source)
  const built = spawnSync("g++", [...flags, file, "-o", binary], { encoding: "utf8" })
  if (built.error)
    throw new Error(
      `g++ nu poate fi pornit (${built.error.message}). Testul compară cu C++ real și nu se sare: instalează g++ cu suport C++20.`,
    )
  expect(built.status, `g++ a respins ${file}:\n${built.stderr}`).toBe(0)
  const ran = spawnSync(binary, [], { encoding: "utf8" })
  // Un raport al sanitizerelor ajunge în stderr.
  expect(ran.stderr).toBe("")
  expect(ran.status).toBe(0)
  return ran.stdout.trimEnd().split("\n")
}

function line(s: State) {
  if (s.kind === "map") return `${s.items.length}:` + s.items.map((p) => ` ${p.key}=${p.value}`).join("")
  const size = s.kind === "vector" ? `${s.items.length}/${s.capacity}` : `${s.items.length}`
  return `${size}:` + s.items.map((x) => " " + x).join("")
}

// Instrucțiunea C++ a unui pas și ce trebuie să afișeze.
function statement(step: Step): { code: string; out: string[] } {
  const throwing = (body: string) => ({
    code: `try { ${body} std::cout << "fără excepție\\n"; } catch (const std::out_of_range&) { std::cout << "out_of_range\\n"; }`,
    out: ["out_of_range"],
  })
  if (step.refused) {
    if (step.op === "at") return throwing(step.code)
    if (step.before.kind === "vector" && step.op === "operator[]")
      return throwing(`static_cast<void>(v.at(${step.code.match(/\[(\d+)\]/)![1]}));`)
    // Comportament nedefinit sau limita demonstrației: nu se execută nimic.
    return { code: "", out: [] }
  }
  if (step.op === "operator[]") {
    const { value } = step.events.find((e) => e.type === "access") as Extract<StepEvent, { type: "access" }>
    return { code: `{ ${step.code} std::cout << "x " << x << '\\n'; }`, out: [`x ${value}`] }
  }
  if (step.op === "find") {
    const { key } = step.events[0] as Extract<StepEvent, { type: "search" }>
    const pair = (step.after as MapState).items.find((p) => p.key === key)
    return {
      code: `{ ${step.code} if (it == m.end()) std::cout << "end\\n"; else std::cout << it->first << "->" << it->second << '\\n'; }`,
      out: [pair ? `${key}->${pair.value}` : "end"],
    }
  }
  return { code: step.code, out: [] }
}

// Secvență pseudoaleatoare, aceeași la fiecare rulare.
function random(seed: number) {
  return (n: number) => {
    seed = (seed * 48271) % 2147483647
    return seed % n
  }
}

function sequences(): Step[][] {
  const next = random(2026)
  const vectorRandom = Array.from({ length: 40 }, () => (next(2) ? vectorPushBack : read(next(10))))
  const dequeRandom = Array.from({ length: 120 }, () => [pushFront, pushBack, popFront, popBack][next(4)])
  const mapRandom = Array.from({ length: 160 }, () => {
    const key = next(11)
    const value = next(100)
    return [insert(key, value), assign(key, value), find(key), access(key)][next(4)]
  })
  return [
    play(vectorStart, [...times(9, vectorPushBack), read(0), read(7), read(8)]),
    play(vectorStart, [read(0), vectorPushBack, read(0), read(1)]),
    play(vectorStart, vectorRandom),
    play(dequeStart, [
      ...times(3, pushFront),
      ...times(3, pushBack),
      pushFront,
      pushBack,
      ...times(4, popFront),
      ...times(4, popBack),
      popFront,
      popBack,
      pushFront,
      pushBack,
    ]),
    play(dequeStart, [popFront, popBack, popBack, pushBack, popFront, pushFront]),
    play(dequeStart, dequeRandom),
    play(mapStart, [
      find(5),
      find(3),
      insert(3, 30),
      insert(3, 99),
      assign(3, 33),
      assign(4, 44),
      access(3),
      access(4),
      insert(1, 10),
      insert(9, 90),
      insert(7, 70),
      access(7),
      insert(1, 11),
      assign(9, 99),
      find(9),
    ]),
    play(mapStart, mapRandom),
  ]
}

const dumps = `void dump(const std::vector<int>& v) {
  std::cout << v.size() << '/' << v.capacity() << ':';
  for (int x : v) std::cout << ' ' << x;
  std::cout << '\\n';
}
void dump(const std::deque<int>& d) {
  std::cout << d.size() << ':';
  for (int x : d) std::cout << ' ' << x;
  std::cout << '\\n';
}
void dump(const std::map<int, int>& m) {
  std::cout << m.size() << ':';
  for (const auto& [k, x] : m) std::cout << ' ' << k << '=' << x;
  std::cout << '\\n';
}`

test.describe("cu g++", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "g++ rulează o singură dată, în Chromium")

  test("size, capacity și conținutul sunt cele din C++, după fiecare pas", ({}, info) => {
    test.setTimeout(180_000)
    const expected: string[] = []
    const functions = sequences().map((steps, i) => {
      const { kind } = steps[0].before
      const name = { vector: "v", deque: "d", map: "m" }[kind]
      expected.push(`secvența ${i}`, line(steps[0].before))
      const body = [`std::cout << "secvența ${i}\\n";`, declarations[kind], `dump(${name});`]
      for (const step of steps) {
        const { code, out } = statement(step)
        body.push(code, `dump(${name});`)
        expected.push(...out, line(step.after))
      }
      return `void sequence${i}() {\n  ${body.join("\n  ")}\n}`
    })
    const source = [
      "#include <deque>\n#include <iostream>\n#include <map>\n#include <stdexcept>\n#include <vector>",
      "namespace {",
      dumps,
      ...functions,
      "}",
      `int main() {\n${functions.map((_, i) => `  sequence${i}();`).join("\n")}\n}\n`,
    ].join("\n\n")
    expect(execute(source, "secvente", info)).toEqual(expected)
  })

  test("cele 12 exemple din inspector se compilează și spun valori corecte", ({}, info) => {
    test.setTimeout(180_000)
    // pieces.ts importă imagini, deci exemplele se citesc din sursă.
    const source = readFileSync(join(atlas, "pieces.ts"), "utf8")
    const found = [...source.matchAll(/\bcode: ("(?:[^"\\\n]|\\.)*")/g)].map((match) => ({
      id: [...source.slice(0, match.index).matchAll(/\bid: "(\w+)"/g)].at(-1)![1],
      code: JSON.parse(match[1]) as string,
    }))
    const list = (name: string) =>
      `const char* sep = ""; for (int e : ${name}) { std::cout << sep << e; sep = ", "; }`
    const truth = (name: string) => `std::cout << std::boolalpha << ${name};`
    const counted = (params: string) =>
      `const int n = 5; int vizite = 0; auto viziteaza = [&vizite](${params}) { ++vizite; };`
    // „says” este comentariul din exemplu, „out” este ce trebuie să afișeze programul.
    const wraps: Record<string, { says?: string; setup?: string; print: string; out: string }> = {
      tipuri: { says: "// true", print: truth("rece"), out: "true" },
      clase: { says: "// a: 1000, b: 800", print: "std::cout << a.MHz << ' ' << b.MHz;", out: "1000 800" },
      referinte: { says: "// pini este 12", print: "std::cout << pini;", out: "12" },
      vector: { says: "// 0, 7, 0", print: list("v"), out: "0, 7, 0" },
      deque: { says: "// 2, 4", print: list("d"), out: "2, 4" },
      map: { says: "// m[7] este 12", print: "std::cout << m.at(7) << ' ' << m.size();", out: "12 1" },
      iteratori: { says: "// 6", print: "std::cout << s;", out: "6" },
      cautare: { print: truth("gasit"), out: "true" },
      sortare: { says: "// 1, 3, 4", print: list("v"), out: "1, 3, 4" },
      o1: { says: "// v nu este gol", setup: "std::vector<int> v{42, 7};", print: "std::cout << x;", out: "42" },
      on2: { setup: counted("int, int"), print: "std::cout << vizite;", out: "25" },
      on: { setup: counted("int"), print: "std::cout << vizite;", out: "5" },
    }
    expect(found.map((f) => f.id)).toEqual(Object.keys(wraps))
    const functions = found.map(({ id, code }) => {
      const { says, setup = "", print } = wraps[id]
      expect(code.match(/\/\/.*/g) ?? [], id).toEqual(says ? [says] : [])
      return `void exemplu_${id}() {\n${setup}\n${code}\n${print}\nstd::cout << '\\n';\n}`
    })
    const program = [
      "#include <algorithm>\n#include <deque>\n#include <iostream>\n#include <map>\n#include <vector>",
      ...functions,
      `int main() {\n${found.map((f) => `  exemplu_${f.id}();`).join("\n")}\n}\n`,
    ].join("\n\n")
    expect(execute(program, "exemple", info)).toEqual(found.map((f) => wraps[f.id].out))
  })
})
