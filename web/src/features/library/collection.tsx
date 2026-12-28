// Logica de colecție comună Bibliotecii clasice și vederii Atlas.
import { useRef, useState } from "react"
import { Search } from "lucide-react"
import { message, useLab } from "../../context"
import { sourceLabel } from "../../components/source"
import { normalize, type Card, type Deck } from "../../services/model"
import { catalog } from "../../../../content/samples"
import { standards, formats } from "../../../../content/exercise"
import { names, levels } from "../../services/session"

export function details(c: Card) {
  const e = c.exercise ? catalog.get(c.exercise) : undefined
  return { source: e?.source, format: e?.format ?? "recall", standard: e?.standard }
}

export function useFilters(cards: Card[], preset = "") {
  const initial = { topic: "", level: "", format: "", standard: "" }
  const [filters, set] = useState({ ...initial, topic: preset })
  const { topic, level, format, standard } = filters
  const tags = [...new Set(cards.flatMap((c) => c.tags))].sort((a, b) => a.localeCompare(b, "ro"))
  const active = Object.values(filters).some(Boolean)
  function matches(c: Card) {
    const item = details(c)
    return (
      (!topic || c.tags.includes(topic)) &&
      (!level || level === c.difficulty) &&
      (!format || item.format === format) &&
      (!standard || item.standard === standard)
    )
  }
  const reset = () => set(initial)
  function field(key: keyof typeof filters, label: string, all: string, options: Record<string, string>) {
    return (
      <label>
        {label}
        <select value={filters[key]} onChange={(ev) => set({ ...filters, [key]: ev.target.value })}>
          <option value="">{all}</option>
          {Object.entries(options).map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
      </label>
    )
  }
  const menu = (
    <details className="criteria">
      <summary>Filtre pentru exerciții{active ? " · active" : ""}</summary>
      <div>
        {field("topic", "Temă", "Toate temele", Object.fromEntries(tags.map((t) => [t, t])))}
        {field("level", "Dificultate", "Toate nivelurile", Object.fromEntries(levels.map((k) => [k, names[k]])))}
        {field("format", "Format", "Toate formatele", formats)}
        <label>
          Standard minim
          <select value={standard} onChange={(ev) => set({ ...filters, standard: ev.target.value })}>
            <option value="">Toate standardele</option>
            {standards.map((k) => (
              <option key={k} value={k}>
                C++{k}
              </option>
            ))}
          </select>
        </label>
        {active && <button onClick={reset}>Șterge filtrele</button>}
      </div>
    </details>
  )
  return { menu, matches, active, reset }
}

export function Filter({ value, change }: { value: string; change: (v: string) => void }) {
  return (
    <label className="search">
      <Search />
      <input
        type="search"
        aria-label="Căutare"
        placeholder="Caută după text sau etichetă"
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  )
}

export function useCollection() {
  const { lab } = useLab()
  const [query, filter] = useState("")
  const [sort, order] = useState("id")
  const [state, set] = useState("all")
  const [tag, choose] = useState("")
  const tags = [...new Set(lab.decks.flatMap((d) => d.tags))]
  const criteria = useFilters(lab.decks.flatMap((d) => d.cards))
  const key = normalize(query)
  function matches(c: Card) {
    return criteria.matches(c) && (state !== "saved" || !!c.bookmarked)
  }
  const list = lab.decks
    .filter(
      (d) =>
        (!tag || d.tags.includes(tag)) &&
        (state === "all" ||
          (state === "sample" && d.sample) ||
          (state === "own" && !d.sample) ||
          state === "saved" ||
          (state === "active" && lab.runs[d.id])) &&
        (!(criteria.active || state === "saved") || d.cards.some(matches)) &&
        normalize(
          [
            d.title,
            ...d.tags,
            ...d.cards
              .filter(matches)
              .flatMap((c) => [c.question, c.answer, c.code, c.explanation, sourceLabel(details(c).source), ...c.tags]),
          ].join(" "),
        ).includes(key),
    )
    .sort((a, b) =>
      sort === "name" ? a.title.localeCompare(b.title, "ro") : sort === "cards" ? b.cards.length - a.cards.length : a.id - b.id,
    )
  function reset() {
    criteria.reset()
    choose("")
    filter("")
    set("all")
  }
  const selects = (
    <>
      <select aria-label="Filtrează" value={state} onChange={(e) => set(e.target.value)}>
        <option value="all">Toate pachetele</option>
        <option value="active">În curs</option>
        <option value="saved">Cu întrebări salvate</option>
        <option value="sample">Demonstrative</option>
        <option value="own">Personale</option>
      </select>
      <select aria-label="Etichetă" value={tag} onChange={(e) => choose(e.target.value)}>
        <option value="">Toate etichetele</option>
        {tags.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      <select aria-label="Sortează" value={sort} onChange={(e) => order(e.target.value)}>
        <option value="id">Ordinea creării</option>
        <option value="name">Titlu A–Z</option>
        <option value="cards">Număr de carduri</option>
      </select>
    </>
  )
  // Un pachet găsit după titlu sau etichetă se numără cu toate cardurile lui.
  const found = (d: Deck) => {
    const titled = normalize([d.title, ...d.tags].join(" ")).includes(key)
    return d.cards.filter(
      (c) =>
        matches(c) &&
        (titled ||
          normalize(
            [c.question, c.answer, c.code, c.explanation, sourceLabel(details(c).source), ...c.tags].join(" "),
          ).includes(key)),
    )
  }
  // Rezultatele se numără doar când un criteriu restrânge cardurile.
  const narrowed = criteria.active || state === "saved" || !!key
  const dirty = criteria.active || !!query || !!tag || state !== "all" || sort !== "id"
  const clear = () => {
    reset()
    order("id")
  }
  return { query, filter, choose, sort, selects, criteria, matches, found, list, reset, clear, dirty, narrowed }
}

export function useImport() {
  const { lab, go, modal, notify } = useLab()
  const file = useRef<HTMLInputElement>(null)
  const [error, warn] = useState("")
  async function read(f: File) {
    warn("")
    try {
      if (f.size > 8 * 1024 * 1024) throw new Error("Fișierul depășește 8 MiB.")
      const data = await f.text()
      const doc = JSON.parse(data)
      if (!Array.isArray(doc.decks)) throw new Error("Lipsește lista de pachete.")
      modal({
        type: "confirm",
        title: "Înlocuiești colecția?",
        body:
          "Fișierul conține " +
          doc.decks.length +
          " pachete. Importul înlocuiește toate datele actuale, inclusiv sesiunile. Exportă mai întâi o copie dacă vrei să le păstrezi.",
        action: "Importă JSON",
        run: () => {
          lab.load(data)
          lab.save()
          go("library")
          notify("Colecție importată")
        },
      })
    } catch (e) {
      warn("Import nereușit. " + (e instanceof SyntaxError ? "JSON invalid." : message(e)))
    }
  }
  const input = (
    <input
      hidden
      ref={file}
      type="file"
      accept=".json,application/json"
      onChange={(e) => {
        const f = e.target.files?.[0]
        if (f) read(f)
        e.target.value = ""
      }}
    />
  )
  return { input, open: () => file.current?.click(), error }
}

export function useRemoveSamples() {
  const { lab, go, modal, notify } = useLab()
  return () =>
    modal({
      type: "confirm",
      title: "Elimini pachetele demonstrative?",
      body: "Vor fi șterse toate pachetele marcate DEMO, inclusiv cardurile adăugate în ele și istoricul aferent.",
      action: "Elimină exemplele",
      run: () => {
        lab.decks.filter((d) => d.sample).forEach((d) => lab.removeDeck(d))
        lab.save()
        go("library")
        notify("Exemple eliminate")
      },
    })
}
