# STACKLAB

**Learn it. See it. Remember it.**

`C++20` · `WebAssembly` · `React` · `TypeScript`

## Project Overview

STACKLAB is a Romanian-language flashcard app for learning C++. It started as a single console program. Today, a shared C++ engine schedules reviews in both a native command-line app and a browser interface.

What happens to an integer when you assign a new value through a C++ reference? Predict the result, flip the card, check the code example, then rate your recall. The engine uses that rating to schedule your next review.

## Visual Preview

**Dashboard** · After a session on C++ fundamentals, the dashboard shows eight reviews and suggests STL containers next.

![Dashboard showing the STL deck, daily review queue and recent activity](docs/images/dashboard.webp)

| Library | Study experience |
| --- | --- |
| [![Four searchable C++ decks with tags and review counts](docs/images/library.webp)](docs/images/library.webp) | [![Revealed reference example with four review intervals](docs/images/study.webp)](docs/images/study.webp) |
| **Card editor** | **Interactive terminal** |
| [![Editing a class definition with a live answer preview](docs/images/editor.webp)](docs/images/editor.webp) | [![Listing decks, checking statistics and creating a deck by command](docs/images/terminal.webp)](docs/images/terminal.webp) |

Open any thumbnail at full size or browse the [desktop and mobile gallery](docs/screenshots/README.md).

## Features

- **Build a collection.** Start with 32 sample cards in four decks, or create your own. Search by text, filter by tag and preview both sides of a card with syntax-highlighted code.
- **Study at your own pace.** Review new and due cards, pause a session and resume it later. Press **Space** to reveal the answer and **1–4** to rate it from *Again* to *Easy*.
- **Track practice.** Check the next review interval before rating a card, then see a session summary and seven days of activity.
- **Use the terminal.** Run `deck list`, `study start 1` or `stats` against the same collection. The terminal accepts predefined commands and cannot execute arbitrary code.
- **Keep data locally.** The browser saves automatically and detects conflicting writes from other tabs. Export JSON for backups or transfers. Each browser origin has its own collection.

## Technology Stack

| Technology | Role |
| --- | --- |
| C++20, STL, nlohmann/json | Represent cards and decks, schedule reviews and serialize collections. |
| CMake, Emscripten, Embind | Build the native targets and compile the engine to WebAssembly with a JavaScript interface. |
| React, TypeScript, Vite | Render the study interface, type the engine calls and serve or bundle the web app. |
| IndexedDB, idb | Store browser collections and check revisions inside write transactions. |
| CTest, Playwright, axe-core | Test the native engine and CLI, exercise browser workflows and check accessibility rules. |

## Architecture

```mermaid
flowchart TD
    UI[React interface and terminal] <--> Model[TypeScript model]
    Model <--> Adapter[TypeScript engine adapter]
    Adapter <-->|JSON| Wasm[Embind and WebAssembly]
    Wasm --> Core[C++20 core]
    Model <--> Storage[Browser storage adapter]
    Storage <--> DB[(IndexedDB)]
    Storage <--> Journal[sessionStorage journal]
    CLI[Native CLI] --> Core
    CLI <--> File[Local JSON file]
```

The two builds share [engine source](core/engine.hpp). Each runs its own instance. In the browser, the [model](web/model.ts) combines engine data with tags, code snippets and paused sessions. The [storage adapter](web/storage.ts) journals pending writes until IndexedDB confirms them.

The native CLI can read a web export, but saving it in the CLI drops web-only metadata. Keep the original export as a backup. See the [WebAssembly contract](docs/wasm.md) for details.

## From Console to Web

The original [main.cpp](main.cpp) is preserved. Its `Flashcard` class pairs a question with an answer. A `std::vector` owns the cards, and a `std::map<int, std::function<void()>>` dispatches menu choices to functions.

Deletion exposed a useful design problem. The prototype displays zero-based positions but expects a one-based choice. Even with matching indices, erasing a card shifts every later position. The new engine assigns stable IDs so a review history stays attached to the right card.

