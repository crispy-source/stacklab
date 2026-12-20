import hljs from "highlight.js/lib/core"
import cpp from "highlight.js/lib/languages/cpp"
import python from "highlight.js/lib/languages/python"
import javascript from "highlight.js/lib/languages/javascript"
import typescript from "highlight.js/lib/languages/typescript"
import java from "highlight.js/lib/languages/java"
import rust from "highlight.js/lib/languages/rust"
import "highlight.js/styles/github-dark.css"
import type { Draft } from "../services/model"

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

function Answer({ card }: { card: Draft }) {
  return (
    <>
      <h2>{card.answer || "Răspunsul va apărea aici."}</h2>
      {card.explanation && <p>{card.explanation}</p>}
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
export function Faces({ card, reverse, id }: { card: Draft; reverse: boolean; id?: number }) {
  return (
    <div className={"faces" + (reverse ? " flipped" : "")}>
      {[false, true].map((back) => (
        <div
          key={String(back)}
          className={"face " + (back ? "reverse" : "front")}
          inert={back !== reverse}
        >
          <div className="line">
            <span className="eyebrow">{back ? "Răspuns" : "Întrebare"}</span>
            <span className="mono">{id ? "#" + String(id).padStart(4, "0") : "PREVIZUALIZARE"}</span>
          </div>
          <div className="faceBody">
            {back ? <Answer card={card} /> : <h2>{card.question || "Întrebarea va apărea aici."}</h2>}
          </div>
          <div className="tags">
            {card.tags.map((t, i) => (
              <span key={i}>{t}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
