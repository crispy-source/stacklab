# SPEC: STACKLAB Atlas, stabilizare și MEMORY interactiv

Specificație obligatorie, numai pentru citire. `SPEC-ATLAS-V2.2.md` și `SPEC.md` rămân valabile unde acest
document nu spune altceva. Activarea rămâne prin `?atlas`; fără parametru, aplicația este neschimbată.

Scop: MEMORY devine un instrument prin care utilizatorul înțelege mai bine C++ tocmai pentru că manipulează
artefactul. Direcția artistică este aprobată: nu se reia și nu se generează imagini.

## 0. Reguli generale

- Fără dependențe noi, WebGL sau Three.js. Numai CSS, SVG, WebP, Web Audio.
- Testele existente sunt contractul: selectorii (`.atlas-label`, `[data-zone]`, `[data-anchor]`, `.atlas-switch`,
  `.atlas-legend`, `.atlas-row`, `.atlas-square`, `.part-<id> .atlas-cut`, `.atlas-slope`, `.atlas-tail`,
  `.atlas-dot`, `.atlas-lab`, `.atlas-back`), numele accesibile, focusul și cele 24 de tranziții rămân. Testele nu se
  slăbesc și nu se șterg. Un test poate fi extins.
- Română naturală, cu diacritice, exactă din punct de vedere C++. Fără benchmarkuri, progres sau rezultate inventate.
- Fără aspect de dashboard SaaS: fără grile de carduri, pastile (pill), badge-uri sau strălucire pe fiecare element.
- Text de cel puțin 12 px, contrast WCAG AA, ținte de atingere de cel puțin 44 px pe mobil, comenzi din tastatură.
- Tranzițiile pornesc din starea vizuală curentă; clicurile rapide converg spre ultima selecție. Fără salturi elastice.
- În repaus nu rulează bucle JavaScript. La pagină ascunsă, mișcare oprită (`quiet`) sau `prefers-reduced-motion`,
  nu există parallax și animații; starea finală apare direct.
- Resursele (ascultători, observatori, cronometre, context audio) se eliberează la demontare.
- Comentarii scurte, în română, ca în codul existent. Fără alte pagini redesenate și fără modificări în antet sau
  în bara de navigare a aplicației.

## 1. Imagini

- Sursele aprobate `web/src/assets/atlas/<familie>.png` nu se modifică și nu se mai livrează în aplicație.
- Aplicația folosește `web/src/assets/atlas/alpha/<familie>.webp`: aceeași pânză 1254 × 1254, transparentă; peste
  negru este identică cu sursa (cel mult 2/255).
- `web/src/assets/atlas/layers/{vector,deque,map}.webp`, când există, înlocuiesc decupajele MEMORY. Ordinea de jos în
  sus: map, deque, vector. În repaus, suprapuse, dau ilustrația originală.
- Cu transparență reală nu mai sunt necesare `mix-blend-mode: screen` sau `lighten` pe artefact.
- Se încarcă numai familia deschisă.

## 2. Scena și structura (din varianta A)

- Desktop (peste 900 px): cuprinsul în stânga, artefactul dominant, legenda ca bandă de date la baza scenei, despărțită
  printr-o linie de 1 px. În inspecție, panoul educațional stă **în dreapta** (circa 380 px, 340 px la 1280).
- În inspecție, cuprinsul nu dispare: devine o bandă îngustă în stânga (circa 132 px) cu toate pachetele. Fiecare rând
  are nume vizibil, nu numai număr: pentru cele patru capitole, miniatura familiei
  (`/assets/families/<familie>-t3.webp`, din `web/public`), numele familiei în culoarea ei și titlul scurt; pentru
  celelalte, titlul. Numele accesibil este titlul complet. Rândul activ este evident.
- Alegerea altui pachet din bandă păstrează inspecția: se deschide prima lui componentă. Un pachet fără artefact revine
  la vederea generală. Aceeași posibilitate există pe mobil, prin lista pliabilă de pachete, fără revenire.
- Căutarea, filtrele și administrarea rămân în vederea generală, nu și în banda îngustă.
- Fundalul scenei: gradient radial de la nuanța familiei (CORE `#161c0e`, MEMORY `#0a2224`, LOGIC `#24160b`, NEXUS
  `#181131`) în spatele obiectului, spre `--bg` la margini. Aproape negru, fără dreptunghi vizibil în jurul imaginii.
- Accentul familiei marchează selecția. Acțiunea principală este un buton neutru deschis (`#e9ecea`, text `#15181a`).
- Controlul mișcării: buton discret cu pictogramă, lângă scenă, cu numele accesibile existente („Oprește mișcarea”,
  „Pornește mișcarea”, „Mișcare redusă de sistem”). Pe mobil stă în colțul scenei, 44 × 44 px, fără rând propriu.
  Lângă el va sta controlul sunetului.
