import { check, recorder } from "./trace"
import type { Frame } from "./CallStack"
type Branch = {
  parent: number
  label: string
  status: "open" | "done" | "solution" | "cut"
  value: string
}
export type TreeState = {
  nodes: Branch[]
  active: number
  frames: Frame[]
  metric: string
  blocks: boolean
}
function tree(title: string, context: string, lines: string[], blocks = false) {
  const t = recorder<TreeState>(title, context, lines)
  const nodes: Branch[] = [],
    frames: Frame[] = []
  function node(parent: number, label: string, status: Branch["status"] = "open") {
    check(nodes.length < 64 && parent < nodes.length && parent >= -1)
    return nodes.push({ label, parent, status, value: "" }) - 1
  }
  function emit(line: number, why: string, active: number, metric: string) {
    t.add(line, why, { nodes, active, frames, metric, blocks })
  }
  function enter(parent: number, label: string, call: string) {
    const id = node(parent, label)
    frames.push({ id, label: call, value: "…" })
    return id
  }
  function leave(id: number, value: string, solution = false) {
    const top = frames.at(-1)
    check(top?.id === id)
    top.value = value
    nodes[id].value = value
    nodes[id].status = solution ? "solution" : "done"
  }
  return { node, nodes, frames, emit, enter, leave, finish: t.finish }
}
export function fibonacci(n: number, answer: string) {
  check(Number.isInteger(n) && n >= 0 && n <= 7)
  const t = tree("Apeluri Fibonacci", "Exemplu n = " + n + " · Fără memorare", [
    "int F(int n) {",
    "  if (n < 2) return n;",
    "  int a = F(n-1);",
    "  int b = F(n-2);",
    "  return a+b;",
    "} // T(n) = 2Fₙ₊₁ − 1",
  ])
  let leaves = 0
  const emit = (l: number, w: string, id: number) =>
    t.emit(l, w, id, "Apeluri " + t.nodes.length + "   /   Frunze " + leaves)
  function visit(x: number, parent: number): number {
    const id = t.enter(parent, "F" + x, "F(n=" + x + ")")
    emit(
      0,
      parent < 0
        ? "Numărăm și apelul inițial. Testăm mai întâi cazul de bază."
        : "Intrăm în F(" + x + "). Chiar dacă argumentul se repetă, apelul se numără separat.",
      id,
    )
    let v = x
    if (x < 2) {
      leaves++
      t.leave(id, x + "")
      emit(1, "Argumentul este sub 2. Returnăm " + x + " fără alte apeluri.", id)
    } else {
      emit(2, "Avem nevoie mai întâi de F(" + (x - 1) + "). Cadrul curent îi așteaptă rezultatul.", id)
      const a = visit(x - 1, id)
      t.frames.at(-1)!.label += " · a=" + a
      emit(3, "Am primit " + a + ". Pentru al doilea termen apelăm F(" + (x - 2) + ").", id)
      const b = visit(x - 2, id)
      v = a + b
      t.leave(id, v + "")
      emit(4, "Ambele apeluri au revenit. Returnăm " + a + " + " + b + " = " + v + ".", id)
    }
    t.frames.pop()
    return v
  }
  const result = visit(n, -1)
  let a = 0,
    b = 1
  for (let i = 0; i < n; i++) [a, b] = [b, a + b]
  check(result === a && leaves === b && t.nodes.length === 2 * b - 1)
  emit(
    5,
    "Frunzele urmează recurența Fibonacci cu baze 1, 1. Fiecare nod intern are doi copii, deci avem 2 × " +
      b +
      " − 1 = " +
      t.nodes.length +
      " apeluri.",
    -1,
  )
  return t.finish("2Fₙ₊₁ − 1", answer)
}
function passwords(answer: string) {
  const t = tree("Succesor lexicografic", "Alfabet a, b, c · După acb", [
    "void cauta(string p) {",
    "  if (p.size()==3) { emite(p); return; }",
    "  for (char c='a'; c<='c'; ++c) {",
    "    if (!p.empty() && p[p.size()-1]==c)",
    "      continue;",
    "    cauta(p+c);",
    "    if (gasit) return;",
    "  }",
    "  return;",
    "}",
  ])
  const words: string[] = []
  let found = ""
  const emit = (l: number, w: string, id: number) =>
    t.emit([0, 4, 5, 1, 8, 6][l], w, id, "Ultimul cuvânt  " + (words.at(-1) ?? "—"))
  function visit(p: string, parent: number) {
    const id = t.enter(parent, p || "∅", 'cauta("' + p + '")')
    emit(
      0,
      p
        ? "Păstrăm prefixul " + p + " și verificăm dacă are trei litere."
        : "Pornim de la prefixul gol. Încercăm literele în ordine alfabetică.",
      id,
    )
    if (p.length === 3) {
      if (words.at(-1) === "acb") found = p
      words.push(p)
      t.leave(id, "void", true)
      emit(
        3,
        found
          ? "Primul cuvânt valid după acb este " + p + "."
          : p + " este complet. Îl emitem și revenim la prefixul anterior.",
        id,
      )
    } else {
      for (const c of "abc") {
        if (p.endsWith(c)) {
          emit(1, "Respingem " + p + c + ". Ultimele două litere ar fi egale.", t.node(id, p + c, "cut"))
          continue
        }
        emit(
          2,
          "Putem adăuga " + c + ". Explorăm toate continuările acestui prefix înainte de următoarea literă.",
          id,
        )
        visit(p + c, id)
        if (found) break
      }
      t.leave(id, "void")
      emit(
        found ? 5 : 4,
        found
          ? "Succesorul a fost găsit. Închidem apelul fără să explorăm alte ramuri."
          : "Am epuizat continuările pentru " +
              p +
              ". Retragem ultima literă pentru a încerca următoarea alegere.",
        id,
      )
    }
    t.frames.pop()
  }
  visit("", -1)
  check(words.join(" ") === "aba abc aca acb bab")
  t.emit(
    9,
    "După acb nu mai există continuări cu a. Cel mai mic sufix permis după b este ab.",
    -1,
    "Ultimul cuvânt  " + found,
  )
  return t.finish(found, answer)
}
function rank(answer: string) {
  const target = "23145",
    free = [..."12345"]
  const t = tree(
    "Rangul unei permutări",
    "23145 · Blocuri factoriale, fără apeluri recursive",
    [
      "int rang = 1;",
      "for (int i=0; i<5; ++i) {",
      "  for (int j=0; j<maiMici(i); ++j)",
      "    rang += factorial(4-i);",
      "  fixeaza(i);",
      "}",
      "return rang;",
    ],
    true,
  )
  let p = "",
    id = t.node(-1, "∅"),
    r = 1
  const emit = (l: number, w: string, i: number) =>
    t.emit([0, 3, 4, 6][l], w, i, "Rang " + r + "   /   Libere " + (free.join(" ") || "—"))
  emit(0, "Numerotarea începe de la 1. Adăugăm doar permutările strict anterioare.", id)
  for (const digit of target) {
    check(free.includes(digit))
    for (const c of free.slice(0, free.indexOf(digit))) {
      const block = t.node(id, p + c, "cut")
      let size = 1
      for (let k = 2; k < free.length; k++) size *= k
      r += size
      t.nodes[block].value = "+" + size
      emit(
        1,
        "Prefixul " +
          p +
          c +
          " precedă " +
          p +
          digit +
          ". Adăugăm toate cele " +
          (free.length - 1) +
          "! = " +
          size +
          " permutări ale cifrelor rămase.",
        block,
      )
    }
    free.splice(free.indexOf(digit), 1)
    t.nodes[id].status = "done"
    p += digit
    id = t.node(id, p)
    emit(2, "Fixăm " + digit + ". Doar prefixul " + p + " mai poate conține ținta.", id)
  }
  t.nodes[id].status = "solution"
  emit(3, "Avem 24 + 6 predecesori. Numerotarea de la 1 dă poziția " + r + ".", id)
  return t.finish(r, answer)
}
type Action = "first" | "repeat" | "second" | "even" | "odd" | "print"
const instructions: Record<Action, string> = {
  first: "  f(n-1);",
  repeat: "  f(n-1);",
  second: "  f(n-2);",
  even: "  if(n%2==0) cout << n;",
  odd: "  if(n%2==1) cout << n;",
  print: "  cout << n;",
}
const routines = {
  revenire: {
    title: "Afișare la revenire",
    start: 3,
    base: "n==0",
    actions: ["first", "print"],
    count: "output",
  },
  "bac-ordine": {
    title: "Pare și impare",
    start: 4,
    base: "n==0",
    actions: ["even", "first", "odd"],
    count: "output",
  },
  "adm-ordine": {
    title: "Afișare între apeluri",
    start: 3,
    base: "n<=0",
    actions: ["first", "print", "second"],
    count: "output",
  },
  "arbore-apel": {
    title: "Apeluri repetate",
    start: 3,
    base: "n<=1",
    actions: ["first", "repeat"],
    count: "calls",
  },
  "adm-ramuri": {
    title: "Cazuri de bază",
    start: 5,
    base: "n<2",
    actions: ["first", "second"],
    count: "leaves",
  },
} as const

