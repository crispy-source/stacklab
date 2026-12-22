import { Provenance, sourceLabel } from "../../components/source"
import { useLayoutEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  Plus,
  Download,
  Upload,
  Search,
  Pencil,
  Trash2,
  Play,
  ArrowUpRight,
  Layers3,
} from "lucide-react"
import { Category, colors } from "../../components/art"
import { count, message, useLab } from "../../context"
import { Empty, Welcome, NewCard } from "../../components/collection"
import { normalize, type Card } from "../../services/model"

import {catalog} from "../../../../content/samples"
import {standards,formats} from "../../../../content/exercise"
import {names,levels} from "../../services/session"

function details(c:Card){
 const e=c.exercise?catalog.get(c.exercise):undefined
 return {source:e?.source,format:e?.format??"recall",standard:e?.standard}
}
function useFilters(cards:Card[]){
 const initial={topic:"",level:"",format:"",standard:""}
 const [filters,set]=useState(initial)
 const {topic,level,format,standard}=filters
 const tags=[...new Set(cards.flatMap(c=>c.tags))].sort((a,b)=>a.localeCompare(b,"ro"))
 const active=Object.values(filters).some(Boolean)
 function matches(c:Card){
  const item=details(c)
  return (!topic||c.tags.includes(topic))&&(!level||level===c.difficulty)&&(!format||item.format===format)&&(!standard||item.standard===standard)
 }
 const reset=()=>set(initial)
 function field(key:keyof typeof filters,label:string,all:string,options:Record<string,string>){
 return <label>{label}<select value={filters[key]} onChange={ev=>set({...filters,[key]:ev.target.value})}><option value="">{all}</option>
 {Object.entries(options).map(([v,text])=><option key={v} value={v}>{text}</option>)}</select></label>
 }
 const menu=<details className="criteria">
 <summary>Filtre pentru exerciții{active?" · active":""}</summary>
 <div>
 {field("topic","Temă","Toate temele",Object.fromEntries(tags.map(t=>[t,t])))}
 {field("level","Dificultate","Toate nivelurile",Object.fromEntries(levels.map(k=>[k,names[k]])))}
 {field("format","Format","Toate formatele",formats)}
 <label>Standard minim<select value={standard} onChange={ev=>set({...filters,standard:ev.target.value})}><option value="">Toate standardele</option>{standards.map(k=><option key={k} value={k}>C++{k}</option>)}</select></label>
 {active&&<button onClick={reset}>Șterge filtrele</button>}
 </div></details>
 return {menu,matches,active,reset}
}
function Filter({ value, change }: { value: string; change: (v: string) => void }) {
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
export function Library() {
  const { lab, go, modal, download, removeDeck, start, notify } = useLab()
  const file = useRef<HTMLInputElement>(null)
  const [query, filter] = useState("")
  const [sort, order] = useState("id")
  const [state, set] = useState("all")
  const [tag, choose] = useState("")
  const [error, warn] = useState("")
  const tags = [...new Set(lab.decks.flatMap((d) => d.tags))]
  const criteria=useFilters(lab.decks.flatMap(d=>d.cards))
  const key = normalize(query)
  function matches(c:Card){
   return criteria.matches(c)&&(state!=="saved"||!!c.bookmarked)
  }
  const list = lab.decks
    .filter(
      (d) =>
        (!tag || d.tags.includes(tag)) &&
        (state === "all" ||

          (state === "sample" && d.sample) ||
          (state === "own" && !d.sample) ||
          state==="saved" ||
          (state === "active" && lab.runs[d.id])) &&
        (!(criteria.active||state==="saved")||d.cards.some(matches))&&
        normalize(
          [
            d.title,
            ...d.tags,
            ...d.cards.filter(matches).flatMap((c) => [c.question, c.answer, c.code, c.explanation, sourceLabel(details(c).source), ...c.tags]),
          ].join(" "),
        ).includes(key),
    )
    .sort((a, b) =>
      sort === "name"
        ? a.title.localeCompare(b.title, "ro")
        : sort === "cards"
          ? b.cards.length - a.cards.length

            : a.id - b.id,
    )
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
  return (
    <>
      <div className="line pageHeading">
        <h1>Bibliotecă</h1>
        <div className="actions">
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
          <button onClick={() => file.current?.click()}>
            <Upload />
            Importă
          </button>
          <button onClick={download}>
            <Download />
            Exportă
          </button>
          <button className="primary" onClick={() => modal({ type: "deck" })}>
            <Plus />
            Pachet nou
          </button>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {!lab.decks.length ? (
        <Welcome />
      ) : (
        <>
          <div className="toolbox">
            <Filter value={query} change={filter} />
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
          </div>
          {criteria.menu}
          {!list.length && (
            <Empty>
              <h2>Niciun rezultat</h2>
              <button
                onClick={() => {
                  criteria.reset()
                  choose("")
                  filter("")
                  set("all")
                }}
              >
                Resetează filtrele
              </button>
            </Empty>
          )}
          <div className="archive">
            {list.map((d) => (
              <section
                className="folder panel"
                key={d.id}
                style={{ "--tint": colors[d.color] } as React.CSSProperties}
              >
                <div className="line">
                  <Category index={d.color} />
                  <span className="mono">{d.sample ? "DEMO" : "PERSONAL"}</span>
                  <button
                    className="icon"
                    aria-label={"Editează " + d.title}
                    onClick={() => modal({ type: "deck", deck: d })}
                  >
                    <Pencil />
                  </button>
                  <button
                    className="icon delete"
                    aria-label={"Șterge " + d.title}
                    onClick={() => removeDeck(d)}
                  >
                    <Trash2 />
                  </button>
                </div>
                <button className="folderName" onClick={() => go("deck", d)}>
                  {d.title}
                  <ArrowUpRight />
                </button>
                <div className="tags">
                  {d.tags.map((t, i) => (
                    <button key={i} onClick={() => choose(t)}>
                      {t}
                    </button>
                  ))}
                </div>
                {criteria.active&&<details className="matches"><summary>Vezi rezultatele</summary>{d.cards.filter(matches).map(c=><div key={c.id}><button onClick={()=>go("editor",d,c)}>{c.question}</button><Provenance source={details(c).source}/></div>)}</details>}
                <div className="line stats">
                  <span>
                    {count(d.cards.length)}{(criteria.active||state==="saved")&&" · Rezultate "+d.cards.filter(matches).length}
                  </span>
                  <button
                    className="icon play"
                    aria-label={"Deschide studiul " + d.title}
                    onClick={() => (d.cards.length ? start(d) : go("editor", d))}
                  >
                    {d.cards.length ? <Play /> : <Plus />}
                  </button>
                </div>
              </section>
            ))}
          </div>
          {lab.decks.some((d) => d.sample) && (
            <button
              className="link subtle"
              onClick={() =>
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
            >
              <Trash2 />
              Elimină pachetele demonstrative
            </button>
          )}
        </>
      )}
    </>
  )
}

export function DeckView() {
  const { lab, deck, card, go, start, modal, notify, removeDeck } = useLab()
  const d = deck!
  const rows = useRef<HTMLDivElement>(null)
  const offsets = useRef(new Map<Element, number>())
  useLayoutEffect(() => {
    if (!rows.current) return
    const next = new Map<Element, number>()
    for (const row of Array.from(rows.current.children)) {
      const top = row.getBoundingClientRect().top + window.scrollY
      const previous = offsets.current.get(row)
      if (
        previous !== undefined &&
        previous > top &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        row.animate([{ transform: "translateY(" + (previous - top) + "px)" }, { transform: "none" }], {
          duration: 240,
          easing: "ease-out",
        })
      next.set(row, top)
    }
    offsets.current = next
  }, [d.cards])
  useLayoutEffect(() => {
    rows.current?.querySelector(".updated")?.scrollIntoView({ block: "nearest" })
  }, [card])
  const [q, set] = useState("")
  const [saved, onlySaved] = useState(false)
  const criteria=useFilters(d.cards)
  const list = d.cards.filter(
    (c) =>
      criteria.matches(c)&&(!saved || c.bookmarked) &&
      normalize([c.question, c.answer, c.code, c.explanation, sourceLabel(details(c).source), ...c.tags].join(" ")).includes(
        normalize(q),
      ),
  )
  return (
    <>
      <button className="link back" onClick={() => go("library")}>
        <ArrowLeft />
        Bibliotecă
      </button>
      <div className="line pageHeading">
        <h1>{d.title}</h1>
        <div className="actions">
          <button
            className="icon"
            aria-label="Editează pachetul"
            onClick={() => modal({ type: "deck", deck: d })}
          >
            <Pencil />
          </button>
          <button className="icon delete" aria-label="Șterge pachetul" onClick={() => removeDeck(d)}>
            <Trash2 />
          </button>
          <NewCard />
        </div>
      </div>
      <div className="line deckTools">
        <div className="meta">
          <Layers3 />
          {count(d.cards.length)}
          <i />
          {list.length===1?"1 afișat":list.length+" afișate"}
        </div>
        {!!d.cards.length && (
          <div className="actions">
            {lab.runs[d.id] && <button onClick={() => start(d, true)}>Sesiune nouă</button>}
            <button onClick={() => start(d)}>
              <Play />
              {lab.runs[d.id] ? "Continuă sesiunea" : "Studiază"}
            </button>
          </div>
        )}
      </div>
      {d.cards.length ? (
        <><Filter value={q} change={set} />{criteria.menu}</>
      ) : (
        <Empty>
          <h2>Pachet gol</h2>
          <p>Adaugă prima întrebare pentru a începe.</p>
        </Empty>
      )}
      {!!d.cards.length && !list.length && <p>Niciun card găsit.</p>}
      {(saved || d.cards.some((c) => c.bookmarked)) && (
        <button className="link" aria-pressed={saved} onClick={() => onlySaved(!saved)}>
          {saved ? "Toate cardurile" : "Doar cardurile salvate"}
        </button>
      )}
      <div ref={rows} className="cardList">
        {list.map((c) => (
          <div className={"line cardLine" + (card?.id === c.id ? " updated" : "")} key={c.id}>
            <div className="cardEntry">
            <button onClick={() => go("editor", d, c)}>
              <span className="mono">#{c.id}</span>
              <span>
                {c.question}
                <small>
                  {c.bookmarked ? "Salvat · " : ""}
                  {[...c.tags,formats[details(c).format],details(c).standard&&"C++"+details(c).standard].filter(Boolean).join(" · ")}
                </small>
              </span>
            </button>
            <Provenance source={details(c).source} />
            </div>
            <span className={c.difficulty==="easy"?"lime":c.difficulty==="hard"?"orange":"cyan"}>{names[c.difficulty]}</span>
            <button
              className="icon"
              aria-label={"Editează cardul " + c.id}
              onClick={() => go("editor", d, c)}
            >
              <Pencil />
            </button>
            <button
              className="icon delete"
              aria-label={"Șterge cardul " + c.id}
              onClick={() =>
                modal({
                  type: "confirm",
                  title: "Ștergi cardul?",
                  body: c.question,
                  action: "Șterge",
                  run: () => {
                    lab.remove(d, c.id)
                    lab.save()
                    notify("Card șters")
                  },
                })
              }
            >
              <Trash2 />
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
