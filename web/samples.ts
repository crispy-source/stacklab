// Fiecare rând conține întrebarea, răspunsul, explicația și un exemplu opțional.
type Lesson = [string, string, string, string?]
export const samples: { title: string; tags: string[]; cards: Lesson[] }[] = [
  {
    title: "Fundamente C++",
    tags: ["C++20", "Clase", "Referințe"],
    cards: [
      [
        "Ce este o clasă în C++?",
        "Un tip definit de programator care grupează date și operații.",
        "Fiecare instanță are propriile câmpuri nestatice. Metodele pot proteja regulile tipului.",
        "class Card {\npublic:\n    std::string question;\n};",
      ],
      [
        "Ce face un constructor?",
        "Inițializează un obiect.",
        "Lista de inițializare construiește direct membrii, în ordinea declarării lor în clasă.",
        "Card(std::string q) : question(std::move(q)) {}",
      ],
      [
        "Ce acces au implicit membrii unei clase?",
        "În class sunt private, în struct sunt public.",
        "Poți schimba accesul cu public, protected și private.",
      ],
      [
        "Ce reprezintă o referință T&?",
        "Un alt nume pentru un obiect existent.",
        "Atribuirea prin referință modifică obiectul desemnat.",
        "int x = 1;\nint& y = x;\ny = 9; // x devine 9",
      ],
      [
        "De ce ai transmite un șir prin const std::string&?",
        "Îl poți citi fără a copia șirul primit.",
        "Referința interzice modificarea obiectului prin acel parametru.",
        "void print(const std::string& text);",
      ],
      [
        "Când devine o referință suspendată?",
        "Când se încheie durata de viață a obiectului referit.",
        "Returnarea unei referințe la o variabilă locală automată este un exemplu.",
      ],
      [
        "Ce promite o metodă marcată const?",
        "Lasă nemodificați membrii nestatici obișnuiți prin acest obiect.",
        "Metoda poate fi apelată și pe obiecte constante. Membrii mutable sunt o excepție.",
        "int size() const { return count; }",
      ],
      [
        "Ce este un destructor?",
        "O funcție specială apelată la distrugerea obiectului.",
        "În RAII, distrugerea obiectului eliberează resursa pe care o deține.",
      ],
    ],
  },
  {
    title: "Containere STL",
    tags: ["STL", "vector", "map"],
    cards: [
      [
        "Cum sunt dispuse elementele unui std::vector<int>?",
        "Contiguu în memorie.",
        "Poți accesa direct un element prin indice în timp constant.",
        "std::vector<int> v{2, 4, 8};\nint x = v[1]; // 4",
      ],
      [
        "Care este diferența dintre size() și capacity()?",
        "size() numără elementele, capacity() arată câte încap fără realocare.",
        "reserve() poate crește capacitatea fără a crea elemente.",
      ],
      [
        "Cum verifici un indice la accesul într-un vector?",
        "Folosești at(), care aruncă std::out_of_range la un indice invalid.",
        "În C++20, operator[] cere ca indicele să fie deja valid.",
        "auto first = v.at(0);",
      ],
      [
        "În ce ordine iterează std::map?",
        "În ordinea cheilor definită de comparator.",
        "Implicit, std::less ordonează crescător cheile întregi.",
        "std::map<int, char> m{{2,'b'}, {1,'a'}};",
      ],
      [
        "Cum găsește std::unordered_map o cheie?",
        "Folosește o funcție hash pentru a selecta un compartiment, apoi compară cheile.",
        "Coliziunile sunt posibile. Ordinea de parcurgere nu este garantată.",
      ],
      [
        "Ce face operator[] pentru o cheie absentă din map?",
        "Inserează cheia și construiește valoarea asociată.",
        "Pentru int cu alocatorul implicit, valoarea inițială este zero. Folosește find pentru o citire fără inserare.",
        "std::map<int,int> m;\n++m[7]; // 1",
      ],
      [
        "Cum testezi existența unei chei în C++20?",
        "Metoda contains(key) întoarce un bool.",
        "Este disponibilă atât pentru map cât și pentru unordered_map.",
        "if (meniu.contains(2)) meniu.at(2)();",
      ],
      [
        "De ce poate fi eliminat alt card în eliminaCard()?",
        "Lista pornește de la 0, dar funcția scade 1 din numărul introdus.",
        "În prototip poți afișa i + 1. În STACKLAB selectăm cardul printr-un ID stabil.",
      ],
    ],
  },
  {
    title: "Iteratori și algoritmi",
    tags: ["STL", "Algoritmi"],
    cards: [
      [
        "Ce poziție reprezintă end()?",
        "Poziția de după ultimul element.",
        "Nu o dereferenția. Pentru un container gol, begin() și end() coincid.",
      ],
      [
        "Ce înseamnă intervalul [first, last)?",
        "Include poziția first și exclude poziția last.",
        "Dacă first == last, intervalul este gol.",
      ],
      [
        "Ce întoarce std::find la eșec?",
        "Iteratorul de sfârșit al intervalului primit.",
        "Compară rezultatul cu last înainte să îl dereferențiezi.",
        "auto it = std::find(v.begin(), v.end(), 7);",
      ],
      [
        "Ce se întâmplă cu iteratorii la realocarea vectorului?",
        "Toți iteratorii, pointerii și referințele către elemente sunt invalidați.",
        "Elementele au fost mutate sau copiate în altă zonă de memorie.",
      ],
      [
        "Cum continui iterarea după vector::erase?",
        "Păstrezi iteratorul întors de erase.",
        "Acesta indică elementul următor sau end() dacă ai șters ultimul element.",
        "it = v.erase(it);",
      ],
      [
        "Ce fel de iteratori cere std::sort?",
        "Iteratori cu acces aleatoriu.",
        "Un vector îi oferă. Pentru std::list există metoda sort().",
        "std::sort(v.begin(), v.end());",
      ],
      [
        "Cum amesteci un vector cu o sămânță fixă?",
        "Transmiți un generator inițializat explicit către std::shuffle.",
        "Aceeași implementare și aceleași intrări reproduc ordinea.",
        "std::mt19937 rng(42);\nstd::shuffle(v.begin(), v.end(), rng);",
      ],
      [
        "Ce calculează std::count_if?",
        "Numărul elementelor pentru care predicatul este adevărat.",
        "Fiecare element din interval este testat o dată.",
        "auto n = std::count_if(v.begin(), v.end(),\n    [](int x) { return x > 0; });",
      ],
    ],
  },
  {
    title: "Complexitate și dispatch",
    tags: ["Big O", "Funcții"],
    cards: [
      [
        "Ce exprimă notația O(n)?",
        "O limită superioară asimptotică liniară.",
        "Pentru n suficient de mare, costul este cel mult o constantă înmulțită cu n.",
      ],
      [
        "Ce cost are push_back pe un vector?",
        "O(1) amortizat.",
        "O realocare individuală poate cere O(n) mutări sau copii.",
      ],
      [
        "Cât costă ștergerea primului element dintr-un vector?",
        "O(n) pentru deplasarea celorlalte elemente.",
        "Ștergerea ultimului element cu pop_back are cost constant.",
      ],
      [
        "Cât costă o căutare în std::map?",
        "O(log n) comparații de chei.",
        "Costul unei comparații depinde de tipul cheii.",
      ],
      [
        "Cât costă căutarea în std::unordered_map?",
        "O(1) în medie și O(n) în cel mai rău caz.",
        "Multe coliziuni pot obliga căutarea să examineze numeroase chei.",
      ],
      [
        "Ce înseamnă function dispatch într-un meniu?",
        "Selectarea și apelarea funcției asociate unei comenzi.",
        "O hartă poate asocia o comandă numerică unei funcții.",
        "if (auto it = menu.find(cmd); it != menu.end())\n    it->second();",
      ],
      [
        "Ce poate stoca std::function<void()>?",
        "Un obiect apelabil compatibil cu un apel fără argumente și rezultat ignorat.",
        "În C++20 ținta trebuie să poată fi copiată. Poți folosi o funcție sau o lambda cu capturi.",
        "std::function<void()> action = [&] { ++count; };",
      ],
      [
        "De ce scriem meniu[1] = adaugaCard fără paranteze?",
        "Pentru a păstra funcția în meniu pentru un apel ulterior.",
        "Cu paranteze, funcția s-ar executa imediat. O funcție void nu produce o valoare de atribuit.",
        "meniu[1] = adaugaCard;\nmeniu.at(1)();",
      ],
    ],
  },
]
