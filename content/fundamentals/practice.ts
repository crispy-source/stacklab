import { unit } from "../exercise"

export const foundations = [
  unit("easy", "expressions")(
    "baza-cast",
    "output",
    "Ce valoare se afișează dacă total este convertit la double înainte de împărțire?",
    "3.5",
    "Primul operand devine 7.0. Împărțirea se face în numere reale și păstrează jumătatea.",
    "int total=7, n=2;\ncout << static_cast<double>(total)/n;",
  ),
  unit("easy", "conditions")(
    "baza-switch",
    "output",
    "Ce litere se afișează dacă lipsește primul break?",
    "BC",
    "Execuția începe la case 2 și continuă la case 3. Abia acolo break oprește instrucțiunea switch.",
    "int x=2;\nswitch(x){\n  case 2: cout << 'B';\n  case 3: cout << 'C'; break;\n  default: cout << 'D';\n}",
  ),
  unit("easy", "arrays")(
    "baza-partial",
    "output",
    "Ce afișează programul pentru a[4] când lista de inițializare conține două valori?",
    "0",
    "După inițializare, tabloul este {8, 9, 0, 0, 0}. Lista mai scurtă decât dimensiunea tabloului lasă trei elemente care se inițializează cu zero.",
    "int a[5]={8,9};\ncout << a[4];",
  ),
  unit("easy", "io")(
    "baza-linie",
    "choice",
    "Utilizatorul tastează „Ana Maria” și apasă Enter. Ce valoare primește șirul nume la citirea prin std::cin >> nume?",
    "Ana",
    "Citirea prin >> se oprește la primul spațiu dintre cuvinte. Pentru ambele cuvinte poți folosi std::getline(std::cin, nume).",
    "",
    ["Ana Maria", "Maria"],
  ),
]
