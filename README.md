<h1 align="center"><img src="docs/stacklab.svg" width="36" alt=""> STACKLAB</h1>
<p align="center">
  <a href="https://github.com/crispy-source/stacklab/actions/workflows/ci.yml"><img alt="Tests" src="https://github.com/crispy-source/stacklab/actions/workflows/ci.yml/badge.svg?branch=main"></a>
</p>
<p align="center">
  <img alt="C++20" src="https://img.shields.io/badge/C%2B%2B-20-00599C?style=for-the-badge&amp;logo=cplusplus&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&amp;logo=typescript&amp;logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=for-the-badge&amp;logo=react&amp;logoColor=61DAFB">
  <img alt="WebAssembly" src="https://img.shields.io/badge/WebAssembly-654FF0?style=for-the-badge&amp;logo=webassembly&amp;logoColor=white">
  <img alt="Pre-release v0.4.0" src="https://img.shields.io/badge/Pre--release-v0.4.0-BEF264?style=for-the-badge">
</p>
<p align="center">
  <a href="https://crispy-source.github.io/stacklab/"><img alt="Open Live App" src="https://img.shields.io/badge/Open%20Live%20App-BEF264?style=for-the-badge&amp;logoColor=000000"></a>
</p>

<p align="center"><b>Runs entirely in your browser. No account, no sign-up, no installation: open it and start solving.</b></p>

An interactive C++ learning platform built with a **C++20 core compiled to WebAssembly**, **React**, and **TypeScript**. It combines answer-checking exercises, explanations, and step-by-step execution simulations for algorithms and data structures.

> **Language note:** The web interface, exercises, and linked docs are currently in **Romanian** (originally aimed at Romanian high-school Baccalaureate and university CS admission prep).

![Study card showing divisor search limit explanation and progress](docs/screenshots/studiu-divizibilitate.png)

## Your Data Stays in Your Browser

There is no server or database behind the app. GitHub Pages only serves the files, and the C++ engine runs on your device as WebAssembly.

- **Saved automatically:** cards, study sessions, and progress are stored in your browser's IndexedDB. Session preferences use localStorage.
- **Private:** your collection is never uploaded.
- **Per browser:** it does not sync between devices. Clearing the site's data or closing a private window deletes it.
- **Backup:** export your collection as JSON from the Library and import it on another browser.

## What It Does

- **Library** — Browse and filter exercises by concept, difficulty, format, and C++ standard. Includes an editor for creating custom decks and cards.
- **Study Mode** — Predict program output, fill in expressions, or spot bugs. Check the answer, read the explanation, and choose the next difficulty.
- **Observer (Dashboard)** — Tracks activity and progress per concept and lets you resume paused sessions. Only unassisted answers count toward mastery.
- **Terminal** — Supports `deck list` and `stats` to inspect decks and collection stats.

## Content Overview

**340 cards** across **33 concepts** (CORE, MEMORY, LOGIC, and NEXUS), grouped into 7 decks:

| Deck | Graded Exercises | Recaps | With Simulation |
| --- | ---: | ---: | ---: |
| C++ Fundamentals | 88 | 2 | 1 |
| STL Containers | 25 | 0 | 0 |
| Iterators & Algorithms | 40 | 0 | 7 |
| Complexity & Dispatch | 54 | 1 | 15 |
| BAC · Computer Science | 35 | 0 | 2 |
| Admissions · Computer Science | 45 | 0 | 13 |
| Deep-Dive C++ | 47 | 3 | 1 |
| **Total** | **334** | **6** | **39** |

Of the 80 exam-prep exercises, 20 are adapted from 2025 Romanian Baccalaureate subjects, 30 draw from UBB, UniBuc, UAIC, and UVT admission/contest topics, and 30 are original. All adaptations use rewritten prompts and custom examples.

[Verified Exam References](docs/EXAMENE_3.0B.2A.md#documente-verificate) · [Sources Registry](content/exams/sources.ts)

## Interactive Simulations

**39 of the 334 graded exercises** include step-by-step visual simulations that tie each instruction directly to changes in program state — for example, narrowing search bounds in binary search or tracking queued and visited nodes in BFS.

[![Binary search simulation showing active range, midpoint, and current instruction](docs/screenshots/3.0C.2B.3-Vector1440.png)](docs/screenshots/3.0C.2B.3-Vector1440.png)

<details>
<summary>Breadth-First Search (BFS) simulation</summary>

![Animated BFS finding the shortest path from A to D, with the queue and current instruction](docs/screenshots/demo-bfs.gif)

</details>

<details>
<summary>Depth-First Search (DFS) simulation</summary>

![Animated DFS marking three connected components, with the recursion stack and current instruction](docs/screenshots/demo-dfs.gif)

</details>

## Tech Stack

| Area | Tools |
| --- | --- |
| Languages | C++20, TypeScript, CSS, Python |
| Frontend | React, Lucide icons, highlight.js |
| Engine & WebAssembly | Emscripten, Embind, nlohmann/json |
| Storage | IndexedDB (via idb) |
| Build | Vite, CMake |
| Testing | Playwright, axe-core (accessibility), CTest, AddressSanitizer, UBSan |
| Image processing | Python with Pillow |
| Deployment | GitHub Actions, GitHub Pages |

## Architecture

- **Core engine ([C++20](src/core))** handles decks, cards, and study sessions. CMake builds it both natively (CLI) and to WebAssembly via Emscripten.
- **Web app (React + TypeScript)** talks to the WebAssembly module through [Embind and JSON](docs/wasm.md).
- **Local persistence:** Browser data is stored locally in IndexedDB (with JSON import/export, 8 MiB limit), separate from the native CLI collection.

[Architecture](docs/ARHITECTURA.md) · [Catalog](content/samples.ts) · [Simulators](web/src/features/interactive) · [Project History](docs/ISTORIC.md)

## Quick Start (Local Development)

Tested on **Linux (Bash)** with GCC 13, CMake 3.28 (minimum 3.20), Node.js 24 / npm 11, and Emscripten 4.0.20.

```bash
sudo apt install git python3 build-essential cmake nlohmann-json3-dev
git clone https://github.com/crispy-source/stacklab.git
cd stacklab
npm ci
git clone --depth 1 https://github.com/emscripten-core/emsdk.git .tools/emsdk
.tools/emsdk/emsdk install 4.0.20
.tools/emsdk/emsdk activate 4.0.20
```

Build the WebAssembly engine and start the dev server (available at `http://127.0.0.1:8174/`):

```bash
source .tools/emsdk/emsdk_env.sh
npm run wasm
npm run dev
```

### Tests & Native CLI

```bash
# Production build + Playwright end-to-end tests
npm run build
npx playwright install chromium
npm test -- --workers=3

# Native C++ CLI + CTest (requires only C++ toolchain and nlohmann/json)
cmake -S . -B build/native -DBUILD_TESTING=ON
cmake --build build/native -j 3
ctest --test-dir build/native --output-on-failure
./build/native/flashcards
```

## Status & Roadmap

Current release: **[v0.4.0 — Atlas](RELEASE_NOTES.md)** (pre-release, actively in development). Live site is deployed automatically from `main` via [GitHub Actions](.github/workflows/deploy.yml).

Next priorities: UI/UX overhaul of the study experience, followed by **Memory Lab** and **Debug Arena**.

[Changelog](CHANGELOG.md) · [Roadmap](docs/PLAN_DE_DEZVOLTARE.md)

## License

Licensed under the [MIT License](LICENSE). Third-party dependencies and referenced exam materials keep their own terms.
