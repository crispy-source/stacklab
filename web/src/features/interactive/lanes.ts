import type { Frame } from "./CallStack"
import { recorder, check } from "./trace"

export type Lane = {
  label: string
  values: (number | string)[]
  focus?: number[]
  tags?: string[]
  cuts?: number[]
  slots?: number
  links?: boolean
  blocks?: boolean
  // Original element identities in current order after compaction.
  order?: number[]
}
type Extra = { frames?: Frame[]; history?: number[][] }
type Scene = Extra & { rows: Lane[]; metric: string; vars: Record<string, number> }
export function board(title: string, context: string, lines: string[]) {
  const trace = recorder<Scene>(title, context, lines)
  return {
    step(line: number, why: string, rows: Lane[], metric: string, vars: Scene["vars"], extra?: Extra) {
      trace.add(line, why, { rows, metric, vars, ...extra })
    },
    finish: trace.finish,
  }
}

export function shift(answer: string) {
  const t = board("Deplasare la dreapta", "Originea fiecărei valori · a inițial", [
    "int a[]={2,4,6};",
    "for(int i=1;i<3;i++)",
    "  a[i]=a[i-1];",
    "// Invers, pe tabloul inițial",
    "for(int i=2;i>=1;i--)",
    "  a[i]=a[i-1];",
  ])
  const input = [2, 4, 6],
    origins = [
      [0, 1, 2],
      [0, 1, 2],
    ]
  const rows = (indices: number[] = [], active = -1, write = false) =>
    origins.map((o, k) => {
      const i = indices[k]
      return {
        label: (k ? "Descrescător" : "Crescător") + (i ? " · " + (i - 1) + " → " + i : ""),
        values: o.map((j) => input[j]),
        tags: o.map((j) => "a[" + j + "]"),
        focus: k === active ? [write ? i : i - 1] : [],
      }
    })
  t.step(0, "Pornim cu două tablouri identice.", rows(), "Deplasare +1", {})
  let lost = -1
  for (let i = 1; i < input.length; i++) {
    const indices = [i, input.length - i]
    for (const k of [0, 1]) {
      const j = indices[k],
        o = origins[k]
      t.step(k ? 4 : 1, "Citim " + input[o[j - 1]] + " din a[" + (j - 1) + "].", rows(indices, k), "Citire", {
        i: j,
        sursă: j - 1,
      })
      if (!k && j < input.length - 1) lost = o[j]
      o[j] = o[j - 1]
      t.step(k ? 5 : 2, "Scriem " + input[o[j]] + " în a[" + j + "].", rows(indices, k, true), "Scriere", {
        i: j,
        sursă: j - 1,
      })
    }
  }
  t.step(
    5,
    "În sens crescător, prima scriere distruge " + input[lost] + ". Invers, îl copiem la timp.",
    rows(),
    origins.map((o) => o.map((j) => input[j]).join(" ")).join(" față de "),
    {},
  )
  return t.finish("Valoarea inițială a lui a[" + lost + "]", answer)
}

export function alias(answer: string) {
  const t = board("Prag prin referință", "x indică elementul curent", [
    "int a[]={3,2,4};",
    "const int& prag=a[0];",
    "for(int& x:a)",
    "  if(x<=prag) x=0;",
    "for(int x:a) cout << x;",
  ])
  const a = [3, 2, 4],
    b = a.slice(),
    copy = b[0]
  const rows = (i = -1) =>
    [a, b].map((values, k) => ({
      values,
      label: k ? "Copie · prag = " + copy : "prag ↔ a[0] = " + a[0],
      focus: [i],
      tags: values.map((_, j) => (j === i ? "x" : "a[" + j + "]")),
    }))
  t.step(1, "Jos, int prag=a[0] păstrează o copie separată.", rows(), "Aceleași valori inițiale", {})
  for (let i = 0; i < a.length; i++) {
    const ref = a[0],
      x = a[i],
      y = b[i]
    t.step(2, "Comparăm cu pragul curent al fiecărui tablou.", rows(i), "Testăm x ≤ prag", {
      i,
      ref,
      copie: copy,
    })
    if (x <= ref) a[i] = 0
    if (y <= copy) b[i] = 0
    t.step(
      3,
      "Sus: " +
        x +
        " ≤ " +
        ref +
        " este " +
        (x <= ref ? "adevărat" : "fals") +
        ". Jos: " +
        y +
        " ≤ " +
        copy +
        " este " +
        (y <= copy ? "adevărat" : "fals") +
        ".",
      rows(i),
      "După test",
      { i, ref: a[0], copie: copy },
    )
  }
  let output = "",
    control = ""
  for (let i = 0; i < a.length; i++) {
    output += a[i]
    control += b[i]
    t.step(4, "Afișăm câte o cifră din fiecare tablou.", rows(i), "Sus " + output + " · Jos " + control, {
      i,
      ref: a[0],
      copie: copy,
    })
  }
  return t.finish(output, answer)
}

