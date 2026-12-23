import { check, recorder } from "./trace"
const lessons = {
  bfs: {
    title: "Drumul minim",
    context: "A → D · A = 1, …, E = 5",
    result: "În lățime, cu o coadă",
    summary: "BFS descoperă D prin E în două muchii. DFS prin B poate găsi mai întâi A → B → C → D, cu trei.",
  },
  vizitat: {
    title: "Momentul marcării",
    context: "Marcăm la inserare · A = 1, …, D = 4",
    result: "Îl marchezi când îl pui prima dată în coadă.",
    summary: "C îl găsește pe D deja marcat înainte de extragerea lui D. Fiecare nod intră o singură dată.",
  },
  "bfs-matrice": {
    title: "Matrice de adiacență",
    context: "Lanț conex · 6 noduri, 5 muchii",
    result: "Θ(n²)",
    summary:
      "Citim n linii de câte n celule, inclusiv zerourile. Aici avem 36 de celule față de 10 intrări în liste.",
  },
}
type Lesson = keyof typeof lessons
type Edge = [number, number]
export type GraphState = {
  lesson?: Lesson
  late: boolean
  parent: number[]
  distance: number[]
  row: number[]
  edges: Edge[]
  used: number[]
  current: number
  active: number
  done: number[]
  order: number[]
  work: number[]
  dfs: boolean
  vars: Record<string, number>
  metric: string
  cursors: number[]
}
export function traversal(dfs: boolean, edges: Edge[], answer: string, lesson?: Lesson, late = false) {
  check((!dfs || !lesson) && (!late || lesson === "vizitat"))
  const path = lesson === "bfs",
    marks = lesson === "vizitat",
    chain = lesson === "bfs-matrice"
  const n = path ? 5 : marks ? 4 : 6
  const label = (v: number) => (path || marks ? String.fromCharCode(64 + v) : String(v))
  const parent = Array<number>(n + 1).fill(0),
    distance = Array<number>(n + 1).fill(-1)
  const capacity = late ? 6 : n + 1
  const adj: number[][] = Array.from({ length: n + 1 }, () => [])
  check(edges.length <= 15)
  for (const [a, b] of edges) {
    check(Number.isInteger(a) && Number.isInteger(b) && a >= 1 && b <= n && a < b && !adj[a].includes(b))
    adj[a].push(b)
    adj[b].push(a)
  }
  adj.forEach((row) => row.sort((a, b) => a - b))
  const config = lesson && lessons[lesson]
  const title = dfs ? "DFS · Componente conexe" : "BFS · " + (config?.title ?? "Parcurgere în lățime")
  const context = late
    ? "Marcăm la extragere · eroare"
    : (config?.context ?? (dfs ? "Exemplu cu 6 noduri" : "Pornim din 1") + " · Vecini în ordine crescătoare")
  const t = recorder<GraphState>(
    title,
    context,
    dfs
      ? [
          "void DFS(int u); void toate() {",
          "for (int u=1; u<=n; ++u)",
          "  if (!viz[u]) DFS(u); }",
          "void DFS(int u) {",
          "  viz[u]=1;",
          "  for (int i=0; i<grad[u]; ++i) {",
          "    int v=lista[u][i];",
          "    if (!viz[v]) DFS(v);",
          "  }",
          "  return;",
          "} // n + 2m examinări",
        ]
      : [
          `int c[${capacity}], st=1, dr=0, viz[${n + 1}]={0};`,
          ...(path ? ["int d[6]={0}, tata[6]={0};"] : []),
          late ? "c[++dr]=1;" : "viz[1]=1; c[++dr]=1;",
          "while (st<=dr) {",
          "  int u=c[st++];",
          ...(late ? ["  if(viz[u]) continue;", "  viz[u]=1;"] : []),
          `  for (int v=1; v<=${n}; ++v)`,
          "    if (a[u][v] && !viz[v]) {",
          ...(path ? ["      tata[v]=u; d[v]=d[u]+1;"] : []),
          late ? "      c[++dr]=v;" : "      viz[v]=1; c[++dr]=v;",
          "    }",
          "}",
        ],
  )
  const used: number[] = [],
    order: number[] = [],
    done: number[] = [],
    work: number[] = [],
    cursors: number[] = []
  let column = 0,
    tests = 0,
    components = 0,
    roots = 0
  const seen = (v: number) => order.includes(v) || (!late && work.includes(v))
  function emit(l: number, w: string, active = 0, current = -1) {
    const vars: Record<string, number> = dfs ? {} : { st: order.length + 1, dr: order.length + work.length }
    if (active) vars.u = active
    else if (dfs && l === 0 && roots) vars.u = roots
    if (!dfs && (l === 3 || l === 4)) vars.v = column
    t.add(
      (dfs
        ? [1, 4, 7, 4, 9, 10]
        : path
          ? [0, 2, 4, 6, 8, 10, 3]
          : late
            ? [0, 1, 5, 7, 8, 10, 2, 4]
            : [0, 1, 3, 5, 6, 8, 2])[l],
      w,
      {
        vars,
        lesson,
        late,
        parent,
        distance,
        row: chain ? Array.from({ length: n }, (_, i) => Number(adj[active].includes(i + 1))) : [],
        edges,
        used,
        order,
        work,
        done,
        current,
        active,
        dfs,
        cursors,
        metric: path
          ? distance[4] < 0
            ? "D încă nedescoperit"
            : "A → E → D · " + distance[4] + " muchii"
          : marks
            ? "Marcaje · " +
              Array.from({ length: n }, (_, i) => (seen(i + 1) ? label(i + 1) : "–")).join("  ")
            : dfs
              ? "Teste externe " + roots + " · Vecini " + tests + " · Componente " + components
              : "Coloane testate " + (done.length * n + column) + " · Vecini " + tests,
      },
    )
  }
  function scan(u: number, v: number) {
    tests++
    const edge = edges.findIndex((e) => e.includes(u) && e.includes(v))
    check(edge >= 0)
    if (dfs) cursors[cursors.length - 1]++
    if (!seen(v)) {
      if (!work.includes(v)) used.push(edge)
      return edge
    }
    emit(
      dfs ? 2 : 3,
      "Din " + label(u) + " îl întâlnim pe " + label(v) + ". Este deja marcat, deci îl omitem.",
      u,
      edge,
    )
    return -1
  }
  function visit(u: number, e: number) {
    work.push(u)
    order.push(u)
    cursors.push(0)
    emit(
      e < 0 ? 1 : 3,
      e < 0
        ? "Nodul " + u + " nu este marcat. Începem o componentă nouă."
        : "Marcăm " + u + " și coborâm imediat. Păstrăm în stivă locul de reluare.",
      u,
      e,
    )
    for (const v of adj[u]) {
      const edge = scan(u, v)
      if (edge >= 0) visit(v, edge)
    }
    done.push(u)
    work.pop()
    cursors.pop()
    emit(
      4,
      "Am terminat lista lui " +
        u +
        ". " +
        (work.length ? "Reluăm lista lui " + work.at(-1) + "." : "Componenta este completă."),
      work.at(-1),
    )
  }
  emit(
    0,
    dfs
      ? "Verificăm fiecare nod ca posibilă rădăcină, inclusiv nodurile izolate."
      : "Pornim fără marcaje. Coada va păstra ordinea descoperirii.",
  )
  if (dfs) {
    for (let u = 1; u <= n; u++) {
      roots++
      if (!seen(u)) {
        components++
        visit(u, -1)
      } else
        emit(
          0,
          "Nodul " + u + " aparține deja unei componente. Păstrăm marcajele și evităm o nouă traversare.",
        )
    }
    emit(
      5,
      "Cele " +
        roots +
        " teste externe și " +
        tests +
        " intrări în liste dau n + 2m examinări. Fiecare muchie apare de două ori, deci timpul este Θ(n + m).",
    )
  } else {
    const matrix = adj.map((row) => Array.from({ length: n + 1 }, (_, v) => Number(row.includes(v))))
    work.push(1)
    distance[1] = 0
    emit(
      1,
      late
        ? "Punem A în coadă fără marcaj. Testăm efectul întârzierii."
        : "Marcăm " + label(1) + " la inserare pentru a evita reintroducerea sursei.",
    )
    while (work.length) {
      const u = work.shift()!
      const duplicate = late && seen(u)
      order.push(u)
      if (duplicate) {
        emit(7, "Extragem D a doua oară. Este deja procesat, deci îl omitem.", u)
        continue
      }
      emit(
        2,
        "Extragem " + label(u) + " de la începutul cozii. Îi verificăm vecinii în ordine crescătoare.",
        u,
      )
      for (let v = 1; v <= n; v++) {
        column = v
        if (!matrix[u][v]) {
          emit(3, "a[" + u + "][" + v + "] = 0. Nu există muchie, deci continuăm.", u)
          continue
        }
        const edge = scan(u, v)
        if (edge < 0) continue
        const repeated = work.includes(v)
        if (!repeated) {
          parent[v] = u
          distance[v] = distance[u] + 1
        }
        work.push(v)
        emit(
          4,
          repeated
            ? "C îl găsește pe D nemarcat. D intră a doua oară în coadă."
            : late
              ? "Adăugăm " + label(v) + " fără marcaj."
              : path
                ? "Descoperim " +
                  label(v) +
                  " din " +
                  label(u) +
                  ". FIFO fixează distanța minimă la " +
                  distance[v] +
                  "."
                : "Descoperim " +
                  label(v) +
                  " din " +
                  label(u) +
                  ". Îl marcăm imediat și îl punem la finalul cozii.",
          u,
          edge,
        )
      }
      column = 0
      done.push(u)
      emit(
        5,
        "Toți vecinii lui " +
          label(u) +
          " au fost verificați. " +
          (work.length ? "Urmează " + label(work[0]) + "." : "Nu mai avem noduri în coadă."),
      )
    }
    emit(
      6,
      late
        ? "La marcarea târzie, D intră de două ori. Marcarea la inserare evită duplicatul."
        : (config?.summary ??
            "Coada s-a golit. Citim nodurile în ordinea extragerii, " + order.join(" → ") + "."),
    )
  }
  check(new Set(done).size === n && tests === 2 * edges.length && used.length === n - (dfs ? components : 1))
  if (path) check(parent[4] === 5 && distance[4] === 2)
  if (marks) check(order.length === n + Number(late))
  return t.finish(config?.result ?? (dfs ? "Θ(n + m)" : order.join("")), answer)
}
export const graphs = {
  bfs: (answer: string) =>
    traversal(
      false,
      [
        [1, 2],
        [2, 3],
        [3, 4],
        [1, 5],
        [4, 5],
      ],
      answer,
      "bfs",
    ),
  vizitat: (answer: string, late = false) =>
    traversal(
      false,
      [
        [1, 2],
        [1, 3],
        [2, 4],
        [3, 4],
      ],
      answer,
      "vizitat",
      late,
    ),
  "bfs-matrice": (answer: string) =>
    traversal(
      false,
      [
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 6],
      ],
      answer,
      "bfs-matrice",
    ),
  "adm-bfs": (answer: string) =>
    traversal(
      false,
      [
        [1, 2],
        [1, 3],
        [2, 5],
        [3, 4],
        [4, 5],
        [5, 6],
      ],
      answer,
    ),
  "dfs-componente": (answer: string) =>
    traversal(
      true,
      [
        [1, 2],
        [1, 3],
        [2, 3],
        [4, 5],
      ],
      answer,
    ),
}
