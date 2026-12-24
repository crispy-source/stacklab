import type { CSSProperties } from "react"
export type Frame = { id: number; label: string; value: string }
export function CallStack({
  frames,
  slots,
  depth,
}: {
  frames: Frame[]
  slots: Map<number, number>
  depth: number
}) {
  return (
    <div>
      <small>Stiva de apeluri · retur</small>
      <div className="simStack" style={{ "--depth": depth } as CSSProperties}>
        {[...slots].map(([id, i]) => {
          const frame = frames[i]?.id === id ? frames[i] : undefined
          return (
            <div
              key={id}
              style={{ "--slot": i } as CSSProperties}
              className="simFrame"
              data-top={i === frames.length - 1}
              data-return={!!frame && frame.value !== "…"}
              aria-hidden={!frame}
            >
              {frame?.label}
              <b>
                {frame &&
                  (frame.value === "…"
                    ? i === frames.length - 1
                      ? "calculează"
                      : "așteaptă"
                    : "→ " + frame.value)}
              </b>
            </div>
          )
        })}
      </div>
    </div>
  )
}
