# STACKLAB · Plan de dezvoltare

[Starea proiectului](STAREA_PROIECTULUI.md) descrie verificările curente. [Viziunea](VIZIUNE.md) explică direcția pe termen lung. Dependențele indică ce trebuie să existe înaintea unei etape.

## Etape finalizate

| Etapă | Obiectiv | Dependențe | Criteriu verificat |
| --- | --- | --- | --- |
| 1 | Motor C++ și WebAssembly | C++20, CMake, Emscripten, nlohmann/json | CLI și modulul WASM citesc exemplul v1 comun. Testele verifică istoricul și scadențele. |
| 2 | Aplicație web funcțională | 1 | Utilizatorul creează și caută carduri, studiază, reia o sesiune după reîncărcare și poate exporta colecția. |
| 2.4B | Reorganizare și documentație | 2 | Prototipul are conținut identic, proiectul se compilează din sursele mutate, testele trec și documentația în română trimite la căile actuale. |
| 2.5A | Interacțiuni și mecanica studiului | 2.4B | Testele acoperă combinații de atingere și tastatură, întreruperi în timpul tranziției și reluarea pe fața corectă, fără evaluări duble. |
| 2.5B | Curriculum și exerciții interactive | 2.5A | Cel puțin 40 de întrebări pe fiecare dintre cele trei dificultăți. Toate cele șase formate au exemple, soluții și explicații verificate. |
| 2.5C | Motor de progres și competențe | 2.5B | Rezultatele verificate actualizează istoricul per concept. Afișarea răspunsului și reluarea aceluiași eveniment nu acordă progres suplimentar. |
| 2.5D.1 | Evaluare și animația cardurilor | 2.5C | Cele șase formate afișează verdictul pe verso. Reluarea sesiunii păstrează răspunsul fără evaluări duble. |
| 2.5D.2 | Revizia curriculumului | 2.5D.1 | Toate cele 141 de carduri au fost analizate. Migrarea păstrează progresul, editările și ștergerile. |

## Etape planificate

Criteriile de mai jos descriu verificări viitoare.

| Etapă | Obiectiv | Dependențe | Criterii de acceptare |
| --- | --- | --- | --- |
| 3A | Procesor tridimensional în RECALL OS | 2.5A | Procesorul poate fi rotit la 360°. Selectarea unei componente afișează explicația aferentă. |
| 3B | Asamblare hardware și tranziții | 3A | Ansamblul trece în vedere explodată și se recompune. Modul schematic și dezactivarea tranzițiilor păstrează accesul la lecție. |
| 4A | Generarea procedurală Silicon World | 2.5C | Aceleași date de intrare reproduc structurile unei lumi după reîncărcare. Două istorice distincte păstrează progresul separat. |
| 4B | Civilizație și explorare | 4A, 2.5B | Un istoric de test traversează cele cinci stadii. Cele trei niveluri permit accesul la exerciții, iar Time Machine reproduce o stare trecută fără pierderi. |
| 5A | MEMORY LAB | 2.5B | Pașii vizualizați corespund unor execuții C++ de referință, inclusiv la realocarea unui vector și revenirea din recursivitate. |
| 5B | DEBUG ARENA | 2.5B, 5A | Testele reproduc eroarea istorică de indexare și confirmă că soluția corectă elimină cardul selectat inclusiv la capetele colecției. |
| 6A | Finisare vizuală | 3B, 4B, 5B | Capturile pe mobil și desktop confirmă lizibilitatea și continuitatea navigării în stările normale, goale și de eroare. |
| 6B | Performanță, accesibilitate și securitate | 6A | Sunt documentate măsurători pe Intel UHD, navigare din tastatură, verificări cu cititor de ecran și teste de import invalid fără pierderi de date. |
| 7A | Prezentare publică și lansare | 6B | O instalare curată reproduce versiunea publicată. Legăturile și fluxul primei lecții sunt verificate după publicare. |
| 7B | Trailer cinematic și portofoliu | 7A | Materialul video și pagina de portofoliu prezintă fluxuri reproductibile din versiunea lansată, fără date personale. |
