// Referință pentru migrarea exactă a exemplelor 2.4B și 2.5A. Nu se afișează.
export const previous = new Map<string,{question:string;answer:string;explanation:string;code:string;difficulty:string;tags:string[]}>(
[
  [
    "clasa",
    {
      "question": "Ce este o clasă în C++?",
      "answer": "Un tip definit de programator care grupează date și operații.",
      "explanation": "Fiecare instanță are propriile câmpuri nestatice. Metodele pot proteja regulile tipului.",
      "code": "class Card {\npublic:\n    std::string question;\n};",
      "difficulty": "easy",
      "tags": [
        "C++20",
        "Clase"
      ]
    }
  ],
  [
    "constructor",
    {
      "question": "Ce face un constructor?",
      "answer": "Inițializează un obiect.",
      "explanation": "Lista de inițializare construiește direct membrii, în ordinea declarării lor în clasă.",
      "code": "Card(std::string q) : question(std::move(q)) {}",
      "difficulty": "easy",
      "tags": [
        "C++20",
        "Clase"
      ]
    }
  ],
  [
    "acces",
    {
      "question": "Ce acces au implicit membrii unei clase?",
      "answer": "În class sunt private, în struct sunt public.",
      "explanation": "Poți schimba accesul cu public, protected și private.",
      "code": "",
      "difficulty": "easy",
      "tags": [
        "C++20",
        "Clase"
      ]
    }
  ],
  [
    "alias",
    {
      "question": "Ce reprezintă o referință T&?",
      "answer": "Un alt nume pentru un obiect existent.",
      "explanation": "Atribuirea prin referință modifică obiectul desemnat.",
      "code": "int x = 1;\nint& y = x;\ny = 9; // x devine 9",
      "difficulty": "easy",
      "tags": [
        "C++20",
        "Referințe"
      ]
    }
  ],
  [
    "parametru",
    {
      "question": "De ce ai transmite un șir prin const std::string&?",
      "answer": "Îl poți citi fără a copia șirul primit.",
      "explanation": "Referința interzice modificarea obiectului prin acel parametru.",
      "code": "void print(const std::string& text);",
      "difficulty": "medium",
      "tags": [
        "C++20",
        "Referințe"
      ]
    }
  ],
  [
    "suspendata",
    {
      "question": "Când devine o referință suspendată?",
      "answer": "Când se încheie durata de viață a obiectului referit.",
      "explanation": "Returnarea unei referințe la o variabilă locală automată este un exemplu.",
      "code": "",
      "difficulty": "hard",
      "tags": [
        "C++20",
        "Referințe"
      ]
    }
  ],
  [
    "metoda-const",
    {
      "question": "Ce promite o metodă marcată const?",
      "answer": "Lasă nemodificați membrii nestatici obișnuiți prin acest obiect.",
      "explanation": "Metoda poate fi apelată și pe obiecte constante. Membrii mutable sunt o excepție.",
      "code": "int size() const { return count; }",
      "difficulty": "hard",
      "tags": [
        "C++20",
        "Clase"
      ]
    }
  ],
  [
    "destructor",
    {
      "question": "Ce este un destructor?",
      "answer": "O funcție specială apelată la distrugerea obiectului.",
      "explanation": "În RAII, distrugerea obiectului eliberează resursa pe care o deține.",
      "code": "",
      "difficulty": "medium",
      "tags": [
        "C++20",
        "Clase"
      ]
    }
  ],
  [
    "contiguu",
    {
      "question": "Cum sunt dispuse elementele unui std::vector<int>?",
      "answer": "Contiguu în memorie.",
      "explanation": "Poți accesa direct un element prin indice în timp constant.",
      "code": "std::vector<int> v{2, 4, 8};\nint x = v[1]; // 4",
      "difficulty": "easy",
      "tags": [
        "STL",
        "Vectori"
      ]
    }
  ],
  [
    "capacitate",
    {
      "question": "Care este diferența dintre size() și capacity()?",
      "answer": "size() numără elementele, capacity() arată câte încap fără realocare.",
      "explanation": "reserve() poate crește capacitatea fără a crea elemente.",
      "code": "",
      "difficulty": "medium",
      "tags": [
        "STL",
        "Vectori"
      ]
    }
  ],
  [
    "verificare",
    {
      "question": "Cum verifici un indice la accesul într-un vector?",
      "answer": "Folosești at(), care aruncă std::out_of_range la un indice invalid.",
      "explanation": "În C++20, operator[] cere ca indicele să fie deja valid.",
      "code": "auto first = v.at(0);",
      "difficulty": "easy",
      "tags": [
        "STL",
        "Vectori"
      ]
    }
  ],
  [
    "ordine-map",
    {
      "question": "În ce ordine iterează std::map?",
      "answer": "În ordinea cheilor definită de comparator.",
      "explanation": "Implicit, std::less ordonează crescător cheile întregi.",
      "code": "std::map<int, char> m{{2,'b'}, {1,'a'}};",
      "difficulty": "medium",
      "tags": [
        "STL",
        "Mapări"
      ]
    }
  ],
  [
    "compartiment",
    {
      "question": "Cum găsește std::unordered_map o cheie?",
      "answer": "Folosește o funcție hash pentru a selecta un compartiment, apoi compară cheile.",
      "explanation": "Coliziunile sunt posibile. Ordinea de parcurgere nu este garantată.",
      "code": "",
      "difficulty": "hard",
      "tags": [
        "STL",
        "Mapări"
      ]
    }
  ],
  [
    "insertie-map",
    {
      "question": "Ce face operator[] pentru o cheie absentă din map?",
      "answer": "Inserează cheia și construiește valoarea asociată.",
      "explanation": "Pentru int cu alocatorul implicit, valoarea inițială este zero. Folosește find pentru o citire fără inserare.",
      "code": "std::map<int,int> m;\n++m[7]; // 1",
      "difficulty": "hard",
      "tags": [
        "STL",
        "Mapări"
      ]
    }
  ],
  [
    "contains",
    {
      "question": "Cum testezi existența unei chei în C++20?",
      "answer": "Metoda contains(key) întoarce un bool.",
      "explanation": "Este disponibilă atât pentru map cât și pentru unordered_map.",
      "code": "if (meniu.contains(2)) meniu.at(2)();",
      "difficulty": "easy",
      "tags": [
        "STL",
        "Mapări"
      ]
    }
  ],
  [
    "eliminare",
    {
      "question": "De ce poate fi eliminat alt card în eliminaCard()?",
      "answer": "Lista pornește de la 0, dar funcția scade 1 din numărul introdus.",
      "explanation": "În prototip poți afișa i + 1. În STACKLAB selectăm cardul printr-un ID stabil.",
      "code": "",
      "difficulty": "medium",
      "tags": [
        "STL",
        "Vectori"
      ]
    }
  ],
  [
    "end",
    {
      "question": "Ce poziție reprezintă end()?",
      "answer": "Poziția de după ultimul element.",
      "explanation": "Nu o dereferenția. Pentru un container gol, begin() și end() coincid.",
      "code": "",
      "difficulty": "easy",
      "tags": [
        "STL",
        "Iteratori"
      ]
    }
  ],
  [
    "interval",
    {
      "question": "Ce înseamnă intervalul [first, last)?",
      "answer": "Include poziția first și exclude poziția last.",
      "explanation": "Dacă first == last, intervalul este gol.",
      "code": "",
      "difficulty": "easy",
      "tags": [
        "STL",
        "Iteratori"
      ]
    }
  ],
  [
    "find",
    {
      "question": "Ce întoarce std::find la eșec?",
      "answer": "Iteratorul de sfârșit al intervalului primit.",
      "explanation": "Compară rezultatul cu last înainte să îl dereferențiezi.",
      "code": "auto it = std::find(v.begin(), v.end(), 7);",
      "difficulty": "easy",
      "tags": [
        "STL",
        "Algoritmi"
      ]
    }
  ],
  [
    "realocare",
    {
      "question": "Ce se întâmplă cu iteratorii la realocarea vectorului?",
      "answer": "Toți iteratorii, pointerii și referințele către elemente sunt invalidați.",
      "explanation": "Elementele au fost mutate sau copiate în altă zonă de memorie.",
      "code": "",
      "difficulty": "hard",
      "tags": [
        "STL",
        "Iteratori"
      ]
    }
  ],
  [
    "erase",
    {
      "question": "Cum continui iterarea după vector::erase?",
      "answer": "Păstrezi iteratorul întors de erase.",
      "explanation": "Acesta indică elementul următor sau end() dacă ai șters ultimul element.",
      "code": "it = v.erase(it);",
      "difficulty": "hard",
      "tags": [
        "STL",
        "Iteratori"
      ]
    }
  ],
  [
    "sort-it",
    {
      "question": "Ce fel de iteratori cere std::sort?",
      "answer": "Iteratori cu acces aleatoriu.",
      "explanation": "Un vector îi oferă. Pentru std::list există metoda sort().",
      "code": "std::sort(v.begin(), v.end());",
      "difficulty": "medium",
      "tags": [
        "STL",
        "Algoritmi"
      ]
    }
  ],
  [
    "shuffle",
    {
      "question": "Cum amesteci un vector cu o sămânță fixă?",
      "answer": "Transmiți un generator inițializat explicit către std::shuffle.",
      "explanation": "Aceeași implementare și aceleași intrări reproduc ordinea.",
      "code": "std::mt19937 rng(42);\nstd::shuffle(v.begin(), v.end(), rng);",
      "difficulty": "medium",
      "tags": [
        "STL",
        "Algoritmi"
      ]
    }
  ],
  [
    "predicate",
    {
      "question": "Ce calculează std::count_if?",
      "answer": "Numărul elementelor pentru care predicatul este adevărat.",
      "explanation": "Fiecare element din interval este testat o dată.",
      "code": "auto n = std::count_if(v.begin(), v.end(),\n    [](int x) { return x > 0; });",
      "difficulty": "easy",
      "tags": [
        "STL",
        "Algoritmi"
      ]
    }
  ],
  [
    "limita",
    {
      "question": "Ce exprimă notația O(n)?",
      "answer": "O limită superioară asimptotică liniară.",
      "explanation": "Pentru n suficient de mare, costul este cel mult o constantă înmulțită cu n.",
      "code": "",
      "difficulty": "easy",
      "tags": [
        "Big O",
        "Complexitate"
      ]
    }
  ],
  [
    "amortizat",
    {
      "question": "Ce cost are push_back pe un vector?",
      "answer": "O(1) amortizat.",
      "explanation": "O realocare individuală poate cere O(n) mutări sau copii.",
      "code": "",
      "difficulty": "hard",
      "tags": [
        "Big O",
        "Complexitate"
      ]
    }
  ],
  [
    "deplasari",
    {
      "question": "Cât costă ștergerea primului element dintr-un vector?",
      "answer": "O(n) pentru deplasarea celorlalte elemente.",
      "explanation": "Ștergerea ultimului element cu pop_back are cost constant.",
      "code": "",
      "difficulty": "medium",
      "tags": [
        "Big O",
        "Complexitate"
      ]
    }
  ],
  [
    "log-map",
    {
      "question": "Cât costă o căutare în std::map?",
      "answer": "O(log n) comparații de chei.",
      "explanation": "Costul unei comparații depinde de tipul cheii.",
      "code": "",
      "difficulty": "medium",
      "tags": [
        "Big O",
        "Complexitate"
      ]
    }
  ],
  [
    "coliziuni",
    {
      "question": "Cât costă căutarea în std::unordered_map?",
      "answer": "O(1) în medie și O(n) în cel mai rău caz.",
      "explanation": "Multe coliziuni pot obliga căutarea să examineze numeroase chei.",
      "code": "",
      "difficulty": "hard",
      "tags": [
        "Big O",
        "Complexitate"
      ]
    }
  ],
  [
    "comanda",
    {
      "question": "Ce înseamnă function dispatch într-un meniu?",
      "answer": "Selectarea și apelarea funcției asociate unei comenzi.",
      "explanation": "O hartă poate asocia o comandă numerică unei funcții.",
      "code": "if (auto it = menu.find(cmd); it != menu.end())\n    it->second();",
      "difficulty": "medium",
      "tags": [
        "Big O",
        "Funcții"
      ]
    }
  ],
  [
    "apelabil",
    {
      "question": "Ce poate stoca std::function<void()>?",
      "answer": "Un obiect apelabil compatibil cu un apel fără argumente și rezultat ignorat.",
      "explanation": "În C++20 ținta trebuie să poată fi copiată. Poți folosi o funcție sau o lambda cu capturi.",
      "code": "std::function<void()> action = [&] { ++count; };",
      "difficulty": "hard",
      "tags": [
        "Big O",
        "Funcții"
      ]
    }
  ],
  [
    "paranteze",
    {
      "question": "De ce scriem meniu[1] = adaugaCard fără paranteze?",
      "answer": "Pentru a păstra funcția în meniu pentru un apel ulterior.",
      "explanation": "Cu paranteze, funcția s-ar executa imediat. O funcție void nu produce o valoare de atribuit.",
      "code": "meniu[1] = adaugaCard;\nmeniu.at(1)();",
      "difficulty": "medium",
      "tags": [
        "Big O",
        "Funcții"
      ]
    }
  ]
])

// Formulări din prima versiune interactivă, cu aceeași cheie de răspuns.
export const earlierText = new Map<string, { question?: string; explanation?: string }>([
  ["cadru", { question: "Funcția A îl apelează pe B, care apelează C. Unde revine execuția când C se termină normal?" }],
  ["litri", { explanation: "Copiezi în b valoarea de la început. Când scazi apoi doi litri din a, în b rămân tot șase." }],
  ["raii", { question: "O funcție poate ieși prin trei return-uri sau printr-o excepție prinsă de apelant. Cum te asiguri că fișierul deschis se închide pe toate căile?" }],
  ["rotire", { question: "Vrei să deplasezi elementele cu o poziție la dreapta. Ce se pierde la al doilea pas?" }],
  ["secundara", { question: "Într-o matrice pătratică indexată de la 0, ce coloană corespunde liniei i pe diagonala secundară?" }],
  ["realocare", { question: "Ce se întâmplă cu it dacă inserarea forțează realocarea?" }],
  ["erase", { question: "Într-o buclă fără incrementare automată, cum continui după ștergerea elementului curent?" }],
])
