import { board } from "./lanes"
import { check } from "./trace"

export function merge(answer: string) {
  const t = board("Merge sort · Cazul maxim", "16 ranguri distincte · Indici de la 0", [
    "for(int m=1;m<16;m*=2)",
    " for(int l=0;l<16;l+=2*m){",
    "  int i=l,j=l+m,k=l;",
    "  while(i<l+m && j<l+2*m){",
    "   ++total;",
    "   b[k++]=a[i]<a[j]?a[i++]:a[j++];",
    "  }",
    "  while(i<l+m) b[k++]=a[i++];",
    "  while(j<l+2*m) b[k++]=a[j++];",
    "  for(k=l;k<l+2*m;k++) a[k]=b[k];",
    " }",
  ])
  function alternate(a: number[]): number[] {
    if (a.length === 1) return a
    return [0, 1].flatMap((p) => alternate(a.filter((_, i) => i % 2 === p)))
  }
  const a = alternate(Array.from({ length: 16 }, (_, i) => i + 1))
  const costs: number[] = []
  let total = 0
  for (let m = 1; m < 16; m *= 2) {
    costs.push(0)
    for (let l = 0; l < 16; l += 2 * m) {
      let i = l,
        j = l + m,
        local = 0
      const b: number[] = []
      function emit(line: number, why: string, focus: number[] = []) {
        t.step(
          line,
          why,
          [
            {
              label: "Șir · interval [" + l + ", " + (l + 2 * m - 1) + "]",
              values: a,
              focus,
              cuts: [l, l + m, l + 2 * m],
            },
            { label: "Interclasare · nivel " + costs.length, slots: 16, values: b, focus: [b.length - 1] },
          ],
          "Pe niveluri · " + costs.join(" + ") + " = " + total,
          { i, j, local, total },
        )
      }
      emit(
        2,
        l || m > 1
          ? "Pornim cu doi indici la începuturile jumătăților."
          : "Distribuim rangurile alternativ în jumătăți, recursiv. Astfel niciun șir nu se golește devreme.",
        [i, j],
      )
      while (i < l + m && j < l + 2 * m) {
        local++
        total++
        costs[costs.length - 1]++
        emit(4, "Comparăm " + a[i] + " cu " + a[j] + ". Numărăm doar comparațiile dintre elemente.", [i, j])
        b.push(a[i] < a[j] ? a[i++] : a[j++])
        emit(
          5,
          "Copiem " + b.at(-1) + " și avansăm numai în șirul din care provine.",
          [i, j].filter((v, k) => v < l + (k + 1) * m),
        )
      }
      check(local === 2 * m - 1 && j < l + 2 * m)
      b.push(a[j++])
      emit(
        8,
        "Stânga s-a golit. Copiem ultimul element fără comparație. Maximul local este " + 2 * m + " − 1.",
      )
      a.splice(l, 2 * m, ...b)
      emit(
        9,
        m === 8
          ? "La fiecare reunire de s elemente atingem limita s − 1. Suma maximelor este " + total + "."
          : "Înlocuim intervalul cu rezultatul ordonat.",
      )
    }
  }
  return t.finish(total, answer)
}

export function pivot(answer: string) {
  const t = board("Quicksort · Primul pivot", "Exemplu · n = 5, valori crescătoare", [
    "void sortare(int a[], int n){",
    " if(n<2) return;",
    " int p=a[0], L[5], R[5], i=0,j=0;",
    " for(int k=1;k<n;k++){",
    "  ++total;",
    "  if(a[k]<p) L[i++]=a[k];",
    "  else R[j++]=a[k];",
    " }",
    " sortare(L,i); sortare(R,j);",
    " for(int k=0;k<i;k++) a[k]=L[k];",
    " a[i]=p;",
    " for(int k=0;k<j;k++) a[i+1+k]=R[k];",
    "}",
  ])
  const values = [1, 2, 3, 4, 5]
  let total = 0
  const costs: number[] = []
  for (let d = 0; d < values.length; d++) {
    const p = values[d],
      n = values.length - d
    const right: number[] = []
    function emit(line: number, why: string, k = -1) {
      t.step(
        line,
        why,
        [
          { label: "Adâncime " + d + " · interval [" + d + ", 4]", values, focus: [d, k], cuts: [d] },
          {
            label: "Stânga ∅ · dreapta în ordinea citirii",
            values: right,
            slots: 4,
            focus: [right.length - 1],
          },
        ],
        "Comparații · " + (costs.join(" + ") || "0") + " = " + total,
        { n, pivot: p, local: right.length, total },
      )
    }
    if (n === 1) {
      emit(1, "Un element nu cere comparații. În general adunăm de la n − 1 până la 1, deci n(n−1)/2.")
      break
    }
    costs.push(0)
    emit(2, "Primul element este minimul. Îl separăm și comparăm fiecare alt element cu el.")
    for (let k = d + 1; k < values.length; k++) {
      check(values[k] > p)
      right.push(values[k])
      total++
      costs[d]++
      emit(6, values[k] + " > " + p + ". Adăugăm la dreapta fără să schimbăm ordinea.", k)
    }
    const half = Math.floor((n - 1) / 2)
    emit(
      8,
      "Rămân 0 și " +
        (n - 1) +
        " elemente. Cu un pivot median ar fi " +
        half +
        " și " +
        (n - 1 - half) +
        ". Continuăm în dreapta.",
    )
  }
  check(total === (values.length * (values.length - 1)) / 2)
  return t.finish("n(n−1)/2", answer)
}
