import { message } from "./services/message"
import { connect, type Engine, type Rating } from "./services/engine.js"

const byId = (id: string) => document.getElementById(id)!
const status = document.querySelector("footer")!
const key = "stacklab.example.v1"

function fail(error: unknown) {
  byId("error").textContent = message(error)
  byId("error").hidden = false
  status.textContent = "Exercițiu indisponibil"
  for (const id of ["solution", "show", "restart"]) byId(id).hidden = true
  if (!byId("question").dataset.ready)
    byId("question").textContent = "Exercițiul nu a putut fi încărcat."
}

function setup(engine: Engine) {
  let deck: number
  const saved = localStorage.getItem(key)
  if (saved !== null) {
    engine.call("import", { data: saved })
    deck = JSON.parse(saved).decks[0]?.id
  } else {
    deck = engine.call("addDeck", { title: "C++" })
    engine.call("add", {
      deck,
      question: "De ce nu poți șterge cardul 0 în funcția originală eliminaCard()?",
      answer: "Lista începe de la 0, dar funcția acceptă numere de la 1 și scade 1 înainte de ștergere. Dacă alegi 1, ștergi primul card. O corecție simplă este să afișezi i + 1."
    })
  }
  function bind(id: string, action: () => void) {
    byId(id).onclick = () => {
      try { action() } catch (error) { fail(error) }
    }
  }
  function start() {
    const session = engine.call("start", { deck, seed: 42 })
    byId("question").dataset.ready = "true"
    byId("question").textContent = session.question ?? "Pachetul este gol."
    byId("show").hidden = !session.remaining
    byId("restart").hidden = byId("due").hidden = true
    const [card] = engine.call("search", { deck })
    status.textContent = "C++ / WebAssembly · Repetări: " + (card?.reviews ?? 0)
  }
  bind("show", () => {
    byId("answer").textContent = engine.call("reveal", {}).answer
    byId("show").hidden = true
    byId("solution").hidden = false
    byId("answer").focus()
  })
  for (const rating of ["Again", "Hard", "Good", "Easy"] as const satisfies readonly Rating[]) {
    bind(rating, () => {
      const result = engine.call("rate", { rating, at: Math.floor(Date.now() / 1000) })
      localStorage.setItem(key, engine.call("export", {}))
      byId("solution").hidden = true
      const date = new Date(result.nextDue * 1000)
      byId("due").textContent = "Următoarea repetare recomandată este pe " +
        date.toLocaleString("ro-RO", { dateStyle: "long", timeStyle: "short" }) + "."
      byId("due").hidden = byId("restart").hidden = false
      byId("due").focus()
      status.textContent = "C++ / WebAssembly · Evaluare salvată în browser"
    })
  }
  bind("restart", () => { start(); byId("show").focus() })
  start()
}

connect().then(engine => {
  window.addEventListener("pagehide", event => {
    if (!event.persisted) engine.dispose()
  })
  setup(engine)
}).catch(fail)