function recursion(key: keyof typeof routines, answer: string) {
  const { title, start, base, actions, count } = routines[key]
  const t = tree(
    title,
    `f(${start}) · ${count === "output" ? "Text afișat fără spații" : count === "calls" ? "Includem rădăcina" : "Numărăm fiecare frunză"}`,
    ["void f(int n) {", `  if(${base}) return;`, ...actions.map((a) => instructions[a]), "}"],
  )
  let output = "",
    leaves = 0
  function visit(n: number, parent: number) {
    const id = t.enter(parent, "f" + n, `f(n=${n})`)
    const emit = (line: number, why: string) =>
      t.emit(
        line,
        why,
        id,
        count === "output" ? "Afișat · " + (output || "∅") : `Apeluri ${t.nodes.length} · Frunze ${leaves}`,
      )
    emit(0, `Intrăm în f(${n}). Este apelul ${id + 1}.`)
    const stop = base === "n==0" ? n === 0 : base === "n<=0" ? n <= 0 : n <= 1
    if (stop) {
      leaves++
      t.leave(id, "void")
      emit(
        1,
        `f(${n}) se oprește fără alte apeluri` +
          (count === "output" ? " și fără afișare." : `. Frunza ${leaves}.`),
      )
    } else {
      actions.forEach((action, i) => {
        if (action === "first" || action === "repeat" || action === "second") {
          const child = n - (action === "second" ? 2 : 1)
          emit(
            i + 2,
            action === "repeat"
              ? `Apelăm din nou f(${child}). Același argument creează un cadru nou.`
              : `f(${n}) așteaptă revenirea din f(${child}).`,
          )
          visit(child, id)
        } else {
          const print = action === "print" || n % 2 === (action === "odd" ? 1 : 0)
          if (print) output += n
          emit(
            i + 2,
            print
              ? `Afișăm ${n} ${action === "even" ? "la coborâre" : "după revenirea din primul apel"}. Textul este ${output}.`
              : `${n} este ${n % 2 ? "impar" : "par"}. Nu afișăm nimic la acest test.`,
          )
        }
      })
      t.leave(id, "void")
      emit(actions.length + 2, `f(${n}) se încheie fără a întoarce o valoare.`)
    }
    t.frames.pop()
  }
  visit(start, -1)
  return t.finish(count === "output" ? output : count === "calls" ? t.nodes.length : leaves, answer)
}

