# Pilot Biblioteca / Atlas (3.1B)

## Pornire

- Repo de lucru: `/home/cristi/Projects/stacklab-atlas-pilot`, ramura `pilot/atlas`.
- `npm run build && npm run serve`
- URL: `http://127.0.0.1:8175/stacklab/?atlas`
- Validare: `npm run build && npx playwright test --fully-parallel --workers=8 --retries=1 --reporter=line`
- Capturi: `test-results/atlas/` (PNG) și `test-results/review/` (8 JPEG). Frame-time, layout shift și
  transferul apar în jurnalul testului „măsurători informative”.

La capturile mobile ale întregii pagini, fereastra este întinsă la înălțimea documentului, ca antetul și
navigarea fixe să apară la capete, nu peste conținut. Comportamentul la 390 × 844 este verificat separat prin clic.

## Referințe: ce a fost văzut și ce nu

| Referință | Cum a fost verificată | Observație |
|---|---|---|
| 01-CORE | imagine inspectată | Trei piese cu goluri negre curate; loc liber pentru etichete sus. |
| 02-MEMORY-STL | imagine inspectată | Plăcile de jos sunt parțial ascunse; depărtarea mare ar arăta goluri. |
| 03-LOGIC | imagine inspectată | Seva are un traseu clar, soclul rămâne fix. |
| 04-NEXUS | imagine inspectată | Galaxiile sunt legate prin fluxuri; nu pot fi rotite integral. |
| 05-MEMORY-LIBRARY-DIRECTION | imagine inspectată (copie JPEG) | Cuprins numerotat, obiect dominant, etichete în dreapta. |
| Atlas V2.1 HTML | doar citit | Interacțiunile nu au fost exersate. |

Amprentele PNG servite sunt comparate cu manifestul în `tests/e2e/atlas.spec.ts`.

## Fișiere

- Noi: `web/src/features/library/atlas/` (`Atlas.tsx`, `Stage.tsx`, `Inspector.tsx`, `pieces.ts`,
  `text.ts`, `atlas.css`), `web/src/features/library/collection.tsx`, `tests/e2e/atlas.spec.ts`, acest raport.
- Modificate: `web/src/app.tsx`, `web/src/context.ts`, `web/src/features/library/library.tsx`,
  `web/src/features/study/setup.tsx`.

## Funcții păstrate

Căutare, filtre (stare, etichetă, sortare, criterii pentru exerciții), import, export, pachet nou,
editare, ștergere, eliminarea demonstrativelor, sesiuni în curs. Fără `?atlas` se folosește Biblioteca originală.

## V2.2: explorare și navigare

- Cele trei marcaje rămân în inspecție; se trece direct între componente prin piesă, etichetă sau tab.
- Imaginea, contururile, ancorele, liniile și etichetele folosesc aceleași tranziții CSS, deci o tranziție
  întreruptă continuă din poziția curentă.
- Mișcare pe familii: levitație mecanică (CORE), straturi decalate, impulsuri și reflexie (MEMORY), sevă pe trunchi
  și ramuri (LOGIC), stele pe orbite și nuanțe distincte (NEXUS, fără rotirea ilustrației).
- Corectate: desincronizarea CORE, impulsurile MEMORY, sortarea globală (grupele dispar la sortare), ancora O(n),
  reselectarea Claselor, numărarea dublă în Tipuri.
- Teste: `tests/e2e/atlas-nav.spec.ts`.

## Observații artistice și limite

- Contururile, ancorele și traseele de sevă sunt aproximări trasate manual pe PNG-uri.
- MEMORY este decupată în trei benzi; în mișcare pot apărea fisuri de câțiva pixeli la îmbinări. La selecție
  plăcile se depărtează puțin: ce este ascuns sub o placă nu există în ilustrație.
- Capetele liniilor dinspre etichete se mișcă odată cu levitația (câțiva pixeli); etichetele stau fixe.
- Fluiditatea nu a fost judecată vizual; NEXUS trebuie verificat pe hardware real.
- Pe mobil, în CORE, obiectul se micșorează la selecție ca piesele laterale să rămână întregi.
- `vector`, `deque`, `map` au un singur nivel (Containere); O(1), O(n²), O(n) la fel (Complexitate).
- Măsurătorile de mai jos sunt de la V2.1-pilot și nu au fost refăcute după V2.2.
- Într-o rulare a suitei (Chromium de test, 8 workeri în paralel) cadrul mediu a fost: CORE 20,6 ms,
  MEMORY 20,6 ms, LOGIC 18,3 ms, NEXUS 115 ms; layout shift 0,0412; transfer 7,33 MiB. NEXUS este vizibil
  mai costisitor și trebuie verificat pe hardware real înainte de integrare.
- Performanța nu a fost verificată pe hardware-ul țintă (inclusiv Intel UHD); nu se promite 60 FPS.
