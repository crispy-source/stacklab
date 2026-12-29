import { useEffect, useRef, useState } from "react"
import { SquareTerminal, Trash2, CornerDownLeft } from "lucide-react"
import { useLab, count, message } from "../../context"
import {overview} from "../../services/knowledge"

const commands = [
  ["help", "Afișează comenzile"],
  ["deck list", "Listează pachetele și ID-urile"],
  ["deck create Titlu", "Creează un pachet"],
  ["card list 1", "Listează cardurile pachetului 1"],
  ["card add 1 Întrebare | Răspuns", "Adaugă un card în pachetul 1"],
  ["study start 1", "Începe sau continuă studiul"],
  ["stats", "Calculează activitatea"],
  ["clear", "Curăță terminalul"],
]
export function Terminal() {
  const { lab, start } = useLab()
  const [lines, write] = useState<string[]>(() => [
    "STACKLAB  /  C++20",
    (lab.decks.length === 1 ? "1 pachet" : lab.decks.length + " pachete") +
      " · " +
      count(lab.decks.reduce((n, d) => n + d.cards.length, 0)) +
      " încărcate",
    "Tastează help pentru comenzi sau deck list pentru pachete.",
  ])
  const [input, set] = useState("")
  const example = lab.last || 1
  const field = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => {
    log.current!.scrollTop = log.current!.scrollHeight
    field.current?.focus()
  }, [lines])
  function run(s: string) {
    const cards = lab.decks.flatMap((d) => d.cards)
    if (s === "help") return commands.map(([cmd, doc]) => cmd + "  —  " + doc).join("\n")
    if(s!=="stats")return command(s)
    const progress=overview(lab)
    const total=progress.attempts.length
    return [
        lab.decks.length + " pachete",
        count(cards.length),
        progress.explored+" concepte explorate",
        total + (total === 1 ? " evaluare" : " evaluări"),
      ].join(" · ")
  }
  function command(s:string){
    if (s === "deck list")
      return (
        lab.decks.map((d) => "#" + d.id + "  " + d.title + " · " + count(d.cards.length)).join("\n") ||
        "Colecție goală."
      )
    const create = s.match(/^deck create\s+(.+)$/)
    if (create) {
      const d = lab.create(create[1], [])
      lab.save()
      return "Pachet creat · #" + d.id + " " + d.title
    }
    const add = s.match(/^card add (\d+)\s+([^|]+)\|(.+)$/)
    if (add) {
      const d = lab.deck(+add[1])
      lab.write(d, {
        difficulty: "medium",
        question: add[2].trim(),
        answer: add[3].trim(),
        tags: [],
        explanation: "",
        language: "cpp",
        code: "",
      })
      lab.save()
      return "Card adăugat în " + d.title
    }
    const cmd = s.match(/^(card list|study start)(?: (\d+))?$/)
    if (cmd) {
      const d = lab.deck(cmd[2] ? +cmd[2] : lab.last)
      if (cmd[1] === "card list")
        return (
          d.cards.map((c) => "#" + c.id + "  " + c.question + " → " + c.answer).join("\n") ||
          "Pachet gol."
        )
      if (!d.cards.length) throw new Error("Pachet gol.")
      start(d)
      return "Sesiune pornită."
    }
    throw new Error("Comandă necunoscută sau argumente invalide. Tastează help.")
  }
  return (
    <>
      <div className="line pageHeading">
        <h1>Terminal</h1>
      </div>
      <div className="consoleGrid">
        <section className="console panel">
          <div className="line">
            <SquareTerminal />
            stacklab-cli
            <button className="icon" aria-label="Curăță terminalul" onClick={() => write([])}>
              <Trash2 />
            </button>
          </div>
          <div ref={log} role="log" tabIndex={0}>
            {lines.map((s, i) => (
              <div className={s.startsWith("›") ? "lime" : s.startsWith("Eroare") ? "red" : ""} key={i}>
                {s}
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const s = input.trim()
              if (!s) return
              set("")
              if (s === "clear") {
                write([])
                return
              }
              let output = ""
              try {
                output = run(s)
              } catch (e) {
                output = "Eroare · " + message(e)
              }
              write([...lines, "› " + s, output])
            }}
          >
            <b>›</b>
            <input
              ref={field}
              aria-label="Comandă"
              spellCheck={false}
              autoComplete="off"
              value={input}
              onChange={(e) => set(e.target.value)}
            />
            <button className="icon" aria-label="Execută">
              <CornerDownLeft />
            </button>
          </form>
        </section>
        <section className="commands">
          <h2>Ghid de comenzi</h2>
          {commands.map(([cmd, doc]) => (
            <button
              key={cmd}
              onClick={() => {
                set(cmd.replace(" 1", " " + example))
                field.current?.focus()
              }}
            >
              {cmd.replace(" 1", " " + example)}
              <small>{doc.replace(" 1", " " + example)}</small>
            </button>
          ))}
        </section>
      </div>
    </>
  )
}
