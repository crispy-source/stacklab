<h1 align="center"><img src="docs/stacklab.svg" width="36" alt=""> STACKLAB</h1>
<p align="center">
  <img alt="C++20" src="https://img.shields.io/badge/C%2B%2B-20-00599C?style=for-the-badge&amp;logo=cplusplus&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&amp;logo=typescript&amp;logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=for-the-badge&amp;logo=react&amp;logoColor=61DAFB">
  <img alt="WebAssembly" src="https://img.shields.io/badge/WebAssembly-654FF0?style=for-the-badge&amp;logo=webassembly&amp;logoColor=white">
  <img alt="Pre-release v0.3.0" src="https://img.shields.io/badge/Pre--release-v0.3.0-BEF264?style=for-the-badge">
</p>
<p align="center">
  <a href="https://crispy-source.github.io/stacklab/"><img alt="Accesează aplicația" src="https://img.shields.io/badge/Acceseaz%C4%83%20aplica%C8%9Bia-BEF264?style=for-the-badge"></a>
  <br>
  <em>Publicarea pe GitHub Pages este în curs de pregătire.</em>
</p>

STACKLAB este o platformă educațională în limba română pentru studiul limbajului C++, al algoritmilor și al structurilor de date. Exercițiile combină verificarea răspunsurilor cu explicații și, pentru anumite probleme, cu simulări pas cu pas ale execuției.

Platforma se adresează elevilor care se pregătesc pentru Bacalaureat sau pentru admiterea la facultate, precum și celor care vor să aprofundeze limbajul C++ și biblioteca sa standard.

![Card de studiu cu explicația limitei de căutare a divizorilor și progresul la Divizibilitate](docs/screenshots/studiu-divizibilitate.png)

## Funcționalități

- **Bibliotecă** — Exercițiile pot fi filtrate după concept, dificultate, format și standard C++. Editorul permite crearea de pachete și carduri proprii.
- **Studiu** — Exercițiile cer anticiparea rezultatului unui program, completarea unei expresii sau identificarea unei erori. După verificare, elevul poate consulta explicația și alege dificultatea următoarei întrebări.
- **Observator** — Afișează activitatea și progresul pe concepte și permite reluarea sesiunilor întrerupte. Numai răspunsurile date fără ajutor contează la evaluarea competențelor.
- **Terminal** — Comenzile `deck list` și `stats` afișează lista pachetelor și statisticile colecției.

## Conținut educațional

Colecția inițială cuprinde **340 de carduri** pentru **33 de concepte** din familiile CORE, MEMORY, LOGIC și NEXUS. Cele șapte pachete reunesc patru capitole tematice, două colecții de pregătire pentru examene și una de aprofundare.

| Pachet | Exerciții evaluabile | Recapitulări | Exerciții cu simulare |
| --- | ---: | ---: | ---: |
| Fundamente C++ | 88 | 2 | 1 |
| Containere STL | 25 | 0 | 0 |
| Iteratori și algoritmi | 40 | 0 | 7 |
| Complexitate și dispatch | 54 | 1 | 15 |
| BAC · Informatică | 35 | 0 | 2 |
| Admitere · Informatică | 45 | 0 | 13 |
| Aprofundare C++ | 47 | 3 | 1 |
| **Total** | **334** | **6** | **39** |

Din cele 80 de exerciții pentru examene, 20 sunt adaptări după subiecte de Bacalaureat din 2025, iar 30 pornesc de la concursul Mate-Info UBB și admiterile UniBuc, UAIC și UVT. Celelalte 30 sunt exerciții originale STACKLAB. Adaptările au cerințe reformulate și exemple proprii. Baremul oficial se aplică variantei de examen.

