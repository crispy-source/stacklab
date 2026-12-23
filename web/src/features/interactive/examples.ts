import { board } from "./lanes"
import { check } from "./trace"
import type { Frame } from "./CallStack"

export function lights(answer: string) {
  const t = board("Becuri și divizori", "Selectează un bec pentru istoricul său", [
    "bool aprins[26]={false};",
    "for(int k=1;k<=25;k++)",
    " for(int m=k;m<=25;m+=k)",
    "  aprins[m]=!aprins[m];",
  ])
  const history: number[][] = Array.from({ length: 25 }, () => [])
  const lit = () => history.filter((h) => h.length % 2).length
  function emit(k: number, m: number, why: string) {
    t.step(
      k ? 3 : 0,
      why,
      [],
      "Aprinse · " + lit() + " din 25",
      { k, m, comutări: history[m - 1]?.length ?? 0 },
      { history },
    )
  }
  emit(0, 0, "Pornim cu toate becurile stinse. La fiecare pas k schimbăm numai multiplii lui k.")
  for (let k = 1; k <= 25; k++)
    for (let m = k; m <= 25; m += k) {
      history[m - 1].push(k)
      emit(
        k,
        m,
        "Becul " +
          m +
          (history[m - 1].length % 2 ? " se aprinde. " : " se stinge. ") +
          (k * k === m
            ? "Divizorul " + k + " coincide cu perechea lui. Îl numărăm o dată."
            : "Divizorii " + k + " și " + m / k + " formează o pereche."),
      )
    }
  emit(
    25,
    25,
    "Doar pătratele perfecte au un divizor fără pereche. Rămân aprinse becurile 1, 4, 9, 16 și 25.",
  )
  return t.finish(lit(), answer)
}

export function frontier(answer: string) {
  const t = board("BFS · Coada pe niveluri", "127 de noduri · rădăcina 1, nivelul 0", [
    "int q[127]={1}, st=0, dr=1, maxim=1;",
    "while(st<dr){",
    " int u=q[st++];",
    " if(u<=63){",
    "  q[dr++]=2*u;",
    "  q[dr++]=2*u+1;",
    "  if(dr-st>maxim) maxim=dr-st;",
    " }",
    "}",
  ])
  const q = [1]
  let max = 1
  const level = (u: number) => Math.floor(Math.log2(u))
  function emit(line: number, u: number, why: string) {
    const counts = Array(7).fill(0)
    for (const x of q) counts[level(x)]++
    t.step(
      line,
      why,
      [
        {
          label: "Noduri în coadă pe fiecare nivel",
          values: counts,
          tags: counts.map((_, i) => "N" + i),
          focus: counts.flatMap((v, i) => (v ? [i] : [])),
        },
      ],
      q.length ? "Coadă · " + q[0] + " … " + q.at(-1) : "Coadă goală",
      { u, nivel: level(u), lungime: q.length, maxim: max },
    )
  }
  emit(0, 1, "Punem rădăcina în coadă. Numerotăm nodurile în ordinea BFS.")
  while (q.length) {
    const u = q.shift()!
    emit(
      2,
      u,
      u <= 63
        ? "Extragem " + u + " înainte de a introduce copiii."
        : "Extragem frunza " + u + ". Coada scade cu unu.",
    )
    if (u <= 63) {
      q.push(2 * u)
      emit(4, u, "Introducem copilul stâng. Revenim la lungimea de dinaintea extragerii.")
      q.push(2 * u + 1)
      emit(5, u, "Introducem copilul drept. Lungimea crește cu unu. Urmează actualizarea maximului.")
      max = Math.max(max, q.length)
      emit(
        6,
        u,
        u === 63 ? "Toate cele 64 de frunze sunt acum în coadă." : "Actualizăm maximul după ambele inserări.",
      )
    }
  }
  emit(8, 127, "După ultimul nod intern au rămas doar frunzele. Maximul a fost " + max + ".")
  return t.finish(max, answer)
}

