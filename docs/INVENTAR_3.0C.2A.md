# 3.0C.2A · Inventarul celor 340 de carduri

[Raport, criterii și componente reutilizabile](INTERACTIVE_LEARNING_3.0C.2A.md) · [Catalog](../content/samples.ts)

În fiecare pachet, cardurile sunt grupate după decizie și apoi ordonate după poziția din catalog. Numărul este doar un reper de lectură. ID-ul și versiunea identifică materialul. Întrebările și răspunsurile sunt cele canonice. Am inclus și fragmentele de cod disponibile. Variantele de răspuns rămân în catalog.

- **A** beneficiu ridicat, **B** opțional. Prima literă a componentei indică simulatorul. **G** Graph Explorer, **R** Recursion Explorer, **V** Algorithm Visualizer, **I** Execution & Complexity Inspector. Același cod complet identifică exercițiile care pot refolosi mecanismul descris în raport.
- **C** text suficient. „Schemă” și „Tabel” sunt sugestii statice facultative pentru a prezenta raționamentul. **D** rezervat laboratorului indicat. Pentru fiecare C și D, animație propusă în Interactive Learning — niciuna. Stare simulată — nu se aplică.

## Fundamente C++

### A · Beneficiu ridicat (1)

#### 56 · `revenire` · v1 · Stiva apelurilor · A · R1

Ce se afișează la apelul f(3)? Scrie rezultatul fără spații.

```cpp
void f(int n) {
  if(n==0) return;
  f(n-1); cout << n;
}
```

- **Date** — f(3), bază 0, cout după apel.
- **Stare la fiecare pas** — n, continuare, text.
- **Se animă** — cadrul reluat și cifra emisă.
- **Interacțiune** — derulează coborârea și emisiile la revenire.
- **Beneficiu** — ordinea cifrelor inversează ordinea intrărilor.
- **Răspuns de control** — 123

### B · Opțional (6)

#### 5 · `schimb` · v1 · Variabile · B · I5

După cele două atribuiri, cât valorează y?

```cpp
int x = 3, y = 8;
x = y;
y = x;
```

- **Date** — x=3, y=8 și cele două atribuiri.
- **Stare la fiecare pas** — x,y, sursă, destinație, copie auxiliară opțională.
- **Se animă** — traseul valorii și celula suprascrisă.
- **Interacțiune** — oprește după prima scriere și compară cu salvarea lui 3.
- **Beneficiu** — identifică momentul pierderii sursei.
- **Răspuns de control** — 8

#### 33 · `salt` · v1 · Bucle · B · I6

Ce se afișează la executarea buclei for? Scrie cifrele fără spații.

```cpp
for (int i=1; i<=3; ++i) {
  if (i==2) continue;
  cout << i;
}
```

- **Date** — limitele for și saltul la 2.
- **Stare la fiecare pas** — i, test, salt, text.
- **Se animă** — săgeata către incrementare și cifra emisă.
- **Interacțiune** — urmărește i, afișarea omisă și incrementarea.
- **Beneficiu** — separă continue de ieșirea din buclă.
- **Răspuns de control** — 13

#### 38 · `invers` · v1 · Cifre · B · I7

Ce valoare are r după prelucrarea tuturor cifrelor lui n?

```cpp
int n=120, r=0;
while (n) {
  r = r*10 + n%10;
  n /= 10;
}
```

- **Date** — 120, baza 10, r inițial.
- **Stare la fiecare pas** — n, rest, r vechi și nou.
- **Se animă** — cifra extrasă și deplasarea zecimală.
- **Interacțiune** — mută câte o cifră din n în r.
- **Beneficiu** — explică dispariția zeroului inițial din rezultat.
- **Răspuns de control** — 21

#### 55 · `locale` · v1 · Stiva apelurilor · B · R1

Se apelează f(3). Câte apeluri ale lui f sunt active la intrarea în f(0), inclusiv f(0)?

```cpp
void f(int n) { if(n>0) f(n-1); }
```

- **Date** — f(3), pas −1, bază 0.
- **Stare la fiecare pas** — n pe cadru, adâncime activă, bază atinsă.
- **Se animă** — intrarea și ieșirea cadrelor.
- **Interacțiune** — oprește la intrarea în bază și numără cadrele.
- **Beneficiu** — include apelul care încă nu a revenit.
- **Răspuns de control** — 4

#### 57 · `euclid` · v1 · Recursivitate · B · R1

Ce valoare returnează funcția cmmdc la apelul cmmdc(30, 18)?

```cpp
int cmmdc(int a,int b) {
  if(b==0) return a;
  return cmmdc(b,a%b);
}
```

- **Date** — a=30, b=18 și regula (b,a%b).
- **Stare la fiecare pas** — a,b, rest dacă b≠0, rezultat.
- **Se animă** — transferul perechii și întoarcerea lui 6.
- **Interacțiune** — inspectează argumentele și rezultatul propagat.
- **Beneficiu** — leagă ultimul rest nenul de valoarea returnată.
- **Răspuns de control** — 6

#### 88 · `baza-switch` · v1 · Condiții · B · I6

Ce litere se afișează dacă lipsește primul break?

```cpp
int x=2;
switch(x){
  case 2: cout << 'B';
  case 3: cout << 'C'; break;
  default: cout << 'D';
}
```

- **Date** — selector 2, cazuri și break.
- **Stare la fiecare pas** — selector, caz curent, break, text.
- **Se animă** — trecerea între cazuri și ieșirea.
- **Interacțiune** — compară traseul BC cu oprirea după B.
- **Beneficiu** — separă alegerea intrării de continuarea execuției.
- **Răspuns de control** — BC

