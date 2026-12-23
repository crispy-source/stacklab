import { check, recorder } from "./trace"
export type VectorState = {
  values: number[]
  marks: Record<string, number>
  range: [number, number]
  focus: number[]
  metric: string
}
export function insertion(values: number[], target: number, answer: string) {
  const n = values.length
  check(
    n <= 12 &&
      Number.isSafeInteger(target) &&
      values.every((x, i) => Number.isSafeInteger(x) && (!i || x >= values[i - 1])),
  )
  const t = recorder<VectorState>("Căutare binară", "Inserăm " + target + " · Indici de la 0 · [st, dr)", [
    "int st=0, dr=" + n + ";",
    "while (st < dr) {",
    "  int m = (st + dr) / 2;",
    "  if (a[m] < " + target + ") st = m+1;",
    "  else dr = m;",
    "}",
    "return st;",
  ])
  let st = 0,
    dr = n
  function emit(line: number, why: string, m?: number) {
    const marks: Record<string, number> = { st, dr }
    if (m !== undefined) marks.m = m
    t.add(line, why, {
      values,
      marks,
      range: [st, dr],
      focus: m === undefined ? [] : [m],
      metric: "Interval activ  [" + st + ", " + dr + ")",
    })
  }
  emit(0, "Capătul drept este exclus. Pornim cu toate cele " + n + " elemente disponibile.")
  while (st < dr) {
    const m = Math.floor((st + dr) / 2)
    check(st <= m && m < dr && dr <= n)
    const x = values[m]
    emit(2, "Împărțim intervalul în două. Comparăm a[" + m + "] = " + x + " cu " + target + ".", m)
    if (x < target) {
      st = m + 1
      emit(3, x + " < " + target + ". Eliminăm mijlocul și tot ce se află la stânga lui.")
    } else {
      dr = m
      emit(4, x + " ≥ " + target + ". Putem insera chiar aici sau mai devreme, deci mutăm limita dreaptă.")
    }
  }
  check(st === values.filter((x) => x < target).length)
  emit(6, "Intervalul e gol. Cele " + st + " valori mai mici rămân înaintea poziției de inserare " + st + ".")
  return t.finish(st, answer)
}
function sort(answer: string) {
  const values = [4, 1, 3, 2, 5]
  const t = recorder<VectorState>("Sortare prin schimburi", "Vecini consecutivi · Indici de la 0", [
    "int schimburi = 0;",
    "for (int k=n-1; k && inv(); --k)",
    "  for (int i=0; i<k; ++i) {",
    "    int j = i+1;",
    "    if (a[i] > a[j]) {",
    "      swap(a[i], a[j]); ++schimburi;",
    "    }",
    "  }",
    "return schimburi;",
  ])
  const inv = () => values.reduce((sum, v, i) => sum + values.slice(i + 1).filter((x) => x < v).length, 0)
  const total = inv()
  let count = 0
  function emit(line: number, why: string, i?: number) {
    check(inv() + count === total)
    t.add(line, why, {
      values,
      marks: i === undefined ? {} : { i, j: i + 1 },
      range: [0, values.length],
      focus: i === undefined ? [] : [i, i + 1],
      metric: "Schimburi " + count + "   /   Inversiuni " + inv(),
    })
  }
  emit(
    0,
    "Avem " +
      total +
      " perechi în ordine inversă. Un schimb între vecini modifică doar ordinea lor relativă.",
  )
  for (let end = values.length - 1; end > 0 && inv(); end--) {
    for (let i = 0; i < end; i++) {
      const a = values[i],
        b = values[i + 1]
      emit(
        4,
        a > b
          ? a + " > " + b + ". Vecinii formează o inversiune, deci îi schimbăm."
          : a + " ≤ " + b + ". Păstrăm ordinea vecinilor.",
        i,
      )
      if (a > b) {
        values[i] = b
        values[i + 1] = a
        count++
        emit(5, b + " trece înaintea lui " + a + ". Am eliminat exact o inversiune.", i)
      }
    }
  }
  check(!inv())
  emit(
    8,
    "Nu mai există inversiuni. Am atins minimul de " +
      count +
      " schimburi, câte unul pentru fiecare inversiune inițială.",
  )
  return t.finish(count, answer)
}
function sliding(answer: string) {
  const values = [3, -2, 5, 6, 0, 3]
  const t = recorder<VectorState>("Fereastră glisantă", "Lățime 3 · Indici de la 0", [
    "int s=a[0]+a[1]+a[2], m=s;",
    "for (int i=3; i<n; ++i) {",
    "  s+=a[i]-a[i-3];",
    "  m = max(m, s);",
    "}",
    "return m;",
  ])
  let s = values[0] + values[1] + values[2],
    m = s
  function emit(line: number, why: string, i: number) {
    t.add(line, why, {
      values,
      marks: line === 5 || i < 3 ? {} : { i },
      range: [i - 2, i + 1],
      focus: line === 5 || i < 3 ? [] : [i],
      metric: "Sumă " + s + "   /   Maxim " + m,
    })
  }
  emit(0, "Adunăm primele trei valori. Suma lor devine primul maxim.", 2)
  for (let i = 3; i < values.length; i++) {
    s += values[i] - values[i - 3]
    check(s === values.slice(i - 2, i + 1).reduce((a, b) => a + b))
    emit(
      2,
      "Iese " + values[i - 3] + " și intră " + values[i] + ". Cele două valori comune rămân în sumă.",
      i,
    )
    const old = m
    m = Math.max(m, s)
    emit(
      3,
      s > old
        ? s + " depășește " + old + ", deci actualizăm maximul."
        : s + " nu depășește " + old + ", deci păstrăm maximul.",
      i,
    )
  }
  emit(5, "Am verificat toate cele patru ferestre. Suma maximă este 5 + 6 + 0 = " + m + ".", 5)
  return t.finish(m, answer)
}
function balance(answer: string) {
  const values = [4, 7, 1, 3]
  const t = recorder<VectorState>("Sume laterale", "Exemplu · Pari la stânga, impari la dreapta", [
    "int st=0, dr=7+1+3;",
    "for (int i=0; i<4; ++i) {",
    "  if (a[i]%2) dr -= a[i];",
    "  if (st == dr) cout << i;",
    "  if (a[i]%2 == 0) st += a[i];",
    "}",
  ])
  let st = 0,
    dr = values.reduce((s, x) => s + (x % 2 ? x : 0), 0)
  function emit(line: number, why: string, i: number) {
    t.add(line, why, {
      values,
      marks: { i },
      range: [0, values.length],
      focus: [i],
      metric: `st = ${st} · dr = ${dr}`,
    })
  }
  emit(0, "Stânga este goală. Dreapta conține toate valorile impare.", 0)
  values.forEach((x, i) => {
    if (x % 2) {
      dr -= x
      emit(2, `Scoatem ${x} din dreapta înainte de test. Rămâne ${dr}.`, i)
    }
    emit(
      3,
      st === dr
        ? `${st} = ${dr}. Afișăm indicele ${i}. Cu 7 inclus am fi comparat 4 cu 11.`
        : `${st} ≠ ${dr}. Poziția curentă nu se califică.`,
      i,
    )
    if (x % 2 === 0) {
      st += x
      emit(4, `Adăugăm ${x} la stânga abia după comparație, pentru poziția următoare.`, i)
    }
  })
  return t.finish("Înainte de comparație", answer)
}

