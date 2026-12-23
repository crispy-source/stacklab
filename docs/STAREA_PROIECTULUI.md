# STACKLAB · Starea proiectului după etapa 3.0C.3B.2

[Istoricul](ISTORIC.md) descrie prototipul și redenumirea depozitului.

[Catalogul](../content/samples.ts) cuprinde 340 de carduri în șapte pachete (90, 25, 40, 55, 35, 45 și 50). Sunt 334 de exerciții evaluabile (77 ușoare, 146 medii și 111 grele) și 6 recapitulări pentru 33 de concepte. [Revizia 3.0C.1](CURRICULUM_3.0C.1.md) acoperă cele 300 de carduri anterioare, modifică 172 și adaugă 40 în Complexitate și dispatch. Versiunea 6 păstrează selecțiile și dificultatea vizitelor istorice. Pragurile rămân neschimbate.

În pilot au trecut TypeScript, build-ul și cele 73 de teste Playwright, inclusiv migrarea 300 → 340, reluarea sesiunii și păstrarea realizărilor. Vite avertizează că fișierul JavaScript principal depășește 500 kB. Etapa 3.0C.2A documentează [selecția Interactive Learning](INTERACTIVE_LEARNING_3.0C.2A.md) și [inventarul complet](INVENTAR_3.0C.2A.md). [Pilotul 3.0C.2B](INTERACTIVE_LEARNING_3.0C.2B.md) conectează 11 dintre cei 39 de candidați A la patru simulatoare încărcate la cerere. Explorarea este disponibilă pe verso după evaluare independentă, fără evenimente de progres. Etapa 3.0C.3A adaugă cele două trasee pe vectori și cele șapte pe arbori clasificate „Algoritm”. Acoperirea a ajuns atunci la 20/39. Au trecut TypeScript, build-ul, verificarea celor nouă fragmente în C++98 și 40 de teste Playwright pentru simulatoare, studiu, evaluare și progres. [Raportul precedent](CURRICULUM_3.0B.3.md) păstrează istoricul extinderii la 300.

Etapa 3.0C.3B.1 conectează încă zece exerciții prin benzi reutilizabile pentru comparații, compactare, intervale, liste, memorie și stive. Acoperirea a ajuns la 30/39. Au trecut TypeScript, build-ul, cele patru fragmente din carduri în C++98 sau C++11 și 40 de teste Playwright selectate.

Etapa 3.0C.3B.2 încheie lotul A cu **39/39** de identificatori unici în registru, conform inventarului 3.0C.2A. Graph Explorer acoperă drumul minim, marcarea și scanarea matricei. SequenceView afișează becurile, permutările cu stiva de apeluri, interclasarea, pivotul extrem, coada pe niveluri și costul alternant. Au trecut TypeScript, build-ul, verificările C++98 și 48 de teste Playwright distincte, inclusiv reverificarea accesibilității după corectarea focusului pe explicație.

## Evaluare și competențe

- „Verifică răspunsul” salvează o singură evaluare pe poziție și deschide verso-ul cu verdictul, răspunsul și explicația. Pe față poți schimba răspunsul până la confirmare. „Arată soluția cu ajutor” din bara de studiu marchează încercarea drept asistată. Recapitulările și practica asistată nu acordă competențe.
- Pentru fiecare concept contează ultima încercare independentă la fiecare exercițiu. Două exerciții distincte rezolvate corect demonstrează competența. Consolidarea cere trei, inclusiv unul mediu sau greu dacă există, și repetarea cu succes a unuia după cel puțin 24 de ore.
- Jurnalul web păstrează răspunsurile și identificatorii evenimentelor. [Calculul progresului](../web/src/services/knowledge.ts) verifică răspunsurile după versiunea exercițiului și elimină duplicatele dintre sesiuni și arhivă. O greșeală poate coborî nivelul curent, dar pragurile atinse rămân în istoric.

## Cardurile de studiu 3.0A

- Ambele fețe păstrează capitolul, dificultatea, standardul C++ și poziția artefactului. Pe mobil, artefactul apare deasupra conținutului. „Înapoi la întrebare” păstrează răspunsul confirmat. „Revezi soluția” redeschide explicația fără o nouă evaluare.
- Fața arată nivelul de la începutul exercițiului, iar verso-ul pe cel de după evaluare. Jurnalul permite reconstruirea lor la reluare. În lipsa identificatorului vizitei se afișează maximul cunoscut. Sub imagine apare competența actuală. Apasă indicatorul cu cinci segmente pentru explicația pragurilor.
- [Identificatorul conceptului](../content/exercise.ts) stabilește familia CORE, MEMORY, LOGIC sau NEXUS, independent de pachet. Cardurile personale folosesc o carcasă neutră, fără nivel.
- Nivelurile vizuale I–V corespund maximului istoric al stadiilor 0–4 din jurnal. Prima vizită înregistrată duce deja la II. Nivelurile II și IV combină imaginile vecine. O greșeală poate reduce competența curentă, iar artefactul păstrează nivelul atins. Reîncărcarea și întoarcerea cardului nu repetă activarea.
- Verificările în Chromium acoperă cele patru familii și cinci niveluri, întoarcerea, răspunsurile asistate și independente, reluarea, tastatura și mișcarea redusă. [Testele artefactelor](../tests/e2e/artifact.spec.ts) generează capturi în `build/30a/`.