### C · Text suficient (63)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 1 | `litri` v1 | Variabile | Variabila a indică numărul de litri dintr-un vas. Cât valorează a după executarea secvenței?<br><code>int a = 6;<br>int b = a;<br>a = a - 2;</code> | 4 | Tabel |
| 2 | `temperatura` v1 | Variabile | Care dintre tipurile de date de mai jos poate reprezenta exact temperatura de −2,5 °C? | double | Text |
| 3 | `litera` v1 | Variabile | Cum inițializezi variabila initiala cu litera A?<br><code>char initiala = &#95;&#95;&#95;;</code> | 'A' | Text |
| 4 | `constanta` v1 | Variabile | De ce nu este permisă atribuirea limita = 9?<br><code>const int limita = 8;<br>limita = 9;</code> | Variabila limita este constantă. | Text |
| 6 | `prioritate` v1 | Expresii | Cât plătești pentru două bilete de 8 lei și o taxă unică de 3 lei?<br><code>cout &lt;&lt; 2 &#42; 8 + 3;</code> | 19 | Text |
| 7 | `grupare` v1 | Expresii | Ce expresie calculează media aritmetică a notelor întregi a și b, inclusiv când suma lor este impară?<br><code>double media = &#95;&#95;&#95;;</code> | (a + b) / 2.0 | Tabel |
| 8 | `compus` v1 | Expresii | Ce valoare are variabila scor la sfârșitul secvenței?<br><code>int scor = 5;<br>scor += 2;<br>scor &#42;= 3;</code> | 21 | Text |
| 9 | `post` v1 | Expresii | Ce valoare primește vechi?<br><code>int x = 6;<br>int vechi = x++;<br>cout &lt;&lt; vechi;</code> | 6 | Tabel |
| 10 | `asociere` v1 | Expresii | Ce valoare afișează instrucțiunea dată?<br><code>cout &lt;&lt; 12 - 4 - 3;</code> | 5 | Text |
| 11 | `impartire` v1 | Aritmetică întreagă | Ce valoare se afișează pentru câtul a / b?<br><code>int a = 7, b = 2;<br>cout &lt;&lt; a / b;</code> | 3 | Text |
| 12 | `rest` v1 | Aritmetică întreagă | Împarți 23 de elevi în echipe de câte 5. Câți rămân în afara echipelor complete?<br><code>cout &lt;&lt; 23 % 5;</code> | 3 | Text |
| 13 | `ore` v1 | Aritmetică întreagă | Care expresie dă numărul de minute rămase după ce scădem orele întregi din cele m minute?<br><code>int m = 135;<br>int minute = &#95;&#95;&#95;;</code> | m % 60 | Text |
| 14 | `real` v1 | Aritmetică întreagă | Ce afișează programul dacă rezultatul este păstrat într-un double?<br><code>double x = 5 / 2;<br>cout &lt;&lt; x;</code> | 2 | Tabel |
| 15 | `cutii` v1 | Aritmetică întreagă | Variabila întreagă n reprezintă numărul de obiecte de împachetat (1 ≤ n ≤ 100). Într-o cutie încap cel mult 4 obiecte. Ce expresie dă întotdeauna numărul minim de cutii? | (n + 3) / 4 | Tabel |
| 16 | `citire` v1 | Citire și afișare | Ce instrucțiune citește de la tastatură lungimile celor două laturi, mai întâi în a și apoi în b?<br><code>int a, b;<br>&#95;&#95;&#95;;</code> | cin &gt;&gt; a &gt;&gt; b | Text |
| 17 | `lipire` v1 | Citire și afișare | Ce afișează cele două operații de scriere consecutive?<br><code>cout &lt;&lt; 12 &lt;&lt; 3;</code> | 123 | Text |
| 18 | `separator` v1 | Citire și afișare | Scrie exact ce se afișează, inclusiv spațiile.<br><code>cout &lt;&lt; 4 &lt;&lt; " + " &lt;&lt; 5;</code> | 4 + 5 | Text |
| 19 | `sens` v1 | Citire și afișare | De ce nu se compilează instrucțiunea de citire?<br><code>int ani;<br>cin &lt;&lt; ani;</code> | Operatorul are sensul greșit. | Text |
| 20 | `egalitate` v1 | Logică booleană | Cum verifici dacă x are valoarea 7 fără să îl modifici?<br><code>int x = 2;<br>bool egal = &#95;&#95;&#95;;</code> | x == 7 | Text |
| 21 | `interval-inchis` v1 | Logică booleană | Pentru x = 20, programul afișează 1. În ce ordine se fac comparațiile din expresia 1 &lt;= x &lt;= 10?<br><code>int x = 20;<br>cout &lt;&lt; (1 &lt;= x &lt;= 10);</code> | Compară întâi 1 cu x, apoi rezultatul cu 10. | Tabel |
| 22 | `sau` v1 | Logică booleană | Variabilele booleene abonament și bilet arată ce documente are un elev. Ce condiție îi permite accesul dacă are cel puțin unul dintre ele? | abonament &#124;&#124; bilet | Tabel |
| 23 | `negatie` v1 | Logică booleană | Ce afișează programul după negarea condiției?<br><code>cout &lt;&lt; !(5 &lt; 3 &amp;&amp; 2 &lt; 4);</code> | 1 | Text |
| 24 | `prag` v1 | Condiții | Ce mesaj primește un elev cu nota 5?<br><code>int nota = 5;<br>if (nota &gt;= 5) cout &lt;&lt; "admis";<br>else cout &lt;&lt; "respins";</code> | admis | Text |
| 25 | `maxim` v1 | Condiții | Care este valoarea finală a lui m când ambele numere sunt negative?<br><code>int a = -7, b = -2;<br>int m = a;<br>if (b &gt; m) m = b;</code> | -2 | Text |
| 27 | `ramuri` v1 | Condiții | Ce text afișează cele două instrucțiuni if?<br><code>int x = 6;<br>if (x % 2 == 0) cout &lt;&lt; "A";<br>if (x % 3 == 0) cout &lt;&lt; "B";</code> | AB | Tabel |
| 28 | `suma` v1 | Bucle | Ce sumă se afișează?<br><code>int s = 0;<br>for (int i = 1; i &lt;= 4; ++i) s += i;<br>cout &lt;&lt; s;</code> | 10 | Tabel |
| 29 | `pas` v1 | Bucle | Ce valoare are i la încheierea buclei while?<br><code>int i = 2;<br>while (i &lt; 10) i += 3;</code> | 11 | Tabel |
| 31 | `prima` v1 | Bucle | De câte ori se execută instrucțiunea ++k?<br><code>int k = 0;<br>do { ++k; } while (k &lt; 0);<br>cout &lt;&lt; k;</code> | 1 | Tabel |
| 32 | `produs` v1 | Bucle | Cu ce valoare trebuie inițializată variabila p pentru a calcula produsul 1 · 2 · 3 · 4?<br><code>int p = &#95;&#95;&#95;;<br>for (int i=1; i&lt;=4; ++i) p &#42;= i;</code> | 1 | Text |
| 34 | `unitati` v1 | Cifre | Ce cifră a numărului 347 se afișează?<br><code>cout &lt;&lt; 347 % 10;</code> | 7 | Text |
| 35 | `zeci` v1 | Cifre | Cum extragi cifra zecilor dintr-un număr natural n de cel puțin două cifre?<br><code>int n = 583;<br>cout &lt;&lt; &#95;&#95;&#95;;</code> | n / 10 % 10 | Text |
| 36 | `suma-cifre` v1 | Cifre | Ce sumă obții din cifrele lui 402?<br><code>int n=402, s=0;<br>while (n) { s += n%10; n /= 10; }<br>cout &lt;&lt; s;</code> | 6 | Tabel |
| 39 | `multiplu` v1 | Divizibilitate | Cum verifici dacă 6 îl divide pe n?<br><code>int n = 42;<br>if (&#95;&#95;&#95;) cout &lt;&lt; n;</code> | n % 6 == 0 | Text |
| 40 | `prim` v1 | Divizibilitate | Care este cel mai mic număr prim? | 2 | Text |
| 41 | `divizori` v1 | Divizibilitate | Câți divizori pozitivi găsește bucla?<br><code>int k=0;<br>for(int d=1; d&lt;=12; ++d)<br>  if(12%d==0) ++k;</code> | 6 | Tabel |
| 42 | `par` v1 | Divizibilitate | Un număr întreg este par, iar altul impar. Ce paritate are suma lor? | Impară | Text |
| 43 | `indice` v1 | Tablouri | Ce element se află la indicele 2?<br><code>int a[] = {4, 6, 9};<br>cout &lt;&lt; a[2];</code> | 9 | Schemă |
| 45 | `partial` v1 | Tablouri | Ce valoare are ultimul element?<br><code>int v[4] = {7};<br>cout &lt;&lt; v[3];</code> | 0 | Schemă |
| 46 | `apel` v1 | Funcții | Ce valoare returnează apelul dublu(3 + 2)?<br><code>int dublu(int x) { return 2&#42;x; }</code> | 10 | Text |
| 47 | `return` v1 | Funcții | Ce instrucțiune trebuie să conțină funcția patrat pentru a returna pătratul lui x, dacă rezultatul încape în int?<br><code>int patrat(int x) { &#95;&#95;&#95;; }</code> | return x&#42;x | Text |
| 48 | `local` v1 | Funcții | Cum se explică faptul că două funcții pot folosi același nume i pentru variabile locale diferite? | Fiecare nume local are propriul domeniu de vizibilitate. | Schemă |
| 49 | `copie` v1 | Funcții | Dacă a are inițial valoarea 4, cât valorează după apelul creste(a)?<br><code>void creste(int x) { ++x; }</code> | 4 | Tabel |
| 50 | `simplu-prim` v1 | Divizibilitate | Fie n un număr natural, n ≥ 2. De ce este suficient să testăm divizorii întregi d cu 2 ≤ d ≤ √n pentru a stabili dacă n este prim? | În orice pereche de factori pozitivi ai lui n, unul este ≤ √n. | Schemă |
| 53 | `nul` v1 | Pointeri | Pointerul p este nul sau indică un int inițializat. Cum eviți dereferențierea unui pointer nul?<br><code>if (&#95;&#95;&#95;) cout &lt;&lt; &#42;p;</code> | p != nullptr | Text |
| 54 | `cadru` v1 | Stiva apelurilor | Funcția A apelează funcția B, iar B apelează C. Unde revine execuția când C se termină normal? | În B, după apelul lui C | Schemă |
| 58 | `factorial` v1 | Recursivitate | Cu ce valoare completezi cazul de bază pentru ca fact(3) să întoarcă 6?<br><code>int fact(int n) {<br>  if(n==0) return &#95;&#95;&#95;;<br>  return n&#42;fact(n-1);<br>}</code> | 1 | Text |
| 60 | `punct` v1 | Clase și structuri | Ce valoare se afișează pentru p.x după modificarea lui q.x?<br><code>struct P { int x,y; };<br>P p={2,5}, q=p;<br>q.x=8; cout &lt;&lt; p.x;</code> | 2 | Tabel |
| 61 | `membru` v1 | Clase și structuri | Cum citești coordonata y prin pointerul p?<br><code>struct P { int x,y; };<br>P a={2,3}; P&#42; p=&amp;a;<br>cout &lt;&lt; &#95;&#95;&#95;;</code> | p-&gt;y | Text |
| 62 | `clasa` v1 | Clase și structuri | Ce este o clasă în C++? | O clasă descrie un tip de obiect prin datele și operațiile lui. | Schemă |
| 63 | `constructor` v1 | Clase și structuri | Creăm un obiect de tip Cont cu un sold de 100 de lei. Ce rol are constructorul clasei Cont? | Îi inițializează starea. | Text |
| 64 | `acces` v1 | Clase și structuri | Într-o clasă declarată cu class și într-o structură declarată cu struct, primul membru este int x. Ce acces are x în lipsa unui specificator de acces? | Privat în class, public în struct | Tabel |
| 66 | `parametru` v1 | Referințe | De ce primește o funcție de afișare un șir prin const std::string&amp;?<br><code>void scrie(const std::string&amp; text);</code> | Poate citi șirul primit fără să îl copieze. | Text |
| 68 | `metoda-const` v1 | Clase și structuri | O metodă const trebuie să incrementeze un contor al obiectului. Ce membru nestatic de tip int poate modifica direct? | Un membru declarat mutable | Text |
| 77 | `deducere` v1 | Șabloane | De ce nu poate fi dedus T la apelul maxim(2, 3.5)?<br><code>template&lt;class T&gt; T maxim(T a, T b) {<br>  return a &lt; b ? b : a;<br>}</code> | Argumentele cer tipuri diferite pentru același T. | Tabel |
| 78 | `marime` v1 | Șabloane | Ce valoare se deduce pentru N la apelul lungime("abc")?<br><code>template&lt;size&#95;t N&gt;<br>size&#95;t lungime(const char (&amp;a)[N]) { return N; }</code> | 4 | Schemă |
| 79 | `constexpr` v1 | Șabloane | Ce ramuri ale instrucțiunii if constexpr se instanțiază la apelul f(7)?<br><code>template&lt;class T&gt; auto f(T x) {<br>  if constexpr(std::is&#95;integral&#95;v&lt;T&gt;) return x;<br>  else return x.size();<br>}</code> | Ramura care întoarce x | Text |
| 80 | `concept` v1 | Șabloane | Ce constrângere acceptă tipurile întregi și respinge double?<br><code>template&lt;&#95;&#95;&#95; T&gt; T succ(T x) { return x+1; }</code> | std::integral | Text |
| 81 | `cast` v1 | Mutarea resurselor | Fie x un obiect de tip T. Ce efect are evaluarea expresiei std::move(x) dacă rezultatul ei nu este folosit? | Permite tratarea expresiei ca sursă de mutare. | Text |
| 82 | `const-move` v1 | Mutarea resurselor | De ce se copiază șirul a la inițializarea lui b, deși în expresie apare std::move?<br><code>const std::string a="text";<br>std::string b=std::move(a);</code> | Sursa rămâne const chiar după std::move. | Tabel |
| 83 | `dupa-mutare` v1 | Mutarea resurselor | Ce garantează standardul despre șirul sursă după construirea prin mutare a unui std::string? | Este valid, dar conținutul nu este specificat. | Text |
| 87 | `baza-cast` v1 | Expresii | Ce valoare se afișează dacă total este convertit la double înainte de împărțire?<br><code>int total=7, n=2;<br>cout &lt;&lt; static&#95;cast&lt;double&gt;(total)/n;</code> | 3.5 | Text |
| 89 | `baza-partial` v1 | Tablouri | Ce afișează programul pentru a[4] când lista de inițializare conține două valori?<br><code>int a[5]={8,9};<br>cout &lt;&lt; a[4];</code> | 0 | Schemă |
| 90 | `baza-linie` v1 | Citire și afișare | Utilizatorul tastează „Ana Maria” și apasă Enter. Ce valoare primește șirul nume la citirea prin std::cin &gt;&gt; nume? | Ana | Text |

### D · Laboratoare viitoare (20)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 26 | `if-vid` v1 | Condiții | De ce se afișează mesajul „negativ” pentru x = 4?<br><code>int x = 4;<br>if (x &lt; 0);<br>    cout &lt;&lt; "negativ";</code> | Semnul ; formează o instrucțiune vidă după if. | Debug Arena |
| 30 | `oprire` v1 | Bucle | De ce nu se termină bucla?<br><code>int n = 3;<br>while (n &gt; 0) cout &lt;&lt; n;</code> | Valoarea testată rămâne 3. | Debug Arena |
| 37 | `zero` v1 | Cifre | Variabila întreagă n memorează un număr natural. Pentru care dintre valorile date numărul de cifre calculat în k este greșit?<br><code>int k = 0;<br>while (n &gt; 0) { ++k; n /= 10; }</code> | 0 | Debug Arena |
| 44 | `capt` v1 | Tablouri | Care dintre expresiile date accesează o poziție din afara tabloului?<br><code>int a[3] = {8,5,1};<br>for(int i=0; i&lt;=3; ++i) cout &lt;&lt; a[i];</code> | a[3] | Debug Arena |
| 51 | `adresa` v1 | Pointeri | Ce valoare se afișează la dereferențierea lui p după atribuirea x = 12?<br><code>int x=4;<br>int&#42; p=&amp;x;<br>x=12;<br>cout &lt;&lt; &#42;p;</code> | 12 | Memory Lab |
| 52 | `offset` v1 | Pointeri | Ce valoare se afișează pentru expresia &#42;(v+2)?<br><code>int v[]={1,3,8};<br>cout &lt;&lt; &#42;(v+2);</code> | 8 | Memory Lab |
| 59 | `oprire-rec` v1 | Recursivitate | De ce f(5) nu ajunge la cazul de bază?<br><code>void f(int n) { if(n!=0) f(n-2); }</code> | Scăzând 2 din valori impare, sari peste 0. | Debug Arena |
| 65 | `alias` v1 | Referințe | Ce valoare citești din x după atribuirea prin y?<br><code>int x = 1;<br>int&amp; y = x;<br>y = 9;<br>cout &lt;&lt; x;</code> | 9 | Memory Lab |
| 67 | `suspendata` v1 | Referințe | Funcția valoare returnează o referință. De ce este periculos să folosim această referință pentru a citi un întreg?<br><code>int&amp; valoare() { int x=4; return x; }</code> | Obiectul local a fost deja distrus. | Memory Lab |
| 69 | `destructor` v1 | Durata de viață | Un obiect local a deschis un fișier și răspunde de închiderea lui. Ce trebuie să facă destructorul dacă o excepție se propagă spre apelant? | Închide fișierul la distrugerea obiectului local. | Memory Lab |
| 70 | `ordine` v1 | Durata de viață | Se construiesc pe rând obiectele automate a și b, apoi c într-un bloc interior. Un return din acest bloc încheie funcția. În ce ordine se distrug obiectele? Scrie literele fără spații. | cba | Memory Lab |
| 71 | `raii` v1 | Durata de viață | O funcție citește un fișier și se poate opri în mai multe locuri, inclusiv printr-o excepție prinsă de apelant. Cum asiguri închiderea fișierului? | Îl gestionezi printr-un std::ifstream local. | Memory Lab |
| 72 | `ordine-membri` v1 | Durata de viață | Ce eroare apare la inițializarea membrului a când declarăm variabila locală P p fără static?<br><code>struct P {<br>  int a,b;<br>  P(): b(2), a(b) {}<br>};</code> | a se inițializează înaintea lui b. | Debug Arena |
| 73 | `pereche` v1 | Memorie dinamică | Cum corectezi eliberarea memoriei alocate pentru tablou?<br><code>int&#42; p = new int[4];<br>delete p;</code> | Trebuie folosit delete[] p. | Debug Arena |
| 74 | `unic` v1 | Memorie dinamică | După inițializarea lui q, cine deține obiectul și ce valoare are p?<br><code>auto p=std::make&#95;unique&lt;int&gt;(3);<br>auto q=std::move(p);</code> | p devine nul, q deține întregul. | Memory Lab |
| 75 | `ciclu` v1 | Memorie dinamică | Două obiecte se dețin reciproc prin shared&#95;ptr. Cum eviți ca ambele să rămână în memorie după dispariția proprietarilor externi? | Faci una dintre legături neproprietară, prin weak&#95;ptr. | Memory Lab |
| 76 | `pierdere` v1 | Memorie dinamică | Dacă ambele alocări reușesc, ce obiect rămâne neeliberat după delete p?<br><code>int&#42; p=new int(4);<br>p=new int(7);<br>delete p;</code> | Primul întreg alocat | Memory Lab |
| 84 | `overflow` v1 | Comportament nedefinit | Ce poți spune despre rezultatul expresiei x + 1 pentru x egal cu INT&#95;MAX?<br><code>int x=INT&#95;MAX;<br>cout &lt;&lt; x+1;</code> | Comportamentul este nedefinit. | Debug Arena |
| 85 | `past-end` v1 | Comportament nedefinit | Care este prima operație nepermisă aici?<br><code>int a[2]={1,2};<br>int&#42; p=a+2;<br>cout &lt;&lt; &#42;p;</code> | Citirea prin &#42;p | Memory Lab |
| 86 | `secventiere` v1 | Comportament nedefinit | Ce spune standardul C++17 despre evaluarea expresiei i++ + i++?<br><code>int i=1;<br>int s=i++ + i++;</code> | Comportamentul este nedefinit. | Debug Arena |

## Containere STL

### B · Opțional (1)

#### 104 · `stl-rezerva` · v1 · Containere · B · I1

Pornim cu un std::vector&lt;int&gt; gol, cu capacitatea 0. Înainte de fiecare push&#95;back apelăm reserve(v.size()+1), iar capacitatea crește exact cu o poziție. Câte elemente vechi se copiază în total la cele n realocări?

- **Date** — n, capacitate 0, creștere exact +1.
- **Stare la fiecare pas** — inserare, size, capacitate, copii curente și totale.
- **Se animă** — extinderea spațiului și barele de cost.
- **Interacțiune** — adună copiile pe inserare și compară cu rezervarea unică.
- **Beneficiu** — arată originea sumei triunghiulare.
- **Răspuns de control** — n(n−1)/2

### C · Text suficient (18)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 91 | `contiguu` v1 | Containere | Cum sunt așezate în memorie elementele unui std::vector&lt;int&gt; în C++03? | Unul după altul, fără spații între elemente | Schemă |
| 92 | `capacitate` v1 | Containere | Ce valoare afișează v.size() după apelul v.reserve(10)?<br><code>vector&lt;int&gt; v(2);<br>v.reserve(10);<br>cout &lt;&lt; v.size();</code> | 2 | Schemă |
| 93 | `verificare` v1 | Containere | Cum accesezi elementul de indice i din vectorul v dacă vrei ca un indice invalid să provoace o excepție?<br><code>vector&lt;int&gt; v(4); int i=2;<br>cout &lt;&lt; &#95;&#95;&#95;;</code> | v.at(i) | Text |
| 94 | `ordine-map` v1 | Containere | Ce valoare afișează expresia m.begin()-&gt;first după cele două inserări?<br><code>map&lt;int,int&gt; m;<br>m[9]=2; m[1]=7;<br>cout &lt;&lt; m.begin()-&gt;first;</code> | 1 | Schemă |
| 95 | `compartiment` v1 | Dispersie | Într-un std::unordered&#95;map, două chei distincte au același cod de dispersie (hash). Cum stabilește find care dintre ele este cea căutată? | Verifică egalitatea cu cheile candidate. | Schemă |
| 96 | `insertie-map` v1 | Containere | Ce afișează codul dacă în map nu există inițial cheia 7?<br><code>map&lt;int,int&gt; m;<br>++m[7]; cout &lt;&lt; m[7];</code> | 1 | Tabel |
| 97 | `contains` v1 | Containere | Cum verifici în C++20 dacă cheia 2 există, fără să modifici containerul sau să declanșezi o excepție la absența cheii?<br><code>map&lt;int,int&gt; m;<br>bool exista = &#95;&#95;&#95;;</code> | m.contains(2) | Tabel |
| 99 | `egal-hash` v1 | Dispersie | Într-un unordered&#95;map, predicatul de egalitate consideră cheile „Ana” și „ANA” echivalente. Ce condiție trebuie să respecte funcția hash? | Să dea aceeași valoare pentru ambele | Text |
| 101 | `stl-fereastra` v1 | Containere | Păstrezi ultimele înregistrări în ordinea sosirii. Ce container permite adăugarea la sfârșit, ștergerea de la început și accesul după indice, toate în timp constant? | std::deque | Tabel |
| 102 | `stl-redimensionare` v1 | Containere | Ce se afișează după cele două apeluri resize?<br><code>vector&lt;int&gt; v(3,3);<br>v.resize(1); v.resize(3,7);<br>cout &lt;&lt; v[0] &lt;&lt; v[1] &lt;&lt; v[2];</code> | 377 | Tabel |
| 106 | `stl-lista` v1 | Containere | Ai deja un iterator către un element din std::list&lt;int&gt;. Care este costul ștergerii acelui element, în funcție de numărul n de noduri? | Θ(1) | Schemă |
| 108 | `stl-multi` v1 | Containere | Câte apariții elimină apelul erase cu cheia 4?<br><code>multiset&lt;int&gt; s{4,1,4,4};<br>cout &lt;&lt; s.erase(4);</code> | 3 | Text |
| 109 | `stl-set` v1 | Containere | Primești coduri în ordine arbitrară. După fiecare inserare vrei să poți parcurge direct codurile distincte în ordine crescătoare. Ce container oferă ambele garanții implicit? | std::set&lt;int&gt; | Tabel |
| 110 | `stl-emplace` v1 | Containere | Ce se afișează la încercarea de a insera cheia 2 prin try&#95;emplace?<br><code>map&lt;int,int&gt; m{{2,6}};<br>auto r=m.try&#95;emplace(2,9);<br>cout &lt;&lt; r.second &lt;&lt; ' ' &lt;&lt; m.at(2);</code> | 0 6 | Tabel |
| 111 | `stl-prioritate` v1 | Containere | Ce prioritate ajunge în vârf după extragerea primei cereri?<br><code>priority&#95;queue&lt;int&gt; q;<br>q.push(7); q.push(9); q.push(2);<br>q.pop(); cout &lt;&lt; q.top();</code> | 7 | Text |
| 112 | `stl-fifo` v1 | Containere | Tichetele se prelucrează în ordinea sosirii, indiferent de cod. Ce adaptor de container permite extragerea celui mai vechi tichet la fiecare pas? | std::queue | Tabel |
| 113 | `stl-array` v1 | Containere | Adevărat sau fals? Două obiecte std::array&lt;int,4&gt; se pot copia integral prin atribuire. | Adevărat | Text |
| 115 | `stl-hash` v1 | Dispersie | Un std::unordered&#95;set conține 12 elemente în 8 compartimente. Valoarea maximă admisă pentru factorul de încărcare este 2. Cât este factorul actual? Scrie rezultatul cu virgulă și o zecimală. | 1,5 | Text |

### D · Laboratoare viitoare (6)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 98 | `eliminare` v1 | Parcurgeri | Vectorul v conține, în ordine, elementele A, B și C. Utilizatorul introduce indicele nr = 1 pentru a șterge B. De ce este șters A?<br><code>v.erase(v.begin() + nr - 1);</code> | Scazi 1 deși numerotarea începe de la 0. | Debug Arena |
| 100 | `rehash` v1 | Dispersie | Într-un std::unordered&#95;map salvăm un iterator și o referință la același element. Apelul rehash schimbă numărul de compartimente. Care dintre cele două rămâne valid? | Doar referința la element | Memory Lab |
| 103 | `stl-inserare` v1 | Containere | Un vector cu 5 elemente are capacitatea 12. Inserezi un element la indicele 2. Care dintre iteratorii salvați rămâne valid? | Cel de la indicele 1 | Memory Lab |
| 105 | `stl-deque` v1 | Containere | Într-un std::deque&lt;int&gt; nevid salvăm o referință și un iterator la primul element. Pe care le mai putem folosi după inserarea unui element prin push&#95;front? | Doar referința | Memory Lab |
| 107 | `stl-splice` v1 | Containere | Două liste a și b de tip std::list&lt;int&gt; folosesc același alocator. Ce se întâmplă cu iteratorul către un nod transferat prin splice din a în b? | Rămâne valid și aparține listei b. | Memory Lab |
| 114 | `stl-golire` v1 | Containere | Adevărat sau fals? După v.clear(), unde v este un vector de întregi, poți scrie în v[0] fiindcă există încă spațiu rezervat. | Fals | Memory Lab |

## Iteratori și algoritmi

### A · Beneficiu ridicat (7)

#### 119 · `rotire` · v1 · Parcurgeri · A · V2

Primele două elemente trebuie copiate cu o poziție mai la dreapta. Care dintre valorile de copiat este suprascrisă înainte să fie folosită?

```cpp
int a[]={2,4,6};
for(int i=1;i<3;i++) a[i]=a[i-1];
```

- **Date** — [2,4,6], deplasare +1, ambele sensuri.
- **Stare la fiecare pas** — sens, i, a, sursă, destinație, originea valorilor.
- **Se animă** — săgeata copierii și dispariția sursei.
- **Interacțiune** — compară citirile și scrierile în paralel.
- **Beneficiu** — explică exact cum ordinea distruge valoarea 4.
- **Răspuns de control** — Valoarea inițială a lui a[1]

#### 140 · `erase` · v1 · Iteratori · A · V3

Parcurgem vectorul v cu iteratorul it pentru a elimina toate valorile negative. Cum continuăm după o ștergere, dacă bucla nu are altă instrucțiune de incrementare?

```cpp
if (*it < 0) { ___; } else ++it;
```

- **Date** — [−2,−1,3], predicat negativ.
- **Stare la fiecare pas** — vector, indice sau end, valoare eliminată, succesor.
- **Se animă** — închiderea golului și noul iterator.
- **Interacțiune** — alege următoarea poziție după erase și marchează end.
- **Beneficiu** — arată cum un pas în plus sare al doilea negativ.
- **Răspuns de control** — it = v.erase(it)

#### 144 · `bfs` · v1 · Grafuri și arbori · A · G1

Într-un graf neponderat, destinația este accesibilă din vârful de plecare. Ce parcurgere garantează că primul drum găsit până la destinație are număr minim de muchii?

- **Date** — drumurile ABCD și AED, start A.
- **Stare la fiecare pas** — nod, vecin, coadă sau stivă, părinți, distanțe, vizitate.
- **Se animă** — frontiera și drumul găsit.
- **Interacțiune** — compară nivelurile BFS cu DFS prin B.
- **Beneficiu** — face vizibilă garanția distanței minime.
- **Răspuns de control** — În lățime, cu o coadă

#### 146 · `vizitat` · v1 · Grafuri și arbori · A · G1

La parcurgerea în lățime (BFS), doi vecini aflați pe același nivel pot descoperi același vârf. Când trebuie marcat un vârf pentru a intra o singură dată în coadă?

- **Date** — AB,AC,BD,CD din A.
- **Stare la fiecare pas** — nod, vecin, coadă cu multiplicități, marcaje.
- **Se animă** — inserarea lui D și tentativa duplicată.
- **Interacțiune** — mută marcarea de la inserare la extragere și inspectează coada.
- **Beneficiu** — explică duplicarea lui D înainte de prima extragere.
- **Răspuns de control** — Îl marchezi când îl pui prima dată în coadă.

#### 148 · `revenire-back` · v1 · Backtracking · A · R3

Generăm permutări prin backtracking. La pasul k alegem valoarea x și o marcăm în tabloul comun folosit. De ce se pierd soluții după revenirea din apelul recursiv?

```cpp
if (!folosit[x]) {
  folosit[x]=true;
  cauta(k+1);
}
```

- **Date** — două valori distincte, marcaje comune.
- **Stare la fiecare pas** — prefix, x, folosit, soluții, revenire.
- **Se animă** — bifarea și anularea marcajelor.
- **Interacțiune** — comută anularea marcajului la retur și compară soluțiile.
- **Beneficiu** — leagă o stare rămasă de pierderea ramurii surori.
- **Răspuns de control** — Marcajul nu este anulat la revenire.

#### 150 · `arbore-apel` · v1 · Recursivitate · A · R2

De câte ori se execută funcția f în urma apelului f(3)? Numără și apelul inițial.

```cpp
void f(int n) {
  if(n<=1) return;
  f(n-1); f(n-1);
}
```

- **Date** — f(3), două apeluri f(n−1) până la 1.
- **Stare la fiecare pas** — n, ramură, intrări, active, maxim.
- **Se animă** — nodurile create și drumul activ.
- **Interacțiune** — extinde arborele cu drumul activ evidențiat.
- **Beneficiu** — separă cele 7 intrări de vârful de 3 cadre.
- **Răspuns de control** — 7

#### 153 · `alg-remove` · v1 · Iteratori · A · V3

Ce valori se afișează pentru numărul de elemente păstrate de remove și pentru v.size()?

```cpp
vector<int> v{2,3,2,5,2};
auto stop=remove(v.begin(),v.end(),2);
cout << stop-v.begin() << ' ' << v.size();
```

- **Date** — [2,3,2,5,2], excludere 2.
- **Stare la fiecare pas** — citire, scriere, prefix, stop, size, fază.
- **Se animă** — compactarea, mascarea sufixului nespecificat și eliminarea ulterioară.
- **Interacțiune** — urmărește prefixul, stop și size înainte și după erase.
- **Beneficiu** — separă compactarea logică de eliminarea fizică.
- **Răspuns de control** — 2 5

### B · Opțional (7)

#### 117 · `prefix` · v1 · Parcurgeri · B · V1

Ce valoare are a[2] după încheierea buclei?

```cpp
int a[]={2,5,3,1};
for(int i=1;i<4;i++) a[i]+=a[i-1];
cout << a[2];
```

- **Date** — [2,5,3,1], pornire la 1.
- **Stare la fiecare pas** — i, a, operanzi, sumă.
- **Se animă** — celula anterioară și rescrierea celei curente.
- **Interacțiune** — marchează citirea lui 7 la pasul doi.
- **Beneficiu** — distinge prefixul acumulat de vecinul original.
- **Răspuns de control** — 10

#### 118 · `secventa` · v1 · Parcurgeri · B · V1

Cum determini într-o singură parcurgere lungimea celei mai lungi secvențe de numere strict pozitive dintr-un tablou cu n întregi?

- **Date** — [2,3,0,4], condiție strict pozitivă.
- **Stare la fiecare pas** — i, segment activ, lungime, record.
- **Se animă** — extinderea sau resetarea benzii și marcajul maximului.
- **Interacțiune** — resetează lungimea la zero și păstrează recordul.
- **Beneficiu** — separă segmentul curent de maxim și de total.
- **Răspuns de control** — Reții lungimea curentă și maximul ei.

#### 120 · `frecventa` · v1 · Frecvențe · B · V1

De câte ori apare valoarea 2?

```cpp
int a[]={2,0,2,2,1}, f[3]={};
for(int i=0;i<5;i++) ++f[a[i]];
cout << f[2];
```

- **Date** — [2,0,2,2,1], trei contoare nule.
- **Stare la fiecare pas** — i, a[i], contoare f.
- **Se animă** — legătura dintre poziție și contor.
- **Interacțiune** — leagă fiecare i de contorul f[a[i]].
- **Beneficiu** — distinge poziția din sursă de cheia frecvenței.
- **Răspuns de control** — 3

#### 133 · `bule` · v1 · Sortare · B · V2

După o singură trecere, ce valoare se află la capătul din dreapta?

```cpp
int a[]={3,7,2,5};
for(int i=0;i<3;i++)
  if(a[i]>a[i+1]) swap(a[i],a[i+1]);
```

- **Date** — [3,7,2,5], o trecere.
- **Stare la fiecare pas** — i, pereche, vector, schimb, maxim curent.
- **Se animă** — schimburile și poziția maximului.
- **Interacțiune** — avansează perechea și urmărește maximul.
- **Beneficiu** — arată de ce capătul se fixează după o trecere.
- **Răspuns de control** — 7

#### 147 · `aranjamente` · v1 · Backtracking · B · R3

Generezi prin backtracking coduri de trei litere distincte din A, B, C și D. Fiecare pas adaugă o literă. Câte frunze reprezintă coduri valide?

- **Date** — ABCD, lungime 3, fără repetări.
- **Stare la fiecare pas** — prefix, litere libere, adâncime, frunze valide.
- **Se animă** — ramura extinsă și alegerile rămase.
- **Interacțiune** — extinde prefixe și numără frunzele.
- **Beneficiu** — separă ordinele distincte de combinații.
- **Răspuns de control** — 24

#### 149 · `taiere` · v1 · Backtracking · B · R3

Cauți prin backtracking submulțimi cu suma 10. Elementele alese însumează deja 12. În ce condiții poți opri explorarea ramurii fără să pierzi o soluție?

- **Date** — țintă 10, sumă 12, rest [5,−2].
- **Stare la fiecare pas** — prefix, sumă, rest disponibil, decizie de tăiere.
- **Se animă** — ramura eliminată și recuperarea prin −2.
- **Interacțiune** — dezactivează tăierea și alege doar −2.
- **Beneficiu** — contraexemplul explică necesitatea ipotezei pentru regula generală.
- **Răspuns de control** — Când toate valorile rămase sunt nenegative

#### 151 · `alg-invers` · v1 · Iteratori · B · V3

Ce valoare se afișează prin &#42;r.base() după incrementarea iteratorului invers r?

```cpp
vector<int> v{2,5,8};
auto r=v.rbegin(); ++r;
cout << *r.base();
```

- **Date** — [2,5,8] și rbegin.
- **Stare la fiecare pas** — poziție inversă, indice base sau end, valori accesibile.
- **Se animă** — cei doi indicatori decalați.
- **Interacțiune** — deplasează r împreună cu base în ordinea normală.
- **Beneficiu** — explică decalajul de o poziție.
- **Răspuns de control** — 8

### C · Text suficient (24)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 116 | `vecini` v1 | Parcurgeri | În câte perechi de elemente vecine este al doilea strict mai mare decât primul?<br><code>int a[]={1,4,4,2,5}, k=0;<br>for(int i=1;i&lt;5;++i)<br>  if(a[i]&gt;a[i-1]) ++k;</code> | 2 | Tabel |
| 121 | `distincte` v1 | Frecvențe | În tabloul de frecvențe, f[i] arată de câte ori apare valoarea i. Ce condiție folosești pentru a număra valorile distincte?<br><code>int f[]={2,0,5}, k=0;<br>for(int i=0;i&lt;3;++i) if(&#95;&#95;&#95;) ++k;</code> | f[i] &gt; 0 | Tabel |
| 122 | `decalaj` v1 | Frecvențe | Tabloul f are indicii de la 0 la 10. Cum asociezi fiecărui întreg x din [−5, 5] un contor distinct? | f[x + 5] | Schemă |
| 123 | `diagonala` v1 | Matrice | Ce sumă obții pe diagonala principală?<br><code>int a[2][2]={{2,8},{4,7}};<br>cout &lt;&lt; a[0][0]+a[1][1];</code> | 9 | Schemă |
| 124 | `secundara` v1 | Matrice | Într-o matrice cu n linii și n coloane, indexată de la 0, ce coloană corespunde liniei i pe diagonala secundară?<br><code>int j = &#95;&#95;&#95;;</code> | n - 1 - i | Schemă |
| 125 | `transpusa` v1 | Matrice | Matricea a are două linii și trei coloane, numerotate de la 0. În ce poziție a transpusei b ajunge elementul a[1][2]? | b[2][1] | Schemă |
| 126 | `terminator` v1 | Șiruri de caractere | Câte caractere numără strlen înainte de primul caracter nul?<br><code>char a[]={'a','b',0,'c'};<br>cout &lt;&lt; strlen(a);</code> | 2 | Schemă |
| 127 | `spatiu-nul` v1 | Șiruri de caractere | De ce nu se compilează inițializarea tabloului s?<br><code>char s[3] = "abc";</code> | Lipsește locul pentru terminator. | Schemă |
| 128 | `subsir` v1 | Șiruri de caractere | Ce se afișează pentru s.substr(1,2)?<br><code>string s="algoritm";<br>cout &lt;&lt; s.substr(1,2);</code> | lg | Schemă |
| 129 | `concat` v1 | Șiruri de caractere | Ce afișează secvența de cod în care s este un șir de caractere?<br><code>string s="12";<br>cout &lt;&lt; s + "3";</code> | 123 | Text |
| 130 | `binar` v1 | Căutare | Căutăm numărul 17 într-un tablou ordonat crescător. Elementul din mijloc este 12. În ce parte a tabloului mai putem găsi numărul căutat? | Doar partea din dreapta mijlocului | Schemă |
| 132 | `liniar` v1 | Căutare | Căutăm o valoare într-un tablou neordonat cu n elemente. Ce metodă garantează un rezultat corect în timp liniar în cazul cel mai defavorabil, fără să modifice tabloul? | Compari pe rând fiecare element cu numărul. | Text |
| 134 | `selectie` v1 | Sortare | Selecția directă pune minimul pe prima poziție printr-un singur schimb. Cum arată 4, 2, 1, 3 după acest pas? | 1, 2, 4, 3 | Schemă |
| 135 | `stabila` v1 | Sortare | Sortezi elevii după notă. Ce garantează o sortare stabilă pentru doi elevi cu aceeași notă? | Păstrează ordinea lor inițială. | Tabel |
| 136 | `end` v1 | Iteratori | Un iterator indică ultimul element al unui vector nevid. Ce valoare are iteratorul după o singură incrementare? | La end() | Schemă |
| 137 | `interval` v1 | Iteratori | Câte elemente intră în intervalul [v.begin()+1, v.begin()+4) pentru un vector cu cinci elemente? | 3 | Schemă |
| 138 | `find` v1 | Iteratori | Cum verifici dacă valoarea 7 lipsește din intervalul [a, b) transmis lui std::find?<br><code>auto it=std::find(a,b,7);<br>if (&#95;&#95;&#95;) return;</code> | it == b | Text |
| 141 | `sort-it` v1 | Iteratori | De ce nu poți apela std::sort pe intervalul [lista.begin(), lista.end()) al unei std::list&lt;int&gt;? | Are nevoie de iteratori cu acces aleatoriu. | Text |
| 142 | `shuffle` v1 | Iteratori | Vectorul v a fost amestecat o dată cu secvența de mai jos. Cum putem reproduce rezultatul cu aceeași implementare a bibliotecii?<br><code>std::mt19937 g(42);<br>std::shuffle(v.begin(),v.end(),g);</code> | Refaci ordinea inițială și reinițializezi generatorul cu 42. | Text |
| 143 | `predicate` v1 | Iteratori | Câte elemente din tabloul a îndeplinesc condiția testată de count&#95;if?<br><code>int a[]={-1,2,0,4};<br>cout &lt;&lt; count&#95;if(a,a+4,<br>  [](int x){return x&gt;0;});</code> | 2 | Tabel |
| 145 | `arbore` v1 | Grafuri și arbori | Un graf neorientat cu 15 vârfuri și 3 componente conexe nu conține cicluri. Câte muchii are? | 12 | Schemă |
| 152 | `alg-rotate` v1 | Iteratori | Ce se afișează după ce rotate aduce la început elementul de indice 2?<br><code>int a[]={1,2,3,4};<br>rotate(a,a+2,a+4);<br>for(int i=0;i&lt;4;i++) cout &lt;&lt; a[i];</code> | 3412 | Schemă |
| 154 | `alg-gol` v1 | Iteratori | Adevărat sau fals? std::all&#95;of întoarce true pe un interval gol, chiar dacă predicatul ar respinge orice element. | Adevărat | Text |
| 155 | `alg-comparator` v1 | Iteratori | De ce expresia x &lt;= y nu poate defini ordinea cerută de std::sort pentru două numere întregi x și y? | Consideră că o valoare se află înaintea ei înseși. | Text |

### D · Laboratoare viitoare (2)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 131 | `mijloc` v1 | Căutare | Căutăm valoarea x în tabloul a, ordonat crescător. Indicii st și dr delimitează intervalul de căutare. În care dintre situațiile de mai jos bucla repetă același interval la nesfârșit?<br><code>while(st &lt; dr) {<br>  int m=st+(dr-st)/2;<br>  if(a[m]&lt;x) st=m; else dr=m;<br>}</code> | Când dr = st + 1 și a[st] &lt; x | Debug Arena |
| 139 | `realocare` v1 | Iteratori | Iteratorul it indică primul element al unui std::vector&lt;int&gt; nevid. Ce se întâmplă cu it dacă apelul push&#95;back provoacă o realocare?<br><code>auto it=v.begin();<br>v.push&#95;back(8);</code> | Devine invalid chiar dacă era la început. | Memory Lab |

## Complexitate și dispatch

### A · Beneficiu ridicat (15)

#### 166 · `cost-lista` · v1 · Complexitate · A · I4

Aplicăm std::lower&#95;bound pe o listă simplu înlănțuită, ordonată, cu n elemente. Ce ordin de creștere au numărul de comparații și numărul de avansări ale iteratorului în cazul cel mai defavorabil?

- **Date** — listă ordonată, cheie, măsurare inițială.
- **Stare la fiecare pas** — interval, nod curent, mijloc, fază, avansări, comparații.
- **Se animă** — pașii între noduri și cele două contoare.
- **Interacțiune** — numără separat avansările până la mijloc și comparațiile.
- **Beneficiu** — arată costul accesului secvențial ascuns de înjumătățire.
- **Răspuns de control** — Logaritmic pentru comparații, liniar pentru pași

#### 174 · `cursor-comun` · v1 · Complexitate · A · I4

Variabila întreagă n este pozitivă. Ce complexitate în timp are secvența dacă vizita() durează un timp constant?

```cpp
int j = 0;
for (int i = 0; i < n; ++i) {
  while (j <= i) { vizita(); ++j; }
}
```

- **Date** — n pozitiv, j inițial 0.
- **Stare la fiecare pas** — i,j, resetare, vizite locale și totale.
- **Se animă** — cursorii și celulele vizitate în cele două variante.
- **Interacțiune** — compară j persistent cu resetarea la fiecare i.
- **Beneficiu** — explică de ce două bucle imbricate pot fi liniare.
- **Răspuns de control** — Θ(n)

#### 180 · `cost-alternant` · v1 · Complexitate · A · I3

Pentru orice întreg n ≥ 1, un algoritm face n operații dacă n este par și n² dacă n este impar. Care afirmație despre T(n), numărul de operații, este adevărată?

- **Date** — cele două formule după paritate, n≥1.
- **Stare la fiecare pas** — n, paritate, T, divizor, raport, puncte vizibile.
- **Se animă** — cele două serii discrete și pragul testat.
- **Interacțiune** — filtrează par și impar și schimbă divizorul n sau n².
- **Beneficiu** — expune subșirul care infirmă fiecare limită falsă.
- **Răspuns de control** — T(n) este O(n²), dar nu este Ω(n²).

#### 184 · `merge-exact` · v1 · Complexitate · A · R4

Sortăm 16 numere distincte prin merge sort, împărțind mereu în jumătăți egale. La interclasare comparăm primele elemente rămase până se golește un șir. Câte comparații între elemente se fac în cazul cel mai defavorabil?

- **Date** — 16 ranguri distincte, distribuție alternată recursiv.
- **Stare la fiecare pas** — intervale, nivel, doi indici, rezultat parțial, cost local și total.
- **Se animă** — reunirea grupurilor și ultima copiere fără comparație.
- **Interacțiune** — extinde reuniunile și cumulează comparațiile pe nivel.
- **Beneficiu** — arată cum se ating simultan maximele locale.
- **Răspuns de control** — 49

#### 185 · `pivot-extrem` · v1 · Complexitate · A · R4

Quicksort alege primul element ca pivot și compară cu el fiecare alt element o singură dată. Partiționarea păstrează ordinea relativă în fiecare parte. Câte comparații între elemente face pentru n numere distincte deja ordonate crescător?

- **Date** — șir crescător distinct, primul pivot, partiție stabilă.
- **Stare la fiecare pas** — interval, pivot, părți ordonate relativ, comparații, adâncime.
- **Se animă** — izolarea pivotului și ramura rămasă.
- **Interacțiune** — compară dimensiunile rezultate cu o împărțire echilibrată.
- **Beneficiu** — explică acumularea costului pe ramura lungă.
- **Răspuns de control** — n(n−1)/2

#### 189 · `fib-apeluri` · v1 · Complexitate · A · R2

Funcția recursivă Fibonacci se oprește pentru n = 0 sau n = 1. Altfel apelează separat funcția pentru n−1 și n−2, fără memorarea rezultatelor. Dacă F₀ = 0 și F₁ = 1, câte apeluri se fac în total pentru n, inclusiv cel inițial?

- **Date** — n=5, baze 0 și 1, fără cache.
- **Stare la fiecare pas** — argument, instanță, copii, intrări, rezultate.
- **Se animă** — subarborii repetați și acumularea apelurilor.
- **Interacțiune** — selectează subarborii cu argument egal și numără intrările.
- **Beneficiu** — explică repetițiile din recurența apelurilor.
- **Răspuns de control** — 2Fₙ₊₁ − 1

#### 190 · `fara-vecini` · v1 · Complexitate · A · R3

Construim prin backtracking șiruri binare de lungime 5, fără două cifre 1 consecutive. Apelăm funcția o dată pentru fiecare prefix valid, inclusiv prefixul vid și șirurile complete. Câte apeluri se fac?

- **Date** — alfabet binar, lungime 5, interdicție 11.
- **Stare la fiecare pas** — prefix, ultim bit, acceptare, număr pe nivel și total.
- **Se animă** — respingerea lui 11 și adăugarea nodurilor valide.
- **Interacțiune** — taie prefixele invalide și cumulează nivelurile de la rădăcină.
- **Beneficiu** — separă 32 de apeluri de 13 soluții.
- **Răspuns de control** — 32

#### 195 · `copii-active` · v1 · Complexitate · A · R1

O funcție primește un vector cu n = 2ᵏ întregi. Pentru n &gt; 1 copiază prima jumătate într-un vector local, pe care îl transmite prin referință următorului apel. Copiile rămân în memorie până la revenire. Care este spațiul auxiliar maxim, incluzând stiva și excluzând intrarea?

- **Date** — n=16, jumătăți copiate, intrare exclusă.
- **Stare la fiecare pas** — n local, copii vii, sumă, maxim, cadre.
- **Se animă** — alocarea și dispariția blocurilor la retur.
- **Interacțiune** — adaugă și retrage copiile la intrare și retur, separat de cadre.
- **Beneficiu** — explică vârful liniar pe stivă de adâncime logaritmică.
- **Răspuns de control** — Θ(n)

#### 197 · `bfs-matrice` · v1 · Complexitate · A · G1

Un graf neorientat conex cu n noduri este reprezentat printr-o matrice de adiacență. La parcurgerea în lățime (BFS), pentru fiecare nod extras din coadă verificăm întreaga linie corespunzătoare. Care este complexitatea în timp?

- **Date** — lanț neorientat conex, matrice și liste.
- **Stare la fiecare pas** — nod, coloană sau vecin, coadă, marcaje, inspecții.
- **Se animă** — linia scanată și intrările din lista corespondentă.
- **Interacțiune** — sincronizează coada cu scanarea celulelor inclusiv zero.
- **Beneficiu** — explică de ce puține muchii nu reduc scanarea.
- **Răspuns de control** — Θ(n²)

#### 198 · `dfs-componente` · v1 · Complexitate · A · G1

Un graf neorientat cu n noduri și m muchii este memorat prin liste de adiacență. Pornim o parcurgere în adâncime (DFS) din fiecare nod încă nevizitat, păstrând marcajele. Ce complexitate în timp are identificarea tuturor componentelor conexe?

- **Date** — liste simetrice, componente și izolați.
- **Stare la fiecare pas** — rădăcină curentă, stivă cu poziții în liste, componente, marcaje, teste și intrări.
- **Se animă** — avansul DFS, returul și repornirea.
- **Interacțiune** — repornește DFS păstrând marcajele și contorizând listele.
- **Beneficiu** — arată de ce sunt n verificări externe și 2m intrări.
- **Răspuns de control** — Θ(n + m)

#### 199 · `frontiera-arbore` · v1 · Complexitate · A · G1

Un arbore binar perfect are 127 de noduri. Toate frunzele se află pe același nivel și fiecare nod intern are doi copii. La BFS din rădăcină extragem un nod înainte de a-i introduce copiii. Câte noduri se află cel mult simultan în coadă?

- **Date** — arbore perfect 127, extragere înainte de copii.
- **Stare la fiecare pas** — nivel, nod, coadă pe niveluri, lungime și maxim.
- **Se animă** — extragerea și cele două inserări separate la nodurile interne.
- **Interacțiune** — urmărește lungimea și maximul cozii între niveluri.
- **Beneficiu** — localizează vârful după ultimul nod intern.
- **Răspuns de control** — 64

#### 202 · `push-copii` · v1 · Complexitate · A · I1

Un vector gol are inițial capacitatea 0. Prima inserare îi dă capacitatea 1, iar la fiecare umplere următorul push&#95;back dublează capacitatea. Câte elemente vechi sunt mutate în total la 17 inserări?

- **Date** — 17 inserări, capacități 0,1 apoi dublare.
- **Stare la fiecare pas** — inserare, size, capacitate, mutări curente și totale.
- **Se animă** — saltul capacității și blocurile mutate.
- **Interacțiune** — oprește înainte și după umplere și însumează numai mutările.
- **Beneficiu** — distinge ultima realocare de suma 31.
- **Răspuns de control** — 31

#### 205 · `coada-stive` · v1 · Complexitate · A · G3

Implementăm o coadă cu două stive inițial goale. Adăugăm în prima și extragem din a doua. Doar când a doua este goală transferăm în ea toate elementele primei stive. Pentru n adăugări și n extrageri valide, câte operații push și pop executăm în total pe stive?

- **Date** — două stive goale, n intrări și n ieșiri valide.
- **Stare la fiecare pas** — operație, ambele stive, element în transfer, push/pop per element și total.
- **Se animă** — mutarea între stive și ordinea ieșirilor.
- **Interacțiune** — variază ordinea operațiilor și urmărește fiecare transfer.
- **Beneficiu** — explică totalul fix 4n în ciuda vârfurilor.
- **Răspuns de control** — 4n

#### 209 · `pereche-sortata` · v1 · Complexitate · A · V6

Într-un tablou cu n ≥ 2 întregi ordonați crescător căutăm două poziții distincte cu suma valorilor S. Toate sumele încap în int. Ce metodă garantează timp liniar în cazul cel mai defavorabil?

- **Date** — vector ordonat, țintă S, poziții distincte.
- **Stare la fiecare pas** — st,dr, sumă, relație cu S, capăt exclus, teste.
- **Se animă** — pointerul mutat și perechile eliminate.
- **Interacțiune** — alege capătul eliminat și arată sumele extreme posibile.
- **Beneficiu** — justifică eliminarea tuturor partenerilor acelui capăt.
- **Răspuns de control** — Pornim de la capete. Dacă suma e prea mică eliminăm primul element, iar dacă e prea mare, pe ultimul.

#### 210 · `ferestre-negative` · v1 · Complexitate · A · V6

Căutăm lungimea maximă a unei secvențe consecutive cu suma cel mult 5, pornind cu o fereastră goală. La fiecare pas adăugăm un termen la dreapta și eliminăm termeni din stânga cât timp suma depășește 5. Pentru care șir pierde această metodă soluția optimă?

- **Date** — [6,−2,1], [2,−1,4], [3,3,1] și [1,2,2], prag 5.
- **Stare la fiecare pas** — st,dr, sumă, record, interval optim de control, începuturi excluse.
- **Se animă** — extinderea, contracția și soluția ratată.
- **Interacțiune** — compară fereastra cu enumerarea intervalelor și marchează începuturile pierdute.
- **Beneficiu** — explică de ce −2 face din nou util pe 6.
- **Răspuns de control** — (6, −2, 1)

### B · Opțional (15)

#### 156 · `limita` · v1 · Complexitate · B · I3

Pentru date de dimensiune n, timpul de execuție al unui algoritm este T(n) = O(n). Ce putem deduce din această relație?

- **Date** — T=3n+5, c ajustabil, n pozitiv.
- **Stare la fiecare pas** — n,c,T,cn, comparație, prag dacă există.
- **Se animă** — dreapta și regiunea de după prag.
- **Interacțiune** — mută dreapta cn și marchează pragul pentru c=4.
- **Beneficiu** — separă limita eventuală de egalitate.
- **Răspuns de control** — Există c &gt; 0 astfel încât T(n) ≤ c · n pentru orice n suficient de mare.

#### 157 · `amortizat` · v1 · Complexitate · B · I1

Adăugăm n întregi la sfârșitul unui std::vector&lt;int&gt; inițial gol. Care este cea mai strânsă limită superioară dintre cele date pentru costul amortizat al unui apel push&#95;back?

- **Date** — n inserări, model ilustrativ cu dublare.
- **Stare la fiecare pas** — index, size, capacitate, scrieri, mutări, cost total și mediu.
- **Se animă** — vârfurile și media cumulată.
- **Interacțiune** — suprapune cost punctual și medie cumulată inclusiv scrieri.
- **Beneficiu** — explică de ce un vârf scump permite amortizare constantă.
- **Răspuns de control** — O(1)

#### 164 · `triunghi` · v1 · Complexitate · B · I2

Pentru un număr natural n, care este ordinul de creștere al numărului de apeluri vizita()?

```cpp
for(int i=0;i<n;++i)
  for(int j=0;j<i;++j) vizita();
```

- **Date** — n, i de la 0, i apeluri.
- **Stare la fiecare pas** — i,j, vizite pe rând și total.
- **Se animă** — celulele vizitate sub diagonală.
- **Interacțiune** — adaugă rânduri de câte i celule.
- **Beneficiu** — leagă forma triunghiulară de termenul pătratic.
- **Răspuns de control** — Θ(n²)

#### 165 · `geometric` · v1 · Complexitate · B · I2

Dacă n este o putere a lui 2, care este ordinul de creștere al numărului total de apeluri ale funcției vizita?

```cpp
for(int k=n;k>0;k/=2)
  for(int j=0;j<k;++j) vizita();
```

- **Date** — n putere de doi, k înjumătățit.
- **Stare la fiecare pas** — k, j, vizite pe etapă și total.
- **Se animă** — scurtarea rândurilor și acumularea.
- **Interacțiune** — stivuiește barele k până la 1.
- **Beneficiu** — separă numărul de etape de suma 2n−1.
- **Răspuns de control** — Θ(n)

#### 168 · `cost-etaje` · v1 · Complexitate · B · R4

Împărțim un grup de 16 elemente în două jumătăți egale și repetăm procedeul pentru fiecare grup cu cel puțin două elemente. Înainte de fiecare împărțire vizităm o dată toate elementele grupului. Câte vizite facem în total?

- **Date** — 16, divizare egală, oprire la 1.
- **Stare la fiecare pas** — nivel, grupuri, mărimi, vizite locale și totale.
- **Se animă** — scindările și barele de nivel.
- **Interacțiune** — deschide niveluri și însumează vizitele.
- **Beneficiu** — arată costul constant pe nivel și excluderea frunzelor.
- **Răspuns de control** — 64

#### 176 · `prag-radical` · v1 · Complexitate · B · I2

Pentru fiecare întreg i de la 1 la n apelăm o funcție pentru fiecare întreg pozitiv j cu j² ≤ i. Care este ordinul de creștere al numărului total de apeluri?

- **Date** — n, regula j²≤i.
- **Stare la fiecare pas** — i,j, înălțimi, sumă, limite.
- **Se animă** — treptele la pătrate perfecte și zona garantată.
- **Interacțiune** — colorează treptele și dreptunghiul inferior pe ultima jumătate.
- **Beneficiu** — arată de unde vine limita inferioară.
- **Răspuns de control** — Θ(n√n)

#### 181 · `jumatati` · v1 · Complexitate · B · V4

Într-un tablou ordonat cu 63 de elemente căutăm binar o valoare absentă. Câte elemente din mijloc examinăm până se golește intervalul?

- **Date** — 63 poziții, cheie absentă.
- **Stare la fiecare pas** — capete, mijloc opțional, lungime, comparații.
- **Se animă** — jumătatea eliminată și golirea.
- **Interacțiune** — alege jumătatea și numără doar mijloace valide.
- **Beneficiu** — distinge golirea de încă o comparație.
- **Răspuns de control** — 6

#### 182 · `interclasare-max` · v1 · Complexitate · B · V5

Interclasăm două șiruri crescătoare de 7 și 5 numere distincte. Comparăm primele elemente rămase până la epuizarea unui șir. Care este numărul maxim de comparații între elemente?

- **Date** — [1,2,3,5,7,9,11] și [4,6,8,10,12].
- **Stare la fiecare pas** — doi indici, rezultat, comparații, fază de copiere.
- **Se animă** — capetele și elementul transferat.
- **Interacțiune** — avansează capetele și separă copierea finală.
- **Beneficiu** — arată când se ating 11 comparații.
- **Răspuns de control** — 11

#### 187 · `euclid-limita` · v1 · Complexitate · B · I4

Aplicăm algoritmul lui Euclid pentru a ≥ b &gt; 0, înlocuind (a, b) cu (b, a % b) până când b devine zero. Dacă b ≤ n, care este cea mai strânsă limită superioară dintre cele date pentru numărul de împărțiri în cazul cel mai defavorabil?

- **Date** — a≥b>0, b≤n, inclusiv Fibonacci consecutivi.
- **Stare la fiecare pas** — a,b, rest, b inițial al perechii de pași, împărțiri.
- **Se animă** — barele resturilor față de jumătate.
- **Interacțiune** — grupează resturile câte două față de b/2.
- **Beneficiu** — arată de ce o singură împărțire poate fi insuficientă.
- **Răspuns de control** — O(log n)

#### 188 · `putere-un-apel` · v1 · Complexitate · B · R1

Calculăm xⁿ pentru un exponent natural n ≥ 2. Pentru n = 0 întoarcem 1. Altfel calculăm o singură dată y = x^⌊n/2⌋ prin recursie și întoarcem y·y sau y·y·x, după paritatea lui n. Ce ordin are numărul de înmulțiri?

- **Date** — n=13, bază 0, paritate.
- **Stare la fiecare pas** — exponent, paritate, y simbolic, produse locale și totale.
- **Se animă** — înjumătățirea și reutilizarea aceluiași rezultat.
- **Interacțiune** — urmărește lanțul exponenților și produsele la retur.
- **Beneficiu** — două utilizări ale lui y cer un singur apel.
- **Răspuns de control** — Θ(log n)

#### 193 · `stiva-binar` · v1 · Complexitate · B · R1

Căutarea binară recursivă primește tabloul prin referință. Fiecare apel ocupă spațiu constant și rămâne pe stivă până la revenire. Pentru n elemente, ce spațiu auxiliar folosim în cazul cel mai defavorabil?

- **Date** — 31 elemente, referință, căutare ratată.
- **Stare la fiecare pas** — lungime, limite, bază, cadre active și maxim.
- **Se animă** — micșorarea intervalului și creșterea stivei.
- **Interacțiune** — suprapune intervalele și cadrele până la intervalul gol.
- **Beneficiu** — arată spațiul simultan inclusiv baza.
- **Răspuns de control** — Θ(log n)

#### 194 · `doua-linii` · v1 · Complexitate · B · I4

Calculăm un tabel cu n linii și m coloane, de sus în jos. Fiecare linie depinde doar de cea anterioară și ne interesează ultima linie. Ce spațiu ocupă o implementare care refolosește alternativ două linii complete?

- **Date** — n,m și două zone de m celule.
- **Stare la fiecare pas** — linie logică, zonă citită, zonă scrisă, celule ocupate.
- **Se animă** — inversarea rolurilor zonelor.
- **Interacțiune** — inversează sursa și destinația la fiecare linie.
- **Beneficiu** — separă numărul de actualizări de spațiul rezervat.
- **Răspuns de control** — Θ(m)

#### 200 · `drumuri-radacina` · v1 · Complexitate · B · G2

Pentru fiecare dintre cele n noduri ale unui arbore urmărim separat legăturile spre părinte până la rădăcină. Fiecare legătură se parcurge în timp constant. Care este ordinul maxim al numărului total de legături parcurse, dintre toți arborii cu n noduri?

- **Date** — același n, lanț și stea cu rădăcină.
- **Stare la fiecare pas** — start, nod, părinte, pași per drum și total, frecvențe pe muchii.
- **Se animă** — urcarea și muchiile repetate.
- **Interacțiune** — marchează muchiile refolosite urcând din fiecare nod.
- **Beneficiu** — explică suma adâncimilor în cazul extrem.
- **Răspuns de control** — Θ(n²)

#### 207 · `prag-interogari` · v1 · Complexitate · B · I3

Pentru fiecare întrebare, metoda A face 1000 de comparații. Metoda B face inițial 9000 de comparații, o singură dată, apoi câte 10 pentru fiecare întrebare. Care este numărul minim de întrebări pentru care metoda B face în total mai puține comparații decât A?

- **Date** — costuri 1000q și 9000+10q, q întreg.
- **Stare la fiecare pas** — q, cost fix, costuri totale, diferență, avantaj strict.
- **Se animă** — punctele pe cele două drepte și schimbarea ordinii.
- **Interacțiune** — deplasează q de la 9 la 10 și compară totalurile.
- **Beneficiu** — distinge intersecția reală de primul avantaj strict.
- **Răspuns de control** — 10

#### 208 · `intervale-multe` · v1 · Complexitate · B · V6

Un tablou fix cu n întregi primește q cereri de calcul al sumei pe un interval. Sumele încap în tipul folosit. Ce metodă garantează timp total Θ(n + q), inclusiv pregătirea datelor, pentru orice intervale valide?

- **Date** — tablou fix indexat de la 1, P[0]=0, intervale valide.
- **Stare la fiecare pas** — i, prefixe disponibile, l,r, valori scăzute, sumă.
- **Se animă** — construirea prefixelor și zona anulată.
- **Interacțiune** — mută l și r și suprapune prefixele.
- **Beneficiu** — arată anularea până la l−1 și reutilizarea pregătirii.
- **Răspuns de control** — Calculăm sumele parțiale și scădem două valori la fiecare cerere.

### C · Text suficient (25)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 158 | `deplasari` v1 | Complexitate | Câte elemente rămase își schimbă indicele când ștergi primul element dintr-un vector cu 9 valori? | 8 | Schemă |
| 159 | `log-map` v1 | Complexitate | Într-un std::map cu n chei, câte comparații poate face find în cazul cel mai defavorabil? Alege cea mai strânsă limită superioară dintre cele date. | O(log n) | Schemă |
| 160 | `coliziuni` v1 | Dispersie | Într-un std::unordered&#95;map, toate cele n chei au același cod de dispersie. Căutăm o cheie absentă cu același cod. Cum crește timpul de căutare în cazul cel mai nefavorabil, dacă dispersia și fiecare comparație au cost constant? | Liniar | Schemă |
| 161 | `comanda` v1 | Funcții | În dicționarul meniu, fiecărei comenzi îi corespunde o funcție fără parametri. Ce se întâmplă dacă utilizatorul introduce o comandă cmd care nu există în meniu?<br><code>if (auto it = meniu.find(cmd); it != meniu.end())<br>  it-&gt;second();</code> | Cauți comanda cu find și apelezi it-&gt;second() numai dacă it diferă de meniu.end(). | Tabel |
| 162 | `apelabil` v1 | Funcții | Vrei să înregistrezi acțiuni de meniu în std::function&lt;void()&gt;. Ce tipuri de acțiuni poți stoca în C++11? | O funcție sau o lambda copiabilă, apelabilă fără argumente | Text |
| 163 | `paranteze` v1 | Funcții | Tabloul meniu conține pointeri la funcții fără parametri, cu tipul de retur void. De ce scriem adaugaCard fără paranteze în această atribuire?<br><code>meniu[1] = adaugaCard;</code> | Vrei să o apelezi abia când e aleasă opțiunea. | Text |
| 167 | `cost-matrice` v1 | Complexitate | Un graf neorientat are n noduri și n−1 muchii. Graful este reprezentat printr-o matrice de adiacență cu n linii și n coloane. Care este complexitatea spațială a acestei reprezentări? | Θ(n²) | Schemă |
| 169 | `dispatch-gol` v1 | Funcții | Ce se întâmplă dacă invoci un std::function&lt;void()&gt; construit implicit, fără o funcție asociată? | Se aruncă std::bad&#95;function&#95;call. | Text |
| 170 | `dispatch-index` v1 | Funcții | Tabloul op conține pointeri la funcții. Ce valoare se afișează la apelul op[1](4)?<br><code>int (&#42;op[])(int)={<br>  [](int x){return x+1;},<br>  [](int x){return 3&#42;x;}<br>};<br>cout &lt;&lt; op[1](4);</code> | 12 | Tabel |
| 171 | `pas-constant` v1 | Complexitate | În bucla for de mai jos, de câte ori se execută instrucțiunea ++k?<br><code>int k = 0;<br>for (int i = 2; i &lt; 20; i += 3) ++k;</code> | 6 | Tabel |
| 172 | `dublari` v1 | Complexitate | Câte înmulțiri cu 2 se fac până când x ajunge la cel puțin 100?<br><code>int x = 1;<br>while (x &lt; 100) x &#42;= 2;</code> | 7 | Tabel |
| 173 | `perechi-diagonala` v1 | Complexitate | Într-o matrice pătratică de ordin 12 vizităm diagonala principală și toate pozițiile de deasupra ei. Câte poziții vizităm? | 78 | Schemă |
| 175 | `blocuri-duble` v1 | Complexitate | Prelucrăm n elemente, unde n = 2ᵏ, cu k ≥ 1. Le grupăm întâi câte două, apoi câte patru și continuăm până la un singur grup de n elemente. Facem o comparație pe grup la fiecare etapă. Câte comparații facem în total? | n−1 | Tabel |
| 177 | `omega-sens` v1 | Complexitate | Un algoritm face T(n) operații pentru o intrare de dimensiune n. Ce înseamnă T(n) = Ω(n²) pentru n suficient de mare? | T(n) ≥ c · n² pentru o constantă c &gt; 0 | Text |
| 178 | `polinom-dominant` v1 | Complexitate | Care este ordinul de creștere al numărului de operații T(n) = 5n + 2n² + 40? | Θ(n²) | Tabel |
| 179 | `limite-diferite` v1 | Complexitate | Adevărat sau fals? Dacă timpul T(n) este atât O(n²), cât și Ω(n), atunci T(n) este obligatoriu Θ(n²). | Fals | Tabel |
| 183 | `insertii-ordonat` v1 | Complexitate | Sortăm prin inserție un tablou deja ordonat crescător cu n ≥ 2 elemente distincte. Pentru fiecare element de la al doilea încolo, ne oprim la primul vecin din stânga mai mic decât el. Câte comparații între elemente facem? | n−1 | Tabel |
| 186 | `fib-iteratii` v1 | Complexitate | Calculăm iterativ termenul F₁₀ din șirul Fibonacci, cu F₀ = 0 și F₁ = 1. Câte adunări de termeni Fibonacci se execută?<br><code>int a = 0, b = 1;<br>for (int i = 2; i &lt;= 10; ++i) {<br>  int c = a + b;<br>  a = b; b = c;<br>}</code> | 9 | Tabel |
| 191 | `permutari-scriere` v1 | Complexitate | Generăm prin backtracking toate permutările a n numere distincte. Alegerea și anularea unui candidat disponibil costă timp constant. Afișăm integral fiecare permutare, cu timp constant pentru fiecare număr scris. Care este complexitatea în timp? | Θ(n · n!) | Tabel |
| 192 | `maxim-spatiu` v1 | Complexitate | Citim pe rând n ≥ 1 numere întregi. Păstrăm doar valoarea curentă, maximul de până acum și un contor. Care este complexitatea spațială auxiliară, măsurată în variabile de dimensiune fixă? | Θ(1) | Text |
| 196 | `liste-intrari` v1 | Complexitate | Un graf simplu neorientat are 10 noduri și 14 muchii. Care este suma lungimilor celor 10 liste de adiacență? | 28 | Schemă |
| 201 | `push-spatiu` v1 | Complexitate | Un std::vector&lt;int&gt; are n elemente și capacitatea de cel puțin n+1. Ce complexitate în timp are un singur apel push&#95;back care adaugă un întreg? | Θ(1) | Text |
| 203 | `map-interval` v1 | Complexitate | Într-un std::map&lt;int,int&gt; cu n elemente găsim începutul unui interval prin metoda lower&#95;bound, apoi avansăm peste k chei consecutive. Care este cea mai strânsă limită superioară dintre cele date pentru timpul total în cazul cel mai defavorabil? | O(log n + k) | Tabel |
| 204 | `hash-serie` v1 | Complexitate | Facem n căutări prin find într-un std::unordered&#95;map cu n chei întregi. Calculul codului de dispersie și comparația a două chei au cost constant. Care sunt, în ordine, timpul mediu total și timpul total în cazul cel mai defavorabil? | Θ(n) și Θ(n²) | Tabel |
| 206 | `domeniu-mic` v1 | Complexitate | Citim un milion de note întregi de la 1 la 10 și apoi afișăm frecvența fiecărei note. Ce metodă folosește o singură parcurgere și memorie independentă de numărul de elevi? | Actualizăm la citire câte un contor pentru fiecare notă. | Text |

## BAC · Informatică

### A · Beneficiu ridicat (2)

#### 212 · `bac-ordine` · v1 · Recursivitate · A · R1

Ce cifre afișează apelul f(4), fără spații?

```cpp
void f(int n) {
  if (n == 0) return;
  if(n%2==0) cout << n;
  f(n-1);
  if(n%2==1) cout << n;
}
```

- **Date** — f(4), bază 0, par la intrare și impar la retur.
- **Stare la fiecare pas** — n, paritate, fază, text.
- **Se animă** — emisiile pe coborâre și revenire.
- **Interacțiune** — oprește la bază și prezice restul textului.
- **Beneficiu** — explică schimbarea ordinii între 42 și 13.
- **Răspuns de control** — 4213

#### 242 · `bac-parole` · v1 · Backtracking · A · R3

Generăm în ordine lexicografică toate cuvintele de trei litere din a, b, c, fără litere vecine egale. Ce cuvânt urmează imediat după acb?

- **Date** — abc, lungime 3, start acb, vecini diferiți.
- **Stare la fiecare pas** — prefix, poziție, literă încercată, motivul respingerii.
- **Se animă** — retragerea și refacerea sufixului.
- **Interacțiune** — încearcă următoarea literă și retrage prefixul blocat.
- **Beneficiu** — explică revenirea până la prima poziție și completarea minimă.
- **Răspuns de control** — bab

### B · Opțional (8)

#### 223 · `bac-mijloc` · v1 · Căutare · B · V4

Aplicăm căutarea binară în tabloul (2, 5, 8, 11, 14, 15, 20). Cu ce valori comparăm, în ordine, numărul căutat 15?

- **Date** — [2,5,8,11,14,15,20], țintă 15.
- **Stare la fiecare pas** — limite, mijloc, valoare comparată, istoric.
- **Se animă** — jumătatea exclusă și noul mijloc.
- **Interacțiune** — restrânge intervalul după comparația cu 11.
- **Beneficiu** — explică alegerea noului mijloc în partea rămasă.
- **Răspuns de control** — 11, 15

#### 225 · `bac-suma` · v1 · Variabile · B · I5

Ce valori au x și y la sfârșitul secvenței? Scrie exact ce se afișează.

```cpp
int x=9, y=4;
x=x+y; y=x-y; x=x-y;
cout << x << ' ' << y;
```

- **Date** — x=9, y=4, adunare și două scăderi.
- **Stare la fiecare pas** — x,y, operanzi și rezultat.
- **Se animă** — transferul sumei și refacerea valorilor.
- **Interacțiune** — inspectează sursele înaintea fiecărei scrieri.
- **Beneficiu** — arată care operație folosește deja noul y.
- **Răspuns de control** — 4 9

#### 226 · `bac-factoriale` · v1 · Bucle · B · I5

Ce produs se afișează după cele două iterații?

```cpp
int f=1, p=1;
for(int i=3;i<=5;i+=2){
  f *= (i-1)*i; p *= f;
}
cout << p;
```

- **Date** — f=p=1, i=3 și 5, regulile din cod.
- **Stare la fiecare pas** — i,f,p, factori, etapă.
- **Se animă** — actualizarea lui f înaintea lui p.
- **Interacțiune** — urmărește f și p după fiecare produs.
- **Beneficiu** — explică reutilizarea factorilor lui 3! în 5!.
- **Răspuns de control** — 720

#### 227 · `bac-interclasare` · v1 · Sortare · B · V5

Interclasăm crescător A = (2, 8, 10) și B = (3, 5, 9). Comparăm mereu primele valori rămase și eliminăm minimul. De câte ori participă 8 la o comparație?

- **Date** — [2,8,10] și [3,5,9], reper 8.
- **Stare la fiecare pas** — i,j, rezultat, pereche, participări ale lui 8.
- **Se animă** — capătul care avansează și testele lui 8.
- **Interacțiune** — avansează numai capătul ales și numără participările lui 8.
- **Beneficiu** — distinge compararea de extragere.
- **Răspuns de control** — 3

#### 231 · `bac-oglinzi` · v1 · Cifre · B · I7

Ce număr formează cifrele extrase pe rând de la dreapta la stânga?

```cpp
int n=503,r=0;
while(n){ r=10*r+n%10; n/=10; }
cout << r;
```

- **Date** — 503, r=0, baza 10.
- **Stare la fiecare pas** — n, cifră, r înainte și după.
- **Se animă** — poziția zeroului în reconstrucție.
- **Interacțiune** — urmărește extragerea și încorporarea cifrei 0.
- **Beneficiu** — arată de ce pasul intermediar produce 30.
- **Răspuns de control** — 305

#### 233 · `bac-euclid` · v1 · Bucle · B · I7

Ce se afișează la executarea algoritmului lui Euclid pentru a = 26 și b = 9? Scrie cifrele fără spații.

```cpp
int a=26,b=9;
while(b){
  cout << b; int r=a%b;
  a=b; b=r;
}
```

- **Date** — a=26, b=9, afișare înaintea actualizării.
- **Stare la fiecare pas** — a,b, rest, text, test.
- **Se animă** — emiterea lui b și rotația valorilor.
- **Interacțiune** — urmărește a,b, rest și text la test.
- **Beneficiu** — explică absența zeroului final.
- **Răspuns de control** — 981

#### 241 · `bac-sarituri` · v1 · Recursivitate · B · R1

Ce valoare returnează apelul f(7)?

```cpp
int f(int n){
  if(n<=0) return 0;
  return n+f(n-2);
}
```

- **Date** — f(7), decrement 2, bază nepozitivă.
- **Stare la fiecare pas** — n, termen în așteptare, subtotal, bază.
- **Se animă** — propagarea sumei în sus.
- **Interacțiune** — dezvăluie sumele suspendate la revenirea din −1.
- **Beneficiu** — separă argumentele de rezultatele parțiale.
- **Răspuns de control** — 16

#### 244 · `bac-insertii` · v1 · Sortare · B · V2

Inserezi 4 în prefixul ordonat (1,3,5,7,9) prin deplasări la dreapta. Câte valori din prefix muți?

- **Date** — [1,3,5,7,9], cheie 4.
- **Stare la fiecare pas** — poziția liberă, cheie, vecin, prefix, mutări.
- **Se animă** — deplasările și oprirea la 3.
- **Interacțiune** — deplasează spre dreapta și marchează comparația cu 3.
- **Beneficiu** — distinge testul de oprire de o mutare.
- **Răspuns de control** — 3

### C · Text suficient (25)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 211 | `bac-rest` v1 | Aritmetică întreagă | Ce valoare afișează instrucțiunea?<br><code>cout &lt;&lt; 29 / 6 + 29 % 6;</code> | 9 | Text |
| 213 | `bac-dimensiuni` v1 | Matrice | În tabloul t, fiecare linie corespunde unei zile, iar fiecare coloană unei ore de măsurare. Cum declarăm tabloul pentru a memora câte 8 temperaturi cu zecimale în fiecare dintre cele 6 zile? | double t[6][8]; | Schemă |
| 214 | `bac-coduri` v1 | Backtracking | Câte coduri de patru cifre distincte au primele două cifre impare și ultimele două pare? Cifra 0 este permisă. | 400 | Tabel |
| 215 | `bac-arce` v1 | Grafuri și arbori | Un graf orientat simplu are 6 vârfuri și nu conține circuite. Câte arce poate avea cel mult? | 15 | Schemă |
| 216 | `bac-patrat` v1 | Bucle | Ce număr afișează secvența de cod?<br><code>int x=1;<br>while (x&#42;x &lt; 26) ++x;<br>cout &lt;&lt; x&#42;x;</code> | 36 | Text |
| 217 | `bac-limite` v1 | Condiții | Pentru câte valori naturale nenule ale lui m este 49 primul pătrat perfect din intervalul închis [m, 60]? | 13 | Schemă |
| 218 | `bac-euler` v1 | Grafuri și arbori | Adevărat sau fals? Un graf neorientat format din două triunghiuri disjuncte are un traseu închis care trece exact o dată prin fiecare muchie. | Fals | Schemă |
| 219 | `bac-camp` v1 | Clase și structuri | Ce valoare are p.date[1] după inițializare?<br><code>struct Produs { int cod, date[3]; };<br>Produs p = {42, {5, 8, 3}};</code> | 8 | Schemă |
| 220 | `bac-prag` v1 | Cifre | Câte numere naturale de două cifre au ambele cifre cel puțin egale cu cifra unităților numărului 128? | 4 | Tabel |
| 221 | `bac-jumatati` v1 | Șiruri de caractere | În cuvântul „caiete” schimbăm între ele cele două jumătăți, păstrând ordinea literelor din fiecare. Ce obținem? | etecai | Schemă |
| 222 | `bac-interval` v1 | Condiții | Un laborator este deschis de la ora 10 la ora 16. În care dintre intervalele de mai jos poate veni un elev pentru a lucra cel puțin o oră în laborator? | 15–18 | Schemă |
| 224 | `bac-floor` v1 | Expresii | Ce valoare are floor(4 − √18)? Funcția floor întoarce cel mai mare întreg care nu depășește argumentul. | −1 | Schemă |
| 228 | `bac-mesaj` v1 | Citire și afișare | Ce mesaj se afișează pentru c = 'V'? Păstrează spațiul dintre cuvinte.<br><code>char c='V';<br>cout &lt;&lt; "acces " &lt;&lt; (c!='N' ? "DA" : "NU");</code> | acces DA | Text |
| 229 | `bac-indice` v1 | Tablouri | Un tablou are 12 elemente, cu indici de la 0 la 11. După schimbarea celor două jumătăți între ele, la ce indice ajunge elementul aflat inițial la indicele 9? | 3 | Schemă |
| 230 | `bac-vizite` v1 | Complexitate | Citim pe rând n intervale orare cu limite întregi. Numărăm intervalele care se suprapun cel puțin o oră cu intervalul [9, 15]. Care este complexitatea spațială minimă dacă fiecare limită și contorul încap în câte un întreg? | Θ(1) | Text |
| 232 | `bac-perechi` v1 | Divizibilitate | Câți divizori pozitivi impari are numărul 36? | 3 | Text |
| 234 | `bac-platou` v1 | Tablouri | Se dă șirul (2, 2, 4, 4, 4, 2, 2, 2, 2, 5), cu pozițiile numerotate de la 1. La ce poziție începe cea mai lungă secvență de termeni egali? | 6 | Schemă |
| 235 | `bac-contur` v1 | Matrice | O matrice are 4 linii și 6 coloane. Câte elemente se află pe contur, dacă numeri fiecare colț o singură dată? | 16 | Schemă |
| 236 | `bac-regiune` v1 | Matrice | Liniile și coloanele unei matrice pătratice de ordin n sunt numerotate de la 1. Ce condiție trebuie să îndeplinească linia i și coloana j pentru ca elementul a[i][j] să fie strict deasupra diagonalei secundare? | i+j &lt; n+1 | Schemă |
| 237 | `bac-stergere` v1 | Șiruri de caractere | Ce cuvânt rămâne după eliminarea celor două caractere?<br><code>string s="carXXte";<br>s.erase(3,2); cout &lt;&lt; s;</code> | carte | Schemă |
| 238 | `bac-mod` v1 | Frecvențe | Care este cea mai mică dintre valorile care apar de cele mai multe ori în șirul (8, 4, 2, 8, 2, 4, 5)? | 2 | Tabel |
| 239 | `bac-grade` v1 | Grafuri și arbori | Un graf simplu neorientat cu 6 noduri are gradele 3, 2, 2, 1, 1 și 1. Câte muchii are? | 5 | Text |
| 240 | `bac-frunze` v1 | Grafuri și arbori | Într-un arbore cu rădăcină, nodul 1 are copiii 2, 3 și 4. Nodul 3 are copiii 5 și 6. Nu există alte noduri. Câte frunze are arborele? | 4 | Schemă |
| 243 | `bac-logic` v1 | Logică booleană | Adevărat sau fals? Expresia !(x&lt;3 &#124;&#124; x&gt;8) este adevărată atât pentru x = 3, cât și pentru x = 8. | Adevărat | Schemă |
| 245 | `bac-flux` v1 | Parcurgeri | Citim pe rând un milion de întregi și numărăm perechile de valori consecutive cu semne opuse. Perechile care conțin zero nu se numără. Pe lângă valoarea curentă și contor, ce informație trebuie păstrată pentru următorul pas? | Semnul valorii precedente, inclusiv cazul zero | Tabel |

## Admitere · Informatică

### A · Beneficiu ridicat (13)

#### 246 · `ubb-cifre` · v1 · Recursivitate · A · R1

Ce valoare întoarce f(2032)?

```cpp
int f(int n){
  if(!n) return 0;
  int d=n%10;
  return 10*f(n/10)+(d==2 ? 0 : d);
}
```

- **Date** — 2032, divizor 10, înlocuire 2 cu 0.
- **Stare la fiecare pas** — n, d, cifră transformată, rezultat parțial.
- **Se animă** — înlocuirea cifrei la retur.
- **Interacțiune** — afișează cifra locală și numărul refăcut la fiecare retur.
- **Beneficiu** — arată efectul diferit al zerourilor de început și de final.
- **Răspuns de control** — 30

#### 247 · `ubb-putere` · v1 · Complexitate · A · I6

În calculul puterii 2¹³, de câte ori se execută în total instrucțiunile r &#42;= b și b &#42;= b?

```cpp
int b=2, e=13, r=1;
while(e>0){
  if(e%2){ r*=b; --e; }
  else { b*=b; e/=2; }
}
```

- **Date** — b=2, exponent 13, r=1, cele două ramuri.
- **Stare la fiecare pas** — e,b,r, paritate, număr pe tip de produs.
- **Se animă** — ramura activă și contorul corespunzător.
- **Interacțiune** — urmărește exponentul, baza, produsul și contoarele pe ramuri.
- **Beneficiu** — arată de ce și ridicările bazei la pătrat contribuie.
- **Răspuns de control** — 6

#### 250 · `ubb-insertie` · v1 · Căutare · A · V4

Căutăm poziția la care putem insera 6 în tabloul ordonat a. Ce valoare are st când se încheie căutarea binară?

```cpp
int a[]={2,4,4,8,11}, st=0, dr=5;
while(st<dr){
  int m=(st+dr)/2;
  if(a[m]<6) st=m+1; else dr=m;
}
```

- **Date** — [2,4,4,8,11], x=6, [0,5).
- **Stare la fiecare pas** — st,dr exclus, mijloc opțional, test.
- **Se animă** — apropierea limitelor și punctul de inserare.
- **Interacțiune** — marchează dr exclus și evoluția lui st,m,dr.
- **Beneficiu** — arată cum un interval gol indică o inserare validă.
- **Răspuns de control** — 3

#### 258 · `ub-balans` · v1 · Parcurgeri · A · V1

Parcurgem un șir de întregi de la stânga la dreapta. Inițial, suma din dreapta include toate valorile impare. La fiecare poziție comparăm suma valorilor pare din stânga cu suma celor impare din dreapta, excluzând poziția curentă. Când scădem valoarea curentă din suma din dreapta dacă este impară?

- **Date** — [4,7,1,3], stânga 0, dreapta 11.
- **Stare la fiecare pas** — i, paritate, sume laterale, fază, egalitate.
- **Se animă** — excluderea elementului și momentul testului.
- **Interacțiune** — mută actualizarea înainte sau după test la 7.
- **Beneficiu** — explică de ce poziția curentă trebuie exclusă din ambele sume.
- **Răspuns de control** — Înainte de comparație

#### 270 · `vest-comutari` · v1 · Divizibilitate · A · V1

Cele 25 de becuri numerotate de la 1 la 25 sunt stinse. La pasul k inversăm starea fiecărui bec al cărui număr este multiplu de k, pentru k de la 1 la 25. Câte becuri rămân aprinse?

- **Date** — 25 stări oprite, k=1…25.
- **Stare la fiecare pas** — k, multiplu, stări becuri, număr de comutări, divizori.
- **Se animă** — comutările și perechile de divizori.
- **Interacțiune** — avansează pe multipli și inspectează istoricul unui bec.
- **Beneficiu** — leagă paritatea comutărilor de perechile de divizori.
- **Răspuns de control** — 5

#### 278 · `adm-bfs` · v1 · Grafuri și arbori · A · G1

Un graf neorientat are muchiile 1–2, 1–3, 2–5, 3–4, 4–5 și 5–6. Pornim parcurgerea în lățime din 1. Introducem vecinii nevizitați în coadă în ordine crescătoare și îi marcăm imediat. În ce ordine extragem nodurile? Scrie cifrele fără spații.

- **Date** — cele șase muchii, start 1, vecini crescători, marcare la inserare.
- **Stare la fiecare pas** — nod, vecin, coadă, marcaje, ordine de extragere.
- **Se animă** — inserările în ordine și evitarea duplicatelor.
- **Interacțiune** — prezice extragerile și inspectează coada la 5.
- **Beneficiu** — arată de ce 5 precedă 4 și 4 nu reintră.
- **Răspuns de control** — 123546

#### 281 · `adm-permutari` · v1 · Backtracking · A · R3

Generăm în ordine lexicografică permutările cifrelor 1, 2, 3, 4 și 5. Pe ce poziție apare 23145, dacă numerotarea începe de la 1?

- **Date** — cifre 1…5, țintă 23145, rang de la 1.
- **Stare la fiecare pas** — prefix, cifre libere, bloc sărit, predecesori, rang.
- **Se animă** — restrângerea subarborilor anteriori.
- **Interacțiune** — restrânge subarborii prefixelor 1 și 21 în blocuri factoriale.
- **Beneficiu** — justifică saltul peste 30 de predecesori.
- **Răspuns de control** — 31

#### 283 · `adm-ramuri` · v1 · Recursivitate · A · R2

În timpul executării apelului f(5), câte apeluri se încheie direct prin return, fără alte apeluri recursive? Numără fiecare execuție, chiar dacă argumentul se repetă.

```cpp
void f(int n){
  if(n<2) return;
  f(n-1); f(n-2);
}
```

- **Date** — f(5), ramuri −1 și −2, oprire sub 2.
- **Stare la fiecare pas** — argument, instanță, oprire, frunze cumulate.
- **Se animă** — evidențierea numai a apelurilor terminale.
- **Interacțiune** — filtrează frunzele păstrând instanțele repetate.
- **Beneficiu** — separă opririle directe de totalul apelurilor.
- **Răspuns de control** — 8

#### 284 · `adm-ordine` · v1 · Recursivitate · A · R2

Scrie fără spații cifrele afișate de f(3) când afișarea are loc între apeluri.

```cpp
void f(int n){
  if(n<=0) return;
  f(n-1); cout << n; f(n-2);
}
```

- **Date** — f(3), ramuri −1 și −2, bază ≤0, cout între ramuri.
- **Stare la fiecare pas** — argument, continuare, ramură, text.
- **Se animă** — emisia dintre subarbori și reluarea.
- **Interacțiune** — urmărește punctul de reluare și textul după prima ramură.
- **Beneficiu** — explică poziția lui 3 înaintea ultimului 1.
- **Răspuns de control** — 1231

#### 285 · `adm-capacitate` · v1 · Căutare · A · V6

Un camion transportă în ordine cinci cutii de 4, 2, 7, 3 și 5 kg. Cutiile nu se desfac. Ce capacitate minimă, în kilograme, îi permite să le transporte în cel mult trei curse?

- **Date** — [4,2,7,3,5], trei curse, ordine fixă.
- **Stare la fiecare pas** — limită, cutie, încărcare, grupuri, curse, fezabilitate.
- **Se animă** — trecerea la altă cursă și reunirea ultimelor cutii.
- **Interacțiune** — schimbă limita 7→8 și grupează consecutiv până la umplere.
- **Beneficiu** — arată exact dispariția cursei a patra.
- **Răspuns de control** — 8

#### 286 · `adm-inversiuni` · v1 · Sortare · A · V2

Care este numărul minim de interschimbări între elemente vecine pentru a ordona crescător șirul (4, 1, 3, 2, 5)?

- **Date** — [4,1,3,2,5], schimburi adiacente.
- **Stare la fiecare pas** — vector, pereche aleasă, inversiuni, schimburi.
- **Se animă** — schimbul vecinilor și legătura inversată.
- **Interacțiune** — alege un schimb și recalculează perechile inversate.
- **Beneficiu** — leagă limita inferioară de un traseu care o atinge.
- **Răspuns de control** — 4

#### 289 · `adm-armonic` · v1 · Complexitate · A · I2

Pentru fiecare întreg i de la 1 la n, vizităm multiplii lui i din intervalul [1, n]. Un număr poate fi vizitat de mai multe ori. Care este ordinul de creștere al numărului total de vizite?

- **Date** — n, multipli până la n, grupe diadice.
- **Stare la fiecare pas** — i, multiplu, vizite, bloc, sumă exactă și estimare.
- **Se animă** — adăugarea rândurilor și gruparea lor.
- **Interacțiune** — agregă vizitele exacte și compară cu n/i pe blocuri.
- **Beneficiu** — arată contribuția grupelor și efectul rotunjirilor.
- **Răspuns de control** — Θ(n log n)

#### 290 · `adm-fereastra` · v1 · Parcurgeri · A · V6

Ce sumă maximă găsește algoritmul pentru trei poziții consecutive?

```cpp
int a[]={3,-2,5,6,0,3};
int s=a[0]+a[1]+a[2],m=s;
for(int i=3;i<6;++i){
  s+=a[i]-a[i-3]; m=max(m,s);
}
cout << m;
```

- **Date** — [3,−2,5,6,0,3], lățime 3.
- **Stare la fiecare pas** — limite, intrare, ieșire, sumă, maxim.
- **Se animă** — glisarea și actualizarea separată a recordului.
- **Interacțiune** — marchează termenul eliminat, cel intrat, suma și recordul.
- **Beneficiu** — arată creșterea la scoaterea lui −2 și păstrarea maximului.
- **Răspuns de control** — 11

### B · Opțional (7)

#### 253 · `ubb-triunghi` · v1 · Bucle · B · I5

Ce valoare se afișează după încheierea buclei exterioare?

```cpp
int p=1;
for(int i=1;i<=4;++i){
  int s=0;
  for(int j=1;j<=i;++j) s+=j;
  p*=s;
}
cout << p;
```

- **Date** — i=1…4, s resetată, p inițial 1.
- **Stare la fiecare pas** — i,j,s,p, nivel de buclă.
- **Se animă** — resetarea sumei și acumularea produsului.
- **Interacțiune** — treci între bucle urmărind s și p.
- **Beneficiu** — arată ce sumă se pierde și ce produs persistă.
- **Răspuns de control** — 180

#### 257 · `ub-parinti` · v1 · Grafuri și arbori · B · G2

Într-un arbore cu rădăcină, părinții nodurilor 1…7 sunt (0, 1, 1, 2, 4, 3, 5). Valoarea 0 marchează rădăcina. Câte muchii are drumul de la 7 la rădăcină?

- **Date** — părinți [0,1,1,2,4,3,5], start 7.
- **Stare la fiecare pas** — nod, intrare în vector, părinte, drum, muchii.
- **Se animă** — saltul din tabel la muchia corespunzătoare.
- **Interacțiune** — selectează părintele simultan în vector și arbore.
- **Beneficiu** — separă numărul de muchii de noduri și santinelă.
- **Răspuns de control** — 4

#### 261 · `ub-bule` · v1 · Sortare · B · V2

În (4, 3, 1, 2) comparăm o singură dată fiecare pereche de poziții vecine, de la stânga la dreapta. Interschimbăm valorile dacă prima este mai mare. Ce tablou obținem?

- **Date** — [4,3,1,2], o trecere.
- **Stare la fiecare pas** — i, pereche, schimb, vector.
- **Se animă** — traseul lui 4 și inversiunea rămasă.
- **Interacțiune** — urmărește 4 și verifică prefixul după ultimul schimb.
- **Beneficiu** — arată de ce prefixul poate rămâne nesortat.
- **Răspuns de control** — (3, 1, 2, 4)

#### 267 · `iasi-frecventa` · v1 · Frecvențe · B · V1

În șirul A B C A B D A B C A B, ce simbol apare cel mai des imediat după perechea A B?

- **Date** — ABCABDABCAB, tipar AB.
- **Stare la fiecare pas** — poziție, pereche, succesor opțional, frecvențe.
- **Se animă** — deplasarea ferestrei și contorul ales.
- **Interacțiune** — deplasează fereastra de trei și contorizează succesorii.
- **Beneficiu** — explică de ce ultima pereche nu contribuie.
- **Răspuns de control** — C

#### 272 · `vest-aliere` · v1 · Referințe · B · I8

Ce se afișează când ambele referințe desemnează aceeași variabilă?

```cpp
int x=3;
int &a=x, &b=x;
a+=2; b*=2;
cout << x;
```

- **Date** — x=3, a și b legate de x, +2 apoi ×2.
- **Stare la fiecare pas** — legături a,b, valori pe obiect, operație.
- **Se animă** — scrierea și actualizarea ambelor nume.
- **Interacțiune** — compară citirea prin b cu scenariul a două obiecte.
- **Beneficiu** — arată propagarea primei scrieri în a doua operație.
- **Răspuns de control** — 10

#### 273 · `vest-indice` · v1 · Matrice · B · V1

Stocăm într-un vector doar elementele strict de sub diagonala principală a unei matrice de ordin 6, linie cu linie, de la stânga la dreapta. Toți indicii încep de la 0. La ce indice ajunge a[4][2]?

- **Date** — ordin 6, indici de la 0, strict sub diagonală.
- **Stare la fiecare pas** — i,j, lungimi de rând, deplasament, indice liniar.
- **Se animă** — corespondența celulă–bloc.
- **Interacțiune** — selectează celule și leagă rândurile de blocurile liniare.
- **Beneficiu** — distinge deplasamentul cumulativ de coloana locală.
- **Răspuns de control** — 8

#### 276 · `adm-componente` · v1 · Grafuri și arbori · B · G2

Un graf simplu neorientat cu 9 noduri are exact 3 componente conexe. Câte muchii poate avea cel mult?

- **Date** — 9 noduri, trei clici nevide.
- **Stare la fiecare pas** — partiție, nod transferat, muchii pe clică, pierdere, câștig, total.
- **Se animă** — transferul și refacerea legăturilor.
- **Interacțiune** — transferă noduri și compară muchiile câștigate și pierdute.
- **Beneficiu** — explică de ce concentrarea în 7+1+1 maximizează suma.
- **Răspuns de control** — 21

### C · Text suficient (25)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 248 | `ubb-baza` v1 | Expresii | Cifrele sunt scrise în baza 3, de la cea mai semnificativă la cea mai puțin semnificativă. Ce număr se afișează în baza 10?<br><code>int a[]={2,0,1}, v=0;<br>for(int i=0;i&lt;3;++i) v=3&#42;v+a[i];<br>cout &lt;&lt; v;</code> | 19 | Tabel |
| 249 | `ubb-reuniune` v1 | Logică booleană | Pentru x întreg, care expresie este adevărată exact când x nu aparține mulțimii {−5} ∪ [1, 4]? | x != -5 &amp;&amp; (x &lt; 1 &#124;&#124; x &gt; 4) | Schemă |
| 251 | `ubb-perechi` v1 | Parcurgeri | Grupăm cele n elemente ale unui tablou în perechi de la stânga la dreapta (n ≥ 2). Adunăm elementele de pe pozițiile 0 și 1, apoi 2 și 3 și așa mai departe. Când rămâne un element fără pereche? | Când n este impar | Schemă |
| 252 | `ubb-pozitii` v1 | Parcurgeri | În șirul (13, 17, 26, 31, 45), numerotat de la 1, adunăm cifra unităților fiecărui termen impar aflat pe o poziție impară. Ce sumă obținem? | 8 | Tabel |
| 254 | `ubb-prefix` v1 | Tablouri | Pentru tabloul a cu indici de la 1 la 5, P[i] este suma primelor i elemente, iar P[0] = 0. Dacă P = (0, 3, 1, 6, 10, 9), cât este a[3] + a[4] + a[5]? | 8 | Schemă |
| 255 | `ub-distinct` v1 | Sortare | Interclasăm tablourile (1, x, 7) și (2, 5, 9), păstrând toate elementele. Pentru câte valori întregi ale lui x sunt strict crescătoare atât cele două tablouri inițiale, cât și tabloul rezultat? | 3 | Tabel |
| 256 | `ub-segment` v1 | Clase și structuri | Punctele p și q au coordonate întregi între −50 și 50 și aceeași ordonată. Care condiție arată că segmentul cu capetele p și q are lungimea 2? | (p.x-q.x)&#42;(p.x-q.x)==4 | Schemă |
| 259 | `ub-contur` v1 | Matrice | O matrice are 5 linii și 7 coloane. Câte poziții distincte vizităm dacă parcurgem prima și ultima linie, apoi prima și ultima coloană? | 20 | Schemă |
| 260 | `ub-arce` v1 | Grafuri și arbori | Vârfurile unui graf orientat sunt etichetate cu „ar”, „arc”, „par”, „carte” și „rac”. Există arc de la x la y exact când x și y sunt distincte și eticheta lui x apare ca subșir de caractere consecutive în eticheta lui y. Care este gradul exterior al vârfului „ar”? | 3 | Schemă |
| 262 | `iasi-consecutive` v1 | Cifre | Numărul natural n are exact două cifre. Ce condiție arată că cifra zecilor este cu 2 mai mare decât cifra unităților? | n/10 == n%10 + 2 | Text |
| 263 | `iasi-blocuri` v1 | Bucle | Scriem succesiv blocurile 1, 10, 100, 1000 și continuăm adăugând câte un zero fiecărui bloc nou. Câte cifre 1 apar în primele 12 poziții ale șirului obținut prin alipire? | 5 | Schemă |
| 264 | `iasi-simetrie` v1 | Matrice | Câte matrice pătratice de ordin 3 cu elemente 0 sau 1 sunt simetrice față de diagonala principală? | 64 | Schemă |
| 265 | `iasi-grup` v1 | Grafuri și arbori | Cinci persoane se cunosc între ele. Reprezentăm fiecare persoană printr-un nod și fiecare relație de cunoștință printr-o muchie neorientată. Câte muchii obținem? | 10 | Schemă |
| 266 | `iasi-izomorf` v1 | Grafuri și arbori | Adevărat sau fals? Două grafuri neorientate simple cu aceeași secvență de grade sunt întotdeauna izomorfe, adică unul poate fi obținut din celălalt doar prin renumerotarea nodurilor. | Fals | Schemă |
| 268 | `iasi-perechi` v1 | Sortare | Din șirul (3, 1, 3, 1, 2) extragem perechile de termeni consecutivi. Păstrăm o singură dată fiecare pereche și ordonăm crescător după prima valoare, iar la egalitate după a doua. Care este a doua pereche în această ordine? | (1, 3) | Tabel |
| 269 | `vest-divizibil` v1 | Backtracking | Câte numere de trei cifre distincte, divizibile cu 4, putem forma folosind doar cifrele 1, 2, 3 și 4? | 6 | Tabel |
| 271 | `vest-drumuri` v1 | Matrice | Pornim din (0, 0) spre (2, 2). Un pas mărește cu 1 o singură coordonată. Câte drumuri evită punctul (1, 1)? | 2 | Schemă |
| 274 | `vest-binar` v1 | Aritmetică întreagă | Ce reprezentare în baza 2 se obține pentru numărul 13 prin împărțiri succesive la 2? | 1101 | Tabel |
| 275 | `vest-dublu` v1 | Condiții | Ce sumă afișează programul cu două instrucțiuni if independente?<br><code>int s=0;<br>for(int i=1;i&lt;=8;++i){<br>  if(i%2==0) s+=i;<br>  if(i%4==0) s+=i;<br>}<br>cout &lt;&lt; s;</code> | 32 | Tabel |
| 277 | `adm-cicluri` v1 | Grafuri și arbori | Un graf neorientat conex are 12 noduri și 17 muchii. Câte muchii trebuie eliminate ca să rămână un arbore pe toate nodurile? | 6 | Text |
| 279 | `adm-arbore` v1 | Grafuri și arbori | Într-un arbore cu rădăcină fiecare nod intern are exact 3 copii. Dacă există 17 frunze, câte noduri interne sunt? | 8 | Schemă |
| 280 | `adm-biti` v1 | Backtracking | Câte șiruri binare de lungime 6 au exact trei cifre 1, fără ca două cifre 1 să fie vecine? | 4 | Schemă |
| 282 | `adm-submultimi` v1 | Backtracking | Câte submulțimi ale mulțimii {1,2,3,4,5,6,7,8} au suma impară? | 128 | Schemă |
| 287 | `adm-resturi` v1 | Frecvențe | Câte perechi de poziții i&lt;j din (1,2,3,4,5,6,7) au suma valorilor divizibilă cu 3? | 7 | Tabel |
| 288 | `adm-rotatie` v1 | Matrice | Rotești o matrice pătratică de ordin 5 cu 90° în sens orar. Unde ajunge elementul de pe linia 2, coloana 3, cu indici de la 1? | (3,4) | Schemă |

## Aprofundare C++

### A · Beneficiu ridicat (1)

#### 306 · `cpp-alias` · v1 · Referințe · A · I8

Ce cifre se afișează dacă pragul este o referință la primul element?

```cpp
int a[]={3,2,4};
const int& prag=a[0];
for(int& x:a) if(x<=prag) x=0;
for(int x:a) cout << x;
```

- **Date** — [3,2,4], prag legat de prima celulă sau copiat, test ≤.
- **Stare la fiecare pas** — i, a, legături, prag înainte și după, test, text.
- **Se animă** — scrierea în prima celulă și schimbarea testului următor.
- **Interacțiune** — compară în paralel pragul și rezultatul după fiecare scriere.
- **Beneficiu** — arată cum prima modificare schimbă verdictul pentru 2.
- **Răspuns de control** — 024

### B · Opțional (5)

#### 291 · `cpp-auto` · v1 · Referințe · B · I8

Ce se afișează după modificarea variabilelor a și b?

```cpp
int x=4;
auto a=x; auto& b=x;
a=7; b=9;
cout << a << ' ' << x;
```

- **Date** — x=4, a=7, b=9, a copie, b referință.
- **Stare la fiecare pas** — x,a,b, legături, ținta scrierii.
- **Se animă** — copierea și modificarea prin referință.
- **Interacțiune** — arată legăturile la fiecare atribuire.
- **Beneficiu** — explică de ce numai una dintre scrieri schimbă x.
- **Răspuns de control** — 7 9

#### 292 · `cpp-captura` · v1 · Funcții · B · I8

Ce valoare se afișează la apelul expresiei lambda suma după atribuirile x = 7 și y = 8?

```cpp
int x=3, y=4;
auto suma=[x,&y](){ return x+y; };
x=7; y=8;
cout << suma();
```

- **Date** — x=3, y=4, capturi [x,&y], actualizări 7 și 8.
- **Stare la fiecare pas** — x,y, capturi, valori citite, rezultat.
- **Se animă** — fixarea copiei și lectura referinței.
- **Interacțiune** — compară crearea cu apelul și schimbă modul capturii.
- **Beneficiu** — explică folosirea lui 3 împreună cu 8.
- **Răspuns de control** — 11

#### 294 · `cpp-unique` · v1 · Iteratori · B · V3

Câte elemente rămân în v după eliminarea repetițiilor consecutive?

```cpp
int a[]={2,2,1,2,2,3};
std::vector<int> v(a,a+6);
v.erase(std::unique(v.begin(),v.end()),v.end());
```

- **Date** — [2,2,1,2,2,3], egalitate între vecini.
- **Stare la fiecare pas** — citire, grup curent, scriere, prefix, sfârșit logic, size.
- **Se animă** — comprimarea grupurilor și eliminarea sufixului.
- **Interacțiune** — urmărește grupurile, prefixul și erase.
- **Beneficiu** — explică păstrarea celui de-al doilea grup de 2.
- **Răspuns de control** — 4

#### 302 · `cpp-cadre` · v1 · Durata de viață · B · R1

Funcția f(n) declară un întreg local. Dacă n &gt; 0, apelează f(n−1) și folosește întregul după revenire. Pornim cu f(4). Câte astfel de variabile sunt în viață imediat după inițializarea celei din f(0)?

- **Date** — f(4), câte un local per apel inclusiv baza.
- **Stare la fiecare pas** — argument, local viu per cadru, număr de instanțe.
- **Se animă** — apariția și dispariția fiecărui local.
- **Interacțiune** — oprește după inițializarea din f(0) și retrage cadrele.
- **Beneficiu** — arată coexistența celor cinci instanțe.
- **Răspuns de control** — 5

#### 340 · `cpp-lenes` · v1 · Iteratori · B · I8

Ce se afișează dacă modificăm v[0] după definirea lui r, dar înainte de prima citire prin r?

```cpp
vector<int> v{3};
auto r=v | views::transform([](int x){return x*2;});
v[0]=6; cout << *r.begin();
```

- **Date** — vector [3], dublare, scriere 6 înaintea citirii.
- **Stare la fiecare pas** — v[0], legătura view, fază, valoare evaluată opțională.
- **Se animă** — scrierea în sursă și evaluarea la citire.
- **Interacțiune** — separă definirea, scrierea și prima evaluare.
- **Beneficiu** — arată când transformarea preia valoarea actuală.
- **Răspuns de control** — 12

### C · Text suficient (27)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 293 | `cpp-stabil` v1 | Sortare | Sortăm stabil după notă, în ordine crescătoare, înregistrările Ana 9, Dan 8, Mia 9, Eva 8. În ce ordine apar numele? | Dan, Eva, Ana, Mia | Tabel |
| 296 | `cpp-optional` v1 | Containere | Adevărat sau fals? Pentru std::optional&lt;int&gt; x = 0, expresia x.has&#95;value() este adevărată. | Adevărat | Text |
| 297 | `cpp-forward` v1 | Șabloane | Ce rol are std::forward&lt;T&gt;(x) în funcția trimite, dacă tipul T se deduce la apel?<br><code>template&lt;class T&gt; void trimite(T&amp;&amp; x){<br>  foloseste(std::forward&lt;T&gt;(x));<br>}</code> | Pentru a păstra categoria argumentului primit la apel. | Tabel |
| 298 | `cpp-virtual` v1 | Clase și structuri | Clasa B declară metoda publică virtuală nume(). Clasa D derivă public din B și redefinește metoda cu override. Dacă referința B&amp; r desemnează un obiect D complet construit, ce implementare se execută la apelul r.nume()? | Metoda din D | Text |
| 303 | `cpp-static` v1 | Durata de viață | Ce se afișează la cele două apeluri consecutive ale lui pas?<br><code>auto pas=[](){ static int n=0; cout &lt;&lt; ++n; };<br>pas(); pas();</code> | 12 | Tabel |
| 305 | `cpp-zero` v1 | Memorie dinamică | Ce sumă se afișează după alocarea tabloului prin new int[3]()?<br><code>int&#42; a=new int[3]();<br>a[1]=6;<br>cout &lt;&lt; a[0]+a[1]+a[2];<br>delete[] a;</code> | 6 | Schemă |
| 307 | `cpp-const-p` v1 | Pointeri | Care instrucțiune este permisă după declarațiile date?<br><code>int x=1, y=2;<br>int&#42; const p=&amp;x;</code> | &#42;p = 8; | Tabel |
| 308 | `cpp-citire` v1 | Pointeri | Ce valoare se afișează prin &#42;p după atribuirea x = 9?<br><code>int x=2;<br>const int&#42; p=&amp;x;<br>x=9; cout &lt;&lt; &#42;p;</code> | 9 | Tabel |
| 309 | `cpp-distanta` v1 | Pointeri | Ce valoare se afișează la scăderea celor doi pointeri în tabloul a?<br><code>double a[6];<br>cout &lt;&lt; (&amp;a[5]-&amp;a[1]);</code> | 4 | Schemă |
| 310 | `cpp-slot` v1 | Referințe | O funcție trebuie să pună pe nullptr un pointer de tip int&#42; din funcția apelantă. Cum declarăm parametrul p pentru ca atribuirea p = nullptr să modifice direct acel pointer? | int&#42;&amp; p | Schemă |
| 311 | `cpp-metoda-const` v1 | Referințe | De ce nu se compilează apelul r.get(), deși corpul metodei nu modifică obiectul?<br><code>struct P { int x; int get(){return x;} };<br>P a={7}; const P&amp; r=a;<br>cout &lt;&lt; r.get();</code> | Metoda nu este declarată const. | Text |
| 314 | `cpp-observator` v1 | Memorie dinamică | O funcție are nevoie de un obiect T doar pentru citire pe durata apelului. Apelantul deține un std::unique&#95;ptr&lt;T&gt; nenul. Cum declarăm parametrul pentru a evita transferul sau partajarea proprietății? | const T&amp; | Text |
| 317 | `cpp-tablou` v1 | Memorie dinamică | Ce valoare citești din tabloul gestionat de unique&#95;ptr după incrementare?<br><code>auto p=make&#95;unique&lt;int[]&gt;(3);<br>++p[1]; cout &lt;&lt; p[1];</code> | 1 | Text |
| 318 | `cpp-zero-rule` v1 | Mutarea resurselor | O clasă Elev memorează numele și notele unui elev. Cum alegi tipurile membrilor pentru a respecta regula celor zero operații speciale scrise manual (Rule of Zero)? | Folosești std::string și std::vector&lt;int&gt; și lași compilatorul să genereze operațiile speciale. | Text |
| 320 | `cpp-five` v1 | Mutarea resurselor | O clasă care gestionează o resursă definește destructorul, constructorul de copiere și operatorul de atribuire prin copiere. Ce două operații completează regula celor cinci (Rule of Five)? | Construcția și atribuirea prin mutare | Tabel |
| 321 | `cpp-implicit` v1 | Mutarea resurselor | Adevărat sau fals? Dacă scrii doar &#126;T() = default în clasă, compilatorul declară în continuare implicit constructorul de mutare. | Fals | Text |
| 322 | `cpp-nume` v1 | Mutarea resurselor | Funcția f are două versiuni, f(int&amp;) și f(int&amp;&amp;). Pe care o alege compilatorul la apelul f(x) din g?<br><code>void g(int&amp;&amp; x){ f(x); }</code> | f(int&amp;) | Tabel |
| 324 | `cpp-slicing` v1 | Clase și structuri | Ce valoare se afișează la apelul b.f() după inițializarea B b = d?<br><code>struct B { virtual int f(){return 1;} };<br>struct D:B { int f() override {return 2;} };<br>D d; B b=d; cout &lt;&lt; b.f();</code> | 1 | Schemă |
| 326 | `cpp-constructie` v1 | Clase și structuri | Ce valoare afișează constructorul bazei când construiești un D?<br><code>struct B {<br>  B(){ cout &lt;&lt; f(); }<br>  virtual int f(){ return 3; }<br>};<br>struct D:B { int f() override {return 8;} };<br>D d;</code> | 3 | Tabel |
| 327 | `cpp-override` v1 | Clase și structuri | De ce semnalează compilatorul o eroare la override?<br><code>struct B { virtual int id() const = 0; };<br>struct D:B { int id() override {return 1;} };</code> | Lipsește const după lista de parametri din D. | Tabel |
| 328 | `cpp-cast` v1 | Clase și structuri | Clasa B are cel puțin o metodă virtuală, iar D derivă public din B. Pointerul B&#42; p indică un obiect al cărui tip dinamic este chiar B. Ce rezultat are dynamic&#95;cast&lt;D&#42;&gt;(p)? | Un pointer nul | Tabel |
| 333 | `cpp-nul` v1 | Comportament nedefinit | Adevărat sau fals? Pentru p nul, expresia dată evaluează și &#42;p.<br><code>int&#42; p=nullptr;<br>bool pozitiv=p &amp;&amp; &#42;p&gt;0;</code> | Fals | Tabel |
| 334 | `cpp-generic` v1 | Șabloane | Ce se afișează la cele două apeluri ale expresiei lambda generice dublu? Păstrează spațiile.<br><code>auto dublu=[](auto x){return x+x;};<br>cout &lt;&lt; dublu(3) &lt;&lt; dublu(string(" ab"));</code> | 6 ab ab | Tabel |
| 336 | `cpp-structurat` v1 | Șabloane | Ce valoare are p.second după atribuirea b += a?<br><code>pair&lt;int,int&gt; p{2,5};<br>auto&amp; [a,b]=p;<br>b+=a; cout &lt;&lt; p.second;</code> | 7 | Schemă |
| 337 | `cpp-fold` v1 | Șabloane | Ce valoare returnează apelul suma(2, 4, 7)?<br><code>template&lt;class... T&gt;<br>int suma(T... x){ return (1 + ... + x); }</code> | 14 | Text |
| 338 | `cpp-requires` v1 | Șabloane | Pentru care dintre tipurile T de mai jos este adevărată expresia Masurabil&lt;T&gt;? Presupunem că antetele necesare sunt incluse.<br><code>template&lt;class T&gt;<br>concept Masurabil = requires(T x){ x.size(); };</code> | std::vector&lt;int&gt; | Tabel |
| 339 | `cpp-filtru` v1 | Iteratori | Ce se afișează la parcurgerea lui r după aplicarea operațiilor filter și transform?<br><code>vector&lt;int&gt; v{2,1,3};<br>auto r=v &#124; views::filter([](int x){return x&gt;1;})<br>         &#124; views::transform([](int x){return x&#42;x;});<br>for(int x:r) cout &lt;&lt; x;</code> | 49 | Tabel |

### D · Laboratoare viitoare (17)

| Nr. | ID și versiune | Concept | Cerință | Răspuns | Suport |
|---|---|---|---|---|---|
| 295 | `cpp-view` v1 | Durata de viață | Ce problemă apare dacă apelantul încearcă să citească primul caracter din rezultatul lui nume()?<br><code>std::string&#95;view nume(){<br>  std::string s="Luna";<br>  return s;<br>}</code> | Textul la care se referă rezultatul nu mai există. | Memory Lab |
| 299 | `cpp-weak` v1 | Memorie dinamică | Un std::weak&#95;ptr observă un obiect gestionat prin std::shared&#95;ptr. Ce returnează lock() după dispariția ultimului proprietar al obiectului? | Un std::shared&#95;ptr gol | Memory Lab |
| 300 | `cpp-map-it` v1 | Iteratori | Un iterator valid indică în std::map perechea cu cheia 4. Apoi inserăm cheia 7, care lipsea. Ce se întâmplă cu iteratorul? | Continuă să indice perechea cu cheia 4. | Memory Lab |
| 301 | `cpp-stiva` v1 | Durata de viață | Un vector local v are 1000 de elemente. Cum este gestionată memoria obiectului v și a elementelor sale? Ce se întâmplă la ieșirea din bloc?<br><code>std::vector&lt;int&gt; v(1000);</code> | Obiectul vector are durată automată. El gestionează separat memoria elementelor. | Memory Lab |
| 304 | `cpp-temporar` v1 | Durata de viață | Adevărat sau fals? Șirul temporar există încă în momentul citirii lui s.size().<br><code>const std::string&amp; s=std::string("abc");<br>cout &lt;&lt; s.size();</code> | Adevărat | Memory Lab |
| 312 | `cpp-blocare` v1 | Memorie dinamică | Un obiect local std::lock&#95;guard a blocat un mutex. Ce se întâmplă cu mutexul dacă o excepție părăsește blocul și este prinsă de apelant? | Destructorul eliberează mutexul. | Memory Lab |
| 313 | `cpp-release` v1 | Memorie dinamică | Care este obligația apelantului după release() dacă p deținea un întreg creat cu make&#95;unique?<br><code>auto p=std::make&#95;unique&lt;int&gt;(3);<br>int&#42; q=p.release();</code> | Să preia gestionarea obiectului indicat de q. | Memory Lab |
| 315 | `cpp-numar` v1 | Memorie dinamică | Câți proprietari are întregul în momentul afișării?<br><code>auto a=make&#95;shared&lt;int&gt;(7);<br>auto b=a; weak&#95;ptr&lt;int&gt; w=a;<br>a.reset(); auto c=w.lock();<br>cout &lt;&lt; b.use&#95;count();</code> | 2 | Memory Lab |
| 316 | `cpp-control` v1 | Memorie dinamică | De ce e periculos să construiești b din a.get() în acest exemplu?<br><code>std::shared&#95;ptr&lt;int&gt; a(new int(4));<br>std::shared&#95;ptr&lt;int&gt; b(a.get());</code> | Cele două obiecte vor încerca să elibereze separat același întreg. | Memory Lab |
| 319 | `cpp-three` v1 | Mutarea resurselor | O clasă deține un tablou alocat cu new[] și îl eliberează în destructor. Conform regulii celor trei (Rule of Three), ce operații trebuie tratate explicit pentru a obține copii independente? | Constructorul de copiere și atribuirea prin copiere | Memory Lab |
| 323 | `cpp-noexcept` v1 | Mutarea resurselor | Tipul T permite copierea, iar constructorul de mutare poate arunca o excepție. De ce ar prefera un std::vector&lt;T&gt; să copieze elementele la realocare? | Poate păstra originalele intacte dacă o copie eșuează. | Memory Lab |
| 325 | `cpp-destructor` v1 | Clase și structuri | Ce problemă are ștergerea prin pointerul la baza B în C++11?<br><code>struct B { &#126;B(){} };<br>struct D:B { &#126;D(){} };<br>B&#42; p=new D; delete p;</code> | Comportamentul este nedefinit. | Debug Arena |
| 329 | `cpp-dangling` v1 | Comportament nedefinit | Ce se întâmplă la evaluarea expresiei &#42;q după delete p și p = nullptr?<br><code>int&#42; p=new int(6); int&#42; q=p;<br>delete p; p=nullptr;<br>cout &lt;&lt; &#42;q;</code> | Citirea are comportament nedefinit. | Memory Lab |
| 330 | `cpp-aliniere` v1 | Comportament nedefinit | Adevărat sau fals? În C++17 poți citi un float printr-un int&#42; obținut cu reinterpret&#95;cast dacă dimensiunile și alinierile coincid. | Fals | Debug Arena |
| 331 | `cpp-ramura` v1 | Comportament nedefinit | Apelăm f o dată pentru fiecare număr întreg de la 1 la 9. Dacă toate alocările reușesc, câte obiecte de tip int rămân neeliberate?<br><code>void f(int n){<br>  int&#42; p=new int(n);<br>  if(n%3==0) return;<br>  delete p;<br>}</code> | 3 | Debug Arena |
| 332 | `cpp-lambda-ref` v1 | Comportament nedefinit | Ce se întâmplă dacă apelăm expresia lambda returnată de fabrica() după încheierea funcției?<br><code>auto fabrica(){<br>  int x=4;<br>  return [&amp;x](){return x;};<br>}</code> | Referința capturată desemnează o variabilă distrusă. | Memory Lab |
| 335 | `cpp-init-capture` v1 | Șabloane | Ce valoare se afișează la apelul f() după ce p a primit un alt obiect?<br><code>auto p=make&#95;unique&lt;int&gt;(8);<br>auto f=[q=move(p)](){return &#42;q;};<br>p=make&#95;unique&lt;int&gt;(2); cout &lt;&lt; f();</code> | 8 | Memory Lab |
