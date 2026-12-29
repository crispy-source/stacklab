import { useLab } from "../../context"
import { stages } from "../../services/knowledge"
import { Logo } from "../../components/art"
import type { Family } from "../../../../content/exercise"

// Vite servește modulul WASM din publicDir. Importăm separat URL-urile imaginilor.
const images = import.meta.glob<string>("/public/assets/families/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
})
const levels = ["I", "II", "III", "IV", "V"]
const layers = [
  [[1, 1]],
  [
    [1, 1],
    [3, 0.45],
  ],
  [[3, 1]],
  [
    [3, 1],
    [5, 0.55],
  ],
  [[5, 1]],
]
export type Presentation = {
  before: number
  after: number
  current: number
  peak: number
  earned: boolean
  recorded: boolean
  activate: boolean
}
export function Chassis({ family, stage, topic }: { family?: Family; stage: number; topic?: string }) {
  const { modal } = useLab()
  return (
    <>
      <div className="hardwareBar">
        <b>
          <Logo />
          STACKLAB
        </b>
        <strong>{family ?? "STUDIU"}</strong>
        {family && topic && (
          <button
            className="tierHelp"
            aria-haspopup="dialog"
            aria-label={`Nivel ${levels[stage]} din V pentru ${topic}. Cum evoluează artefactul?`}
            onClick={() => modal({ type: "tiers", topic })}
          >
            Nivel {levels[stage]}
            <span aria-hidden="true">
              {levels.map((level, i) => (
                <i key={level} className={i <= stage ? "lit" : undefined} />
              ))}
            </span>
          </button>
        )}
      </div>
      <div className="rails" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    </>
  )
}
export function Artifact({
  family,
  stage,
  activate,
  visual,
  back,
}: {
  visual: Presentation
  back: boolean
  family: Family
  stage: number
  activate: boolean
}) {
  const promoted = back && visual.earned
  const difference = visual.current !== visual.peak
  function artwork(index: number) {
    return layers[index].map(([tier, opacity]) => (
      <img
        key={tier}
        alt=""
        width="1024"
        height="768"
        style={{ opacity }}
        src={images["/public/assets/families/" + family.toLowerCase() + "-t" + tier + ".webp"]}
      />
    ))
  }
  return (
    <div className="bay">
      <div className="artifact" aria-hidden="true">
        <div className="optics">
          {artwork(stage)}
          {activate && stage > 0 && (
            <div className="previousArt">{artwork(back ? visual.before : stage - 1)}</div>
          )}
        </div>
      </div>
      <div className="formatName">
        <div>
          {promoted && (
            <strong className="promotion">
              Nivel {levels[visual.before]} → {levels[visual.after]}
            </strong>
          )}
          {back && visual.recorded && <small>Încercare înregistrată</small>}
          {stages[visual.current]}
          {difference && (
            <small>
              Acum {levels[visual.current]} · Maxim {levels[visual.peak]}
            </small>
          )}
          {!promoted && stage !== visual.peak && !difference && (
            <small>Maxim atins · {levels[visual.peak]}</small>
          )}
        </div>
      </div>
    </div>
  )
}
