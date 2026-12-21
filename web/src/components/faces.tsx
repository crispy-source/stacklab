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
import { assessmentFor, type Draft } from "../services/model"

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
  const same = submission?.answer === card.answer
  return (
    <>
      {step && (
        <div className="answerDetail">
          {submission && !same && (
            <div tabIndex={0}>
              Ai răspuns <strong>{submission.answer}</strong>
            </div>
          )}
          <span>{same ? "Răspunsul tău" : "Răspuns corect"}</span>
        </div>
      )}
      <h2>{card.answer || "Răspunsul va apărea aici."}</h2>
      {card.explanation && <p>{card.explanation}</p>}
      <Code card={card} />
    </>
  )
}
function Code({ card }: { card: Draft }) {
  return (
    <>
      {" "}
      {card.code && (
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
      )}
    </>
  )
}
export function Faces({
  card,
  reverse,
  id,
  step,
  confirm,
  live = false,
}: {
  card: Draft
  reverse: boolean
  id?: number
  step?: Visit
  live?: boolean
  confirm?: () => void
}) {
  const item = id && card.exercise ? catalog.get(card.exercise) : undefined
  const family = item ? topics[item.topic][1] : undefined
  const assess = step && assessmentFor(card, step)
  // O selecție istorică păstrează enunțul și cheia aferente variantelor sale.
  if (assess && assess !== item) {
    const { question, answer, explanation } = assess
    card = { ...card, question, answer, explanation }
  }
  return (
    <div data-family={family} className={"faces" + (reverse ? " flipped" : "")}>
      {[false, true].map((back) => (
        <div key={String(back)} className={"face " + (back ? "reverse" : "front")} inert={back !== reverse}>
          <div className="line">
            {family ? <Stamp family={family} /> : null}
            <span className="eyebrow">
              {assess && step && back ? (
                <Feedback step={step} />
              ) : back ? (
                "Explicație"
              ) : item ? (
                formats[item.format]
              ) : (
                "Întrebare"
              )}
            </span>
            <span className="mono">{id ? "#" + String(id).padStart(4, "0") : "PREVIZUALIZARE"}</span>
          </div>
          <div className="faceBody">
            {back ? (
              <Answer
                step={assess ? step : undefined}
                card={
                  item?.format === "fill" ? { ...card, code: card.code.replace("___", card.answer) } : card
                }
              />
            ) : (
              <>
                <h2>{card.question || "Întrebarea va apărea aici."}</h2>
                {item && <Code card={card} />}
                {assess && step && <Assessment item={assess} step={step} confirm={confirm} live={live} />}
              </>
            )}
          </div>
          <div className="tags">
            {id && <strong>{names[card.difficulty]}</strong>}
            {item && <span>C++{item.standard}</span>}
            {card.tags.map((t, i) => (
              <span key={i}>{t}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
