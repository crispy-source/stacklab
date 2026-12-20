import type { SampleDeck } from "../samples"

export const containers: SampleDeck = {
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
}