## Ecrane și utilizare

Vezi [capturile etapei 2.4B la cinci rezoluții](screenshots/README.md).

- **Observator** deschide ultima sesiune prin „Continuă sesiunea”. Săgețile schimbă pachetul. Clicul pe stiva SVG deschide lista cardurilor. Observatorul arată cardurile parcurse, rămase și salvate, progresul pe concepte și încercările independente din ultimele șapte zile calendaristice locale.
- **Bibliotecă** permite gestionarea pachetelor și filtrarea după temă, dificultate, format și standard C++. Cele șapte pachete demonstrative se pot elimina individual sau în bloc. Eliminarea include modificările făcute în acele pachete.
- **Studiu** permite alegerea pachetului, a temei, a lungimii și a nivelului inițial. Poți alege 5, 10, 20, o lungime de la 1 la 999 sau studiu continuu. Preferințele se păstrează în browser. Dacă pachetul are o sesiune în curs, „Continuă sesiunea” deschide direct cardul.
- **Cardul de studiu** se întoarce în ambele sensuri prin clic, atingere, Spațiu sau Enter. La exercițiile interactive, Spațiu confirmă răspunsul completat. În câmpul de text, Spațiu inserează un spațiu și Enter confirmă. Poți selecta și copia codul. După răspuns, tastele 1, 2 și 3 aleg următoarea întrebare la nivelul Ușor, Mediu sau Greu. Cardurile nevăzute au prioritate. Un nivel cu un singur card poate repeta imediat întrebarea. Nivelurile fără carduri sunt dezactivate.
- **Bara de studiu** permite revizitarea întrebărilor, salvarea unui card, întoarcerea, pauza, ieșirea și consultarea comenzilor rapide. Pauza și Esc păstrează sesiunea. Ieșirea confirmată o închide. Filtrul „Cu întrebări salvate” din Bibliotecă identifică pachetele relevante.
- **Rezumatul** arată numărul de întrebări parcurse, timpul activ, nivelurile, temele și cardurile salvate. Întoarcerea și avansarea nu modifică istoricul de autoevaluare sau scadențele din motorul C++. Repetarea unei întrebări într-o poziție nouă se numără separat. Revizitarea aceleiași poziții nu se numără din nou.
- **Editor** include nivelul de dificultate, explicații, etichete, cod cu evidențiere pentru șase limbaje și previzualizarea ambelor fețe. Editarea păstrează ID-ul și istoricul. Doar modificările confirmate cu Salvează sunt persistente.
- **Terminal** acceptă `help`, `deck list`, `deck create Titlu`, `card add 1 Întrebare | Răspuns`, `card list 1`, `study start 1`, `stats` și `clear`. Înlocuiește 1 cu ID-ul pachetului. Comenzile sunt interpretate local prin reguli explicite. Nu există acces la shell sau execuție de cod introdus.
- Ctrl K sau ⌘ K deschide căutarea globală. Semnul întrebării din antet explică comenzile rapide. Interfața respectă preferința pentru mișcare redusă și livrează local fonturile Space Grotesk, Inter și IBM Plex Mono.

## Date și compatibilitate

[Adaptorul IndexedDB](../web/src/storage/storage.ts) scrie colecția în baza `stacklab`, magazinul `collection`, cheia `current`. Salvările sunt serializate. O revizie verificată în tranzacția de scriere previne suprascrierea accidentală din altă filă. În caz de conflict, folosește exportul de recuperare înainte de reîncărcare. Un jurnal temporar în `sessionStorage` permite recuperarea la reîncărcarea imediată, în limita cotei browserului.

Lipsa unei colecții declanșează inițializarea cu exemple și, dacă există la aceeași origine, importul salvării `stacklab.example.v1` din pagina veche. O colecție golită manual rămâne goală. Pagina veche este disponibilă separat la `/demo.html`. După migrare cele două aplicații nu sincronizează datele.

