import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import {
  LayoutDashboard,
  LibraryBig,
  Layers3,
  SquareTerminal,
  SquarePen,
  Search,
  X,
  CircleHelp,
  CloudCheck,
  ArrowRight,
  Download,
} from "lucide-react"
import "@fontsource-variable/inter"
import "@fontsource-variable/space-grotesk"
import "@fontsource/ibm-plex-mono/400.css"
import "./styles/lab.css"
import { initialize, normalize, splitTags, type Lab, type Deck, type Card } from "./services/model"
import { Context, useLab, pages, message, type Overlay, type Page, type Controller } from "./context"
import { Logo, Category } from "./components/art"
import { Search as Finder } from "./components/search"
import { Home } from "./features/dashboard/home"
import { Library, DeckView } from "./features/library/library"
import { Study } from "./features/study/study"
import { Editor } from "./features/editor/editor"
import { Terminal } from "./features/terminal/terminal"

// Pilotul Atlas există numai cu ?atlas; fără parametru aplicația rămâne neschimbată.
const atlas = new URLSearchParams(location.search).has("atlas")
const Atlas = lazy(() => import("./features/library/atlas/Atlas"))

const nav = [
  ["home", LayoutDashboard],
  ["library", LibraryBig],
  ["study", Layers3],
  ["editor", SquarePen],
  ["terminal", SquareTerminal],
] as const

function Dialog({ item }: { item: Overlay }) {
  const { lab, modal, go, notify } = useLab()
  const ref = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState("")
  const [error, setError] = useState("")
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector("input")?.focus()
    return () => dialog.close()
  }, [])
  const title =
    item.type === "deck"
      ? item.deck
        ? "Editează pachetul"
        : "Pachet nou"
      : item.type === "search"
        ? "Caută în colecție"
        : item.type === "confirm"
          ? item.title
          : item.type === "tiers" ? "Nivelul artefactului · " + item.topic : "Comenzi rapide"
  const matches = (...s: string[]) => normalize(s.join(" ")).includes(normalize(query))
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={() => modal()}
      onClick={(e) => {
        if (e.target === ref.current) modal()
      }}
    >
      <div className="dialogBody">
        <div className="line">
          <h2 id="modal-title">{title}</h2>
          <button className="icon" aria-label="Închide" onClick={() => modal()}>
            <X />
          </button>
        </div>
        {item.type === "tiers" && (
          <>
            <p>Artefactul păstrează cel mai înalt nivel atins la acest concept. Dificultatea întrebării, pachetul și celelalte concepte din familie nu îi determină nivelul.</p>
            <p>Pe față vezi nivelul de la începutul exercițiului, iar pe verso pe cel de după răspuns. Sub imagine vezi competența actuală.</p>
            <ol type="I">
              <li>Neexplorat.</li>
              <li>În explorare după prima vizită.</li>
              <li>În exersare după prima încercare fără ajutor.</li>
              <li>Competență demonstrată prin două exerciții distincte rezolvate corect.</li>
              <li>Competență consolidată prin trei exerciții distincte rezolvate corect, inclusiv unul mediu sau greu dacă există, și repetarea cu succes a unuia după cel puțin 24 de ore.</li>
            </ol>
            <p>Contează ultima încercare fără ajutor la fiecare exercițiu. O greșeală poate reduce competența actuală, dar păstrezi nivelul câștigat.</p>
          </>
        )}
        {item.type === "confirm" && (
          <>
            <p>{item.body}</p>
            <div className="actions end">
              <button onClick={() => modal()}>Anulează</button>
              <button
                className="danger"
                onClick={() => {
                  try {
                    item.run()
                    modal()
                  } catch (e) {
                    setError(message(e))
                  }
                }}
              >
                {item.action}
              </button>
            </div>
          </>
        )}
        {item.type === "deck" && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const title = String(data.get("title"))
              const tags = splitTags(String(data.get("tags")))
              try {
                if (item.deck) lab.rename(item.deck, title, tags)
                else go("deck", lab.create(title, tags))
                lab.save()
                modal()
                notify(item.deck ? "Pachet actualizat" : "Pachet creat")
              } catch (e) {
                setError(message(e))
              }
            }}
          >
            <label>
              Titlu
              <input name="title" defaultValue={item.deck?.title} maxLength={100} required />
            </label>
            <label>
              Etichete, separate prin virgulă
              <input name="tags" defaultValue={item.deck?.tags.join(", ")} />
            </label>
            <button className="primary">{item.deck ? "Salvează" : "Creează pachet"}</button>
          </form>
        )}
        {item.type === "search" && (
          <>
            <input
              aria-label="Caută"
              type="search"
              placeholder="Pachet, întrebare, cod sau etichetă"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="matches">
              {lab.decks.map((d) => (
                <div key={d.id}>
                  {matches(d.title, ...d.tags) && (
                    <button onClick={() => go("deck", d)}>
                      <Category index={d.color} />
                      {d.title}
                      <ArrowRight />
                    </button>
                  )}
                  {query &&
                    d.cards
                      .filter((c) => matches(c.question, c.answer, c.code, c.explanation, ...c.tags))
                      .map((c) => (
                        <button key={c.id} onClick={() => go("editor", d, c)}>
                          {c.question}
                          <SquarePen />
                        </button>
                      ))}
                </div>
              ))}
              <p>Niciun rezultat.</p>
            </div>
          </>
        )}
        {item.type === "help" && (
          <>
            <p>
              <kbd>Ctrl K</kbd> sau <kbd>⌘ K</kbd> deschide căutarea.
            </p>
            <p>
              În studiu, <kbd>Spațiu</kbd> sau <kbd>Enter</kbd> întoarce cardul și verifică răspunsul completat.
              În câmpul de text, folosește <kbd>Enter</kbd> pentru confirmare. După răspuns, alege
              nivelul următor cu <kbd>1</kbd> Ușor, <kbd>2</kbd> Mediu sau <kbd>3</kbd> Greu. Cu{" "}
              <kbd>Esc</kbd> întrerupi sesiunea și revii în Observator.
            </p>
            <p>
              Fiecare pachet își păstrează sesiunea. Datele se salvează în acest browser. Din Bibliotecă
              poți exporta o copie JSON.
            </p>
            <button onClick={() => go("terminal")}>
              <SquareTerminal /> Deschide terminalul
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </dialog>
  )
}

