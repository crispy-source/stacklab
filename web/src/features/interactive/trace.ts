export function check(valid: unknown): asserts valid {
  if (!valid) throw Error("Traseu invalid sau peste limitele de afișare.")
}
export type Step<S> = Readonly<{ line: number; why: string; state: S }>
export type Trace<S> = Readonly<{
  title: string
  context: string
  lines: readonly string[]
  steps: readonly Step<S>[]
  result: string
  bytes: number
}>
export const limits = { steps: 2048, bytes: 4 * 1024 * 1024 } as const
function freeze<T>(value: T): T {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) freeze(child)
    Object.freeze(value)
  }
  return value
}
// The budget counts UTF-8 snapshot data, including instructions and the final answer.
export function recorder<S>(title: string, context: string, lines: string[]) {
  const steps: Step<S>[] = []
  const encoder = new TextEncoder()
  let bytes = 0
  function reserve(value: unknown) {
    const json = JSON.stringify(value, (_, v) => {
      if (typeof v === "number") check(Number.isFinite(v))
      return v
    })
    bytes += encoder.encode(json).length
    check(bytes <= limits.bytes)
  }
  reserve({ title, context, lines, steps: [], result: "", bytes: limits.bytes })
  return {
    add(line: number, why: string, state: S) {
      check(steps.length < limits.steps && lines[line] && why.trim())
      const step = { line, why, state }
      bytes++
      reserve(step)
      steps.push(freeze(structuredClone(step)))
    },
    finish(result: string | number, expected: string): Trace<S> {
      check(String(result) === expected && steps.length > 1)
      reserve(expected)
      return Object.freeze({
        title,
        context,
        lines: Object.freeze(lines),
        steps: Object.freeze(steps),
        bytes,
        result: expected,
      })
    },
  }
}
