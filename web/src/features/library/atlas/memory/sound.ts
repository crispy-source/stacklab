// Sunetele Atlasului: Web Audio procedural, fără fișiere. MEMORY: SPEC-ATLAS-MEMORY, secțiunea 7.
import type { Step } from "./model"

export type SoundName =
  | "select"
  | "insert"
  | "remove"
  | "access"
  | "reallocate"
  | "chip"
  | "chipStep"
  | "sap"
  | "sapStep"
  | "star"
  | "starStep"
export type Sound = (context: BaseAudioContext, destination: AudioNode, when: number) => void

// Durata fiecărui sunet, în secunde; ultimele cel puțin 18 ms sunt liniște.
export const durations: Record<SoundName, number> = {
  select: 0.09,
  insert: 0.14,
  remove: 0.16,
  access: 0.1,
  reallocate: 0.48,
  chip: 0.22,
  chipStep: 0.11,
  sap: 0.52,
  sapStep: 0.18,
  star: 0.75,
  starStep: 0.38,
}

// Atac liniar de 3 ms, stingere exponențială și zero exact la capăt: fără clicuri.
function envelope(context: BaseAudioContext, destination: AudioNode, start: number, length: number, peak: number) {
  const gain = context.createGain()
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(peak, start + 0.003)
  gain.gain.exponentialRampToValueAtTime(peak * 0.02, start + length - 0.004)
  gain.gain.linearRampToValueAtTime(0, start + length)
  gain.connect(destination)
  return gain
}

function tone(
  context: BaseAudioContext,
  destination: AudioNode,
  start: number,
  length: number,
  peak: number,
  type: OscillatorType,
  from: number,
  to = from,
) {
  const source = context.createOscillator()
  source.type = type
  source.frequency.setValueAtTime(from, start)
  if (to !== from) source.frequency.exponentialRampToValueAtTime(to, start + length)
  source.connect(envelope(context, destination, start, length, peak))
  source.start(start)
  source.stop(start + length)
}

// Zgomot scurt filtrat, mereu același: randarea este reproductibilă.
function noise(
  context: BaseAudioContext,
  destination: AudioNode,
  start: number,
  length: number,
  peak: number,
  type: BiquadFilterType,
  frequency: number,
) {
  const buffer = context.createBuffer(1, Math.ceil(length * context.sampleRate), context.sampleRate)
  const data = buffer.getChannelData(0)
  let seed = 1
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 16807) % 2147483647
    data[i] = seed / 1073741823.5 - 1
  }
  const source = context.createBufferSource()
  source.buffer = buffer
  const filter = context.createBiquadFilter()
  filter.type = type
  filter.frequency.value = frequency
  source.connect(filter).connect(envelope(context, destination, start, length, peak))
  source.start(start)
}

// Creștere lentă și stingere lungă, pentru sunetele care plutesc.
function swell(
  context: BaseAudioContext,
  destination: AudioNode,
  start: number,
  length: number,
  peak: number,
  attack: number,
  from: number,
  to = from,
) {
  const gain = context.createGain()
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(peak, start + attack)
  gain.gain.exponentialRampToValueAtTime(peak * 0.02, start + length - 0.02)
  gain.gain.linearRampToValueAtTime(0, start + length - 0.012)
  gain.connect(destination)
  const source = context.createOscillator()
  source.frequency.setValueAtTime(from, start)
  if (to !== from) source.frequency.exponentialRampToValueAtTime(to, start + length)
  source.connect(gain)
  source.start(start)
  source.stop(start + length)
}

export const sounds: Record<SoundName, Sound> = {
  // CORE: pornirea unui cip, trei impulsuri digitale care urcă.
  chip(context, to, when) {
    noise(context, to, when, 0.012, 0.08, "highpass", 6000)
    for (const [i, pitch] of [523, 1046, 1568].entries())
      tone(context, to, when + i * 0.06, 0.055, 0.09, "square", pitch)
  },
  // Un releu și două bipuri scurte.
  chipStep(context, to, when) {
    noise(context, to, when, 0.015, 0.1, "bandpass", 3200)
    tone(context, to, when, 0.04, 0.08, "square", 880)
    tone(context, to, when + 0.038, 0.055, 0.08, "square", 1320)
  },
  // LOGIC: seva care urcă prin trunchi, cu două picături.
  sap(context, to, when) {
    swell(context, to, when, 0.5, 0.17, 0.12, 110, 330)
    swell(context, to, when + 0.1, 0.16, 0.14, 0.015, 240, 640)
    swell(context, to, when + 0.29, 0.2, 0.11, 0.015, 320, 880)
  },
  sapStep(context, to, when) {
    swell(context, to, when, 0.17, 0.19, 0.012, 300, 780)
    noise(context, to, when, 0.06, 0.03, "lowpass", 700)
  },
  // NEXUS: clopoței de stele; perechile ușor dezacordate pâlpâie.
  star(context, to, when) {
    for (const [i, pitch] of [880, 1318.5, 1975.5].entries()) {
      swell(context, to, when + i * 0.09, 0.56, 0.07, 0.07, pitch)
      swell(context, to, when + i * 0.09, 0.56, 0.05, 0.07, pitch + 7)
    }
  },
  starStep(context, to, when) {
    swell(context, to, when, 0.36, 0.1, 0.025, 1760)
    swell(context, to, when, 0.36, 0.07, 0.025, 1769)
    swell(context, to, when + 0.07, 0.3, 0.05, 0.03, 2637)
  },
  // Atingere de sticlă și metal: două parțiale înalte, nearmonice.
  select(context, to, when) {
    noise(context, to, when, 0.018, 0.07, "highpass", 5000)
    tone(context, to, when, 0.072, 0.15, "sine", 2350)
    tone(context, to, when, 0.05, 0.07, "sine", 3720)
  },
  // Contact mecanic; tonul urcă puțin.
  insert(context, to, when) {
    noise(context, to, when, 0.028, 0.12, "bandpass", 1700)
    tone(context, to, when, 0.122, 0.17, "triangle", 330, 415)
  },
  // Eliberare; tonul coboară puțin.
  remove(context, to, when) {
    noise(context, to, when, 0.05, 0.08, "bandpass", 900)
    tone(context, to, when, 0.142, 0.17, "triangle", 392, 294)
  },
  // Puls electronic fin.
  access(context, to, when) {
    tone(context, to, when, 0.082, 0.14, "sine", 1180)
    tone(context, to, when, 0.04, 0.04, "square", 590)
  },
  // Patru contacte succesive, apoi o așezare joasă.
  reallocate(context, to, when) {
    for (let i = 0; i < 4; i++) {
      noise(context, to, when + i * 0.078, 0.028, 0.11, "bandpass", 1500 + i * 180)
      tone(context, to, when + i * 0.078, 0.055, 0.13, "triangle", 500 + i * 45)
    }
    tone(context, to, when + 0.312, 0.15, 0.24, "sine", 165, 110)
    tone(context, to, when + 0.312, 0.1, 0.05, "triangle", 220, 165)
  },
}