- Fără informație repetată: familia, componenta și piesa apar o singură dată în antetul inspectorului.

## 3. Geometrie, etichete, zoom

- `camera.z` în inspecție: MEMORY și LOGIC 1,18–1,24, NEXUS 1,10–1,18, CORE ca acum. Celelalte două componente rămân
  vizibile și selectabile.
- Eticheta stă la înălțimea ancorei proiectate, cu cel puțin 56 px între etichete și fără să iasă din scenă. Rezolvarea
  este o funcție pură, testabilă. Poziția ei are aceeași tranziție ca linia (proprietăți înregistrate), deci linia,
  ancora și eticheta rămân împreună și la întreruperi.
- În toate cele 4 vederi generale și 12 inspecții, la 1440 × 900, 1280 × 800 și 390 × 844: cele trei ancore sunt
  întregi în scenă, nicio etichetă nu acoperă o ancoră sau altă etichetă, nicio etichetă nu iese din scenă.
- Textul mic al etichetelor explică, nu descrie poziția:
  - tipuri „ce valori încap și ce poți face cu ele”; clase „aceeași descriere, obiecte independente”; referințe „alt nume
    pentru același obiect”;
  - vector „elementele stau unul după altul”; deque „adaugi și scoți la ambele capete”; map „fiecare cheie are o valoare”;
  - iteratori „o poziție într-un container”; căutare „renunți mereu la o jumătate”; sortare „valorile, în ordinea cerută”;
  - O(1) „Timp constant”; O(n) „Creștere liniară”; O(n²) „Creștere pătratică”.
- „Galaxia de sus/centrală/de jos” dispar din interfață. Textele explicative ale NEXUS rămân scurte și corecte: O(1) nu
  înseamnă „rapid”, ci un număr de pași mărginit, independent de n.
- Etichetele inactive din inspecție pot ascunde textul mic dacă nu încape.

## 4. Mișcarea MEMORY

- Trei straturi independente. La selecție, deplasările verticale în unitățile ilustrației sunt mărginite: vector între −44
  și 0, deque între −14 și 14, map între 0 și 44. Stratul ales avansează subtil (scală de cel mult 1,04), celelalte se
  depărtează de el. Depășirea limitelor ar arăta zone care nu există în ilustrație.
- Parallax la cursor: mai mult pentru stratul de sus (cel mult 9 unități pe x și 5 pe y), mai puțin pentru cel de jos.
  Valoarea urmărește lin cursorul, printr-un singur `requestAnimationFrame` care se oprește când ajunge la țintă. Numai
  pentru `pointer: fine`. La ieșirea cursorului revine la zero.
- Decupajele, contururile, ancorele, liniile și demonstrațiile folosesc aceleași valori. Zoomul întregii imagini nu ține
  loc de mișcare a straturilor.
- Easing: 0,5–0,6 s, `cubic-bezier(0.2, 0.7, 0.22, 1)`, fără depășirea țintei.

## 5. Modelul demonstrațiilor

`web/src/features/library/atlas/memory/model.ts`: numai funcții pure, fără React sau DOM. O operație primește starea și
întoarce un pas: `{ op, code, before, after, note, events }`. `code` este C++ valid; `before` și `after` se pot afișa ca
text; `events` descriu ce s-a mișcat (inserare, eliminare, acces, realocare cu perechile vechi→nou, căutare), pentru
animație și sunet. O operație nepermisă întoarce un pas cu `refused` și explicația, fără schimbarea stării.

**vector.** Pornește din `std::vector<int> v;`, cu size 0 și capacity 0. `push_back` cu valori fixe, din listă. Când
size == capacity, capacitatea devine `max(1, 2 * capacity)`: 1, 2, 4, 8. Nota spune clar că dublarea este cea din libstdc++,
folosită aici ca exemplu, iar standardul C++ nu garantează un factor. Realocarea mută elementele într-un bloc nou;
iteratorii, pointerii și referințele vechi devin invalide. Demonstrația se oprește la 8 elemente și o spune. `v[i]`
citește, fără să modifice; pentru i ≥ size, accesul este refuzat, cu explicația că este comportament nedefinit și că
`v.at(i)` ar arunca `std::out_of_range`.

**deque.** Pornește din `std::deque<int> d{4, 7};`. `push_front`, `push_back`, `pop_front`, `pop_back`. Cel mult 8 elemente.
`pop` pe gol este refuzat: comportament nedefinit. Reprezentarea are blocuri separate de câte 4 poziții, etichetate
„Reprezentare conceptuală: mărimea și așezarea blocurilor depind de implementare”. Nu se spune nicăieri că memoria este
integral contiguă.

