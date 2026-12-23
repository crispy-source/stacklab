# STACKLAB · 3.0C.2B · Interactive Learning

Pe [serverul local](http://127.0.0.1:8174/), deschide Studiu, alege de exemplu Admitere · Informatică și tema Căutare. La întrebarea despre inserarea lui 6, trimite un răspuns propriu. Pe verso, după explicație și cod, apasă **Explorează vizual**. Poți explora după o încercare corectă sau greșită. Escape sau butonul de închidere readuce focusul pe acțiune.

## Selecție și rezultate

Selecția pornește din [raportul 3.0C.2A](INTERACTIVE_LEARNING_3.0C.2A.md) și [inventarul existent](INVENTAR_3.0C.2A.md). Toate cele 11 exerciții sunt A, versiunea 1. Am ales mecanisme distincte în fiecare familie. Datele numerice pentru enunțurile generale sunt exemple marcate în panou.

| Familie | ID | Pași | Ce verifică elevul |
|---|---|---:|---|
| Vector | `ubb-insertie` | 8 | Intervalul [st, dr) exclude dr. Mijloacele 2, 4, 3 duc la inserarea pe 3, fără acces la a[5]. |
| Vector | `adm-inversiuni` | 13 | Sortarea prin comparații adiacente elimină câte o inversiune pe schimb. Minimul este 4. |
| Vector | `adm-fereastra` | 8 | Actualizarea sumei fără recalcularea porțiunii comune. Sumele sunt 6, 9, 11, 9. |
| Arbore | `fib-apeluri` | 45 | Pentru n = 5, F(5) = 5, dar sunt 15 intrări și 8 frunze. Numărul de apeluri este 2Fₙ₊₁ − 1. |
| Arbore | `bac-parole` | 37 | Căutarea lexicografică marchează și respingerile fără apel. După acb se revine până la rădăcină și se obține bab. |
| Arbore | `adm-permutari` | 9 | Prefixele 1 și 21 preced ținta. Rangul este 1 + 4! + 3! = 31. Blocurile înlocuiesc stiva în acest calcul combinatoric. |
| Graf | `adm-bfs` | 27 | Marcarea la inserare previne duplicarea. Ordinea de extragere este 123546. |
| Graf | `dfs-componente` | 22 | Exemplu cu triunghi, pereche și izolat. Șase teste externe și opt intrări în liste ilustrează Θ(n + m). |
| Inspector | `cursor-comun` | 10 | La n = 4, j crește de patru ori. O singură vizită pe rând explică Θ(n). |
| Inspector | `ubb-putere` | 14 | Invariantul r × bᵉ = 8192 se păstrează în ambele ramuri. Sunt 6 înmulțiri. |
| Inspector | `adm-armonic` | 30 | Pentru n = 8 sunt 20 de vizite. Grila arată suma exactă, iar graficul ilustrează funcția de referință n log₂ n. |

## Capturi

| Simulator | Chromium 1440 × 900 | Chromium 390 × 844 | Firefox 1440 × 900 | Firefox 390 × 844 |
|---|---|---|---|---|
| ubb-insertie | [1440 px](screenshots/3.0C.2B-Vector1440.png) | [390 px](screenshots/3.0C.2B-Vector390.png) | [1440 px](screenshots/3.0C.2B-ff-ubb-insertie1440.png) | [390 px](screenshots/3.0C.2B-ff-ubb-insertie390.png) |
| fib-apeluri | [1440 px](screenshots/3.0C.2B-Tree1440.png) | [390 px](screenshots/3.0C.2B-Tree390.png) | [1440 px](screenshots/3.0C.2B-ff-fib-apeluri1440.png) | [390 px](screenshots/3.0C.2B-ff-fib-apeluri390.png) |
| adm-bfs | [1440 px](screenshots/3.0C.2B-Graph1440.png) | [390 px](screenshots/3.0C.2B-Graph390.png) | [1440 px](screenshots/3.0C.2B-ff-adm-bfs1440.png) | [390 px](screenshots/3.0C.2B-ff-adm-bfs390.png) |
| adm-armonic | [1440 px](screenshots/3.0C.2B-Inspector1440.png) | [390 px](screenshots/3.0C.2B-Inspector390.png) | [1440 px](screenshots/3.0C.2B-ff-adm-armonic1440.png) | [390 px](screenshots/3.0C.2B-ff-adm-armonic390.png) |

## Arhitectură și fișiere

În [web/src/features/interactive](../web/src/features/interactive/) sunt trei straturi.

1. **Trasee.** `trace.ts` creează un recorder tipizat. `vector.ts`, `tree.ts`, `graph.ts` și `inspect.ts` generează starea completă, motivul în română și indicele instrucțiunii. Fiecare adăugare copiază profund și îngheață datele. Un rezultat incompatibil cu cheia canonică, o intrare nevalidă sau o depășire anulează seria. Instrucțiunile sunt fragmente și reguli explicative scrise pentru exercițiu. Niciun text C++ nu este executat.
2. **Redare.** `playback.ts` gestionează poziția și un singur temporizator. Selectarea unui pas, resetarea și navigarea manuală opresc redarea. Vitezele sunt 0,5×, 1×, 1,5× și 2×, cu 1,6 s la 1×. Ultimul pas și ascunderea documentului opresc automat redarea. Închiderea demontează controllerul. Actualizările relative folosesc poziția precedentă chiar și pentru comenzi în același lot React.
3. **Prezentare.** `Panel.tsx` și `panel.css` sincronizează explicația, instrucțiunea și controalele. `VectorView.tsx` păstrează celulele fixe și mută indicatorii. `TreeView.tsx` calculează coordonatele din topologia completă și afișează numai ramurile vizitate. `CallStack.tsx` primește doar cadre și adâncime, cu identitate, parametri și retur. `GraphView.tsx` folosește poziții fixe, ordinea crescătoare a vecinilor, marcaje textuale, coadă sau stivă. `InspectorView.tsx` afișează modificările, grila și barele de referință. Pe mobil, Cod + extinde lista de instrucțiuni. Arborele se poate derula local.

**Integrare.** [faces.tsx](../web/src/components/faces.tsx) verifică fața și evaluarea independentă. `Explore.tsx` verifică registrul, versiunea, enunțul, răspunsul, codul, explicația și limba. Simulatoarele folosesc un dialog modal cu portal, încărcare la cerere și mesaj de eroare. [artifact.css](../web/src/features/study/artifact.css) conține stilurile acțiunii și ale dialogului inițial. Explorarea nu apelează API-uri de notare sau salvare. Nicio schimbare în motorul nativ/WASM, catalog, progresie, WebP sau dependențe.

**Limite.** Maximum 2.048 de pași și 4 MiB de date serializate UTF-8 per traseu, inclusiv instrucțiuni și răspuns. Măsurarea incrementală este conservatoare. Maximul observat în pilot a fost de 35.510 octeți pentru Fibonacci. Alocările interne JS, copiile temporare, DOM și SVG nu sunt incluse în această limită. Căutarea acceptă până la 12 valori ordonate, Fibonacci n între 0 și 7, arborele până la 64 de noduri, grilele n între 1 și 10. Grafurile au șase noduri și muchii simple neorientate. Configurațiile publice folosesc numai datele pilotului.

## Cum se conectează un exercițiu

1. Confirmă ID-ul și versiunea din `content/samples.ts`, enunțul, cheia, indexarea și cazul de oprire. Păstrează datele fixe din problemă. Marchează explicit orice instanțiere a unui enunț general.
2. În modulul familiei adaugă o cheie în `vectors`, `trees`, `graphs` sau `machines`. Funcția primește răspunsul canonic și întoarce un `Trace` al familiei. Modelul existent este `"ubb-insertie": (answer: string) => insertion([2,4,4,8,11],6,answer)`. Pentru reguli noi validează intrarea înainte de bucle, apelează `recorder<State>(title, context, lines)`, apoi `add(line, why, state)` și `finish(result, answer)`. Verifică rezultatul printr-un invariant sau un calcul independent.
3. În `Explore.tsx` adaugă în registru o asociere ca `connect("ubb-insertie", Vector, 1)`, cu cheia, componenta și versiunea potrivite. Tipurile de chei provin din modulele familiilor. Păstrează importurile de tip și încărcarea dinamică. Pentru o reprezentare deja disponibilă nu se modifică panoul, controllerul sau cardul.
4. Adaugă repere independente și cazuri limită în [interactive.spec.ts](../tests/e2e/interactive.spec.ts). Verifică accesul după evaluare, rezultatul, navigarea, tastatura și capturile. Rulează `npm run build` și `npm test -- interactive.spec`. Verifică în rețea că se descarcă doar familia aleasă și resursele comune la prima deschidere.

## Compatibilitatea celor 39 de candidați A

„Direct” înseamnă generator, reprezentare și rezultat de control deja compatibile. „Algoritm” cere alte reguli sau altă agregare, dar păstrează reprezentarea. „Ambele” cere și o extensie vizuală pentru interacțiunea propusă în inventar. Cei 28 rămași sunt doar documentați.

| ID | Suport | Reutilizare sau extensie |
|---|---|---|
| `ubb-insertie` | Direct | Limite semi-deschise și mijloc |
| `adm-inversiuni` | Direct | Schimburi și inversiuni |
| `adm-fereastra` | Direct | Fereastră fixă |
| `ub-balans` | Algoritm | Actualizarea celor două sume înainte și după comparație |
| `vest-comutari` | Ambele | Inversări pe multipli și grilă de 25 de becuri cu istoric |
| `rotire` | Ambele | Copiere în două sensuri, proveniența valorilor și trasee alăturate |
| `erase` | Ambele | Succesorul returnat și compactarea cu dimensiune variabilă |
| `alg-remove` | Ambele | Compactare stabilă, sfârșit logic și sufix nespecificat |
| `pereche-sortata` | Algoritm | Eliminare după suma capetelor unui interval închis |
| `ferestre-negative` | Ambele | Contracție condiționată și interval optim de control în paralel |
| `adm-capacitate` | Ambele | Fezabilitate la 7 și 8 kg, separatoare între curse |
| `fib-apeluri` | Direct | Apeluri, frunze și retururi |
| `bac-parole` | Direct | Prefixe, respingeri și reveniri |
| `adm-permutari` | Direct | Subarbori grupați factorial |
| `revenire` | Algoritm | Emisie după apel și text acumulat în zona contorului |
| `copii-active` | Ambele | Însumarea copiilor simultane și blocuri pe cadre |
| `bac-ordine` | Algoritm | Emisii înainte și după apel |
| `ubb-cifre` | Algoritm | Descompunere zecimală și combinarea retururilor |
| `arbore-apel` | Algoritm | Doi copii identici n−1, bază n≤1 |
| `adm-ramuri` | Algoritm | Topologia Fibonacci se păstrează, retur void și rezultat din frunze |
| `adm-ordine` | Algoritm | Emisie între copii și bază fără afișare |
| `revenire-back` | Ambele | Restaurarea marcajelor și afișarea tabloului comun |
| `fara-vecini` | Algoritm | Prefixe binare valide și numărare inclusiv la rădăcină |
| `merge-exact` | Ambele | Interclasare, două surse, cost pe nivel și total |
| `pivot-extrem` | Ambele | Partiționare stabilă și benzi pentru subintervale |
| `adm-bfs` | Direct | BFS în ordine crescătoare |
| `dfs-componente` | Direct | DFS cu marcaje persistente |
| `bfs` | Ambele | Părinți, distanțe și drum minim evidențiat |
| `vizitat` | Ambele | Marcare întârziată, coadă cu duplicate și graf cu patru etichete A–D |
| `bfs-matrice` | Ambele | Numărarea tuturor coloanelor și matrice sincronizată |
| `frontiera-arbore` | Ambele | Maxim după fiecare operație și grupare pe niveluri pentru 127 de noduri |
| `coada-stive` | Ambele | Transferuri, două stive simultane și contor per element |
| `cursor-comun` | Direct | Cursor păstrat între rânduri |
| `ubb-putere` | Direct | Ramuri par/impar și produs invariant |
| `adm-armonic` | Direct | Multipli și sumă exactă |
| `push-copii` | Ambele | Dublarea capacității și vizualizarea blocurilor mutate |
| `cost-alternant` | Ambele | Două normalizări și serii discrete separate după paritate |
| `cost-lista` | Ambele | Comparații și avansări independente, desenul listei |
| `cpp-alias` | Ambele | Prag prin referință sau copie și legături între nume și valori |

Totalul verificat după ID față de inventar este de 11 exerciții conectate, 9 cu extensie algoritmică și 19 cu extensii algoritmice și vizuale. Încadrarea privește interacțiunile din 3.0C.2A, fără a presupune implementarea celor 28.

## Încărcare și măsurători

Build Vite de producție. Dimensiunile sunt în kB zecimali, înainte și după gzip.

| Resursă | Minificată | gzip |
|---|---:|---:|
| index JS | 582,08 | 193,30 |
| index CSS | 51,55 | 13,18 |
| engine JS | 1,57 | 0,85 |
| trace JS comun, la cerere | 3,61 | 1,68 |
| trace CSS comun, la cerere | 8,22 | 2,66 |
| VectorView JS | 4,35 | 2,31 |
| TreeView JS | 7,16 | 3,57 |
| GraphView JS | 4,42 | 2,32 |
| InspectorView JS | 4,38 | 2,36 |

Registrul inițial conține ID-uri, versiuni și referințe React.lazy. În Chromium, pentru fiecare familie într-un context nou, până la clic nu s-au cerut resursele trace sau View. După clic se încarcă modulul familiei cu generatoarele sale și resursele comune. Prima deschidere adaugă aproximativ 6,65–7,91 kB gzip. Fișierul principal rămâne peste pragul Vite de 500 kB. Nu s-au schimbat catalogul și împărțirea globală a aplicației.

În Chromium headless, testul de performanță execută 44 de comenzi înainte și 44 înapoi pe Fibonacci, câte una la fiecare requestAnimationFrame. Verifică poziția la fiecare cadru. În rularea izolată, după eliminarea estompării fundalului dialogului și reducerea actualizărilor stivei, mediana a fost 16,7 ms, iar percentila 95 a fost 16,8 ms la ambele lățimi. Înainte de optimizare, mediana la 1440 px era 66,7 ms.

| Rezoluție în suita cu trei procese de test | Mediană | P95 | Maxim |
|---|---:|---:|---:|
| 1440 × 900 | 16,7 ms | 16,7 ms | 66,6 ms |
| 390 × 844 | 16,7 ms | 16,8 ms | 16,8 ms |

Valorile reprezintă intervalele între callbackuri, nu latența până la afișarea pixelilor. Încărcarea mașinii influențează rezultatul. Nu au fost măsurate GPU-ul, memoria fizică sau telefoane reale. Nu se garantează o rată de cadre.

## Validare

Toate cele 73 de teste Playwright au trecut cu `npm test -- --workers=3`, inclusiv cele 9 teste ale pilotului.

- TypeScript și Vite prin `npm run build`. Testele din `tests/e2e/interactive.spec.ts` verifică toate cele 11 configurații, cheile canonice, stările înghețate, ambele plafoane, bazele, limitele și cazurile nevalide. Configurarea unei lecții de test din `tests/e2e/assessment.spec.ts` a fost extrasă în `tests/e2e/lesson.ts`.
- Chromium cu Playwright pe build-ul de producție. Navigare rapidă, salt, resetare, viteză, pauză, oprire, document ascuns simulat, închidere în redare, focus, revenire pe verso, egalitatea sesiunii IndexedDB, excluderea încercării asistate inclusiv după reîncărcare și a unui ID neconectat. Fără erori de pagină, erori de consolă sau răspunsuri HTTP de eroare în cele patru fluxuri instrumentate.
- Câte un reprezentant din fiecare familie la 390 × 844 și 1440 × 900, plus redimensionare la 844 × 390. Verificare de overflow, tastatură și mișcare redusă. Axe nu a raportat încălcări în cele opt stări auditate ale dialogului. Nu s-a testat cu cititor de ecran fizic.
- Firefox instalat local, controlat prin WebDriver BiDi, cu profil temporar și lecții de test. Verificare vizuală la ambele dimensiuni, deschidere, salt la pas și închidere. Suita completă și auditul axe au rulat în Chromium.
- [Capturile PNG](screenshots/) cu prefixul 3.0C.2B au fost păstrate pentru ambele browsere.
