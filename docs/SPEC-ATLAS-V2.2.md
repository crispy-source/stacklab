# SPEC — STACKLAB Atlas V2.2: explorare și navigare

Continuă pilotul existent al Bibliotecii (`?atlas`). Direcția artistică a celor patru artefacte și structura
generală (cuprins în stânga, artefact dominant în dreapta) sunt aprobate. Nu se reia explorarea artistică.
`SPEC.md` (pilotul 3.1B) rămâne valabil unde această specificație nu spune altceva.

Scop: un inspector de artefacte coerent, fluid și intuitiv, în care componentele se explorează succesiv fără
întreruperi.

## 1. Navigare continuă între componente (prioritatea principală)

Pentru toate cele patru familii, referința de comportament este CORE din V2.1:

- toate cele trei marcaje (nume, linie, ancoră, zonă de clic) rămân accesibile în modul de inspecție;
- altă componentă se selectează direct din artefact sau din etichetă, fără revenire la vederea generală;
- tranziția pornește din poziția curentă (și dacă alta este în curs) și ajunge natural la noua componentă;
- etichetele, liniile, zonele interactive și obiectul rămân sincronizate pe toată durata tranziției;
- taburile text și artefactul produc aceeași stare;
- clicurile rapide nu produc salturi, suprapuneri sau animații blocate;
- Escape și Înapoi revin la vederea generală;
- reselectarea componentei active nu resetează demonstrația.

Contextul întregului artefact rămâne vizibil. Zoomul este o inspecție a obiectului, nu o mărire agresivă.

## 2. Identitatea mișcării (fiecare familie are comportamentul ei, fără animație generică comună)

- **CORE:** mișcare mecanică precisă, levitație discretă, separare controlată a radiatorului, procesorului și
  soclului. Conturul componentei selectate urmărește exact transformarea ei. Se păstrează +200 MHz și
  independența obiectelor a și b.
- **MEMORY:** straturile rămân distincte; mișcare verticală discretă și diferențiată; impulsuri cyan care
  sugerează transferul informației între straturi; reflexii subtile, fără neon excesiv. Etichetele vector,
  deque și map rămân accesibile în inspecție.
- **LOGIC:** arborele rămâne ancorat în platformă; seva circulă prin traseele naturale ale trunchiului și
  ramurilor, de la rădăcini spre coroană; selectarea unei ramuri evidențiază traseul relevant. Fără linii
  luminoase artificiale care ies din geometria arborelui.
- **NEXUS:** mișcare cosmică lentă și subtilă; cele trei galaxii diferențiate vizual; tranziții fluide între
  O(1), O(n), O(n²); ancora O(n) atinge galaxia ei; fără margini tăiate, decupaje dreptunghiulare vizibile
  sau galaxii deformate.

## 3. Rafinarea interfeței

Punctual: ierarhie tipografică, lizibilitatea textului, alinierea etichetelor, spațierea panoului educațional,
evidențierea sintactică a codului (cu infrastructura existentă), componente inactive recognoscibile fără să
concureze cu selecția, comenzi și stări active consecvente. Biblioteca nu devine un dashboard SaaS: fără grile
repetitive, carduri administrative, badge-uri decorative sau glow pe fiecare element.

## 4. Defecte de corectat

1. Conturul și ancorele CORE se desincronizează la selectarea Claselor.
2. MEMORY nu are impulsuri.
3. Sortarea după titlu sau număr de carduri nu ordonează întreaga listă.
4. Ancora O(n) este poziționată în gol.
5. Reselectarea Claselor resetează demonstrația.
6. Carduri cu mai multe teme numărate de mai multe ori în Tipuri.

Componenta selectată, numărul de exerciții afișat și exercițiile efectiv deschise sunt coerente. Nu se inventează
niveluri separate pentru vector, deque, map sau clasele de complexitate.

## 5. Limbă și conținut

Română naturală, cu diacritice, ca explicațiile unui profesor bun de informatică. Se corectează formulările
artificiale, ambigue sau incorecte din panouri. Fără analogii forțate între hardware și C++: artefactele sunt
reprezentări conceptuale, nu descrieri ale funcționării fizice. Catalogul de 340 de carduri nu se rescrie.

## 6. Limite

Nu se schimbă sistemul de competență, persistența, catalogul, motorul C++/WASM sau Interactive Learning. Fără
imagini sau modele 3D noi, fără dependențe noi, fără evoluția vizuală I–V. Activarea rămâne prin `?atlas`.

## 7. Ce arată capturile (pentru reviewerul vizual)

- `1`–`4`: câte o familie; coloana stângă „ÎNAINTE” este starea veche și **nu se evaluează**; coloana dreaptă
  „DUPĂ” se evaluează (vedere generală și inspecție), la 1440 × 900, micșorate.
- `5`: mobil 390 px, după. `6`–`7`: cadre dintr-o tranziție directă între componente (0, 130, 300 ms, așezat).
  `8`: toate cele 12 inspecții.
- Referințele aprobate sunt ilustrațiile originale și direcția de compoziție (05 nu este design final).

Se evaluează: fidelitatea față de referințe, claritatea navigării, lizibilitatea, coerența materialelor,
calitatea compoziției, absența aspectului generic SaaS și defectele vizibile. Fluiditatea nu poate fi judecată
din imagini statice; din cadre se judecă numai sincronizarea și pozițiile intermediare.