function App({ lab }: { lab: Lab }) {
  const [, render] = useState(0)
  lab.refresh = () => render((x) => x + 1)
  const [page, setPage] = useState<Page>(atlas ? "library" : "home")
  const [topic, preset] = useState<string>()
  const [selected, select] = useState(lab.last)
  const [card, edit] = useState<Card>()
  const [item, modal] = useState<Overlay>()
  const [toast, setToast] = useState("")
  const [setup, setSetup] = useState(false)
  const [view, setView] = useState(0)
  const heading = useRef<HTMLElement>(null)
  const timer = useRef(0)
  const deck = lab.decks.find((d) => d.id === selected) ?? lab.decks[0]
  const notify = (s: string) => {
    setToast(s)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(""), 2800)
  }
  function go(p: Page, d?: Deck, c?: Card, t?: string) {
    if (p === "study" && !d) {
      const current =
        lab.decks.find((x) => x.id === lab.last && x.cards.length) ??
        lab.decks.find((x) => x.cards.length)
      if (current) {
        start(current)
        return
      }
      notify("Adaugă un card pentru a studia.")
      p = "library"
    }
    if (p === "editor" && !lab.decks.length) {
      modal({ type: "deck" })
      return
    }
    setToast("")
    select(d?.id ?? deck?.id ?? 0)
    edit(c)
    preset(t)
    modal(undefined)
    setPage(p)
    setView((v) => v + 1)
    window.scrollTo(0, 0)
  }
  function start(d: Deck, all = false, t?: string) {
    try {
      setSetup(all || !lab.runs[d.id])
      if (!all && lab.runs[d.id]) lab.resume(d)
      go("study", d, undefined, t)
    } catch (e) {
      notify(message(e))
    }
  }
  function download() {
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([lab.serialize()], { type: "application/json" }))
    a.download = "stacklab-" + new Date().toISOString().slice(0, 10) + ".json"
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const removeDeck = (d: Deck) =>
    modal({
      type: "confirm",
      title: "Ștergi pachetul?",
      body: "Vei pierde toate cardurile și istoricul din „" + d.title + "”.",
      action: "Șterge pachetul",
      run: () => {
        lab.removeDeck(d)
        lab.save()
        go("library")
        notify("Pachet șters")
      },
    })
  useEffect(() => {
    document.title = "STACKLAB · " + pages[page]
    if (view && page !== "terminal" && page !== "study") heading.current?.focus({ preventScroll: true })
  }, [view, page])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (item) return
      // În pilot, Ctrl K mută cursorul în bara din antet (components/search.tsx).
      if (!atlas && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        modal({ type: "search" })
      }
      if (e.key === "Escape" && page === "study") go("home")
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  })
  const ctx: Controller = { lab, deck, card, topic, go, start, modal, notify, removeDeck, download }
  return (
    <Context.Provider value={ctx}>
      <header className={atlas ? "top deluxe" : "top"}>
        <button className="brand" onClick={() => go("home")}>
          <Logo />
          STACKLAB
        </button>
        {atlas ? (
          <>
            <Finder lab={lab} go={go} />
            <div className="top-right">
              <div className={"sync" + (lab.error ? " unsaved" : "")} title={lab.status}>
                <i aria-hidden="true" />
                <span>{lab.error ? "Nesalvat" : lab.status}</span>
              </div>
              <button className="help" aria-label="Ajutor" onClick={() => modal({ type: "help" })}>
                ?
              </button>
            </div>
          </>
        ) : (
          <>
            <button
              className="searchButton"
              aria-keyshortcuts="Control+k Meta+k"
              onClick={() => modal({ type: "search" })}
            >
              <Search /> <span>Caută în colecție</span> <kbd>Ctrl K</kbd>
            </button>
            <div className="sync" title={lab.status}>
              <CloudCheck />
              <span>{lab.error ? "Nesalvat" : lab.status}</span>
            </div>
            <button className="icon" aria-label="Ajutor" onClick={() => modal({ type: "help" })}>
              <CircleHelp />
            </button>
          </>
        )}
      </header>
      <nav aria-label="Navigare principală">
        {nav.map(([key, Icon]) => (
          <button
            key={key}
            aria-current={(page === "deck" ? "library" : page) === key ? "page" : undefined}
            onClick={() => go(key)}
          >
            <Icon />
            {pages[key]}
          </button>
        ))}
        <div className="railmark" aria-hidden="true">
          <i />
          SL–02
        </div>
      </nav>
      <main ref={heading} tabIndex={-1}>
        {lab.error && (
          <div role="alert">
            {lab.error}
            <button onClick={download}>
              <Download />
              Export JSON
            </button>
          </div>
        )}
        <div key={view} className="screen">
          {page === "home" ? (
            <Home />
          ) : page === "library" ? (
            atlas ? (
              <Suspense fallback={<p className="boot">Se deschide Atlasul…</p>}>
                <Atlas />
              </Suspense>
            ) : (
              <Library />
            )
          ) : page === "deck" ? (
            <DeckView />
          ) : page === "editor" ? (
            <Editor />
          ) : page === "study" ? (
            <Study setup={setup} />
          ) : (
            <Terminal />
          )}
        </div>
      </main>
      {item && <Dialog item={item} />}
      <div className="toast" role="status">
        {toast}
      </div>
    </Context.Provider>
  )
}
const root = createRoot(document.getElementById("root")!)
root.render(<p className="boot">Se deschide colecția…</p>)
initialize()
  .then((lab) => root.render(<App lab={lab} />))
  .catch((e) =>
    root.render(
      <section className="boot" role="alert">
        <h1>Nu am putut deschide colecția.</h1>
        <p>{message(e)}</p>
        <a href="/">Reîncearcă</a>
      </section>,
    ),
  )
