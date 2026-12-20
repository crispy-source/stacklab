# STACKLAB

**Învață C++. Explorează memoria. Construiește propriul univers digital.**

STACKLAB este o platformă educațională în limba română pentru studiul C++. Același motor C++20 gestionează cardurile și programează repetările în aplicația de consolă și în browser, prin WebAssembly.

![Observatorul STACKLAB după opt evaluări, cu pachetul Containere STL și activitatea săptămânală](docs/images/dashboard.webp)

## Ce poți face acum

- Începe cu 32 de carduri în patru pachete sau creează-ți colecția în [editor](docs/images/editor.webp). Adaugă explicații, etichete și cod cu evidențiere sintactică.
- Găsește un concept în [bibliotecă](docs/images/library.webp). În [sesiunea de studiu](docs/images/study.webp), anticipează răspunsul, apasă **Spațiu** pentru verificare și **1–4** pentru autoevaluare.
- Reia o sesiune întreruptă, urmărește scadențele și consultă activitatea ultimelor șapte zile.
- În [terminalul interactiv](docs/images/terminal.webp), încearcă `deck list` și `stats`. Comenzile predefinite folosesc aceeași colecție ca interfața grafică.

Datele rămân în browser. Exportă o copie JSON înainte de a schimba dispozitivul sau de a șterge datele site-ului.

## De la consolă la browser

Am scris independent [prototipul C++](legacy/main.cpp). Meniul său asocia opțiuni cu funcții, iar cardurile erau păstrate într-un vector. O [eroare de indexare la ștergere](docs/ISTORIC.md) ilustrează de ce motorul actual folosește identificatori stabili.

Astăzi, **CMake** construiește motorul nativ și, prin **Emscripten** și **Embind**, modulul WebAssembly. Interfața **React** și **TypeScript** comunică prin mesaje JSON cu motorul. **IndexedDB** păstrează colecția locală. **Vite** servește și împachetează aplicația.

## Instalare și rulare

Comenzile pornesc din rădăcina [depozitului](https://github.com/crispy-source/stacklab), pe ramura `develop`. Mediul verificat folosește Linux, Bash, GCC 13, CMake 3.28, Git, Python 3 și Node.js 24 cu npm.

### Aplicația web

Pe Ubuntu, instalează instrumentele native și antetele nlohmann/json. La prima instalare, descarcă SDK-ul Emscripten în `.tools/emsdk`.

```bash
sudo apt install build-essential cmake nlohmann-json3-dev
npm ci
git clone --depth 1 https://github.com/emscripten-core/emsdk.git .tools/emsdk
.tools/emsdk/emsdk install 4.0.20
.tools/emsdk/emsdk activate 4.0.20
```

Activează SDK-ul în fiecare terminal nou. Repetă `npm run wasm` după modificări în C++.

```bash
source .tools/emsdk/emsdk_env.sh
npm run wasm
npm run dev
```

Deschide [aplicația locală](http://127.0.0.1:8174/) și alege **Începe studiul**.

### Consola actuală și testele native

```bash
cmake -S . -B build/native -DBUILD_TESTING=ON
cmake --build build/native -j 3
ctest --test-dir build/native --output-on-failure
./build/native/flashcards
```

Consola salvează în `stacklab.json`. Pentru prototipul original, cu date doar în memorie, folosește GCC și libstdc++.

```bash
mkdir -p build
g++ -std=c++20 legacy/main.cpp -o build/original
./build/original
```

### Versiunea de producție și testele în Chromium

După compilarea WebAssembly, rulează comenzile de mai jos. Playwright pornește automat serverul de previzualizare.

```bash
npm run build
npx --no-install playwright install chromium --only-shell
npm test
```

## Documentație și direcție

[Arhitectură](docs/ARHITECTURA.md) · [Starea proiectului](docs/STAREA_PROIECTULUI.md) · [Ghid C++](docs/ghid.md) · [Contract WebAssembly](docs/wasm.md)

[Planul de dezvoltare](docs/PLAN_DE_DEZVOLTARE.md) începe cu rafinarea interacțiunilor și exerciții cu răspuns verificabil. [Viziunea](docs/VIZIUNE.md) include explorarea hardware în RECALL OS, planeta procedurală Silicon World din MEMORY FORGE și laboratoarele MEMORY LAB și DEBUG ARENA. Aceste module sunt planificate.

## Autor

Proiect educațional individual dezvoltat de [crispy-source](https://github.com/crispy-source). După prototipul original, am folosit asistență AI pentru dezvoltarea platformei, testare și documentație.