[Subiecte și bareme](docs/EXAMENE_3.0B.2A.md#documente-verificate) · [Registrul surselor](content/exams/sources.ts)

## Învățare interactivă

**Interactive Learning** completează explicațiile pentru **39 dintre cele 334 de exerciții evaluabile**. Simulările asociază fiecare instrucțiune cu schimbările pe care le produce în date.

La căutarea binară, fiecare comparație arată cum se restrânge intervalul de căutare. La parcurgerea în lățime (BFS), simularea evidențiază ordinea în care nodurile sunt marcate, introduse în coadă și procesate.

[![Căutare binară cu intervalul activ, indicele central și instrucțiunea executată](docs/screenshots/3.0C.2B.3-Vector1440.png)](docs/screenshots/3.0C.2B.3-Vector1440.png)

<details>
<summary>Parcurgerea unui graf în lățime</summary>

![Nodul 2 este activ, iar nodurile 3 și 5 așteaptă în coadă](docs/screenshots/3.0C.2B.3-Graph1440.png)

</details>

## Instalare

Pentru studiu, recomandăm instalarea versiunii **v0.3.0** prin tagul Git corespunzător.

Mediul verificat folosește Linux, Bash, GCC 13, CMake 3.28 (minimum 3.20), Node.js 24 cu npm 11 și Emscripten 4.0.20. Pe Ubuntu, instalează mai întâi Node.js și npm.

```bash
sudo apt install git python3 build-essential cmake nlohmann-json3-dev
git clone --branch v0.3.0 --single-branch https://github.com/crispy-source/stacklab.git
cd stacklab
npm ci
git clone --depth 1 https://github.com/emscripten-core/emsdk.git .tools/emsdk
.tools/emsdk/emsdk install 4.0.20
.tools/emsdk/emsdk activate 4.0.20
```

Activează SDK-ul în fiecare terminal nou în care compilezi motorul. Rulează `npm run wasm` la prima instalare și după modificări în C++.

```bash
source .tools/emsdk/emsdk_env.sh
npm run wasm
npm run dev
```

## Utilizare

Deschide [STACKLAB în browser](http://127.0.0.1:8174/) și alege **Începe studiul** în Observator. Pentru o temă anume, selectează un pachet din Bibliotecă. Poți corecta răspunsul până când apeși **Verifică răspunsul**.

După o încercare fără ajutor, alege **Explorează vizual** pe verso-ul cardurilor cu simulare, chiar dacă ai răspuns greșit. Poți opri redarea, schimba viteza sau reveni la un pas anterior fără a modifica evaluarea.

Colecția și progresul rămân în browser. Exportă o copie JSON înainte să schimbi dispozitivul sau să ștergi datele site-ului. Limita la import este de 8 MiB.

## Arhitectură

Motorul [C++20](src/core) gestionează pachetele, cardurile și sesiunile. CMake îl compilează pentru consolă și, prin Emscripten, pentru browser. Interfața React și TypeScript comunică prin [Embind și JSON](docs/wasm.md) cu modulul WebAssembly. IndexedDB păstrează datele web separat de colecția consolei.

[Arhitectură](docs/ARHITECTURA.md) · [Catalog](content/samples.ts) · [Simulatoare](web/src/features/interactive) · [Istoricul proiectului](docs/ISTORIC.md)

## Dezvoltare și testare

Pentru dezvoltare, înlocuiește `--branch v0.3.0` cu `--branch develop` în comanda de clonare.

După compilarea WebAssembly, `npm run build` verifică TypeScript și generează aplicația de producție în `build/site/`. Playwright pornește automat serverul de previzualizare pe portul 8175.

```bash
npm run build
npx playwright install chromium
npm test -- --workers=3
```

Pentru consola nativă și testele CTest sunt suficiente instrumentele C++ și antetele nlohmann/json.

```bash
cmake -S . -B build/native -DBUILD_TESTING=ON
cmake --build build/native -j 3
ctest --test-dir build/native --output-on-failure
./build/native/flashcards
```

## Publicare pe GitHub Pages

După `npm run wasm` și `npm run build`, rulează `npm run serve` și verifică [previzualizarea locală](http://127.0.0.1:8175/stacklab/). Dacă portul 8175 este ocupat de o versiune veche, poți rula testele pe alt port cu `STACKLAB_PREVIEW_PORT=18175 npm test`.

1. La prima publicare, selectează **GitHub Actions** în **Settings → Pages → Build and deployment → Source**.
2. Integrează modificările verificate din `develop` în `main`. La fiecare push în `main`, [workflow-ul de publicare](.github/workflows/deploy.yml) compilează motorul și aplicația, apoi publică doar `build/site/`.
3. Urmărește **Actions → Publicare STACKLAB** și verifică aplicația la adresa indicată de etapa `deploy`. Pentru republicare manuală, alege **Run workflow** pe `main`.

## Direcții de dezvoltare

[v0.3.0 — Învățare interactivă](RELEASE_NOTES.md) este un pre-release. Următoarea prioritate este modernizarea interfeței și a experienței de studiu. **Memory Lab** și **Debug Arena** sunt planificate pentru explorarea memoriei și exersarea depanării.

[Jurnalul modificărilor](CHANGELOG.md) · [Planul de dezvoltare](docs/PLAN_DE_DEZVOLTARE.md)

## Licență

STACKLAB este dezvoltat de [crispy-source](https://github.com/crispy-source). Proiectul nu are o licență declarată. Dependențele și materialele de referință au condiții proprii de utilizare.