function digits(answer: string) {
  const t = tree("Înlocuirea cifrelor", "f(2032) · Fiecare 2 devine 0", [
    "int f(int n) {",
    "  if(!n) return 0;",
    "  int d=n%10;",
    "  return 10*f(n/10)+(d==2 ? 0 : d);",
    "}",
  ])
  function visit(n: number, parent: number): number {
    const id = t.enter(parent, "f" + n, `f(${n})`)
    t.emit(0, `Intrăm în f(${n}).`, id, `n = ${n}`)
    let value = 0
    if (n === 0) {
      t.leave(id, "0")
      t.emit(1, "Nu mai sunt cifre. Întoarcem 0.", id, "Retur · 0")
    } else {
      const d = n % 10,
        q = Math.floor(n / 10)
      t.frames.at(-1)!.label += " · d=" + d
      t.emit(2, `Reținem cifra ${d} în cadrul curent.`, id, `n = ${n} · d = ${d}`)
      t.emit(3, `Împărțirea întreagă dă ${q}. Apelăm f(${q}).`, id, `n / 10 = ${q}`)
      const prefix = visit(q, id),
        digit = d === 2 ? 0 : d
      value = 10 * prefix + digit
      t.leave(id, String(value))
      t.emit(
        3,
        (d === 2 ? "Înlocuim 2 cu 0. " : "Păstrăm cifra " + d + ". ") + `f(${n}) întoarce ${value}.`,
        id,
        `10 × ${prefix} + ${digit} = ${value}`,
      )
    }
    t.frames.pop()
    return value
  }
  return t.finish(visit(2032, -1), answer)
}