export function back(answer: string, fix = false) {
  const t = board("Permutări · Revenirea", "Două valori · marcaje comune", [
    "void cauta(int k){",
    " if(k==3){ afiseaza(); return; }",
    " for(int x=1;x<=2;x++)",
    "  if(!folosit[x]){",
    "   a[k]=x; folosit[x]=true;",
    "   cauta(k+1);",
    fix ? "   folosit[x]=false;" : "   // Lipsește anularea",
    "  }",
    "}",
  ])
  const used = [0, 0],
    prefix: number[] = [],
    solutions: string[] = [],
    frames: Frame[] = []
  let calls = 0
  function emit(line: number, why: string, x = 0) {
    t.step(
      line,
      why,
      [
        { label: "Prefix", values: prefix, slots: 2 },
        { label: "folosit", values: used, tags: ["1", "2"], focus: [x - 1] },
      ],
      "Soluții · " + (solutions.join(", ") || "∅"),
      { k: frames.length, x, soluții: solutions.length },
      { frames },
    )
  }
  function visit() {
    const k = frames.length + 1
    const frame = { id: ++calls, label: "cauta(" + k + ")", value: "…" }
    frames.push(frame)
    emit(0, "Intrăm în apel cu prefixul " + (prefix.join("") || "vid") + ".")
    if (k === 3) {
      solutions.push(prefix.join(""))
      frame.value = "soluție"
      emit(1, "Afișăm permutarea " + prefix.join("") + " și revenim.")
    } else
      for (let x = 1; x <= 2; x++) {
        if (used[x - 1]) {
          emit(
            3,
            prefix.includes(x)
              ? "Valoarea este deja în prefix."
              : "Marcaj rămas din ramura anterioară. Pierdem permutarea 21.",
            x,
          )
          continue
        }
        prefix.push(x)
        used[x - 1] = 1
        emit(4, "Marcăm " + x + " pentru ramura curentă.", x)
        visit()
        prefix.pop()
        emit(5, "Am revenit. Prefixul s-a scurtat, dar tabloul comun păstrează marcajul.", x)
        if (fix) used[x - 1] = 0
        emit(
          6,
          fix
            ? "Eliberăm doar " + x + ". Păstrăm marcajele prefixului."
            : "Fără anulare, " + x + " rămâne blocat și pentru alte ramuri.",
          x,
        )
      }
    frames.pop()
  }
  visit()
  check(solutions.join() === (fix ? "12,21" : "12"))
  emit(
    8,
    fix
      ? "Anularea după fiecare apel permite ambele permutări. Cardul arată varianta incompletă."
      : "Obținem doar 12. După cauta(k+1) trebuie să executăm folosit[x]=false.",
  )
  return t.finish("Marcajul nu este anulat la revenire.", answer)
}

export function alternating(answer: string) {
  const t = board("Cost alternant", "Rapoarte · primele 10 valori", [
    "for(int n=1;n<=10;n++){",
    " int T;",
    " if(n%2==0) T=n;",
    " else T=n*n;",
    " double r1=1.0*T/n, r2=r1/n;",
    "}",
  ])
  const costs: number[] = []
  for (let n = 1; n <= 10; n++) {
    const T = n % 2 ? n * n : n
    costs.push(T)
    t.step(
      n % 2 ? 3 : 2,
      n % 2
        ? "Pentru n impar, T(n) = n². Raportul la n este n, deci crește nelimitat."
        : "Pentru n par, T(n) = n. Raportul la n² este 1/n și tinde la zero.",
      [
        {
          label: "T(n) · după paritate",
          values: costs,
          slots: 10,
          focus: [n - 1],
          tags: costs.map((_, i) => String(i + 1)),
        },
      ],
      "T(n) = " + (n % 2 ? "n²" : "n"),
      { n, T },
    )
  }
  t.step(
    5,
    "Avem mereu T(n) ≤ n². Pentru n par, T(n) / n² = 1/n tinde la zero.",
    [{ label: "T(n) · după paritate", values: costs, tags: costs.map((_, i) => String(i + 1)) }],
    "Pare · T = n   Impare · T = n²",
    { n: 10, T: 10 },
  )
  return t.finish("T(n) este O(n²), dar nu este Ω(n²).", answer)
}
