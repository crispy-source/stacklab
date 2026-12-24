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
      "În calculul puterii 2¹³, de câte ori se execută în total instrucțiunile r *= b și b *= b?",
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
      "Pentru a fi în afara reuniunii, x trebuie să difere de −5 și să se afle în afara intervalului, adică x < 1 sau x > 4. Testează 2 pentru a vedea de ce primul operator trebuie să fie &&. Valorile 1 și 4 aparțin intervalului, deci comparațiile sunt stricte.",
      "",
      ["x != -5 || x < 1 || x > 4", "x != -5 && x < 1 && x > 4", "x != -5 && (x <= 1 || x >= 4)"],
    ),
  ),
  cluj(
    "5",
    unit("hard", "search")(
      "ubb-insertie",
      "trace",
      "Căutăm poziția la care putem insera 6 în tabloul ordonat a. Ce valoare are st când se încheie căutarea binară?",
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
      "Grupăm cele n elemente ale unui tablou în perechi de la stânga la dreapta (n ≥ 2). Adunăm elementele de pe pozițiile 0 și 1, apoi 2 și 3 și așa mai departe. Când rămâne un element fără pereche?",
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
      "Pentru i de la 1 la 4, s se calculează de fiecare dată de la zero și ia la sfârșitul buclei interioare valorile 1, 3, 6 și 10. În schimb, p se păstrează de la un pas la altul și devine pe rând 1, 3, 18 și 180.",
      "int p=1;\nfor(int i=1;i<=4;++i){\n  int s=0;\n  for(int j=1;j<=i;++j) s+=j;\n  p*=s;\n}\ncout << p;",
    ),
  ),
  cluj(
    "16",
    unit("medium", "arrays")(
      "ubb-prefix",
      "trace",
      "Pentru tabloul a cu indici de la 1 la 5, P[i] este suma primelor i elemente, iar P[0] = 0. Dacă P = (0, 3, 1, 6, 10, 9), cât este a[3] + a[4] + a[5]?",
      "8",
      "P[5] include primele cinci elemente. Ca să păstrăm și poziția 3, eliminăm doar primele două. Calculăm P[5] − P[2] = 9 − 1 = 8. Dacă am scădea P[3], am elimina și primul termen cerut.",
    ),
  ),

  buc(
    "4",
    unit("medium", "sort")(
      "ub-distinct",
      "trace",
      "Interclasăm tablourile (1, x, 7) și (2, 5, 9), păstrând toate elementele. Pentru câte valori întregi ale lui x sunt strict crescătoare atât cele două tablouri inițiale, cât și tabloul rezultat?",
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
      "Parcurgem un șir de întregi de la stânga la dreapta. Inițial, suma din dreapta include toate valorile impare. La fiecare poziție comparăm suma valorilor pare din stânga cu suma celor impare din dreapta, excluzând poziția curentă. Când scădem valoarea curentă din suma din dreapta dacă este impară?",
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
      "O matrice are 5 linii și 7 coloane. Câte poziții distincte vizităm dacă parcurgem prima și ultima linie, apoi prima și ultima coloană?",
      "20",
      "Cele două linii și cele două coloane au în total 2 · 7 + 2 · 5 = 24 de poziții numărate cu repetiții. Fiecare colț apare o dată pe o linie și o dată pe o coloană. Scădem cele patru repetări și obținem 20.",
    ),
  ),
  buc(
    "11",
    unit("medium", "graph")(
      "ub-arce",
      "trace",
      "Vârfurile unui graf orientat sunt etichetate cu „ar”, „arc”, „par”, „carte” și „rac”. Există arc de la x la y exact când x și y sunt distincte și eticheta lui x apare ca subșir de caractere consecutive în eticheta lui y. Care este gradul exterior al vârfului „ar”?",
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
      "Pentru n = 64 obținem n/10 = 6 și n%10 = 4. Verificăm egalitatea 6 = 4 + 2. Dacă inversăm cifrele în expresie, am accepta în schimb numărul 46.",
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
      "Cinci persoane se cunosc între ele. Reprezentăm fiecare persoană printr-un nod și fiecare relație de cunoștință printr-o muchie neorientată. Câte muchii obținem?",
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
      "Din șirul (3, 1, 3, 1, 2) extragem perechile de termeni consecutivi. Păstrăm o singură dată fiecare pereche și ordonăm crescător după prima valoare, iar la egalitate după a doua. Care este a doua pereche în această ordine?",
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
      "Becul cu numărul n își schimbă starea o dată pentru fiecare divizor al lui n. Divizorii se grupează în perechi d și n/d. Doar la pătrate perfecte cei doi coincid pentru d = √n, deci rămâne un divizor fără pereche. Se aprind becurile 1, 4, 9, 16 și 25.",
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
      "Înaintea liniei i se memorează 0 + 1 + … + (i−1) = i(i−1)/2 elemente. Pe linia i mai sunt j elemente înaintea coloanei j. Pentru i = 4 și j = 2 obținem indicele 4 · 3/2 + 2 = 8.",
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