**map.** Pornește din `std::map<int, int> m{{2, 20}, {5, 50}};`. Inserare `m.insert({k, v})`: dacă există cheia, nu schimbă
valoarea și o spune. Modificare `m.at(k) = v`: numai pentru o cheie existentă. Căutare `m.find(k)`: nu modifică niciodată;
pentru o cheie lipsă, rezultatul este `m.end()`. Citire `m[k]`: pentru o cheie lipsă inserează `0`. Chei 1–9, cel mult 6
perechi. Mereu ordonat după cheie. Nu se prezintă ca tabel hash sau memorie contiguă: noduri separate, căutare în timp
logaritmic.

## 6. Demonstrațiile în artefact și în panou

- Desenul este un `svg` cu `viewBox="0 0 1254 1254"`, `aria-hidden`, în interiorul stratului, deci se mișcă odată cu el.
  Apare numai în inspecția componentei respective. Animă `transform` și `opacity`, fără filtre costisitoare.
- **vector, pe sticlă.** Sloturi în planul sticlei. Pasul dintre sloturi este (57, −15), adâncimea unui slot (48, 18).
  Primul slot al blocului din față începe la (388, 344); blocul din spate, la (333, 324). O realocare mută blocul din
  față în spate sau invers: apare blocul nou, elementele zboară pe rând, blocul vechi dispare. „STL” de pe sticlă rămâne
  lizibil. Se văd separat sloturile ocupate (size) și cele rezervate (capacity). Slotul accesat se aprinde. Sloturile se
  pot alege și prin clic pe artefact.
- **deque, pe PCB.** Celule pe diagonala orizontală a plăcii, peste cip: axa y = 558, între x 415 și x 845, înălțime circa 40,
  blocuri de câte 4, cu spațiu între ele. Un impuls luminos vine pe traseele din stânga (de la (265, 600) prin (375, 562) la
  (480, 572)) pentru `front` și pe cele din dreapta (de la (1025, 590) prin (915, 562) la (818, 570)) pentru `back`; la `pop`
  pleacă în sens invers.
- **map, pe bază.** Noduri în cavitate, centrate în (630, 872), circa 62 unități pas, cheia deasupra valorii, legate printr-o
  linie subțire în ordinea cheilor. Cheia căutată se evidențiază; valoarea modificată se schimbă local.
- **Panoul** arată: butoanele operațiilor cu numele lor C++, codul executat (evidențiat), starea înainte → după, explicația
  scurtă. Rezultatul este anunțat prin `aria-live="polite"`. Codul static al piesei rămâne ca exemplu numai dacă nu repetă.
- Pe mobil, comenzile și rezultatul demonstrației stau imediat sub artefact, ca efectul să se vadă la apăsare.
- Resetarea readuce starea inițială. Schimbarea componentei păstrează stările celorlalte cât timp inspecția este deschisă.
- Clicurile rapide nu pierd operații: starea logică este imediată, animația sare la ultima stare.

## 7. Sunet

`web/src/features/library/atlas/memory/sound.ts`, Web Audio procedural, fără fișiere.

- Cinci sunete: `select`, `insert`, `remove`, `access`, `reallocate`. Mecanic, electronic, precis; 60–260 ms, realocarea cel mult
  520 ms. Neutre: nu sugerează corect sau greșit. Fără melodii.
- Fiecare sunet este o funcție care primește un `BaseAudioContext`, o destinație și momentul, deci poate fi randată și cu
  `OfflineAudioContext`. Vârful unui sunet la volum maxim: cel mult 0,5; atac de cel puțin 2 ms, fără clicuri.
- `AudioContext` se creează la primul gest explicit asupra artefactului sau a comenzilor, niciodată la încărcare. Ieșirea trece
  prin volum și compresor. Cel mult 4 voci; același sunet nu repornește mai des de 45 ms.
- Contextul se suspendă la pagină ascunsă și la mut, se închide la demontare.
- Buton de mut și volum accesibile lângă controlul mișcării. Preferința se păstrează în `localStorage`, cheia
  `stacklab.atlas.sound`, cu validare la citire; implicit pornit, volum 0,5. Stocarea indisponibilă nu produce erori.
- Fără suport Web Audio, experiența funcționează în tăcere. Mișcarea redusă nu oprește sunetul.

## 8. Depanare și performanță

`?atlas&debug` încarcă separat (`lazy`) un inspector discret: FPS, frame-time median și P95, cadre peste 20 ms, rendererul WebGL
raportat de browser și un buton care copiază măsurătoarea ca JSON. Fără `debug` nu se încarcă și nu rulează nimic.
