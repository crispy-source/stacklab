# Din meniul de consolă în browser

Începe cu [analiza sursei](ISTORIC.md), apoi deschide alături [main.cpp](../legacy/main.cpp) și [src/core/engine.hpp](../src/core/engine.hpp). Întrebarea utilă pentru fiecare linie este „ar mai avea sens dacă utilizatorul ar apăsa un buton în loc să tasteze la consolă?”. Regulile comune celor două interfețe aparțin motorului.

| În programul inițial | În STACKLAB |
| --- | --- |
| `Flashcard` cu două șiruri | Aceleași texte, un ID, pachetul, starea și istoricul |
| `colectie` | Instanța `Engine` deținută de aplicație |
| `adaugaCard()` | Interfața obține textele, apoi apelează `addCard` |
| `afisareFlashcarduri()` | `search` găsește ID-uri, `card` oferă date pentru afișare |
| `AlegeRandom()` | `start`, `reveal`, `rate` și opțional `stop` |
| `eliminaCard()` | `remove` primește ID-ul afișat |
| `iesire()` | CLI-ul oprește bucla, iar browserul eliberează instanța |
| `meniu` | O hartă ordonată de etichete și funcții în [CLI](../src/cli/main.cpp) |

## Primul experiment

Încearcă următoarea secvență mental, apoi urmărește-o în [testul sessions](../tests/cpp/engine_tests.cpp).

```cpp
stacklab::Engine e;
auto deck = e.addDeck("STL");
auto id = e.addCard(deck, "Unde inserează push_back?", "La sfârșit.");
e.start(deck, 42, 1000);
auto question = e.card(e.session().current()).question;
auto answer = e.reveal();
auto state = e.rate(stacklab::Rating::Good, 1000);
```

Primul ID al cardului este 2, fiindcă pachetul a primit deja 1. Sesiunea conține numai ID-ul 2. După evaluare, `e.session().done()` devine adevărat și `state.due` este 173800. Căutarea `e.search(deck, "", 173799)` întoarce o listă goală. Cu încă o secundă, rezultatul îl conține pe `id`.

## Proprietate și timp de viață

Un `Engine` deține pachetele, cardurile și o singură sesiune. Fiecare card deține propriile șiruri și propriul vector de evaluări. Pachetul și sesiunea păstrează doar identificatori. Când modifici răspunsul, ambele văd aceeași versiune la următoarea căutare. Nu e nevoie să sincronizezi două copii ale textului.

Metodele `card`, `session`, `decks` și `reveal` oferă referințe constante. Ele împrumută date de la motor. Nu păstra o referință la card după ștergere, înlocuirea colecției ori distrugerea motorului. În exemplu, `auto answer` face o copie. `const auto& answer` ar împrumuta șirul. Un ID poate fi păstrat și căutat din nou în aceeași colecție. La importul altei colecții, același număr poate desemna alt card.

ID-urile pozitive cresc în aceeași serie pentru pachete și carduri. `nextId` salvat împiedică reutilizarea ultimului ID eliminat. Întrebările identice sunt permise. Editarea păstrează istoricul, chiar dacă schimbi substanțial textul. Pentru o întrebare complet diferită, creează un card nou.

## Containere și costuri

Notează cu D numărul de pachete, N numărul total de carduri, n numărul dintr-un pachet și s numărul de carduri rămase în sesiune. Costurile medii de mai jos presupun o distribuție bună a cheilor în tabela de dispersie.

| Alegere | De ce se potrivește | Cost relevant |
| --- | --- | --- |
| `std::map<Id, Deck>` | Iterarea în ordinea ID-urilor face afișarea și exportul previzibile | Căutare și inserare O(log D) |
| `std::map` pentru meniu | Cheile numerice ordonează comenzile. `std::function<void()>` acceptă funcții lambda care capturează aplicația | O(log m) pentru m opțiuni |
| `std::unordered_map<Id, Flashcard>` | Găsește cardul direct din ID. Ordinea se află deja în pachet | Căutare O(1) în medie, O(N) în cazul cel mai nefavorabil |
| `std::vector<Id>` în pachet | Păstrează ordinea inserării și permite parcurgere secvențială | Adăugare O(1) amortizat, eliminare liniară |
| `std::vector<Id>` în sesiune | Se poate amesteca direct. Folosim capătul drept vârf de stivă | Amestecare O(s), `back` și `pop_back` O(1) |
| `std::vector<Review>` | Evenimentele vin cronologic și se recitesc în aceeași ordine | Adăugare O(1) amortizat |
| `std::unordered_set<Id>` la import | Detectează coliziuni inclusiv între carduri și pachete | O(1) în medie per ID, memorie suplimentară O(N + D) |