function pair(answer: string) {
  const values = [1, 4, 5, 8, 10],
    target = 13
  const t = recorder<VectorState>("Două capete", "Exemplu · S = 13 · Interval închis [i, j]", [
    "int i=0, j=4;",
    "while (i < j) {",
    "  int s=a[i]+a[j];",
    "  if (s == S) break;",
    "  if (s < S) ++i;",
    "  else --j;",
    "}",
  ])
  let i = 0,
    j = values.length - 1
  function emit(line: number, why: string) {
    t.add(line, why, {
      values,
      marks: { i, j },
      range: [i, j + 1],
      focus: [i, j],
      metric: `${values[i]} + ${values[j]} = ${values[i] + values[j]} · S = ${target}`,
    })
  }
  emit(0, "Pornim de la capete. Cât timp i < j, pozițiile sunt distincte.")
  while (i < j) {
    const sum = values[i] + values[j]
    if (sum === target) {
      emit(3, "Pereche găsită. Fiecare eliminare scurtează intervalul, deci avem cel mult n−1 teste.")
      return t.finish(
        "Pornim de la capete. Dacă suma e prea mică eliminăm primul element, iar dacă e prea mare, pe ultimul.",
        answer,
      )
    }
    if (sum < target) {
      emit(2, `${sum} < S. Nici cu cel mai mare partener rămas, ${values[i]} nu atinge ținta.`)
      i++
      emit(4, "Eliminăm primul element și avansăm i.")
    } else {
      emit(2, `${sum} > S. Chiar și cu cel mai mic partener rămas, ${values[j]} depășește ținta.`)
      j--
      emit(5, "Eliminăm ultimul element și retragem j.")
    }
  }
  throw Error("Exemplul trebuie să conțină o pereche.")
}
export const vectors = {
  "ub-balans": balance,
  "pereche-sortata": pair,
  "ubb-insertie": (answer: string) => insertion([2, 4, 4, 8, 11], 6, answer),
  "adm-inversiuni": sort,
  "adm-fereastra": sliding,
}