Exportul web adaugă metadate documentului v1. CLI-ul poate citi întrebările, răspunsurile și istoricul. O resalvare în CLI elimină extensiile web, inclusiv codul, etichetele, sesiunile și progresul pe concepte. Păstrează un export web separat. Importul din Bibliotecă înlocuiește colecția după confirmare și validare, cu o limită de 8 MiB per fișier.

## Mediu și comenzi

Rulează comenzile din rădăcina depozitului `stacklab/`. Pe Linux au fost folosite GCC 13.3, CMake 3.28.3, nlohmann/json 3.11.3, Emscripten 4.0.20, Node.js 24, React 19, Vite 7, TypeScript 5.9.3 și Playwright 1.61.1. Dependențele web sunt fixate în `package-lock.json`. Nu sunt necesare servicii externe la rulare.

### CLI și CTest

Pe Ubuntu, dacă lipsesc dependențele de sistem, instalează `build-essential cmake nlohmann-json3-dev`. Sunt necesare CMake 3.20+ și C++20. Pentru antete JSON într-un director propriu, adaugă la configurare `-DJSON_INCLUDE_DIR=/cale/include`, unde există `nlohmann/json.hpp`.

```bash
cmake -S . -B build/native -DBUILD_TESTING=ON
cmake --build build/native -j 3
ctest --test-dir build/native --output-on-failure
./build/native/flashcards
```

Opțiunile 1–5 păstrează ordinea meniului original. 6 editează, 7 caută, 8 creează un pachet, 9 selectează un pachet și 10 studiază scadențele. La primul card se creează implicit contextul „General” dacă nu există pachete. În sesiune, Enter dezvăluie răspunsul și `q` oprește sesiunea înainte de dezvăluire.

Fără argument, programul folosește `stacklab.json` în directorul curent. Cu `./build/native/flashcards lectii.json` deschide sau creează altă colecție. Pentru import lucrează pe o copie a documentului v1, fiindcă CLI-ul salvează în același fișier la modificări. Pentru export copiază fișierul salvat. Nu deschide același fișier simultan cu două procese. Scrierea folosește un fișier temporar urmat de redenumire. Dacă un fișier `.tmp` există deja, scrierea este oprită pentru a-l proteja.

Poți compila separat prototipul original cu GCC și libstdc++ pentru comparație.

```bash
g++ -std=c++20 legacy/main.cpp -o build/native/original
./build/native/original
```

### WebAssembly, React și Vite

Pe lângă dependențele native, sunt necesare Git, Python 3, Node.js 22.12+ cu npm și Emscripten. Pentru un mediu nou, instalează SDK-ul local o singură dată.

```bash
git clone --depth 1 https://github.com/emscripten-core/emsdk.git .tools/emsdk
.tools/emsdk/emsdk install 4.0.20
.tools/emsdk/emsdk activate 4.0.20
npm ci
npx --no-install playwright install chromium --only-shell
```

În fiecare terminal nou, activează mediul înainte de configurarea WASM. Păstrează directoare distincte pentru compilatorul nativ și Emscripten. CMake copiază doar antetele nlohmann în directorul de compilare, pentru a evita includerea bibliotecii C native în compilarea WASM.

```bash
source .tools/emsdk/emsdk_env.sh
npm run wasm
npm run dev
```

