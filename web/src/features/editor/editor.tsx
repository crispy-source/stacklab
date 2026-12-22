import { levels, names, type Difficulty } from "../../services/session"
import { useState } from "react"
import { ArrowLeft, RotateCw, Save } from "lucide-react"
import { useLab, message } from "../../context"
import { blank, splitTags, type Draft } from "../../services/model"
import { Faces, langs } from "../../components/faces"

export function Editor() {
  const { lab, deck, card, go, notify } = useLab()
  const [selected, select] = useState(deck!.id)
  const [data, set] = useState<Draft>(card ?? blank())
  const [tagInput, tags] = useState(data.tags.join(", "))
  const [back, flip] = useState(false)
  const [error, warn] = useState("")
  const d = lab.deck(selected)
  function change(field: keyof Draft, s: string) {
    set({ ...data, exercise: undefined, [field]: s })
    if (field !== "language") flip(field !== "question")
  }
  return (
    <>
      <button className="link back" onClick={() => go("deck", d)}>
        <ArrowLeft />
        {d.title}
      </button>
      <div className="line pageHeading">
        <h1>{card ? "Editează cardul" : "Card nou"}</h1>
        <button form="edit" className="primary">
          <Save />
          Salvează cardul
        </button>
      </div>
      <div className="editGrid">
        <form
          id="edit"
          className="editor"
          onSubmit={(e) => {
            e.preventDefault()
            try {
              lab.write(d, data, card)
              lab.save()
              go("deck", d, card ?? d.cards.at(-1))
              notify(card ? "Card actualizat" : "Card adăugat")
            } catch (e) {
              warn(message(e))
            }
          }}
        >
          <label>
            Pachet
            <select disabled={!!card} value={selected} onChange={(e) => select(Number(e.target.value))}>
              {lab.decks.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Dificultate
            <select
              value={data.difficulty}
              onChange={(e) => set({ ...data, difficulty: e.target.value as Difficulty })}
            >
              {levels.map((l) => (
                <option key={l} value={l}>
                  {names[l]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Întrebare
            <textarea
              required
              rows={2}
              value={data.question}
              onChange={(e) => change("question", e.target.value)}
            />
          </label>
          <label>
            Răspuns
            <textarea
              required
              rows={2}
              value={data.answer}
              onChange={(e) => change("answer", e.target.value)}
            />
          </label>
          <label>
            Explicație (opțional)
            <textarea
              rows={2}
              value={data.explanation}
              onChange={(e) => change("explanation", e.target.value)}
            />
          </label>
          <label>
            Limbaj
            <select value={data.language} onChange={(e) => change("language", e.target.value)}>
              {Object.entries(langs).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            Cod (opțional)
            <textarea
              spellCheck={false}
              rows={3}
              className="code"
              value={data.code}
              onChange={(e) => change("code", e.target.value)}
            />
          </label>
          <label>
            Etichete, separate prin virgulă
            <input
              value={tagInput}
              onChange={(e) => {
                tags(e.target.value)
                set({ ...data, tags: splitTags(e.target.value) })
              }}
            />
          </label>
          {card?.exercise&&<p>Dacă modifici acest exercițiu, îl vei folosi ca fișă de recapitulare, fără evaluare automată. Rezultatele anterioare se păstrează.</p>}
          {error && <p role="alert">{error}</p>}
          <div className="actions">
            <button className="primary">
              <Save />
              Salvează
            </button>
            <button type="button" onClick={() => go("deck", d)}>
              Anulează
            </button>
          </div>
        </form>
        <section className="preview">
          <div className="line">
            <h2>Previzualizare</h2>
            <button onClick={() => flip(!back)}>
              <RotateCw />
              {back ? "Întrebare" : "Răspuns"}
            </button>
          </div>
          <div className="object">
            <Faces card={data} reverse={back} id={card?.id} />
          </div>
        </section>
      </div>
    </>
  )
}
