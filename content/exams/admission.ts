import { unit } from "../exercise"
import { adapt } from "./sources"

const cluj = adapt.bind(null, "ubb"),
  buc = adapt.bind(null, "ub")
const iasi = adapt.bind(null, "uaic"),
  vest = adapt.bind(null, "uvt")
export const admissionCards = [
  cluj(
    "1",
    unit("medium", "recursion")(
      "ubb-cifre",
      "trace",
      "Ce valoare întoarce f(2032)?",
      "30",
      "La revenirea din recursie, fiecare cifră 2 devine 0. Valorile succesive pentru 2, 20, 203 și 2032 sunt 0, 0, 3 și 30. Zerourile de la început nu schimbă valoarea numărului.",
      "int f(int n){\n  if(!n) return 0;\n  int d=n%10;\n  return 10*f(n/10)+(d==2 ? 0 : d);\n}",
    ),
  ),
  cluj(
    "2",
    unit("hard", "cost")(
      "ubb-putere",
      "trace",
      "De câte ori se execută în total operația de înmulțire în secvența dată?",
      "6",
      "Exponentul trece prin 13, 12, 6, 3, 2, 1 și 0. Pentru cele trei valori impare înmulțim rezultatul cu baza. Pentru cele trei valori pare ridicăm baza la pătrat. Numărăm și aceste trei înmulțiri.",
      "int b=2, e=13, r=1;\nwhile(e>0){\n  if(e%2){ r*=b; --e; }\n  else { b*=b; e/=2; }\n}",
    ),
  ),
  cluj(
    "3",
    unit("medium", "expressions")(
      "ubb-baza",
      "output",
      "Cifrele sunt scrise în baza 3, de la cea mai semnificativă la cea mai puțin semnificativă. Ce număr se afișează în baza 10?",
      "19",
      "Înmulțirea cu 3 face loc cifrei următoare. Valorile succesive sunt 2, 6 și 19. Echivalent, 201 în baza 3 înseamnă 2 · 9 + 1.",
      "int a[]={2,0,1}, v=0;\nfor(int i=0;i<3;++i) v=3*v+a[i];\ncout << v;",
    ),
  ),
  cluj(
    "4",
    unit("medium", "boolean")(
      "ubb-reuniune",
      "choice",
      "Pentru x întreg, care expresie este adevărată exact când x nu aparține mulțimii {−5} ∪ [1, 4]?",
      "x != -5 && (x < 1 || x > 4)",
      "Trebuie excluse simultan valoarea −5 și intervalul închis. De exemplu, 2 diferă de −5, dar aparține intervalului. O disjuncție între cele două teste l-ar accepta.",
      "",
      ["x != -5 || x < 1 || x > 4", "x != -5 && x < 1 && x > 4", "x != -5 && (x <= 1 || x >= 4)"],
    ),
  ),
  cluj(
    "5",
    unit("hard", "search")(
      "ubb-insertie",
      "trace",
      "Tabloul (2, 4, 4, 8, 11) are indicii 0…4. Căutăm prin înjumătățiri primul indice la care putem insera 6 fără să stricăm ordinea. Ce valoare are st la final?",
      "3",
      "Intervalul de căutare exclude limita dr. La început, m = 2 și a[2] = 4, deci st devine 3. Urmează m = 4 și apoi m = 3. Ambele valori sunt mai mari decât 6, astfel că dr coboară la 4, apoi la 3. Poziția de inserare este înaintea lui 8.",
      "int a[]={2,4,4,8,11}, st=0, dr=5;\nwhile(st<dr){\n  int m=(st+dr)/2;\n  if(a[m]<6) st=m+1; else dr=m;\n}",
    ),
  ),
  cluj(
    "6",
    unit("medium", "traversal")(
      "ubb-perechi",
      "choice",
      "Parcurgem un tablou cu n ≥ 2 elemente, indexat de la 0, adunând perechile de poziții (0, 1), (2, 3) și așa mai departe. Când rămâne un element neadunat dacă folosim doar perechi complete?",
      "Când n este impar",
      "Fiecare pereche consumă două elemente. Pentru n = 5 rămâne poziția 4, iar pentru n = 6 toate pozițiile intră în perechi.",
      "",
      ["Când n este par", "Doar când n este multiplu de 3"],
    ),
  ),
  cluj(
    "11",
    unit("medium", "traversal")(
      "ubb-pozitii",
      "trace",
      "În șirul (13, 17, 26, 31, 45), numerotat de la 1, adunăm cifra unităților fiecărui termen impar aflat pe o poziție impară. Ce sumă obținem?",
      "8",
      "Pe pozițiile 1, 3 și 5 găsim 13, 26 și 45. Eliminăm 26 fiindcă este par. Rămân 3 + 5 = 8.",
    ),
  ),
  cluj(
    "12",
    unit("hard", "loops")(
      "ubb-triunghi",
      "output",
      "Ce valoare se afișează după încheierea buclei exterioare?",
      "180",
      "La fiecare pas suma pornește de la zero, însă produsul se păstrează. Sumele sunt 1, 3, 6 și 10. Înmulțindu-le obținem 1 · 3 · 6 · 10 = 180, nu suma lor.",
      "int p=1;\nfor(int i=1;i<=4;++i){\n  int s=0;\n  for(int j=1;j<=i;++j) s+=j;\n  p*=s;\n}\ncout << p;",
    ),
  ),
  cluj(
    "16",
    unit("hard", "arrays")(
      "ubb-prefix",
      "trace",
      "Pentru un tablou indexat de la 1, P[i] este suma primelor i elemente. Se dă P = (0, 3, 1, 6, 10, 9), începând cu P[0]. Cât este suma elementelor de pe pozițiile 3…5 inclusiv?",
      "8",
      "P[5] include primele cinci elemente. Ca să păstrăm și poziția 3, eliminăm doar primele două. Calculăm P[5] − P[2] = 9 − 1 = 8. Dacă am scădea P[3], am elimina și primul termen cerut.",
    ),
  ),

  buc(
    "4",
    unit("medium", "sort")(
      "ub-distinct",
      "trace",
      "Interclasăm (1, x, 7) și (2, 5, 9), păstrând toate elementele. Pentru câte valori întregi ale lui x sunt ambele tablouri și rezultatul strict crescătoare?",
      "3",
      "Între 1 și 7 putem pune 2, 3, 4, 5 sau 6. Eliminăm 2 și 5, deoarece apar în al doilea tablou și ar produce egalități. Rămân 3, 4 și 6.",
    ),
  ),
  buc(
    "7",
    unit("easy", "classes")(
      "ub-segment",
      "choice",
      "Punctele p și q au coordonate întregi între −50 și 50 și aceeași ordonată. Care condiție arată că segmentul cu capetele p și q are lungimea 2?",
      "(p.x-q.x)*(p.x-q.x)==4",
      "Segmentul este orizontal. Diferența absciselor poate fi 2 sau −2. Ridicarea la pătrat acoperă ambele ordine ale punctelor.",
      "",
      ["p.x-q.x==2", "p.y-q.y==2", "p.x+q.x==2"],
    ),
  ),
  buc(
    "8",
    unit("medium", "graph")(
      "ub-parinti",
      "trace",
      "Într-un arbore cu rădăcină, părinții nodurilor 1…7 sunt (0, 1, 1, 2, 4, 3, 5). Valoarea 0 marchează rădăcina. Câte muchii are drumul de la 7 la rădăcină?",
      "4",
      "Urmărim părinții în ordine, 7 → 5 → 4 → 2 → 1. Sunt cinci noduri și patru muchii. Valoarea 0 nu este un nod.",
    ),
  ),
  buc(
    "9",
    unit("hard", "traversal")(
      "ub-balans",
      "reason",
      "Parcurgem un șir de la stânga la dreapta. La fiecare pas comparăm suma termenilor pari din stânga cu suma celor impari din dreapta. Când scădem un termen impar din suma din dreapta pentru a exclude poziția curentă?",
      "Înainte de comparație",
      "În (4, 7, 1, 3), la poziția lui 7 suma din stânga este 4. Din totalul impar 11 scoatem întâi 7. Rămâne 4, deci poziția se califică. Dacă am scădea după test, am compara 4 cu 11.",
      "",
      ["După comparație", "Doar dacă sumele sunt deja egale"],
    ),
  ),
  buc(
    "10",
    unit("medium", "matrix")(
      "ub-contur",
      "trace",
      "Câte elemente se află pe conturul unei matrice cu 5 linii și 7 coloane? Numără fiecare colț o singură dată.",
      "20",
      "Prima și ultima linie dau 14 poziții. Pe fiecare dintre celelalte 3 linii mai luăm cele două capete. Obținem 14 + 6 = 20, fără să numărăm colțurile de două ori.",
    ),
  ),
  buc(
    "11",
    unit("medium", "graph")(
      "ub-arce",
      "trace",
      "Nodurile au etichetele „ar”, „arc”, „par”, „carte”, „rac”. Există arc de la x la y dacă x ≠ y și textul lui x apare pe poziții consecutive în textul lui y. Care este gradul exterior al nodului „ar”?",
      "3",
      "Gradul exterior numără arcele care pleacă din nod. Grupul „ar” apare în „arc”, „par” și „carte”. În „rac” literele sunt în ordine inversă.",
    ),
  ),
  buc(
    "14",
    unit("medium", "sort")(
      "ub-bule",
      "choice",
      "În (4, 3, 1, 2) comparăm o singură dată fiecare pereche de poziții vecine, de la stânga la dreapta. Interschimbăm valorile dacă prima este mai mare. Ce tablou obținem?",
      "(3, 1, 2, 4)",
      "După primul schimb avem (3, 4, 1, 2), apoi (3, 1, 4, 2). Ultimul schimb mută 4 la final. O singură trecere nu sortează întotdeauna întregul tablou.",
      "",
      ["(1, 2, 3, 4)", "(3, 4, 1, 2)", "(1, 4, 3, 2)"],
    ),
  ),

  iasi(
    "I.1",
    unit("easy", "digits")(
      "iasi-consecutive",
      "choice",
      "Numărul natural n are exact două cifre. Ce condiție arată că cifra zecilor este cu 2 mai mare decât cifra unităților?",
      "n/10 == n%10 + 2",
      "Pentru 64, câtul împărțirii la 10 este 6, iar restul este 4. Verificăm egalitatea 6 = 4 + 2.",
      "",
      ["n%10 == n/10 + 2", "n/10 == 2*(n%10)"],
    ),
  ),
  iasi(
    "I.2",
    unit("medium", "loops")(
      "iasi-blocuri",
      "trace",
      "Scriem succesiv blocurile 1, 10, 100, 1000 și continuăm adăugând câte un zero fiecărui bloc nou. Câte cifre 1 apar în primele 12 poziții ale șirului obținut prin alipire?",
      "5",
      "Primele patru blocuri ocupă 1 + 2 + 3 + 4 = 10 poziții. Pe poziția 11 începe blocul al cincilea, deci numărăm și cifra 1 de la începutul lui.",
    ),
  ),
  iasi(
    "II.1",
    unit("hard", "matrix")(
      "iasi-simetrie",
      "trace",
      "Câte matrice pătratice de ordin 3 cu elemente 0 sau 1 sunt simetrice față de diagonala principală?",
      "64",
      "Simetria cere ca a[i][j] și a[j][i] să fie egale. Alegem liber cele 3 elemente de pe diagonală și cele 3 de deasupra ei. Restul sunt deja determinate. Avem 2⁶ = 64 de alegeri, nu 2⁹.",
    ),
  ),
  iasi(
    "II.3.a",
    unit("medium", "graph")(
      "iasi-grup",
      "choice",
      "Într-un grup de 5 persoane, fiecare pereche de persoane se cunoaște. Dacă relația este reciprocă, câte muchii are graful care descrie grupul?",
      "10",
      "Fiecare dintre cele 5 persoane are 4 vecini. Suma gradelor este 20. Fiecare muchie a fost numărată la ambele capete, deci împărțim la 2.",
      "",
      ["4", "20", "5"],
    ),
  ),
  iasi(
    "II.4.b",
    unit("hard", "graph")(
      "iasi-izomorf",
      "choice",
      "Adevărat sau fals? Două grafuri neorientate simple cu aceeași secvență de grade sunt întotdeauna izomorfe, adică unul poate fi obținut din celălalt doar prin renumerotarea nodurilor.",
      "Fals",
      "Compară un ciclu cu 6 noduri și două triunghiuri separate. În ambele grafuri fiecare nod are gradul 2. Primul este conex, al doilea are două componente. Renumerotarea nu poate crea un drum între componente.",
      "",
      ["Adevărat"],
    ),
  ),
  iasi(
    "III.3.a",
    unit("medium", "frequency")(
      "iasi-frecventa",
      "choice",
      "În șirul A B C A B D A B C A B, ce simbol apare cel mai des imediat după perechea A B?",
      "C",
      "După primele trei apariții găsim C, D și C. Ultima pereche nu are un simbol următor, deci nu contribuie la numărătoare.",
      "",
      ["A", "B", "D"],
    ),
  ),
  iasi(
    "III.3.b",
    unit("medium", "sort")(
      "iasi-perechi",
      "choice",
      "Din șirul (3, 1, 3, 1, 2) extragem perechile de termeni consecutivi. Eliminăm duplicatele și ordonăm perechile după prima componentă, apoi după a doua. Care este a doua pereche?",
      "(1, 3)",
      "Perechea (3, 1) apare de două ori și se păstrează o singură dată. Ordinea lexicografică este (1, 2), (1, 3), (3, 1).",
      "",
      ["(3, 1)", "(1, 2)"],
    ),
  ),

  vest(
    "1",
    unit("hard", "backtrack")(
      "vest-divizibil",
      "trace",
      "Câte numere de trei cifre distincte, divizibile cu 4, putem forma folosind doar cifrele 1, 2, 3 și 4?",
      "6",
      "Divizibilitatea cu 4 depinde de ultimele două cifre. Singurele terminații posibile sunt 12, 24 și 32. Pentru fiecare avem două cifre nefolosite, oricare putând ocupa locul sutelor. Rezultă 3 · 2 = 6.",
    ),
  ),
  vest(
    "4",
    unit("hard", "divisors")(
      "vest-comutari",
      "trace",
      "Cele 25 de becuri numerotate de la 1 la 25 sunt stinse. La pasul k inversăm starea fiecărui bec al cărui număr este multiplu de k, pentru k de la 1 la 25. Câte becuri rămân aprinse?",
      "5",
      "Becul 12 este comutat pentru perechile de divizori (1, 12), (2, 6), (3, 4), deci se stinge. La un pătrat perfect, rădăcina se numără o singură dată. Numai 1, 4, 9, 16 și 25 au un număr impar de divizori.",
    ),
  ),
  vest(
    "7",
    unit("hard", "matrix")(
      "vest-drumuri",
      "trace",
      "Pornim din (0, 0) spre (2, 2). Un pas mărește cu 1 o singură coordonată. Câte drumuri evită punctul (1, 1)?",
      "2",
      "Sunt 6 moduri de a alege cei doi pași orizontali dintre cei 4 pași. Până în centru există 2 drumuri, iar de acolo până la final alte 2. Eliminăm 2 · 2 = 4 drumuri și rămân cele două trasee de pe margine.",
    ),
  ),
  vest(
    "9",
    unit("medium", "references")(
      "vest-aliere",
      "output",
      "Ce se afișează când ambele referințe desemnează aceeași variabilă?",
      "10",
      "Inițial x este 3. Prin a adăugăm 2, deci și b desemnează acum valoarea 5. Dublarea prin b modifică același x.",
      "int x=3;\nint &a=x, &b=x;\na+=2; b*=2;\ncout << x;",
    ),
  ),
  vest(
    "10",
    unit("hard", "matrix")(
      "vest-indice",
      "trace",
      "Stocăm într-un vector doar elementele strict de sub diagonala principală a unei matrice de ordin 6, linie cu linie, de la stânga la dreapta. Toți indicii încep de la 0. La ce indice ajunge a[4][2]?",
      "8",
      "Liniile 0, 1, 2 și 3 contribuie cu 0 + 1 + 2 + 3 = 6 elemente. Pe linia 4, coloanele 0 și 1 mai adaugă două. Sunt 8 elemente înaintea celui căutat, deci indicele este 8.",
    ),
  ),
  vest(
    "11",
    unit("easy", "integers")(
      "vest-binar",
      "choice",
      "Ce reprezentare în baza 2 se obține pentru numărul 13 prin împărțiri succesive la 2?",
      "1101",
      "Resturile, în ordinea obținerii, sunt 1, 0, 1, 1. Le citim de la ultimul la primul. Verificarea este 8 + 4 + 1 = 13.",
      "",
      ["1011", "1110", "1001"],
    ),
  ),
  vest(
    "20",
    unit("medium", "conditions")(
      "vest-dublu",
      "output",
      "Ce sumă afișează programul cu două instrucțiuni if independente?",
      "32",
      "Multiplii lui 2 dau 2 + 4 + 6 + 8 = 20. Multiplii lui 4 mai adaugă 4 + 8 = 12. Pentru 4 și 8 se execută ambele adunări.",
      "int s=0;\nfor(int i=1;i<=8;++i){\n  if(i%2==0) s+=i;\n  if(i%4==0) s+=i;\n}\ncout << s;",
    ),
  ),
]
