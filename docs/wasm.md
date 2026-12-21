# Contractul dintre TypeScript și C++

## Durata de viață

[Adaptorul TypeScript](../web/src/services/engine.ts) oferă `await connect()`. Acesta importă fabrica ES generată de Emscripten, așteaptă inițializarea și construiește un obiect nativ `Engine` prin Embind. Fiecare obiect are propria colecție C++ și propria sesiune. Două instanțe pot studia independent.

Proprietarul JavaScript trebuie să apeleze `dispose()` exact o dată când a terminat. Aceasta apelează `delete()` pe obiectul Embind. Nu mai folosi obiectul după eliberare. Pagina îl păstrează cât timp este activă, inclusiv în cache-ul de navigare, și îl eliberează la `pagehide` când pagina nu este păstrată. Pentru operații scurte folosește `try/finally`.

```ts
// Din web/src/main.ts
import { connect } from "./services/engine.js"

const engine = await connect()
try {
  const deck = engine.call("addDeck", { title: "STL" })
  engine.call("add", { deck, question: "Ce face size()?", answer: "Întoarce dimensiunea." })
  const card = engine.call("start", { deck, seed: 42 })
  const solution = engine.call("reveal", {})
  const result = engine.call("rate", { rating: "Good", at: 1000 })
  console.log(card.question, solution.answer, result.nextDue) // 173800
} finally {
  engine.dispose()
}
```

## Mesaje

Metoda nativă sincronă `call(string) -> string` primește o singură comandă JSON UTF-8. Embind copiază șirurile la intrare și ieșire. Niciun pointer sau iterator nu traversează interfața. TypeScript adaugă câmpul `op` la argumente și despachetează rezultatul. Pentru o evaluare, un schimb complet poate arăta astfel.

```json
{"op":"rate","rating":"Good","at":1000}
```

```json
{"ok":true,"value":{"remaining":0,"nextDue":173800}}
```

Erorile de domeniu și de format devin răspunsuri ca `{"ok":false,"error":"Card inexistent."}`. Adaptorul aruncă un `Error` cu mesajul primit. Lipsa modulului sau eșecul inițializării respinge promisiunea de conectare. Pagina ascunde acțiunile și afișează eroarea. Nu există un motor alternativ în JavaScript.

| op | Argumente suplimentare | value |
| --- | --- | --- |
| addDeck | title | ID pachet |
| renameDeck | deck, title | null |
| removeDeck | deck | null, șterge și cardurile din pachet |
| add | deck, question, answer | ID card |
| edit | id, question, answer | null |
| remove | id | null |
| search | deck, opțional text și dueBy | Listă cu id, question, answer, due, reviews |
| start | deck, seed, opțional dueBy | Sesiune |
| order | fără argumente | ID-urile rămase, cardul curent este ultimul |
| restore | deck, order, revealed | Sesiunea validată, fără ID-uri străine sau duplicate |
| intervals | fără argumente | Durata în secunde pentru fiecare evaluare posibilă a cardului curent |
| reveal | fără argumente | Sesiune cu answer |
| rate | rating, at | Sesiune după avansare și nextDue pentru cardul evaluat |
| stop | fără argumente | null |
| export | fără argumente | Șir cu documentul v1 |
| import | data, șir cu documentul v1 | null |

O sesiune întoarce `remaining`, inclusiv cardul curent. Când mai sunt carduri, apar și `id` și `question`. `start` omite răspunsul. Un utilizator cu acces la date îl poate afla separat prin căutare sau export. Ascunderea răspunsului ajută autoevaluarea.

ID-urile sunt întregi pozitive pe 32 de biți. Valoarea maximă este rezervată contorului epuizat. Sămânța este un întreg fără semn pe 32 de biți, inclusiv 0. Timpul folosește secunde Unix întregi, pozitive sau zero. La intrare se rezervă ultimul an până la sfârșitul anului 9999 pentru următoarea scadență. `rating` acceptă exact `Again`, `Hard`, `Good`, `Easy`. Textele cerute nu pot fi goale sau compuse exclusiv din spații albe ASCII.

## Documentul persistent v1

[Exemplul comun CLI și WASM](../tests/integration/v1.json) este folosit direct de teste. Documentul conține `version`, `nextId` și lista `decks`. Fiecare pachet conține `id`, `title`, `cards`. Un card conține `id`, `question`, `answer`, `history`. Fiecare eveniment conține `at` și `rating`. Pentru carduri noi, istoricul este o listă goală.

Importul validează o colecție temporară. ID-urile tuturor cardurilor și pachetelor trebuie să fie distincte și sub `nextId`. Evenimentele fiecărui card trebuie să fie ordonate cronologic. Importul reface scadențele cu regulile v1, apoi înlocuiește colecția și închide sesiunea. Erorile de validare păstrează vechea colecție și sesiunea ei. Versiunile necunoscute sunt respinse. Câmpurile suplimentare din v1 sunt ignorate la citire și nu se păstrează la reexport.

Folosește această interfață pentru colecții locale mici. Copierea și procesarea întregii colecții pot bloca interfața. Importul web este limitat la 8 MiB. Nu sunt impuse limite individuale de adâncime, carduri sau evenimente.

## Extensiile interfeței web

[Modelul web](../web/src/services/model.ts) adaugă câmpurile opționale `sample`, `color` și `tags` pe pachet, respectiv `explanation`, `language`, `code`, `tags`, `difficulty` și `bookmarked` pe card. Nivelurile sunt `easy`, `medium` și `hard`. Exemplele vechi recunoscute după întrebare primesc nivelul din conținut. Alte carduri fără nivel primesc Mediu. Editorul permite schimbarea nivelului.

`web.last` păstrează ID-ul ultimului pachet studiat. `web.runs` păstrează poziția activă, fața, filtrele, timpul și pașii fiecărei sesiuni în curs. La migrare se păstrează ID-urile rămase, fața și numărul evaluărilor anterioare. `web.records` reține pașii și durata sesiunilor închise. Motorul validează apartenența cardului la pachet și reconstruiește scadențele istorice. La reexportul nativ, extensiile web se pierd. Pentru o copie completă folosește exportul din Bibliotecă.
