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
| [content](../content) | Definește cele șapte pachete, exercițiile, conceptele și sursele adaptărilor. Ordinea de inițializare este stabilită în [samples.ts](../content/samples.ts). |
| [tests](../tests) | `cpp/` acoperă motorul, `integration/` verifică executabilul și furnizează exemplul v1 comun, iar `e2e/` exercită aplicația cu Playwright. |

## Traseul unei întrebări

1. [Selecția](../web/src/services/session.ts) filtrează după pachet, temă și nivel. Exclude cardul curent când există alternative, apoi alege aleatoriu dintre cardurile cu cele mai puține apariții în sesiune.
2. [Modelul](../web/src/services/model.ts) restaurează cardul prin `restore`. Pentru răspuns folosește `reveal`, iar pentru întoarcerea pe față restaurează același ID cu `revealed` fals. Autoevaluarea prin `rate` rămâne disponibilă în motorul nativ și în pagina demonstrativă.
3. [Interfața](../web/src/features/study/study.tsx) blochează apăsările duplicate în timpul mișcării. Modelul validează poziția așteptată și marchează o singură dată încheierea ei. Scrierea precedă animația de înlocuire. Un pas reține ID-ul cardului, temele, nivelul și momentele vizualizării, dezvăluirii, revizitării, marcării și încheierii. Câmpul opțional pentru răspunsul trimis și rezultatul obiectiv rămâne necompletat la studiul liber.
4. Modelul combină exportul motorului cu explicațiile, codul, etichetele și sesiunile. Jurnalul din `sessionStorage` permite recuperarea unei scrieri întrerupte la reîncărcare. Confirmarea tranzacției în IndexedDB permite eliminarea intrării corespunzătoare.
5. Dacă altă filă a modificat colecția între timp, scrierea este refuzată. Utilizatorul poate exporta copia locală înainte de reîncărcare.

La import, modelul păstrează o copie a stării motorului pentru restaurare dacă validarea metadatelor eșuează. O resalvare prin CLI pierde extensiile web. Păstrează separat exportul original.

## Compilare și distribuție

[CMake](../CMakeLists.txt) construiește biblioteca `stacklab_core`. Pentru browser, Emscripten generează `stacklab.mjs` și `stacklab.wasm` în `build/wasm/module/`. [Vite](../vite.config.mts) servește aceste resurse la `/` în dezvoltare și le copiază în `build/site/` pentru publicare sub `/stacklab/`. Paginile `web/index.html` și `web/demo.html` încarcă punctele de intrare din `web/src/`. Prototipul din [legacy](../legacy) se compilează separat.

## Evaluare și progres

[Catalogul](../content/samples.ts) identifică fiecare exercițiu prin ID și versiune. [Evaluatorul](../content/exercise.ts) verifică varianta aleasă, valoarea întreagă sau textul exact. [Progresul](../web/src/services/knowledge.ts) se recalculează din evenimentele distincte din `web.runs` și `web.records`. Numai răspunsurile independente contribuie la competențe. Formatul comun v1 și autoevaluările din motorul C++ rămân neschimbate.

## Interactive Learning

După o evaluare independentă, [registrul](../web/src/features/interactive/Explore.tsx) asociază cardul cu o vizualizare pe baza identificatorului, a versiunii și a conținutului. Interfața încarcă modulul la deschiderea simulării. [Trace Engine](../web/src/features/interactive/trace.ts) înregistrează pașii și verifică rezultatul față de cheia exercițiului. [Playback Controller](../web/src/features/interactive/playback.ts) gestionează redarea și navigarea între pași. Explorarea nu adaugă evenimente în jurnalul de progres.
