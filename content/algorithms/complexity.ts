import type { SampleDeck } from "../samples"

export const complexity: SampleDeck = {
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
}
