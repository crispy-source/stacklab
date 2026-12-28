// Inspectorul de performanță, încărcat separat și numai cu ?atlas&debug.
import { useEffect, useRef, useState } from "react"
import "./debug.css"

const keep = 1200 // cadre păstrate: circa 20 s la 60 Hz
const slow = 20 // ms

export function summary(times: readonly number[]) {
  if (!times.length) return { frames: 0, fps: 0, median: 0, p95: 0, slow: 0 }
  const sorted = [...times].sort((a, b) => a - b)
  const middle = sorted.length >> 1
  const median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
  const total = times.reduce((sum, t) => sum + t, 0)
  return {
    frames: times.length,
    fps: +((1000 * times.length) / total).toFixed(1),
    median: +median.toFixed(2),
    p95: +sorted[Math.ceil(sorted.length * 0.95) - 1].toFixed(2),
    slow: times.filter((t) => t > slow).length,
  }
}

// Numele raportat de browser; unele browsere îl ascund sau îl aproximează.
function renderer() {
  const gl = document.createElement("canvas").getContext("webgl")
  if (!gl) return "indisponibil"
  const info = gl.getExtension("WEBGL_debug_renderer_info")
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  gl.getExtension("WEBGL_lose_context")?.loseContext()
  return name
}

export default function Debug() {
  const times = useRef<number[]>([])
  const [shown, show] = useState(() => summary([]))
  const [gpu] = useState(renderer)
  const [copied, copy] = useState("")
  useEffect(() => {
    let last = 0
    let drawn = 0
    let request = 0
    const frame = (now: number) => {
      if (last) {
        times.current.push(now - last)
        if (times.current.length > keep) times.current.shift()
      }
      last = now
      if (now - drawn > 500) {
        drawn = now
        show(summary(times.current))
      }
      request = requestAnimationFrame(frame)
    }
    request = requestAnimationFrame(frame)
    // Timpul cu fila ascunsă nu este un cadru; un blocaj cu fila vizibilă, oricât de lung, este.
    const visibility = () => (last = 0)
    document.addEventListener("visibilitychange", visibility)
    return () => {
      cancelAnimationFrame(request)
      document.removeEventListener("visibilitychange", visibility)
    }
  }, [])

  async function save() {
    const report = {
      ...summary(times.current),
      renderer: gpu,
      size: [innerWidth, innerHeight],
      ratio: devicePixelRatio,
      agent: navigator.userAgent,
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(report, null, 2))
      copy("Copiat")
    } catch {
      copy("Copierea nu este permisă")
    }
  }
  return (
    <aside className="atlas-debug" aria-label="Măsurători de performanță">
      <span>{shown.fps} FPS</span>
      <span>
        median {shown.median} ms · P95 {shown.p95} ms
      </span>
      <span>
        peste {slow} ms: {shown.slow} din {shown.frames}
      </span>
      <span>{gpu}</span>
      <button onClick={save}>Copiază JSON</button>
      <button
        onClick={() => {
          times.current = []
          copy("")
        }}
      >
        Repornește
      </button>
      <span role="status">{copied}</span>
    </aside>
  )
}
