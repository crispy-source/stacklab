// Căutarea din antet (pilotul Atlas): se scrie direct în bară, rezultatele apar sub ea.
import { useEffect, useRef, useState } from "react"
import { Search as Glass } from "lucide-react"
import type { Page } from "../context"
import { normalize, type Card, type Deck, type Lab } from "../services/model"
import { hasSimulation } from "../features/interactive/Explore"
import { catalog } from "../../../content/samples"
import "../styles/header.css"

type Result = { key: string; kind: "Pachet" | "Card"; title: string; where: string; open: (edit: boolean) => void }

export function Search({
  lab,
  go,
  solve,
}: {
  lab: Lab
  go: (p: Page, d?: Deck, c?: Card) => void
  solve: (d: Deck, c: Card) => void
}) {
  const [query, setQuery] = useState("")
  const [open, show] = useState(false)
  const [active, mark] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k" || document.querySelector("dialog[open]")) return
      e.preventDefault()
      input.current!.focus()
      input.current!.select()
      show(true)
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [])

  const wanted = normalize(query.trim())
  // Toate cuvintele, în orice ordine.
  const words = wanted.split(/\s+/)
  const matches = (...parts: string[]) => {
    const text = normalize(parts.join(" "))
    return words.every((w) => text.includes(w))
  }
  // „#147” cere exact cardul cu acel număr.
  const number = /^#(\d+)$/.exec(wanted)?.[1]
  const results: Result[] = []
  if (wanted) {
    for (const d of lab.decks)
      if (matches(d.title, ...d.tags))
        results.push({ key: "d" + d.id, kind: "Pachet", title: d.title, where: d.cards.length + " carduri", open: () => go("deck", d) })
    for (const d of lab.decks)
      for (const c of d.cards) {
        if (results.length >= 50) break
        const item = c.exercise ? catalog.get(c.exercise) : undefined
        const animated = !!item && hasSimulation(item, c)
        const found = number
          ? c.id === Number(number)
          : matches(c.question, c.answer, c.code, c.explanation, ...c.tags, animated ? "animatie simulare " + item.id : "")
        if (found)
          results.push({
            key: d.id + ":" + c.id,
            kind: "Card",
            title: c.question,
            where: "#" + c.id + " · " + d.title + (animated ? " · cu animație" : ""),
            open: (edit) => (edit ? go("editor", d, c) : solve(d, c)),
          })
      }
  }
  const current = Math.min(active, results.length - 1)
  const visible = open && !!wanted

  function choose(result: Result, edit: boolean) {
    show(false)
    setQuery("")
    input.current!.blur()
    result.open(edit)
  }

  return (
    <div
      className="finder"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false)
      }}
    >
      <Glass aria-hidden="true" />
      <input
        ref={input}
        role="combobox"
        aria-label="Caută în colecție"
        aria-expanded={visible}
        aria-controls="finder-results"
        aria-activedescendant={visible && results.length ? "finder-" + current : undefined}
        aria-keyshortcuts="Control+k Meta+k"
        autoComplete="off"
        spellCheck={false}
        placeholder="Caută un pachet, o întrebare sau un fragment de cod"
        value={query}
        onFocus={() => show(true)}
        onChange={(e) => {
          setQuery(e.target.value)
          mark(0)
          show(true)
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            // Nu închide și inspecția sau sesiunea de dedesubt.
            e.stopPropagation()
            e.preventDefault()
            if (query) setQuery("")
            else input.current!.blur()
          } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            if (results.length) mark((current + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length)
          } else if (e.key === "Enter" && visible && results[current]) choose(results[current], e.shiftKey)
        }}
      />
      <kbd>Ctrl K</kbd>
      {visible && (
        <div className="finder-panel">
          <ul id="finder-results" role="listbox" aria-label="Rezultate">
            {results.map((r, i) => (
              <li
                key={r.key}
                id={"finder-" + i}
                role="option"
                aria-selected={i === current}
                // Fără preventDefault, câmpul ar pierde focusul înaintea clicului.
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => mark(i)}
                onClick={(e) => choose(r, e.shiftKey)}
              >
                <small>{r.kind}</small>
                <span>{r.title}</span>
                <em>{r.where}</em>
              </li>
            ))}
          </ul>
          {results.some((r) => r.kind === "Card") && (
            <p>Enter sau clic: rezolvi cardul. Cu Shift: îl editezi.</p>
          )}
          {!results.length && <p>Niciun rezultat pentru „{query.trim()}”.</p>}
        </div>
      )}
    </div>
  )
}