That change took the project from object-oriented programming, STL containers and function dispatch into software architecture and memory management. The engine owns the collection independently of either interface. In the browser, the [TypeScript adapter](web/engine.ts) creates an Embind object and explicitly releases it with `delete()` when its lifetime ends.

[Original code review](docs/original-code-review.md) · [C++ study guide](docs/ghid.md)

## Getting Started

Run the commands from the repository root in Bash. The local setup uses Linux, GCC 13, CMake 3.28, Git, Node.js 24 with npm, Python 3 and Emscripten 4.0.20. On Ubuntu, install the native build tools and JSON headers with `sudo apt install build-essential cmake nlohmann-json3-dev`.

### Original console application

The prototype uses GCC and libstdc++ for the nonstandard header `<bits/stdc++.h>`.

```bash
mkdir -p build
g++ -std=c++20 main.cpp -o build/original
./build/original
```

Choose **1** to add a card, **2** to list cards, **3** to study a random card and **5** to exit. The prototype keeps cards in memory for one run.

### Web application

Install dependencies once. If you already have SDK 4.0.20 active in `.tools/emsdk`, skip the SDK setup commands.

```bash
npm ci
git clone --depth 1 https://github.com/emscripten-core/emsdk.git .tools/emsdk
.tools/emsdk/emsdk install 4.0.20
.tools/emsdk/emsdk activate 4.0.20
```

Activate the SDK in each new shell, build the WebAssembly module and start Vite.

```bash
source .tools/emsdk/emsdk_env.sh
npm run wasm
npm run dev
```

Open [STACKLAB locally](http://127.0.0.1:8174/) and select **Începe studiul** to start. Rebuild with `npm run wasm` after changing C++ code. [Setup notes and data formats](docs/PROJECT_STATE.md) cover the native CLI and browser storage in more detail.

## Project Structure

```text
main.cpp          Original standalone prototype
core/             C++ engine, scheduler and JSON persistence
cli/              Current native application
bindings/         Embind interface to the engine
web/              React UI, TypeScript model and storage adapters
tests/            Engine, CLI and browser tests
docs/             Guides, screenshots, product vision and roadmap
CMakeLists.txt    Native and WebAssembly build targets
vite.config.mts   Web entry points and generated module assets
```

## Testing and Validation

Build the current native CLI and run its tests alongside the engine tests.

```bash
cmake -S . -B build/native -DBUILD_TESTING=ON
cmake --build build/native -j 3
ctest --test-dir build/native --output-on-failure
```

After building WebAssembly, type-check and bundle the app, install Chromium and test the production build. Playwright starts the preview server on port 8175.

```bash
npm run build
npx --no-install playwright install chromium --only-shell
npm test
```

The browser suite covers study sessions, reloads, invalid imports, tab conflicts, keyboard and touch interactions, and layouts from 390 to 1920 pixels. Automated accessibility checks run at 1440 pixels.

## Roadmap

**Completed · Phases 1–2** — Shared C++ core, WebAssembly integration and a working local-first study app.

**Planned**

| Phase | Direction |
| --- | --- |
| 2.5 | Refine study interactions, add curriculum exercises and track demonstrated knowledge. |
| 3 | **RECALL OS** — Explore an interactive 3D CPU, exploded component views and hardware assembly animations. |
| 4 | **MEMORY FORGE** — Grow a persistent, procedurally generated **Silicon World** through exercise results. |
| 5 | **Memory Lab** — Trace execution and memory changes. **Debug Arena** — Investigate bugs drawn from the original prototype. |
| 6–7 | Refine the interface, audit performance and prepare the release. |

[Detailed roadmap](docs/ROADMAP.md) · [Product vision](docs/PRODUCT_VISION.md)

## Author and Development

I’m [crispy-source](https://github.com/crispy-source). STACKLAB is my individual educational project. I wrote the original C++ console prototype independently. I use AI-assisted engineering for the platform’s subsequent development, testing and documentation.

Development takes place on `develop`. The `main` branch holds approved stable versions.
