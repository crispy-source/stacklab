# STACKLAB · 3.0C.2B.1

Cele 11 configurații din [pilot](INTERACTIVE_LEARNING_3.0C.2B.md) păstrează registrul, încărcarea la cerere, recorderul și controllerul. Referința vizuală a fost copia furnizată în `/tmp/ui-reference.html`. Familia vine din tema exercițiului.

- Vectorul are poziții fixe și valori cu identitatea inițială. La căutare, st și dr indică granițele intervalului semi-deschis. Banda dispare când intervalul devine gol.
- Arborele folosește topologia completă pentru poziții. ID-ul apelului identifică și cadrul de stivă. Nodurile viitoare sunt ascunse, iar muchiile se desenează progresiv.
- BFS are acum 51 de pași. Testează toate cele 36 de poziții ale matricei, inclusiv 12 intrări nenule. Coada ocupă c[st…dr], cu st = 1 și dr = 0 inițial. Ordinea rămâne 123546. DFS păstrează listele de adiacență.
- Inspectorul separă contorul exact de modelul asimptotic. Pentru n = 8, traseul armonic numără 20 de vizite. Graficul de referință are valoarea 24 la n = 8.
- Space comută redarea, săgețile schimbă pasul, Home resetează și Escape închide. Sliderul și selectorul păstrează comenzile native. Tranzițiile de 180–450 ms urmăresc viteza și se dezactivează la mișcare redusă.

## Capturi

| Exercițiu | Chromium desktop | Chromium mobil | Firefox desktop | Firefox mobil |
|---|---|---|---|---|
| ubb-insertie | [1440](screenshots/3.0C.2B.1-Vector1440.png) | [390](screenshots/3.0C.2B.1-Vector390.png) | [1440](screenshots/3.0C.2B.1-ff-ubb-insertie1440.png) | [390](screenshots/3.0C.2B.1-ff-ubb-insertie390.png) |
| fib-apeluri | [1440](screenshots/3.0C.2B.1-Tree1440.png) | [390](screenshots/3.0C.2B.1-Tree390.png) | [1440](screenshots/3.0C.2B.1-ff-fib-apeluri1440.png) | [390](screenshots/3.0C.2B.1-ff-fib-apeluri390.png) |
| adm-bfs | [1440](screenshots/3.0C.2B.1-Graph1440.png) | [390](screenshots/3.0C.2B.1-Graph390.png) | [1440](screenshots/3.0C.2B.1-ff-adm-bfs1440.png) | [390](screenshots/3.0C.2B.1-ff-adm-bfs390.png) |
| adm-armonic | [1440](screenshots/3.0C.2B.1-Inspector1440.png) | [390](screenshots/3.0C.2B.1-Inspector390.png) | [1440](screenshots/3.0C.2B.1-ff-adm-armonic1440.png) | [390](screenshots/3.0C.2B.1-ff-adm-armonic390.png) |

## Verificări

Build TypeScript și Vite reușit. Cele 34 de teste din interactive.spec, assessment.spec și study.spec au trecut în Chromium. După corectarea scalei verticale am repetat testul adm-armonic cu o aserțiune pentru gradațiile 0, 32 și 64. Testele acoperă identitatea DOM, traseele, rezultatele, navigarea rapidă, tastatura, pauza, viteza, salturile, mișcarea redusă, sesiunea și încărcarea la cerere. Axe a raportat zero încălcări în cele opt stări auditate.

Toate cele 11 fragmente au trecut verificarea sintactică prin g++ -std=c++98 -pedantic-errors -fsyntax-only cu declarații auxiliare. Rezultatele se verifică prin trasee. Fragmentele presupun datele și funcțiile auxiliare ale exercițiului.

## Dimensiuni

| Resursă | kB | kB gzip |
|---|---:|---:|
| index JS | 582,16 | 193,33 |
| index CSS | 51,55 | 13,18 |
| trace JS | 5,47 | 2,52 |
| trace CSS | 12,74 | 3,71 |
| VectorView | 4,57 | 2,38 |
| TreeView | 7,49 | 3,73 |
| GraphView | 5,11 | 2,73 |
| InspectorView | 4,36 | 2,35 |

Prima deschidere adaugă 8,58–9,96 kB gzip pentru resursele comune și familia selectată. Avertismentul Vite despre index JS peste 500 kB rămâne.

În Firefox headless, prin WebDriver BiDi, am verificat deschiderea, saltul la un pas, redimensionarea și închiderea pentru toate cele 11 configurații. La redeschidere, Firefox putea citi o durată CSS încă indisponibilă înaintea afișării dialogului. Am corectat inițializarea și am repetat consecutiv toate cele trei exerciții Inspector. Suita Playwright și auditul axe au rulat în Chromium.

## Performanță

În Chromium headless, testul Fibonacci a emis 44 de comenzi înainte și 44 înapoi cu requestAnimationFrame, verificând poziția după fiecare comandă. În rularea finală cu cele 9 teste interactive trecute am măsurat următoarele intervale între callbackuri.

| Rezoluție | Mediană | P95 | Maxim |
|---|---:|---:|---:|
| 1440 × 900 | 16,7 ms | 16,7 ms | 16,8 ms |
| 390 × 844 | 16,7 ms | 16,7 ms | 16,8 ms |

Valorile depind de încărcarea sistemului. Testul nu măsoară latența până la afișarea pixelilor. Nu am testat dispozitive mobile fizice sau cititoare de ecran.