Deschide [aplicația locală](http://127.0.0.1:8174/). Pentru modificările React și CSS, Vite actualizează interfața. După modificări C++ rulează din nou `npm run wasm` și reîncarcă pagina.

```bash
npm run build
npm test
npm run serve
```

`npm run build` verifică TypeScript și generează `build/site/` folosind și fișierele din `build/wasm/module/`. Playwright pornește automat serverul de previzualizare sau îl reutilizează dacă este deja pornit. `npm run serve` deschide [versiunea compilată](http://127.0.0.1:8175/).

**Portul face parte din origine.** Datele de pe 8173, 8174 și 8175 sunt separate. Pentru migrarea automată de pe vechiul port 8173, oprește întâi serverul vechi și pornește Vite cu `npm run dev -- --port 8173`. Folosește același browser și aceeași adresă de gazdă. Pentru mutarea pe alt port folosește exportul și importul JSON.

### Verificări suplimentare pe Linux cu GCC

```bash
cmake -S . -B build/sanitize -DCMAKE_BUILD_TYPE=Debug \
  -DCMAKE_CXX_FLAGS="-fsanitize=address,undefined -fno-omit-frame-pointer -fno-pie" \
  -DCMAKE_EXE_LINKER_FLAGS=-no-pie
cmake --build build/sanitize -j 3
ctest --test-dir build/sanitize --output-on-failure
```

## Revizia curriculumului 2.5D.2

Am analizat toate cele 141 de carduri. La 88 am revizuit enunțuri, explicații sau variante, iar la alte 8 s-a schimbat doar ordinea variantelor. Nivelurile, identificatorii și legăturile cu cele 33 de concepte au rămas neschimbate.

Migrarea la `web.curriculum: 3` compară exemplele cu [formulările anterioare](../content/revision.ts). Păstrează editările, ștergerile și istoricul. Selecțiile care folosesc variante retrase se evaluează cu cheia originală.

Build TypeScript și Vite reușit. Au trecut 31 de teste selectate, inclusiv migrare, reîncărcare, competențe și cele șase formate în Chromium. După ultimele ajustări au trecut din nou cele 8 teste vizate. GCC a verificat 32 de afișări, 19 completări și exemple de corectare din explicații.

## Verificări pentru 2.5D.1

Build TypeScript și Vite reușit. Au trecut 18 teste distincte în Chromium, inclusiv răspunsuri corecte și greșite în toate cele șase formate, rotație, mișcare redusă, reluarea evaluărilor vechi, prevenirea dublurilor și migrarea la 141 de carduri. Am inspectat ambele fețe la 1366 × 768 și 390 × 844.

## Verificări pentru 2.5B și 2.5C

Build TypeScript și Vite reușit. Au trecut 35/35 teste Playwright, inclusiv integrarea WASM în Chromium, evaluarea, pragurile de competență, migrarea, reluarea și deduplicarea după reimport JSON. GCC a compilat cele 19 completări și a confirmat prin execuție rezultatele celor 32 de exerciții de afișare.

Inițializarea și migrarea integrală din 2.5A produc 141 de carduri. Observatorul numără cardurile din colecția locală. Migrarea la `web.curriculum: 2` adaugă `interval-inchis` și `if-vid` doar când identifică ordinea veche din Fundamente C++ și nu există goluri în ID-uri. Recunoaște șapte formulări anterioare. Cele patru verificări țintite au confirmat inclusiv trecerea de la 139 la 141 pe o copie a exportului, cu sesiunile și istoricul intacte după reîncărcare.

## Verificări efectuate în etapa 2.5A

- Compilare nativă, 11 teste CTest, compilare WebAssembly și build de producție.
- Playwright în Chromium la 390 × 844, 768 × 1024, 1366 × 768, 1440 × 900 și 1920 × 1080. Testele includ întoarceri repetate, selectare și copiere, comenzi rapide, atingere simulată, reducerea mișcării, migrare, filtre și reîncărcare în timpul tranziției.
- În Firefox s-au verificat separat ambele fețe, avansarea și păstrarea marcajului la reluare.

## Verificări efectuate în etapa 2.4B

- Compilare nativă, WebAssembly, TypeScript și Vite dintr-o copie curată a surselor. Cele patru pachete demonstrative păstrează aceleași carduri în aceeași ordine. Prototipul din `legacy/` are același conținut ca înaintea mutării.
- Verificare vizuală în Chromium la 390 și 1440 px, inclusiv persistența după o sesiune de opt evaluări.

- 11/11 teste CTest trecute nativ și cu ASan, LeakSanitizer și UBSan. Suita verifică restaurarea ordinii, ID-urile străine sau duplicate și ștergerea unui pachet activ.
- 17/17 teste Playwright în Chromium. Sunt acoperite pagina inițială, integrarea WASM, persistența, gestionarea pachetelor și cardurilor, migrarea, fișierele invalide, conflictul între file, comenzile terminalului, atingerea simulată, tastatura și protecția la evaluări duble.
- Capturi generate în `build/captures/` la 390 × 844, 768 × 1024, 1366 × 768, 1440 × 900 și 1920 × 1080. Testul verifică depășirea lățimii și erorile de rețea și consolă. Axe-core a verificat opt stări la 1440 px cu regulile automate WCAG 2.0 și 2.1 A/AA, fără încălcări raportate.

## Limite și etapa următoare

- Verificările automate nu acoperă toate criteriile de accesibilitate. Rămân de verificat cititoarele de ecran, dispozitivele fizice, suita completă în Firefox și WebKit.
- Performanța pe Intel UHD rămâne de măsurat pe hardware fizic.
- Datele sunt locale, fără cont sau sincronizare. Ștergerea datelor site-ului poate elimina colecția. Exportă periodic copii.
- Salvarea rescrie documentul complet. Pentru colecții ample, măsoară latența și evaluează scrierile incrementale. Importurile nu au limite separate de adâncime sau număr de evenimente. Limita la import poate împiedica reimportul unui export mai mare de 8 MiB.
- O etapă viitoare poate include migrarea metadatelor în formatul comun cu CLI-ul, decizii explicite la conflicte între file și restaurarea ciornelor din editor.