function binaryPrefixes(answer: string) {
  const t = tree("Prefixe fără 11", "Lungime 5 · ε este prefixul vid", [
    "void f(string p) {",
    "  if (p.size()==5) return;",
    '  f(p+"0");',
    "  if (p.empty() || p[p.size()-1]!='1')",
    '    f(p+"1");',
    "}",
  ])
  let solutions = 0
  function visit(p: string, parent: number) {
    const label = p || "ε"
    const id = t.enter(parent, label, `f(${label})`)
    const emit = (line: number, why: string) =>
      t.emit(line, why, id, `Apeluri ${t.nodes.length} · Soluții ${solutions}`)
    emit(
      0,
      p
        ? `Prefixul ${p} este valid. Numărăm apelul ${id + 1}.`
        : "Pornim cu prefixul vid. Acesta este primul apel.",
    )
    if (p.length === 5) {
      solutions++
      t.leave(id, "void", true)
      emit(1, `${p} este complet. Îl numărăm o singură dată ca apel și ca soluție.`)
    } else {
      emit(2, "Putem adăuga întotdeauna 0.")
      visit(p + "0", id)
      if (p.endsWith("1")) emit(3, "Un nou 1 ar forma 11. Nu facem acest apel.")
      else {
        emit(4, "Putem adăuga 1 fără să formăm 11.")
        visit(p + "1", id)
      }
      t.leave(id, "void")
      emit(
        5,
        p
          ? `Am explorat toate continuările prefixului ${p}.`
          : "Adunăm apelurile pe niveluri. Avem 1 + 2 + 3 + 5 + 8 + 13 = 32.",
      )
    }
    t.frames.pop()
  }
  visit("", -1)
  return t.finish(t.nodes.length, answer)
}
export const trees = {
  "ubb-cifre": digits,
  "fara-vecini": binaryPrefixes,
  revenire: (answer: string) => recursion("revenire", answer),
  "bac-ordine": (answer: string) => recursion("bac-ordine", answer),
  "arbore-apel": (answer: string) => recursion("arbore-apel", answer),
  "adm-ramuri": (answer: string) => recursion("adm-ramuri", answer),
  "adm-ordine": (answer: string) => recursion("adm-ordine", answer),

  "fib-apeluri": (answer: string) => fibonacci(5, answer),
  "bac-parole": passwords,
  "adm-permutari": rank,
}
