import { check, recorder } from "./trace"
export type Machine = {
  vars: Record<string, number>
  count: number
  unit: string
  grid?: number[][]
  origin?: number
  growth?: "linear" | "harmonic"
}
function power(answer: string) {
  const t = recorder<Machine>("Ridicare la putere", "2¹³ · Numărăm doar înmulțirile", [
    "int b=2, e=13, r=1;",
    "while (e > 0)",
    "  if (e % 2)",
    "    { r *= b; --e; }",
    "  else { b *= b; e /= 2; }",
  ])
  let b = 2,
    e = 13,
    r = 1,
    count = 0
  function emit(l: number, w: string) {
    check(r * b ** e === 8192 && Number.isSafeInteger(r))
    t.add(l, w, { vars: { b, e, r }, count, unit: "Înmulțiri" })
  }
  emit(0, "Pornim cu produsul neutru 1. La fiecare pas păstrăm r × bᵉ = 8192.")
  while (e > 0) {
    const odd = e % 2
    emit(
      2,
      odd
        ? "Exponentul este impar. Desprindem un factor din putere."
        : "Exponentul este par. Putem grupa factorii câte doi.",
    )
    count++
    if (odd) {
      const old = r
      r *= b
      e--
      emit(3, "Mutăm un factor în rezultat, " + old + " × " + b + " = " + r + ". Scădem exponentul cu 1.")
    } else {
      const old = b
      b *= b
      e /= 2
      emit(4, "Înlocuim " + old + " × " + old + " cu " + b + ". Exponentul se înjumătățește.")
    }
  }
  emit(
    1,
    "Exponentul a ajuns la zero. Cele trei ridicări la pătrat și trei actualizări ale produsului dau " +
      count +
      " înmulțiri.",
  )
  return t.finish(count, answer)
}
export function loops(harmonic: boolean, n: number, answer: string) {
  check(Number.isInteger(n) && n >= 1 && n <= 10)
  const t = recorder<Machine>(
    harmonic ? "Multipli și cost armonic" : "Două bucle, un cursor",
    "Exemplu n = " + n + " · Numărăm vizitele",
    harmonic
      ? [
          "for (int i=1; i<=n; ++i)",
          "  for (int j=i; j<=n; j+=i)",
          "    vizita(j);",
          "// Σ ⌊n/i⌋ → Θ(n log n)",
        ]
      : ["int j = 0;", "for (int i=0; i<n; ++i)", "  while (j <= i) { vizita(); ++j; }", "// total → Θ(n)"],
  )
  const grid = Array.from({ length: n }, () => Array<number>(n).fill(0))
  let count = 0,
    j = 0
  const origin = harmonic ? 1 : 0
  function emit(l: number, w: string, vars: Machine["vars"]) {
    t.add(l, w, {
      vars,
      count,
      grid,
      origin,
      unit: "Vizite",
      growth: harmonic ? "harmonic" : "linear",
    })
  }
  emit(
    0,
    harmonic
      ? "Fiecare rând corespunde unui divizor. Marcăm coloanele multiplilor săi."
      : "Inițializăm j o singură dată, înainte de bucla exterioară.",
    harmonic ? { n } : { n, j },
  )
  for (let i = origin; i < n + origin; i++) {
    if (harmonic) j = i
    emit(
      1,
      harmonic
        ? "Pentru i = " +
            i +
            " avem ⌊" +
            n +
            "/" +
            i +
            "⌋ = " +
            Math.floor(n / i) +
            " multipli. Începem chiar cu " +
            i +
            "."
        : "La intrarea pe rândul " + i + ", j este deja " + j + ". Condiția permite o vizită.",
      { n, i, j },
    )
    while (harmonic ? j <= n : j <= i) {
      check(j >= origin && j < n + origin)
      grid[i - origin][j - origin] = ++count
      if (harmonic) {
        emit(
          2,
          j +
            " este " +
            j / i +
            " × " +
            i +
            ". " +
            (j + i > n
              ? "Următorul multiplu depășește limita."
              : "Adăugăm " + i + " pentru a găsi următorul multiplu."),
          { n, i, j },
        )
        j += i
      } else {
        j++
        emit(
          2,
          "După vizită, j devine " + j + " și depășește " + i + ". Ieșim din while fără să resetăm cursorul.",
          { n, i, j },
        )
      }
    }
  }
  const exact = grid.reduce((a, _, i) => a + (harmonic ? Math.floor(n / (i + 1)) : 1), 0)
  check(count === exact)
  emit(
    3,
    harmonic
      ? "Suma exactă este " +
          count +
          ". Fără rotunjiri obținem n ori suma armonică. Rotunjirile pierd sub n vizite, deci ordinul rămâne Θ(n log n)."
      : "Cursorul crește de la 0 la " +
          n +
          " fără să revină. Avem exact n vizite de timp constant, deci Θ(n).",
    harmonic ? { n } : { n, j },
  )
  return t.finish(harmonic ? "Θ(n log n)" : "Θ(n)", answer)
}
export const machines = {
  "ubb-putere": power,
  "cursor-comun": (answer: string) => loops(false, 4, answer),
  "adm-armonic": (answer: string) => loops(true, 8, answer),
}
