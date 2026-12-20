import type { SampleDeck } from "../samples"

export const iterators: SampleDeck = {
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
}
