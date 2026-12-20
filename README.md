# STACKLAB

**Learn it. See it. Remember it.**

Învață C++ prin 32 de carduri demonstrative sau creează propriile pachete. Motorul C++20 rulează în browser prin WebAssembly și în terminal printr-un executabil nativ.

![Observatorul STACKLAB](docs/screenshots/observator-1440.png)

## Pornește aplicația web

Din directorul proiectului, cu SDK-ul local și dependențele instalate, rulează următoarele comenzi.

```bash
source .tools/emsdk/emsdk_env.sh
npm run wasm
npm run dev
```

Deschide [Observatorul](http://127.0.0.1:8174/). Folosește Spațiu pentru a întoarce cardul și tastele 1–4 pentru a evalua răspunsul. La prima instalare consultă [instrucțiunile complete](docs/PROJECT_STATE.md). Vezi și [galeria capturilor](docs/screenshots/README.md).

## Pornește aplicația de consolă

Ai nevoie de un compilator C++20, CMake 3.20+ și antetele nlohmann/json 3.11. Pe Ubuntu, pachetele sunt `build-essential`, `cmake` și `nlohmann-json3-dev`.

```bash
cmake -S . -B build/native
cmake --build build/native -j 3
ctest --test-dir build/native --output-on-failure
./build/native/flashcards
```

Alege 1 pentru adăugare, 3 pentru studiu și 10 pentru cardurile scadente. Fiecare modificare se salvează în `stacklab.json` în directorul curent. Poți indica o altă colecție prin `./build/native/flashcards alta.json`.

## Prima lecție

Compară liniile 76–86 din `main.cpp` cu `Engine::remove` din [core/engine.cpp](core/engine.cpp). Urmărește ce se întâmplă cu identitatea unui card când îl ștergi pe cel dinaintea lui.

- [Analiza programului original](docs/original-code-review.md)
- [Ghidul C++20, algoritmul de repetare și exercițiile](docs/ghid.md)
- [Starea proiectului, instalarea și rularea în browser](docs/PROJECT_STATE.md)
- [Contractul TypeScript și WebAssembly](docs/wasm.md)

Pagina inițială de integrare rămâne disponibilă la [demo.html](http://127.0.0.1:8174/demo.html). [main.cpp](main.cpp) păstrează programul original.