// Ieșirea: volum, apoi compresor. Întoarce nodul în care cântă sunetele.
export function output(context: BaseAudioContext, volume: number) {
  const gain = context.createGain()
  gain.gain.value = volume
  const limiter = context.createDynamicsCompressor()
  limiter.threshold.value = -6
  limiter.knee.value = 0
  limiter.ratio.value = 4
  limiter.attack.value = 0.003
  limiter.release.value = 0.1
  gain.connect(limiter).connect(context.destination)
  return gain
}

// Sunetul unui pas. Refuzul folosește același puls neutru ca accesul, nu un sunet de eroare.
export function soundFor(step: Step): SoundName {
  const has = (type: string) => step.events.some((e) => e.type === type)
  if (has("reallocate")) return "reallocate"
  if (has("insert")) return "insert"
  return has("remove") ? "remove" : "access"
}

export type Preference = { readonly muted: boolean; readonly volume: number }
export const soundKey = "stacklab.atlas.sound"

// O valoare stricată sau stocarea indisponibilă lasă valorile implicite.
function readPreference(): Preference {
  try {
    const saved = JSON.parse(localStorage.getItem(soundKey) ?? "null")
    if (typeof saved?.muted === "boolean" && typeof saved.volume === "number" && saved.volume >= 0 && saved.volume <= 1)
      return { muted: saved.muted, volume: saved.volume }
  } catch {}
  return { muted: false, volume: 0.5 }
}

const voiceLimit = 4
// În ms: cât trece până când același sunet poate reporni.
const pause = 45

// „heard” primește fiecare sunet pornit (numai pentru ?debug).
export function createEngine(heard?: (name: SoundName, at: number) => void) {
  let context: AudioContext | undefined
  let master: GainNode | undefined
  let preference = readPreference()
  // Sfârșitul fiecărei voci, în secundele contextului: ceasul lui stă la suspendare, odată cu sunetele.
  // Ultima pornire a fiecărui sunet este în ms reale.
  let voices: number[] = []
  const last: Partial<Record<SoundName, number>> = {}

  const suspend = () => void context?.suspend().catch(() => {})
  // Fără verificarea stării: după un suspend() abia cerut, ea spune încă „running”. Altfel apelul nu face nimic.
  const resume = () => void context?.resume().catch(() => {})

  return {
    preference: () => preference,
    // Se cheamă numai din gesturi: aici se creează, la prima nevoie, contextul audio.
    play(name: SoundName) {
      if (preference.muted || document.hidden || typeof window.AudioContext !== "function") return false
      const now = performance.now()
      voices = voices.filter((end) => context && end > context.currentTime)
      if (voices.length >= voiceLimit || now - (last[name] ?? -Infinity) < pause) return false
      try {
        if (!context) {
          context = new window.AudioContext()
          master = output(context, preference.volume)
          // Un resume() cerut înainte poate ajunge după suspend(): contextul nu rămâne pornit la mut sau ascuns.
          context.onstatechange = () => {
            if (context?.state === "running" && (preference.muted || document.hidden)) suspend()
          }
        }
        resume()
        // Puțin în viitor: un moment deja trecut ar tăia atacul.
        const start = context.currentTime + 0.005
        sounds[name](context, master!, start)
        voices.push(start + durations[name])
      } catch {
        // Fără sunet, restul funcționează la fel.
        return false
      }
      // După pornire: crearea contextului poate dura, iar sunetul începe abia acum.
      const started = performance.now()
      last[name] = started
      heard?.(name, started)
      return true
    },
    change(next: Preference) {
      preference = next
      try {
        localStorage.setItem(soundKey, JSON.stringify(next))
      } catch {}
      if (master) master.gain.value = next.volume
      if (next.muted) suspend()
      else if (!document.hidden) resume()
    },
    suspend,
    close() {
      context?.close().catch(() => {})
      context = master = undefined
      voices = []
    },
  }
}
