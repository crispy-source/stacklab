import { unit } from "../exercise"
import { adapt } from "./sources"

const mi = adapt.bind(null, "mi"),
  sn = adapt.bind(null, "sn")
export const bacCards = [
  mi(
    "I.1",
    unit("easy", "integers")(
      "bac-rest",
      "output",
      "Ce valoare afișează instrucțiunea?",
      "9",
      "Împărțirea lui 29 la 6 dă câtul 4 și restul 5. Operatorii / și % se aplică înaintea adunării.",
      "cout << 29 / 6 + 29 % 6;",
    ),
  ),
  mi(
    "I.2",
    unit("medium", "recursion")(
      "bac-ordine",
      "trace",
      "Ce cifre afișează apelul f(4), fără spații?",
      "4213",
      "La coborâre se afișează valorile pare, 4 și 2. La revenire se afișează valorile impare, întâi 1, apoi 3. Apelul f(0) nu afișează nimic.",
      "void f(int n) {\n  if (n == 0) return;\n  if(n%2==0) cout << n;\n  f(n-1);\n  if(n%2==1) cout << n;\n}",
    ),
  ),
  mi(
    "I.3",
    unit("easy", "matrix")(
      "bac-dimensiuni",
      "choice",
      "Într-un tablou t, primul indice indică ziua, iar al doilea ora. Ce declarație permite memorarea a câte 8 temperaturi cu zecimale pentru fiecare dintre cele 6 zile?",
      "double t[6][8];",
      "Primul indice identifică rândul, iar al doilea coloana. Tipul int ar pierde partea fracționară.",
      "",
      ["int t[6][8];", "double t[8][6];", "double t[6][7];"],
    ),
  ),
  mi(
    "I.4",
    unit("medium", "backtrack")(
      "bac-coduri",
      "trace",
      "Câte coduri de patru cifre distincte au primele două cifre impare și ultimele două pare? Cifra 0 este permisă.",
      "400",
      "Alegem prima cifră impară în 5 moduri și a doua în 4. Cele cinci cifre pare includ și 0. Avem din nou 5, apoi 4 opțiuni. Rezultă 5 · 4 · 5 · 4 = 400.",
    ),
  ),
  mi(
    "I.5",
    unit("hard", "graph")(
      "bac-arce",
      "reason",
      "Un graf orientat simplu are 6 vârfuri și nu conține circuite. Câte arce poate avea cel mult?",
      "15",
      "Între două vârfuri nu putem pune ambele arce, deoarece am obține un circuit de lungime 2. Sunt 6 · 5 / 2 = 15 perechi. Limita se atinge orientând fiecare arc de la numărul mai mic spre cel mai mare. Nu putem reveni la vârful de plecare.",
      "",
      ["5", "30", "12"],
    ),
  ),
  mi(
    "II.1.a",
    unit("easy", "loops")(
      "bac-patrat",
      "output",
      "Ce număr afișează secvența de cod?",
      "36",
      "Pentru x = 5, pătratul este 25. La x = 6 se obține 36, primul pătrat perfect cel puțin egal cu 26.",
      "int x=1;\nwhile (x*x < 26) ++x;\ncout << x*x;",
    ),
  ),
  mi(
    "II.1.b",
    unit("medium", "conditions")(
      "bac-limite",
      "trace",
      "Pentru câte valori naturale nenule ale lui m este 49 primul pătrat perfect din intervalul închis [m, 60]?",
      "13",
      "Trebuie să excludem pătratul precedent, 36, dar să păstrăm 49. Valorile admise sunt 37, 38, …, 49. La numărare includem ambele capete, deci 49 − 37 + 1 = 13.",
    ),
  ),
  mi(
    "II.2",
    unit("medium", "graph")(
      "bac-euler",
      "choice",
      "Adevărat sau fals? Într-un graf format din două triunghiuri fără vârfuri comune, fără alte muchii, există un traseu închis care parcurge fiecare muchie exact o dată.",
      "Fals",
      "Un astfel de traseu se numește circuit eulerian. Toate gradele sunt pare, dar cele două triunghiuri sunt separate. Din primul nu se poate ajunge în al doilea.",
      "",
      ["Adevărat"],
    ),
  ),
  mi(
    "II.3",
    unit("easy", "classes")(
      "bac-camp",
      "choice",
      "Ce valoare are p.date[1] după inițializare?",
      "8",
      "Câmpul date este un tablou indexat de la 0. Elementul cu indicele 1 este al doilea.",
      "struct Produs { int cod, date[3]; };\nProdus p = {42, {5, 8, 3}};",
      ["42", "5", "3"],
    ),
  ),
  mi(
    "III.1",
    unit("medium", "digits")(
      "bac-prag",
      "trace",
      "Câte numere de două cifre au fiecare cifră cel puțin egală cu cifra unităților lui 128?",
      "4",
      "Pragul este 8. Pentru fiecare dintre cele două poziții putem alege 8 sau 9. Obținem 88, 89, 98 și 99.",
    ),
  ),
  mi(
    "III.2",
    unit("easy", "strings")(
      "bac-jumatati",
      "choice",
      "În cuvântul „caiete” schimbăm între ele cele două jumătăți, păstrând ordinea literelor din fiecare. Ce obținem?",
      "etecai",
      "Separăm „cai” de „ete”, apoi scriem a doua parte înaintea primeia.",
      "",
      ["eteiac", "iacete", "caiete"],
    ),
  ),
  mi(
    "III.3",
    unit("medium", "conditions")(
      "bac-interval",
      "choice",
      "Un laborator este deschis între orele 10 și 16. Care interval permite cel puțin o oră întreagă de lucru în laborator?",
      "15–18",
      "Intervalul comun începe la ora mai târzie dintre 10 și 15 și se încheie la ora mai devreme dintre 16 și 18. Rămâne exact o oră. Un singur capăt comun nu este suficient.",
      "",
      ["8–10", "16–19", "17–20"],
    ),
  ),
  sn(
    "I.2",
    unit("medium", "search")(
      "bac-mijloc",
      "choice",
      "Căutăm binar 15 în (2, 5, 8, 11, 14, 15, 20). Ce valori comparăm cu 15, în ordine, până la găsirea lui?",
      "11, 15",
      "Mijlocul tabloului conține 11. Cum 15 > 11, rămân 14, 15 și 20. Mijlocul noului interval conține chiar 15.",
      "",
      ["11, 14, 15", "8, 14, 15", "11, 20, 15"],
    ),
  ),
  sn(
    "I.3",
    unit("medium", "expressions")(
      "bac-floor",
      "choice",
      "Ce valoare are floor(4 − √18)? Funcția floor întoarce cel mai mare întreg care nu depășește argumentul.",
      "−1",
      "Deoarece 4 < √18 < 5, diferența este strict între −1 și 0. Rotunjirea în jos dă −1. Eliminarea părții fracționare ar da 0.",
      "",
      ["0", "1", "−2"],
    ),
  ),
  sn(
    "I.4",
    unit("easy", "variables")(
      "bac-suma",
      "output",
      "Ce valori au x și y la sfârșitul secvenței? Scrie exact ce se afișează.",
      "4 9",
      "După adunare, x este 13. Prima scădere dă y = 13 − 4 = 9, iar a doua dă x = 13 − 9 = 4.",
      "int x=9, y=4;\nx=x+y; y=x-y; x=x-y;\ncout << x << ' ' << y;",
    ),
  ),
  sn(
    "I.5",
    unit("medium", "loops")(
      "bac-factoriale",
      "output",
      "Ce produs se afișează după cele două iterații?",
      "720",
      "La i = 3, f devine 6 și p devine 6. La i = 5, f păstrează factorii anteriori și ajunge la 6 · 4 · 5 = 120. Produsul este 6 · 120.",
      "int f=1, p=1;\nfor(int i=3;i<=5;i+=2){\n  f *= (i-1)*i; p *= f;\n}\ncout << p;",
    ),
  ),
  sn(
    "II.2",
    unit("medium", "sort")(
      "bac-interclasare",
      "trace",
      "Interclasăm crescător A = (2, 8, 10) și B = (3, 5, 9). Comparăm mereu primele valori rămase și eliminăm minimul. De câte ori participă 8 la o comparație?",
      "3",
      "După ce alegem 2, valoarea 8 se compară cu 3, apoi cu 5. Abia la comparația cu 9 alegem 8. Și această ultimă comparație se numără.",
    ),
  ),
  sn(
    "II.3",
    unit("easy", "io")(
      "bac-mesaj",
      "output",
      "Ce text afișează programul pentru categoria indicată? Păstrează spațiul dintre cuvinte.",
      "acces DA",
      "Litera V diferă de N, deci se alege textul DA. Spațiul este deja inclus în primul șir.",
      'char c=\'V\';\ncout << "acces " << (c!=\'N\' ? "DA" : "NU");',
    ),
  ),
  sn(
    "III.2",
    unit("medium", "arrays")(
      "bac-indice",
      "choice",
      "Un tablou are 12 elemente, cu indici de la 0 la 11. După schimbarea celor două jumătăți între ele, la ce indice ajunge elementul aflat inițial la indicele 9?",
      "3",
      "Fiecare jumătate are 6 elemente. Elementele din a doua jumătate se deplasează spre stânga cu 6 poziții. Obținem 9 − 6 = 3.",
      "",
      ["2", "4", "6"],
    ),
  ),
  sn(
    "III.3",
    unit("hard", "cost")(
      "bac-vizite",
      "reason",
      "Citim o singură dată n intervale orare, cu limite întregi. Numărăm intervalele care au cel puțin o oră în comun cu intervalul fix [9, 15]. Cum crește memoria auxiliară minimă în funcție de n, dacă fiecare limită și contorul încap în câte un întreg?",
      "Θ(1)",
      "Păstrăm un contor și cele două limite curente. Pentru [a, b] verificăm dacă min(b, 15) − max(a, 9) ≥ 1, apoi putem uita perechea. De exemplu, [14, 17] contribuie cu o vizită. Citim n perechi, dar nu avem nevoie de un tablou cu n elemente.",
      "",
      ["Θ(n)", "Θ(n²)"],
    ),
  ),
]
