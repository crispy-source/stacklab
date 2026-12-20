# STACKLAB · Starea proiectului după etapa 2

**Learn it. See it. Remember it.**

Punctul de plecare este commitul `8405497` din [flashcards.cpp](https://github.com/crispy-source/flashcards.cpp). Dezvoltarea locală se află pe `dev/stacklab-foundation`. [main.cpp](../main.cpp) păstrează programul inițial pentru comparație. CMake construiește aplicația nouă.

## Arhitectura curentă

```text
cli/main.cpp ───────────────────────────┐
                                        ├── stacklab_core (C++20)
web/app.tsx → web/model.ts              │      ├── core/engine.cpp
        │       → web/engine.ts → Embind ┘      └── core/persistence.cpp
        └── web/storage.ts → IndexedDB
```

[Motorul](../core/engine.hpp) deține cardurile, validează ID-urile și calculează scadențele. CLI-ul îl apelează direct. [Interfața WebAssembly](../bindings/wasm.cpp) și [adaptorul TypeScript](../web/engine.ts) schimbă mesaje JSON. [Contractul](wasm.md) descrie operațiile și compatibilitatea cu CLI-ul.

[Aplicația React](../web/app.tsx) folosește un [model comun](../web/model.ts). C++ ține o sesiune activă, iar modelul reține câte o sesiune întreruptă per pachet. La reluare trimite motorului ordinea rămasă, inclusiv poziția curentă și starea răspunsului. Previzualizările intervalelor se calculează în C++.

## Ecrane și utilizare

Vezi [capturile la cinci rezoluții](screenshots/README.md).

- **Observator** deschide ultima sesiune prin „Continuă sesiunea”. Săgețile schimbă pachetul. Clicul pe stiva SVG deschide lista cardurilor. Indicatorul zilnic însumează cardurile noi și cele scadente acum. „Învățate” indică aici cardurile deja evaluate cu o scadență viitoare, inclusiv intervalul de zece minute după „Din nou”. Graficul folosește ultimele șapte zile calendaristice locale.
- **Bibliotecă** permite crearea, editarea, căutarea, sortarea și filtrarea după etichete și stare. Ștergerea unui pachet cere confirmare. Cele [32 de carduri](../web/samples.ts) din patru pachete demonstrative se pot elimina individual sau în bloc. Eliminarea include modificările făcute în acele pachete.
- **Studiu** selectează cardurile noi și scadente, iar pentru un pachet fără scadențe permite repetarea liberă. Atinge cardul sau apasă Spațiu, apoi folosește 1–4 pentru Din nou, Greu, Bine sau Ușor. Esc întrerupe sesiunea. Rezumatul arată evaluările și următoarea scadență a ultimului card. Regulile din [ghid](ghid.md) sunt didactice, fără validare științifică.
- **Editor** include explicații, etichete, cod cu evidențiere pentru șase limbaje și previzualizarea ambelor fețe. Editarea păstrează ID-ul și istoricul. Doar modificările confirmate cu Salvează sunt persistente.
- **Terminal** acceptă `help`, `deck list`, `deck create Titlu`, `card add 1 Întrebare | Răspuns`, `card list 1`, `study start 1`, `stats` și `clear`. Înlocuiește 1 cu ID-ul pachetului. Comenzile sunt interpretate local prin reguli explicite. Nu există acces la shell sau execuție de cod introdus.
- Ctrl K sau ⌘ K deschide căutarea globală. Semnul întrebării din antet explică comenzile rapide. Interfața respectă preferința pentru mișcare redusă și livrează local fonturile Space Grotesk, Inter și IBM Plex Mono.

## Date și compatibilitate

[Adaptorul IndexedDB](../web/storage.ts) scrie colecția în baza `stacklab`, magazinul `collection`, cheia `current`. Salvările sunt serializate. O revizie verificată în tranzacția de scriere previne suprascrierea accidentală din altă filă. În caz de conflict, folosește exportul de recuperare înainte de reîncărcare. Un jurnal temporar în `sessionStorage` permite recuperarea la reîncărcarea imediată, în limita cotei browserului.

Lipsa unei colecții declanșează inițializarea cu exemple și, dacă există la aceeași origine, importul salvării `stacklab.example.v1` din pagina veche. O colecție golită manual rămâne goală. Pagina veche este disponibilă separat la `/demo.html`. După migrare cele două aplicații nu sincronizează datele.

Exportul web adaugă metadate documentului v1. CLI-ul poate citi întrebările, răspunsurile și istoricul. O resalvare în CLI elimină extensiile web, inclusiv codul, etichetele și sesiunile. Păstrează un export web separat. Importul din Bibliotecă înlocuiește colecția după confirmare și validare, cu o limită de 8 MiB per fișier.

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
g++ -std=c++20 main.cpp -o build/native/original
./build/native/original
```

### WebAssembly, React și Vite

Pe lângă dependențele native, sunt necesare Git, Python 3, Node.js 22.12+ cu npm și Emscripten. Pentru un mediu nou, instalează SDK-ul local o singură dată. În spațiul de lucru actual este deja instalat în `.tools/emsdk`.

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

Deschide [aplicația locală](http://127.0.0.1:8174/). Dintr-un terminal deschis în directorul personal al acestui mediu intră întâi cu `cd ~/Projects/web/stacklab`. Pentru modificările React și CSS, Vite actualizează interfața. După modificări C++ rulează din nou `npm run wasm` și reîncarcă pagina.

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

## Verificări efectuate

- 11/11 teste CTest trecute nativ și cu ASan, LeakSanitizer și UBSan. Testul nou verifică restaurarea ordinii, ID-urile străine sau duplicate și ștergerea unui pachet activ.
- 17/17 teste Playwright în Chromium. Sunt acoperite pagina inițială, integrarea WASM, persistența, gestionarea pachetelor și cardurilor, migrarea, fișierele invalide, conflictul între file, comenzile terminalului, atingerea simulată, tastatura și protecția la evaluări duble.
- Capturi generate în `build/captures/` la 390 × 844, 768 × 1024, 1366 × 768, 1440 × 900 și 1920 × 1080. Au fost inspectate vizual toate ecranele principale. Testul verifică depășirea lățimii și erorile de rețea și consolă. Axe-core a verificat opt stări la 1440 px cu regulile automate WCAG 2.0 și 2.1 A/AA, fără încălcări raportate.

## Limite și etapa următoare

- Verificările automate nu acoperă toate criteriile de accesibilitate. Rămân de verificat cititoarele de ecran, dispozitivele fizice, Firefox și WebKit.
- Datele sunt locale, fără cont sau sincronizare. Ștergerea datelor site-ului poate elimina colecția. Exportă periodic copii.
- Salvarea rescrie documentul complet. Pentru colecții ample, măsoară latența și evaluează scrierile incrementale. Importurile nu au limite separate de adâncime sau număr de evenimente. Limita la import poate împiedica reimportul unui export mai mare de 8 MiB.
- O etapă viitoare poate include migrarea metadatelor în formatul comun cu CLI-ul, decizii explicite la conflicte între file și restaurarea ciornelor din editor.
