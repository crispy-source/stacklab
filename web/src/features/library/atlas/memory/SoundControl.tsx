// Sunetul în interfață: ciclul de viață al motorului, volumul și butonul de mut.
import { useEffect, useState } from "react"
import { Volume2, VolumeX } from "lucide-react"
import { createEngine, durations, output, sounds, type SoundName } from "./sound"

function create() {
  // Cârligul pentru teste există numai cu ?debug.
  const debug = new URLSearchParams(location.search).has("debug")
  const played: { name: SoundName; at: number }[] = []
  const engine = createEngine(debug ? (name, at) => played.push({ name, at }) : undefined)
  return { engine, probe: debug ? { sounds, durations, output, play: engine.play, played } : undefined }
}

export function useSound() {
  const [{ engine, probe }] = useState(create)
  const [preference, set] = useState(engine.preference)
  useEffect(() => {
    const host = window as Window & { atlasSound?: typeof probe }
    if (probe) host.atlasSound = probe
    const visibility = () => {
      if (document.hidden) engine.suspend()
    }
    document.addEventListener("visibilitychange", visibility)
    return () => {
      document.removeEventListener("visibilitychange", visibility)
      delete host.atlasSound
      engine.close()
    }
  }, [])
  return {
    play: engine.play,
    preference,
    change(next: Partial<typeof preference>) {
      const all = { ...engine.preference(), ...next }
      engine.change(all)
      set(all)
    },
  }
}

export function SoundControl({ sound }: { sound: ReturnType<typeof useSound> }) {
  const { muted, volume } = sound.preference
  const percent = Math.round(volume * 100)
  const name = muted ? "Pornește sunetul" : "Oprește sunetul"
  return (
    <div className="atlas-sound">
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={percent}
        aria-label="Volumul sunetului"
        aria-valuetext={percent + "%"}
        title={"Volum " + percent + "%"}
        onChange={(e) => sound.change({ volume: Number(e.target.value) / 100 })}
      />
      <button aria-label={name} title={name} onClick={() => sound.change({ muted: !muted })}>
        {muted ? <VolumeX className="lucide" /> : <Volume2 className="lucide" />}
      </button>
    </div>
  )
}
