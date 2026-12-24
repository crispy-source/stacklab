import { Explore } from "../features/interactive/Explore"
import { Provenance } from "./source"
import { catalog } from "../../../content/samples"
import { topics, formats } from "../../../content/exercise"
import type { Visit } from "../services/session"
import { Assessment, Feedback, Stamp } from "../features/study/assessment"
import { names } from "../services/session"
import hljs from "highlight.js/lib/core"
import cpp from "highlight.js/lib/languages/cpp"
import python from "highlight.js/lib/languages/python"
import javascript from "highlight.js/lib/languages/javascript"
import typescript from "highlight.js/lib/languages/typescript"
import java from "highlight.js/lib/languages/java"
import rust from "highlight.js/lib/languages/rust"
import "highlight.js/styles/github-dark.css"
import { Artifact, Chassis, type Presentation } from "../features/study/artifact"
import { CornerUpLeft } from "lucide-react"
import { assessmentFor, completeAnswer, type Draft } from "../services/model"

export const langs = {
  cpp: "C++",
  python: "Python",
  javascript: "JavaScript",
  typescript: "TypeScript",
  java: "Java",
  rust: "Rust",
  text: "Text simplu",
}
for (const [id, language] of Object.entries({ cpp, python, javascript, typescript, java, rust }))
  hljs.registerLanguage(id, language)

function Answer({ card, step }: { card: Draft; step?: Visit }) {
  const submission = step?.submission
  const value = submission?.answer ?? step?.draft
  const same = submission?.answer === card.answer
  return (
    <>
      {step && (
        <>
          <Feedback step={step} />
          <div className="answerDetail">
            <span>{same ? "Răspunsul tău" : "Răspuns corect"}</span>
            {value && (
              <div className={same ? "matched" : undefined} aria-hidden={same}>
                {submission || !step.revealed ? "Ai răspuns" : "Ciornă"} <strong>{value}</strong>
              </div>
            )}
          </div>
        </>
      )}
      <h2>{card.answer || "Răspunsul va apărea aici."}</h2>
      {card.explanation && <p>{card.explanation}</p>}
      <Code card={card} />
    </>
  )
}
function Code({ card }: { card: Draft }) {
  if (!card.code) return null
  return (
    <pre tabIndex={0}>
      {hljs.getLanguage(card.language) ? (
        <code
          dangerouslySetInnerHTML={{
            __html: hljs.highlight(card.code, { language: card.language }).value,
          }}
        />
      ) : (
        <code>{card.code}</code>
      )}
    </pre>
  )
}
export function Faces({
  card,
  reverse,
  id,
  step,
  confirm,
  live = false,
  visual,
  review = false,
  turn,
}: {
  card: Draft
  reverse: boolean
  id?: number
  step?: Visit
  live?: boolean
  visual?: Presentation
  review?: boolean
  turn?: () => void
  confirm?: () => void
}) {
  const item = id && card.exercise ? catalog.get(card.exercise) : undefined
  const family = item ? topics[item.topic]?.[1] : undefined
  const assess = step && assessmentFor(card, step)
  // O selecție istorică păstrează enunțul și cheia aferente variantelor sale.
  if (assess && assess !== item) {
    const { question, answer, explanation } = assess
    card = { ...card, question, answer, explanation }
  }
  return (
    <div
      data-family={family}
      data-tier={family && visual ? (reverse ? visual.after : visual.before) + 1 : undefined}
      className={"faces" + (reverse ? " flipped" : "")}
    >
      {[false, true].map((back) => {
        const stage = visual ? (back ? visual.after : visual.before) : 0
        const activate = !!visual?.activate && back === reverse
        return (
          <div
            key={String(back)}
            data-tier={family && visual ? stage + 1 : undefined}
            className={"face " + (back ? "reverse" : "front")}
            inert={back !== reverse}
          >
            {step ? (
              <Chassis family={family} stage={stage} topic={item && topics[item.topic]?.[0]} />
            ) : (
              <div className="line">
                {family ? <Stamp family={family} /> : null}
                <span className="eyebrow">
                  {back ? "Explicație" : item ? formats[item.format] : "Întrebare"}
                </span>
                <span className="mono">{id ? "#" + String(id).padStart(4, "0") : "PREVIZUALIZARE"}</span>
              </div>
            )}
            <div className={step ? "moduleBody" : "previewBody"} data-activate={activate || undefined}>
              {step && family && item && visual && (
                <Artifact visual={visual} back={back} family={family} stage={stage} activate={activate} />
              )}
              <div className="faceBody">
                {step && (
                  <div className="lessonMeta">
                    {item && family ? (
                      <span>{topics[item.topic][0]}</span>
                    ) : (
                      card.tags.map((t, i) => <span key={i}>{t}</span>)
                    )}
                    <span>{names[card.difficulty]}</span>
                    {item && <span>C++{item.standard}</span>}
                  </div>
                )}
                <Provenance source={item?.source} />
                {back ? (
                  <Answer
                    step={assess ? step : undefined}
                    card={
                      item?.format === "fill"
                        ? { ...card, code: card.code.replace("___", card.answer) }
                        : card
                    }
                  />
                ) : (
                  <>
                    <h2>{card.question || "Întrebarea va apărea aici."}</h2>
                    {item && <Code card={card} />}
                    {step && (
                      <div className="responseRow">
                        {assess && <Assessment item={assess} step={step} confirm={confirm} live={live} />}
                        {assess && !step.submission && !review ? (
                          <button
                            className="primary"
                            disabled={!live || !completeAnswer(assess, step.draft)}
                            onClick={confirm}
                          >
                            Verifică răspunsul
                          </button>
                        ) : (
                          <button className="primary" onClick={turn}>
                            {step.submission ? "Revezi soluția" : "Arată răspunsul"} <kbd>Spațiu</kbd>
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
                {back && item && assess === item && step && (
                  <Explore
                    item={item}
                    card={card}
                    available={!!(reverse && step.submission?.result && step.submission.assisted === false)}
                  />
                )}
                {step && back && (
                  <button className="returnQuestion" onClick={turn}>
                    <CornerUpLeft /> Înapoi la întrebare
                  </button>
                )}
              </div>
            </div>
            {!step && (
              <div className="tags">
                {id && <strong>{names[card.difficulty]}</strong>}
                {item && <span>C++{item.standard}</span>}
                {card.tags.map((t, i) => (
                  <span key={i}>{t}</span>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