export function erase(answer: string) {
  const update = "it = v.erase(it)"
  const t = board("Iterator după erase", "Vector · două negative consecutive", [
    "while(it!=v.end()){",
    "  if(*it<0)",
    "    " + update + ";",
    "  else ++it;",
    "}",
  ])
  const values = [-2, -1, 3],
    order = [0, 1, 2]
  let it = 0
  function emit(line: number, why: string) {
    const size = values.length
    t.step(
      line,
      why,
      [
        {
          label: "v",
          slots: 3,
          values,
          order,
          focus: [it],
          tags: values.map((_, j) => (it === j ? "it" : String(j))),
        },
      ],
      it === size ? "it = end()" : "*it = " + values[it],
      { it, size },
    )
  }
  emit(0, "Pornim de la begin().")
  while (it < values.length) {
    const value = values[it]
    emit(1, "Testăm dacă " + value + " este negativ.")
    if (value < 0) {
      values.splice(it, 1)
      order.splice(it, 1)
      emit(
        2,
        "Ștergem " +
          value +
          ". Iteratorul vechi e invalid. Primim poziția lui " +
          (values[it] ?? "end()") +
          ".",
      )
    } else {
      it++
      emit(3, "Păstrăm elementul și avansăm o singură dată.")
    }
  }
  emit(4, "Un ++it după prima ștergere ar fi sărit peste −1.")
  return t.finish(update, answer)
}

export function remove(answer: string) {
  const t = board("Sfârșitul logic", "remove · eliminăm valoarea 2", [
    "vector<int> v{2,3,2,5,2};",
    "auto stop=remove(v.begin(),",
    "                 v.end(),2);",
    "cout << stop-v.begin()",
    "     << ' ' << v.size();",
    "// Ulterior, separat:",
    "v.erase(stop,v.end());",
  ])
  const input = [2, 3, 2, 5, 2],
    kept: number[] = []
  let size = input.length
  function emit(line: number, why: string, read: number) {
    const stop = kept.length
    const values: (string | number)[] = kept.map((j) => input[j])
    while (values.length < size) values.push("?")
    t.step(
      line,
      why,
      [
        {
          slots: input.length,
          label: line >= 3 ? "Vector" : "Sursa inițială",
          values: line >= 3 ? values : input,
          focus: line >= 3 ? [] : [read],
          tags: input.map((_, j) =>
            line >= 3 ? (j === stop && size > stop ? "stop" : "") : j === read ? "r" : "",
          ),
        },
        {
          label: "Compactare stabilă",
          slots: input.length,
          values: kept.map((j) => input[j]),
          order: kept,
          focus: [stop - 1],
        },
      ],
      line === 6 ? "După erase" : "Prefix · " + stop + " din " + size,
      line === 6 ? { size } : { r: read, stop, size },
    )
  }
  emit(0, "Urmărim separat sursa și prefixul din același vector.", 0)
  input.forEach((v, i) => {
    emit(1, "Citim " + v + " la indicele " + i + ".", i)
    if (v !== 2) kept.push(i)
    emit(2, v === 2 ? "Omitem valoarea 2." : "Păstrăm " + v + " în ordinea citirii.", i + 1)
  })
  const output = kept.length + " " + size
  emit(3, "stop indică primul element din sufix. Valorile marcate ? nu sunt specificate.", size)
  emit(4, "Afișăm lungimea logică și dimensiunea fizică înainte de erase.", size)
  size = kept.length
  emit(6, "Doar ștergerea ulterioară reduce size. Afișarea anterioară rămâne " + output + ".", input.length)
  return t.finish(output, answer)
}

export function windows(answer: string) {
  const t = board("Fereastra pierdută", "Sumă ≤ 5 · control prin enumerare", [
    "s+=a[dr];",
    "while(s>5) s-=a[st++];",
    "best=max(best,dr-st+1);",
    "// Comparăm cu optimul",
  ])
  const failures: string[] = []
  for (const values of [
    [2, -1, 4],
    [3, 3, 1],
    [1, 2, 2],
    [6, -2, 1],
  ]) {
    let st = 0,
      s = 0,
      best = 0,
      start = 0,
      length = 0
    for (let dr = 0; dr < values.length; dr++) {
      let sum = 0
      for (let j = dr; j >= 0; j--) {
        sum += values[j]
        if (sum <= 5 && dr - j + 1 > length) {
          start = j
          length = dr - j + 1
        }
      }
      function emit(line: number, why: string) {
        t.step(
          line,
          why,
          [
            {
              label: "Fereastră · record " + best,
              values,
              focus: values.map((_, i) => i).slice(st, dr + 1),
              tags: values.map((_, i) => (i < st ? "×" : String(i))),
            },
            {
              label: "Optim pe prefix · " + length,
              values,
              focus: values.map((_, i) => i).slice(start, start + length),
            },
          ],
          "× început eliminat",
          { st, dr, s },
        )
      }
      s += values[dr]
      emit(0, "Adăugăm " + values[dr] + ". Jos verificăm toate intervalele din prefix.")
      while (s > 5) {
        s -= values[st++]
        emit(1, "Suma depășea 5. Eliminăm primul termen.")
      }
      best = Math.max(best, dr - st + 1)
      emit(2, "Lungimea curentă este " + (dr - st + 1) + ". Actualizăm recordul.")
      if (dr === values.length - 1) {
        if (best < length) failures.push("(" + values.join(", ").replaceAll("-", "−") + ")")
        emit(
          3,
          best < length
            ? "Am pierdut începutul cu 6. Termenul −2 ar fi permis întregul șir."
            : "Metoda găsește lungimea optimă pentru acest șir.",
        )
      }
    }
  }
  return t.finish(failures.join(", "), answer)
}

