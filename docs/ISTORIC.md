# STACKLAB · Istoric

1. **flashcards.cpp** a început ca un program C++ de consolă scris independent de autor. La `8405497`, clasa `Flashcard`, colecția și meniul erau în același fișier. Datele existau doar pe durata rulării.
2. **STACKLAB** a introdus motorul C++20 comun, identificatori stabili, colecții JSON și interfața web prin WebAssembly. Dezvoltarea platformei a beneficiat de asistență AI. Versiunea `f80656c` este reperul stabil al etapelor 1 și 2.
3. **Etapa 2.4B** a redenumit același depozit GitHub din `crispy-source/flashcards.cpp` în [crispy-source/stacklab](https://github.com/crispy-source/stacklab). Fișierul original s-a mutat din rădăcină în [legacy/main.cpp](../legacy/main.cpp) fără modificări. Pentru a urmări mutarea, rulează `git log --follow -- legacy/main.cpp`.

## Lectură ghidată a programului inițial

Am analizat versiunea `8405497` din ramura `main`. Singurul fișier sursă era [main.cpp](../legacy/main.cpp), păstrat integral. CMake configura un executabil C++20, README descria prototipul și `.gitignore` excludea rezultatele compilării. Numerele de linie de mai jos se referă la sursa originală.

## De ce dispare alt card?

În `eliminaCard()`, liniile 76–77 afișează indicele din vector. Linia 81 validează un **număr de ordine** între 1 și dimensiunea colecției. La linia 86, `erase(begin() + nr_sters - 1)` îl transformă în indice.

| Ce tastezi pentru lista 0.A, 1.B, 2.C | Ce face programul |
| --- | --- |
| 0 | Respinge prima opțiune afișată |
| 1 | Șterge A, deși eticheta 1 apare lângă B |
| 2 | Șterge B |
| 3 | Șterge C, deși eticheta 3 lipsește |

Pentru intrări numerice valide, verificarea păstrează iteratorul în interval. Eroarea ține de corespondența dintre etichetă și obiect. Cu un singur card, singura etichetă afișată este respinsă.

**Reparație locală pentru exercițiu.** Afișează `i + 1` și păstrează validarea și scăderea. Alternativ, afișează `i`, acceptă `0 <= i < size()` și elimină scăderea. Verifică întâi dacă citirea a reușit. Pentru STACKLAB am ales un ID stabil, deoarece locul lui C se schimbă după ștergerea lui A.

## Ce se întâmplă cu intrarea?

- `adaugaCard()` (19–33) folosește corect `getline` pentru spațiile din propoziții. După `cin >> choice`, `cin.ignore()` consumă însă un singur caracter. Pentru intrarea „1   ” urmată de Enter, restul spațiilor pot deveni întrebarea. `clear()` resetează indicatorii fluxului și lasă caracterele necitite în el.
- Liniile 79 și 122 nu verifică rezultatul lui `>>`. O literă în loc de număr activează `failbit`. Citirile următoare pot eșua imediat și meniul se poate repeta fără progres. Sfârșitul intrării trebuie tratat separat. O citire eșuată la mijlocul unui card poate lăsa text incomplet.
- `AlegeRandom()` folosește `ignore()` și `get()` (59–60). Caracterele rămase pot declanșa răspunsul prematur. Cu `cin.tie(NULL)`, un mesaj de prompt fără golirea explicită a tamponului poate să apară târziu.
- CLI-ul nou citește linii întregi. `from_chars` trebuie să consume toate caracterele unei opțiuni numerice. La EOF, programul termină bucla fără să adauge un card incomplet.

## Cine deține colecția?

`Flashcard` (4–15) grupează bine întrebarea și răspunsul. Constructorul primește șiruri prin valoare și apoi le copiază prin atribuire. O listă de inițializare și mutarea parametrilor ar evita aceste copii. Vectorul global `colectie` (17) este accesibil tuturor funcțiilor. Două sesiuni independente ar modifica aceleași date, iar un test ar trebui să curețe globalul înaintea următorului.

Funcțiile amestecă afișarea, citirea și modificările. De exemplu, pentru a testa ștergerea trebuia simulată tastatura. În noua variantă, `engine.remove(id)` se poate apela direct. Fiecare test deține propria instanță. `iesire()` (91–94) afișa doar salutul, iar condiția din `while` oprea programul. Nicio funcție nu salva datele pe disc. La ieșire vectorul era distrus.

## Ce costă operațiile?

Cu n carduri, accesul prin indice în vector costă O(1), adăugarea la sfârșit O(1) amortizat, iar listarea O(n) plus costul textului. Ștergerea la început mută până la n−1 elemente, deci O(n). Pozițiile se schimbă și iteratorii de la poziția ștearsă încolo devin invalizi.

`map<int, function<void()>> meniu` (102–125) este o idee utilă pentru învățarea asocierii cheie–acțiune. Cu m comenzi, `count` urmat de `operator[]` face două căutări O(log m). Un singur `find` oferă și verificarea și funcția. În CLI-ul nou, aceeași hartă furnizează și etichetele afișate în ordine.

## Aleatoriu, limite și portabilitate

Listarea, alegerea și ștergerea verifică deja `empty()`. Aceasta protejează inclusiv operația modulo de împărțirea la zero. În STACKLAB, căutarea întoarce o listă goală, iar o sesiune fără rezultate este deja terminată. Cererea unui card curent în această stare produce o eroare controlată.

`srand(time(NULL))` (100) poate da aceeași secvență la porniri în aceeași secundă. `rand() % n` (55) poate favoriza unele resturi când n nu divide exact numărul valorilor posibile. Dacă n depășește `RAND_MAX + 1` în sens matematic, unele poziții sunt inaccesibile. Extragerile succesive pot repeta imediat același card. Motorul nou amestecă o listă de ID-uri o singură dată pe sesiune.

`<bits/stdc++.h>` este specific libstdc++. Liniile 42, 76 și 81 combină `int` cu dimensiunea fără semn a vectorului. Programul depinde și de codificarea terminalului. Motorul nou include antete standard explicite, validează textul UTF-8 și separă consola de codul compilat pentru browser.
