# STACKLAB · Arhitectura actuală

Motorul C++20 se compilează de două ori. Executabilul nativ și aplicația web folosesc același cod sursă, dar au instanțe și colecții independente. Aplicația funcționează local, fără un server de date.

```mermaid
flowchart TD
    UI[React și terminal] <--> Model[Model TypeScript]
    Samples[Pachete demonstrative] --> Model
    Model <--> Store[Adaptor de stocare]
    Store <--> DB[(IndexedDB)]
    Store <--> Journal[Jurnal sessionStorage]
    Model <--> Adapter[Adaptor TypeScript]
    Adapter <-->|JSON| Bind[Embind în WebAssembly]
    Bind --> Engine[Motor C++20]
    CLI[Consolă nativă] --> Engine
    CLI <--> File[Fișier JSON]
```

## Responsabilități

| Componentă | Responsabilitate |
| --- | --- |
| [src/core](../src/core) | `Engine` deține pachetele și cardurile, validează ID-urile și gestionează o sesiune activă. `ReviewScheduler` calculează intervalele. Persistența JSON v1 reconstituie starea din istoric. |
| [src/cli](../src/cli) | Interpretează meniul, apelează direct motorul și scrie colecția într-un fișier temporar înainte de redenumire. |
| [src/bindings](../src/bindings) | Expune prin Embind operațiile motorului și construiește răspunsurile JSON. |
| [web/src/services](../web/src/services) | Adaptorul încarcă modulul, tipizează apelurile și eliberează obiectul nativ. Modelul `Lab` păstrează metadatele web și sesiunile întrerupte. |
| [web/src/features](../web/src/features) | Observator, bibliotecă, studiu, editor și terminal. [Componentele comune](../web/src/components) includ fețele cardului folosite în editor și studiu. |
| [web/src/storage](../web/src/storage) | Serializează scrierile în IndexedDB prin `idb`. Verifică revizia în tranzacția de scriere și gestionează jurnalul temporar. |
| [content](../content) | Definește pachetele demonstrative de fundamente, STL și algoritmi. Ordinea de inițializare este stabilită în [samples.ts](../content/samples.ts). |
| [tests](../tests) | `cpp/` acoperă motorul, `integration/` verifică executabilul și furnizează exemplul v1 comun, iar `e2e/` exercită aplicația cu Playwright. |

## Traseul unei evaluări

1. În [studiu](../web/src/features/study/study.tsx), utilizatorul dezvăluie răspunsul. Comanda `reveal` permite autoevaluarea. Afișarea răspunsului nu adaugă o evaluare.
2. La apăsarea tastei **3**, modelul trimite `rate` cu valoarea `Good` și timpul în secunde UTC. [Adaptorul](../web/src/services/engine.ts) serializează cererea conform [contractului](wasm.md).
3. C++ verifică sesiunea, actualizează istoricul, calculează scadența și întoarce `nextDue`. Interfața afișează timpul local și actualizează sesiunea pachetului.
4. Modelul combină exportul motorului cu explicațiile, codul, etichetele și sesiunile. Jurnalul din `sessionStorage` permite recuperarea unei scrieri întrerupte la reîncărcare. Confirmarea tranzacției în IndexedDB permite eliminarea intrării corespunzătoare.
5. Dacă altă filă a modificat colecția între timp, scrierea este refuzată. Utilizatorul poate exporta copia locală înainte de reîncărcare.

La import, modelul păstrează o copie a stării motorului pentru restaurare dacă validarea metadatelor eșuează. O resalvare prin CLI pierde extensiile web. Păstrează separat exportul original.

## Compilare și distribuție

[CMake](../CMakeLists.txt) construiește biblioteca `stacklab_core`. Pentru browser, Emscripten generează `stacklab.mjs` și `stacklab.wasm` în `build/wasm/module/`. [Vite](../vite.config.mts) servește aceste resurse la rădăcina site-ului și le copiază în `build/site/`. Paginile `web/index.html` și `web/demo.html` încarcă punctele de intrare din `web/src/`. Prototipul din [legacy](../legacy) se compilează separat.

## Direcție planificată

Conținutul viitor va descrie și exerciții verificabile. Motorul de progres va separa rezultatele demonstrate de autoevaluările folosite la repetare. Vizualizările hardware, simulările și lumea procedurală vor consuma aceste date în etapele din [plan](PLAN_DE_DEZVOLTARE.md). Se vor adăuga directoare numai odată cu implementările lor.