export function capacity(answer: string) {
  const t = board("Capacitatea minimă", "Cel mult 3 curse · mase în kg", [
    "if(masa+cutie>limita){",
    "  ++curse; masa=0;",
    "}",
    "masa+=cutie;",
    "// Verificăm curse <= 3",
  ])
  const values = [4, 2, 7, 3, 5],
    min = Math.max(...values)
  const trials = [min, min + 1].map((limit) => ({ limit, cuts: [] as number[], used: 0 }))
  for (const trial of trials) {
    const { limit, cuts } = trial
    let masa = 0
    function emit(line: number, why: string) {
      t.step(
        line,
        why,
        trials.map((x) => ({
          label: x.limit + " kg · curse " + (x.used || x === trial ? x.cuts.length + 1 : "—"),
          values,
          cuts: x.cuts,
          focus: values.map((_, j) => j).slice(0, x.used),
        })),
        "Separatoare între curse",
        { limită: limit, masa, curse: cuts.length + 1 },
      )
    }
    for (const v of values) {
      emit(0, "Testăm dacă " + masa + " + " + v + " încape în " + limit + " kg.")
      if (masa + v > limit) {
        cuts.push(trial.used)
        masa = 0
        emit(1, "Începem o cursă nouă, fără a împărți cutia.")
      }
      masa += v
      trial.used++
      emit(3, "Încărcăm cutia de " + v + " kg.")
    }
    const ok = cuts.length < 3
    emit(
      4,
      ok
        ? "Ajung trei curse. La 7 kg erau patru, iar sub 7 nu încape cutia maximă."
        : "Chiar umplând fiecare cursă cât putem, avem nevoie de patru.",
    )
    if (ok) return t.finish(limit, answer)
  }
  throw Error("Capacitate insuficientă")
}

export function list(answer: string) {
  const t = board("Căutare pe listă", "lower_bound · cheie 6", [
    "int n=distance(first,last);",
    "while(n>0){",
    "  int k=n/2; it=first;",
    "  advance(it,k);",
    "  if(*it<6){",
    "    first=++it; n-=k+1;",
    "  } else n=k;",
    "}",
  ])
  const values = [1, 3, 5, 7, 9]
  let first = 0,
    n = 0,
    it = 0,
    steps = 0,
    tests = 0
  function emit(line: number, why: string) {
    t.step(
      line,
      why,
      [
        {
          label: line === 0 ? "Măsurăm distanța" : "Interval [" + first + ", " + (first + n) + ")",
          values,
          links: true,
          focus: [it],
          tags: values.map((_, j) => (j === it ? "it" : String(j))),
        },
      ],
      it === values.length ? "end()" : "Nod · " + values[it],
      { n, pași: steps, teste: tests },
    )
  }
  emit(0, "Pornim cu o copie a iteratorului.")
  while (it < values.length) {
    it++
    n++
    steps++
    emit(0, "Un pas pentru fiecare legătură, inclusiv până la end().")
  }
  while (n) {
    const k = Math.floor(n / 2)
    it = first
    emit(2, "Revenim la începutul intervalului prin copierea iteratorului.")
    for (let j = 0; j < k; j++) {
      it++
      steps++
      emit(3, "Avansăm un nod spre mijloc.")
    }
    tests++
    emit(4, "Comparăm " + values[it] + " cu 6.")
    if (values[it] < 6) {
      first = ++it
      steps++
      n -= k + 1
      emit(5, "Trecem de mijloc și păstrăm dreapta.")
    } else {
      n = k
      emit(6, "Mijlocul este candidat. Căutăm înaintea lui.")
    }
  }
  check(first === values.findIndex((v) => v >= 6))
  it = first
  emit(7, "Găsim 7. Înjumătățirea dă O(log n) comparații. Pașii însumează n + n/2 + n/4 + …, deci Θ(n).")
  return t.finish("Logaritmic pentru comparații, liniar pentru pași", answer)
}
