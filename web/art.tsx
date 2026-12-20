import { useId } from "react"

export const colors = ["#C2FA56", "#55D6D0", "#FFB454", "#B4A1FF"]
export function Logo() {
  return (
    <svg viewBox="0 0 42 38" width="38" height="36" fill="currentColor" aria-hidden="true">
      <path d="M1 10 21 0l20 10-20 10zM1 19l5.5-2.8L21 23.5l14.5-7.3L41 19 21 29zM1 28l5.5-2.8L21 32.5l14.5-7.3L41 28 21 38z" />
    </svg>
  )
}

export function Category({ index }: { index: number }) {
  return (
    <span className="category" style={{ color: colors[index] }}>
      <svg
        viewBox="0 0 40 40"
        width="32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {
          [
            <g>
              <path d="m20 3 15 8.5v17L20 37 5 28.5v-17zM5 11.5l15 9 15-9M20 20.5V37" />
              <path d="m12 8 15 9v8l-7 4-8-4v-9l15-9" opacity=".55" />
            </g>,
            <g>
              {[0, 1, 2].map((n) => (
                <path key={n} d={`m4 ${11 + n * 9} 16-8 16 8-16 8z`} fill="#16292a" />
              ))}
            </g>,
            <g>
              <path d="M10 10h10a10 10 0 0 1 10 10v10M10 10v20h20M10 30l20-20" />
              {[10, 30].map((x) =>
                [10, 30].map((y) => <circle key={x + y * 50} cx={x} cy={y} r={4.5} fill="#30261b" />),
              )}
            </g>,
            <g>
              {[0, 1, 2, 3, 4].map((n) => (
                <path
                  key={n}
                  d={`M3 ${13 + 4 * n}C14 ${-12 + n * 6} 23 ${44 + n * 2} 37 ${10 + n * 4}`}
                />
              ))}
            </g>,
          ][index]
        }
      </svg>
    </span>
  )
}

export function Figure({ done = false }: { done?: boolean }) {
  return (
    <svg
      className="figure"
      viewBox="0 0 120 90"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M4 54l56 30 56-30M4 43l56 30 56-30L60 13Z" opacity=".5" />
      <path d="M18 37v-8L60 6l42 23v8L60 60Z" fill="#19201b" />
      <path d="M18 29l42 23 42-23" />
      <path d={done ? "m45 27 10 9 19-16" : "M47 29h26M60 22v14"} strokeWidth="4" />
    </svg>
  )
}

export function Stack({ color }: { color: number }) {
  const key = useId().replaceAll(":", "")
  const url = (id: string) => "url(#" + key + id + ")"
  const tint = colors[color]
  const plate = "M12 0H212Q224 0 224 12V145Q224 157 212 157H12Q0 157 0 145V12Q0 0 12 0Z"
  return (
    <svg className="stack" viewBox="0 0 380 325" aria-hidden="true">
      <defs>
        <linearGradient id={key + "top"} x2=".95" y2=".6">
          <stop stopColor="#f4ffd8" />
          <stop offset=".32" stopColor={tint} />
          <stop offset=".86" stopColor={tint} />
          <stop offset="1" stopColor={tint} stopOpacity=".8" />
        </linearGradient>
        <linearGradient id={key + "metal"} x1="0" x2="1" y2=".25">
          <stop stopColor="#798488" />
          <stop offset=".07" stopColor="#384044" />
          <stop offset=".56" stopColor="#20282a" />
          <stop offset="1" stopColor="#111919" />
        </linearGradient>
        <linearGradient id={key + "edge"}>
          <stop stopColor="#161d20" />
          <stop offset=".3" stopColor="#596266" />
          <stop offset=".34" stopColor="#22292d" />
          <stop offset=".87" stopColor="#151c1d" />
          <stop offset="1" stopColor="#69756c" />
        </linearGradient>
        <pattern id={key + "grain"} width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".55" fill="#0b1014" opacity=".28" />
        </pattern>
        <filter id={key + "blur"} x="-40%" y="-70%" width="180%" height="240%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
      </defs>
      <g fill="none" stroke="#90a293" strokeWidth=".8" opacity=".48">
        <path d="M5 146 245 38M117 293 364 181M8 188 130 285M238 33 370 136" strokeDasharray="3 5" />
        {[42, 338].map((x) => (
          <g key={x}>
            {[48, 274].map((y) => (
              <path key={y} d={`M${x - 5} ${y}h10m-5 -5v10`} />
            ))}
          </g>
        ))}
        <path d="M45 155v65m285-86v65" strokeDasharray="2 4" />
      </g>
      <ellipse cx="198" cy="241" rx="123" ry="40" fill="#000" opacity=".85" filter={url("blur")} />
      {[3, 2, 1, 0].map((n) => (
        <g key={n} className={"layer layer" + n}>
          <g transform={`translate(39 ${125 + n * 25})`}>
            <g transform="matrix(.86 -.39 .69 .5 0 0)">
              <path
                d={plate}
                transform="translate(-8 10)"
                stroke="#090c0c"
                strokeWidth="3"
                fill="#070b0d"
              />
              {[8, 7, 6, 5, 4, 3, 2, 1].map((y) => (
                <path
                  key={y}
                  d={plate}
                  transform={`translate(${-y * 0.985} ${y * 1.23})`}
                  fill={n ? url("edge") : tint}
                  style={{ filter: n ? undefined : "brightness(.65)" }}
                />
              ))}
              <path
                d={plate}
                stroke={n ? "#9ea6ab" : "#efffcb"}
                strokeWidth="1.4"
                fill={n ? url("metal") : url("top")}
              />
              <rect
                x="5"
                y="5"
                width="214"
                height="147"
                rx="9"
                stroke={n ? "#111619" : "#1c2a15"}
                strokeOpacity=".42"
                fill={url("grain")}
              />
              {n === 0 && (
                <g fill="#172015">
                  <g transform="translate(113 77)">
                    <path
                      d="M0 -51 47 -26V26L0 51 -47 26v-52Z"
                      stroke="#172015"
                      fill="none"
                      strokeWidth="3"
                    />
                    <text
                      fontFamily="Space Grotesk Variable"
                      fontSize="40"
                      fontWeight="700"
                      textAnchor="middle"
                      y="13"
                      letterSpacing="-2"
                    >
                      {["C++", "STL", "it", "O(n)"][color]}
                    </text>
                  </g>
                  {Array.from({ length: 27 }, (_, i) => (
                    <rect
                      key={i}
                      x={149 + i * 2.15}
                      y="136"
                      height="9"
                      width={i % 3 === 0 ? 1.8 : 0.8}
                    />
                  ))}
                  <text x="15" y="23" fontFamily="monospace" fontSize="8">
                    SL / 0{color + 1}
                  </text>
                  <path d="M16 130v11h12M206 27V16h-11" fill="none" stroke="#273320" strokeWidth="2" />
                </g>
              )}
            </g>
            {n > 0 && (
              <g transform="translate(148 63) skewY(-24.4)" fill={tint}>
                <rect width="24" height="3" rx="1" />
                <rect x="28" width="4" height="3" />
                {Array.from({ length: 12 }, (_, i) => (
                  <rect key={i} x={87 + i * 4} width="1" height="4" fill="#90979c" />
                ))}
              </g>
            )}
          </g>
        </g>
      ))}
    </svg>
  )
}
