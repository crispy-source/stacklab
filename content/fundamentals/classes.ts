import type { SampleDeck } from "../samples"

export const classes: SampleDeck = {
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
}