Ștergerea unui card elimină ID-ul și din pachet și din sesiune, O(log D + n + s) în medie, plus distrugerea datelor cardului. Căutarea în pachet parcurge n ID-uri după găsirea pachetului. Pentru filtrul text se adaugă costul căutării subșirului în fiecare întrebare și răspuns eligibil. Șirurile sunt UTF-8. Potrivirea distinge majusculele și diacriticele, iar `size()` numără octeți.

Salvarea întregii colecții parcurge și istoricul. Deși calcularea scadenței este O(1), scrierea după fiecare evaluare costă proporțional cu dimensiunea documentului în utilizarea obișnuită. Pentru colecții mari, măsoară separat timpul de calcul, serializare și scriere.

## O sesiune și ceasul ei

`start` copiază ID-urile selectate și le amestecă prin `std::shuffle` cu `std::mt19937`. CLI-ul obține o sămânță din `std::random_device`. În teste furnizăm una fixă. Aceeași implementare STL și aceleași intrări reproduc ordinea. Standardul permite implementări diferite pentru shuffle, deci testele portabile verifică și faptul că fiecare ID apare o singură dată.

Fără `dueBy`, sesiunea include toate cardurile din pachet. Cu acest prag, intră cardurile cu `due <= dueBy`. Un card nou are `due = 0`. Adăugările ulterioare intră la sesiunea următoare. Editarea cardului curent ascunde răspunsul din nou. Ștergerea lui trece la următorul. `start` înlocuiește sesiunea precedentă. Evaluările deja înregistrate rămân salvate.

`rate` cere dezvăluirea răspunsului. Ceasul vine de la apelant în secunde Unix UTC. Un moment anterior ultimei evaluări a aceluiași card este respins. O zi durează fix 86 400 de secunde, astfel că ora locală poate varia la schimbarea orei de vară.

### Regula v1 de repetiție spațiată

Acesta este un model didactic propriu, fără validare științifică. Fie d intervalul anterior în zile, inițial 0. Aplică regula de pe rândul ales, limitează intervalul la 365 de zile și adaugă durata la momentul evaluării.

| Evaluare | Următorul interval | Prima evaluare |
| --- | --- | --- |
| Again · Din nou | 10 minute, d revine la 0 | 10 minute |
| Hard · Greu | d + 1 zile | 1 zi |
| Good · Bine | max(2, 2 × d) zile | 2 zile |
| Easy · Ușor | max(4, 3 × d) zile | 4 zile |

După Good urmat de Easy ai 2, apoi 6 zile. După Again ai 600 de secunde până la următoarea scadență. Cardul părăsește sesiunea curentă la fiecare evaluare. Pentru a-l revedea, pornește altă sesiune. La import, motorul recalculează starea din istoric. Dacă schimbi regulile, păstrează semantica v1 pentru salvările existente sau proiectează o migrare.

## Cum ajunge un clic la C++

1. [study.tsx](../web/src/features/study/study.tsx) tratează clicul pe „Bine” sau tasta 3. [model.ts](../web/src/services/model.ts) citește ora și trimite evaluarea `Good`.
2. [engine.ts](../web/src/services/engine.ts) verifică tipurile la compilare și serializează cererea. Modulul `stacklab.mjs`, generat de Emscripten, instanțiază `stacklab.wasm`.
3. Embind copiază șirul în memoria modulului. [wasm.cpp](../src/bindings/wasm.cpp) îl interpretează și cheamă `Engine::rate` din aceeași bibliotecă folosită de CLI.
4. TypeScript primește JSON cu scadența în secunde. Înmulțește cu 1000 pentru `Date`, afișează ora locală și cere exportul pentru [IndexedDB](../web/src/storage/storage.ts). Formula de evaluare se află exclusiv în [engine.cpp](../src/core/engine.cpp).

Vezi [contractul](wasm.md) pentru mesaje și durata de viață. În [testele browserului](../tests/e2e/browser.spec.ts) compară cazul cu un modul funcțional cu cel în care descărcarea lui este blocată.

## Exerciții de continuare

1. Repară numerotarea într-o copie temporară a sursei inițiale. Prezice rezultatul pentru 0, 1, 2 și 3 înainte de rulare.
2. Adaugă filtrul „niciodată studiat”. Scrie întâi un test care deosebește un card nou de unul evaluat cu Again. Ambele au zero zile.
3. Adaugă o comandă CLI care listează următoarele trei scadențe. La egalitate, sortează după ID. Poți evita modificarea ordinii din pachet?
4. Implementează mutarea unui card între pachete fără a-i schimba ID-ul și istoricul. Decide ce se întâmplă dacă ID-ul figurează în sesiunea activă și testează decizia.
5. Propune o versiune v2 cu etichete. Păstrează [fișierul v1](../tests/integration/v1.json) și verifică dacă atât executabilul cât și browserul îl pot importa.
