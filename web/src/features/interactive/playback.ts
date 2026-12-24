import { useEffect, useState } from "react"
export function usePlayback(last: number) {
  const [index, setIndex] = useState(0)
  const [running, run] = useState(false)
  const [speed, setSpeed] = useState(1)
  function seek(n: number) {
    run(false)
    setIndex(Math.max(0, Math.min(last, n)))
  }
  function move(delta: number) {
    run(false)
    setIndex((current) => Math.max(0, Math.min(last, current + delta)))
  }
  function toggle() {
    if (index === last) setIndex(0)
    run((v) => !v)
  }
  useEffect(() => {
    if (!running) return
    if (index === last || document.hidden) {
      run(false)
      return
    }
    const pause = () => {
      if (document.hidden) run(false)
    }
    document.addEventListener("visibilitychange", pause)
    const timer = window.setTimeout(() => {
      if (!document.hidden) setIndex(index + 1)
    }, 1600 / speed)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", pause)
    }
  }, [index, last, running, speed])
  return { index, running, speed, setSpeed, toggle, seek, move }
}
