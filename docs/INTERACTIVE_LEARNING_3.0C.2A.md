# STACKLAB · 3.0C.2A · Selecția pentru Interactive Learning

**Propunere în așteptarea aprobării.** Din 340 de carduri, 39 justifică prioritar o explicație interactivă. Alte 49 pot beneficia de aceleași reprezentări dacă acestea există deja. Nu există o cotă de conectare. Recomand evaluarea primelor cinci exemple de mai jos înainte de extindere.

[Inventarul individual](INVENTAR_3.0C.2A.md) cuprinde toate cele șapte pachete din [catalog](../content/samples.ts), inclusiv cele șase recapitulări. Fiecare candidat are cerința, conceptul, datele, starea, animația, acțiunea elevului, justificarea și răspunsul de control. Codurile din inventar trimit la mecanismele reutilizabile de mai jos.

## Cum am decis

Am confruntat întrebarea cu răspunsul, explicația și, unde există, codul. Întrebarea decisivă a fost ce poate prezice, compara sau reconstitui elevul prin controlul unui pas. Dificultatea, pachetul și eticheta nu determină selecția.

- **A** — o stare intermediară schimbă interpretarea rezultatului. Elevul poate verifica o predicție, descoperi un invariant sau izola un contraexemplu.
- **B** — urmărirea ajută, însă soluția se poate reconstrui și într-un tabel scurt. Merită mai ales când costul suplimentar se rezumă la date și reguli locale.
- **C** — o definiție, o relație directă, o formulă sau o configurație fixă explică suficient. Dintre acestea, 73 rămân doar cu text, 67 ar câștiga dintr-o schemă și 67 dintr-un tabel.
- **D** — 31 pentru Memory Lab, unde contează identitatea obiectelor, proprietatea, durata de viață sau invalidarea, și 14 pentru Debug Arena, unde contează reproducerea controlată a defectului și verificarea corecției. La comportament nedefinit demonstrația se oprește înainte de operația interzisă.

De exemplu, la `alias` există un singur obiect și două nume (D), la `vest-aliere` a doua operație citește rezultatul primeia (B), iar la `cpp-alias` aceeași scriere schimbă criteriul folosit la pașii următori (A). La `cpp-const-p` este suficient un tabel cu operațiile permise (C).

## Distribuție

| Pachet | A | B | C | D | Total |
|---|---|---|---|---|---|
| Fundamente C++ | 1 | 6 | 63 | 20 | 90 |
| Containere STL | 0 | 1 | 18 | 6 | 25 |
| Iteratori și algoritmi | 7 | 7 | 24 | 2 | 40 |
| Complexitate și dispatch | 15 | 15 | 25 | 0 | 55 |
| BAC · Informatică | 2 | 8 | 25 | 0 | 35 |
| Admitere · Informatică | 13 | 7 | 25 | 0 | 45 |
| Aprofundare C++ | 1 | 5 | 27 | 17 | 50 |
| Total | 39 | 49 | 207 | 45 | 340 |

| Simulator principal | A | B | Total |
|---|---|---|---|
| G · Graph Explorer | 7 | 3 | 10 |
| R · Recursion Explorer | 14 | 9 | 23 |
| V · Algorithm Visualizer | 11 | 15 | 26 |
| I · Execution & Complexity Inspector | 7 | 22 | 29 |
| Total | 39 | 49 | 88 |

Fiecare candidat apare o singură dată, în familia care explică pasul decisiv. Contoarele, indicii și cadrele pot apărea în mai multe familii. C și D nu au pași sau animații în Interactive Learning.

## Prioritate și exemple de interacțiune

Aș începe cu următoarele situații. Fiecare permite verificarea înțelegerii printr-o predicție concretă, inclusiv după revenirea la un pas anterior.

1. **`adm-bfs` · G1** — după extragerea lui 2 coada este [3,5]. Elevul prezice unde intră 4 după procesarea lui 3. Coada devine [5,4]. Când 5 îl întâlnește pe 4, marcajul există deja. Ordinea finală este 123546. Aceleași evenimente explică `vizitat`.
2. **`adm-ordine` · R2** — după închiderea ramurii f(2), textul este 12. Elevul alege între emiterea lui 3 și intrarea în f(1). Reluarea cadrului f(3) arată de ce rezultatul este 1231. Permite apoi mutarea accentului pe numărarea frunzelor la `adm-ramuri`.
3. **`ferestre-negative` · V6** — după eliminarea lui 6 elevul poate reveni și păstra începutul doar în traseul de control. Pentru [6,−2,1], suma finală 5 admite lungimea 3. Algoritmul rămâne la 2. Aceeași bandă arată la `adm-fereastra` o deplasare justificată de lățimea fixă.
4. **`cursor-comun` · I4** — pentru n=4, înaintea fiecărei iterații elevul prezice j. Păstrarea cursorului produce 1+1+1+1 vizite. Resetarea produce 1+2+3+4. Grila face vizibilă ipoteza de care depinde ordinul de creștere.
5. **`cpp-alias` · I8** — oprire imediat după prima scriere. Elevul prezice pragul folosit pentru 2. Cu referință pragul este 0 și rezultatul 024. Cu o copie pragul rămâne 3 și rezultatul este 004. Verifică dacă inspectorul poate reprezenta corect două nume ale aceleiași valori.

### Lista completă A, grupată după ce trebuie înțeles

| Mecanism | ID-uri prioritare | Justificare comună |
|---|---|---|
| V1 | `ub-balans`, `vest-comutari` | Ordinea actualizărilor și istoricul per poziție explică rezultatul local. |
| V2 | `rotire`, `adm-inversiuni` | O scriere sau un schimb schimbă ce mai este disponibil la pasul următor. |
| V3 | `erase`, `alg-remove` | Poziția de continuare, sfârșitul logic și dimensiunea se pot confunda. |
| V4 | `ubb-insertie` | Limita exclusă devine poziție de inserare la convergență. |
| V6 | `pereche-sortata`, `ferestre-negative`, `adm-capacitate`, `adm-fereastra` | Se poate verifica dacă abandonarea unui capăt sau închiderea unui grup este justificată. |
| R1 | `revenire`, `copii-active`, `bac-ordine`, `ubb-cifre` | Cadrele suspendate păstrează date și operații până la retur. |
| R2 | `arbore-apel`, `fib-apeluri`, `adm-ramuri`, `adm-ordine` | Același arbore permite distingerea instanțelor, frunzelor, adâncimii și ordinii emisiilor. |
| R3 | `revenire-back`, `fara-vecini`, `bac-parole`, `adm-permutari` | Disponibilitatea unei ramuri depinde de prefix și de anularea alegerilor. |
| R4 | `merge-exact`, `pivot-extrem` | Forma subproblemelor și costul local explică totalul. |
| G1 | `bfs`, `vizitat`, `bfs-matrice`, `dfs-componente`, `frontiera-arbore`, `adm-bfs` | Sincronizarea structurii de lucru cu marcajele explică ordinea, costul și spațiul maxim. |
| G3 | `coada-stive` | Istoricul fiecărui element explică totalul de patru operații pe element. |
| I1 | `push-copii` | Trebuie însumate numai mutările vechi la realocare. |
| I2 | `adm-armonic` | Gruparea rândurilor face vizibilă contribuția blocurilor de indici. |
| I3 | `cost-alternant` | Filtrarea pe paritate expune limitele infirmate de fiecare subșir. |
| I4 | `cost-lista`, `cursor-comun` | Numărul de comparații sau de bucle poate induce în eroare asupra muncii efective. |
| I6 | `ubb-putere` | Ambele ramuri produc înmulțiri, deși modifică variabile diferite. |
| I8 | `cpp-alias` | Modificarea sursei schimbă o decizie ulterioară. |

## Revizuirea asocierilor anterioare

Deciziile de aici actualizează propunerile din [3.0B.3](CURRICULUM_3.0B.3.md#interactive-learning) și [3.0C.1](CURRICULUM_3.0C.1.md#extindere-și-interactive-learning). Tabelele inițiale rămân ca istoric.

| Asociere inițială | Decizie după lectura soluției |
|---|---|
| Grafuri pentru `bac-frunze` și `adm-arbore` | C. La primul ajunge desenul cu nodurile 2, 4, 5, 6 evidențiate. La al doilea schema unui nod cu trei copii susține dubla numărare 3k = k+16. Niciunul nu cere ordinea unei traversări. |
| Backtracking pentru `adm-biti` | C. Desenul `_ 0 _ 0 _ 0 _` arată cele patru locuri și alegerea unicului loc liber. `bac-parole` și `adm-permutari` folosesc R3, cu revenire lexicografică și respectiv blocuri factoriale. |
| Căutare binară pentru `adm-capacitate` | A, V6. La 7 kg apar grupurile (4,2), (7), (3), (5). La 8 kg ultimele două se unesc. Cutia de 7 exclude orice limită mai mică. Căutarea binară ar adăuga pași inutili. `bac-mijloc` rămâne B, V4. |
| Sortare pentru `stl-inserare` | D, Memory Lab. Cu 5 elemente și capacitate 12 contează invalidarea de la poziția 2 inclusiv, fără realocare. La `bac-insertii` sunt deplasări, la `adm-inversiuni` schimburi, la `alg-remove` compactare. |
| Urmărirea variabilelor | `bac-euclid` rămâne B, I7. `adm-fereastra` trece la V6 ca să se vadă elementul ieșit. `cpp-alias` necesită legături între nume și obiecte în I8. |
| Grafice pentru limite | `polinom-dominant` este C. Un tabel al termenilor raportați la n² și inegalitatea 2n² ≤ T(n) ≤ 47n² sunt suficiente. La `limita` graficul este opțional. La `cost-alternant` sunt necesare serii discrete separate și ambele normalizări. |
| Costuri pe nivel și spațiu | `cost-etaje`, `merge-exact`, `pivot-extrem` folosesc R4. La `copii-active` și `stiva-binar` contează cadrele simultane R1. La `doua-linii` ajunge alternarea a două zone I4. |
| Amortizare și grafuri | `stl-rezerva` și `push-copii` au politici de creștere distincte în I1. La `coada-stive` transferul este central, deci G3 cu contoare comune. `bfs-matrice` numără și zerourile, `dfs-componente` include izolații, `frontiera-arbore` măsoară coada după fiecare operație. |

Alte exemple statice utile sunt cele două grile pentru `transpusa`, axa pentru `bac-floor`, grafurile alăturate pentru `iasi-izomorf`, tabelul de adevăr pentru `sau` și tabelul argument–categorie–suprasarcină pentru `cpp-forward`. Inventarul indică suportul pentru fiecare C.

## Arhitectura propusă

### Reutilizare în cele patru familii

Codurile indică părți comune de reprezentare și calcul. Fiecare fișă A/B din inventar se poate compara cu cele care au același cod. Regulile de actualizare și datele rămân specifice exercițiului.

| Familie | Părți reutilizabile |
|---|---|
| **V · Algorithm Visualizer** | V1 parcurgere indexată cu valori derivate sau grilă, V2 mutări și schimburi, V3 iteratori și limite logice, V4 căutare binară, V5 interclasare cu două surse, V6 intervale, doi pointeri și grupuri consecutive. V5 poate reda și o reuniune selectată din R4. |
| **R · Recursion Explorer** | R1 stivă de apeluri cu continuare, R2 arbore cu instanțe distincte, R3 prefixe, respingeri și reveniri, R4 Divide et Impera cu intervale și agregare pe nivel. R1 poate însoți R2–R4. |
| **G · Graph Explorer** | G1 parcurgere sincronizată cu liste, matrice, coadă sau stivă, G2 relații structurale și selecție de noduri, G3 transfer între două stive. G3 are un singur exercițiu dedicat, dar refolosește stiva din DFS, coada din BFS și contoarele din I. |
| **I · Execution & Complexity Inspector** | I1 cost punctual și cumulat, I2 grilă de iterații, I3 grafice discrete și limite, I4 contoare comparate pe etape, I5 atribuiri, I6 control și ramuri, I7 resturi și acumulare, I8 legături între nume, valori și momentul citirii. Evidențierea instrucțiunii și contoarele sunt comune tuturor familiilor. |

Nu rezultă nevoia unei a cincea familii. Matricea poate folosi grila, iar backtrackingul folosește arborele cu stare la revenire. O reprezentare simplă de valori și legături în I8 nu cere modelarea adreselor sau a alocării.

### Date și stări deterministe

1. Un registru separat, indexat după ID și versiune, descrie familia, datele canonice, regulile, variantele ilustrative permise, unitatea numărată și rezultatul de control. Asocierea se aplică materialului canonic verificat. Pentru versiuni necunoscute sau texte personalizate se păstrează explicația existentă.
2. La deschiderea explicației, un generator determinist precalculează integral `steps[]` pentru intrarea validată. Aceleași date, aceeași ordine a vecinilor și aceleași reguli de departajare produc aceiași pași. Orice schimbare de parametru produce o serie separată. Variantele comparative sunt etichetate explicit. Datele din enunț și evaluarea rămân intacte.
3. Fiecare stare conține numărul pasului, faza, operația, instrucțiunea activă sau regula matematică, entitățile evidențiate, valorile înainte și după schimbare, contoarele relevante, explicația textuală a pasului și câmpurile din fișa individuală. Datele fixe sunt referite prin ID. O valoare încă indisponibilă este marcată explicit. Fiecare stare trebuie să poată fi afișată direct, inclusiv la salt înapoi. Poziția inițială și rezultatul sunt stări distincte.
4. Pentru R se păstrează și identitatea instanței, părintele, cadrele active, punctul de reluare și motivul opririi. Pentru G se fixează orientarea, ordinea vecinilor și convenția de marcare. Pentru V se declară originea indicilor și natura fiecărui capăt. Pentru I se precizează unitatea fiecărui contor și, la grafice, domeniul și scala. Codul se evidențiază doar când există o corespondență verificată. La enunțurile fără cod se evidențiază regula aplicată.
5. Propun inițial **maximum 2.048 de stări și 4 MiB de date precalculate per explicație deschisă**, cumulat pentru variantele simultane. Se includ intrările și tabelele auxiliare. Se estimează volumul înainte de generare și se verifică incremental înainte de fiecare adăugare. Pentru un plafon efectiv al datelor se pot folosi blocuri de capacitate fixă, indici și segmente imuabile partajate. Se eliberează seria la închidere. Bugetul exclude costul intern al browserului, DOM și SVG, care trebuie profilate separat. La depășire se oferă o agregare verificată pe niveluri sau explicația textuală. O serie trunchiată nu poate servi drept rezultat.

### Control și accesibilitate

Un controller comun gestionează pasul curent, precedent/următor, salt direct, redare, pauză, resetare și viteză (de exemplu 0,5×, 1×, 2×). Navigarea manuală oprește redarea. Resetarea revine la starea inițială a variantei selectate. O singură sursă de timp comandă redarea. La schimbarea seriei sau la închidere se anulează programarea veche.

SVG reprezintă celulele, muchiile, barele și indicatorii. CSS transitions interpolează poziția și opacitatea între două stări. Orice comandă întrerupe tranziția curentă și selectează imediat noua stare logică. Navigarea nu așteaptă evenimentul de final al tranziției. La salturi lungi se poate afișa direct destinația. Cu `prefers-reduced-motion: reduce` schimbarea este instantanee și redarea pornește numai la cerere. Controale accesibile cu tastatura, focus vizibil, etichete și simboluri independente de culoare, rezumat textual per pas și acces la aceleași date fără animație.

### Verificări necesare înaintea conectării

- **Indici și intervale** — verificare înaintea fiecărei citiri și scrieri. În [st,dr) se cere 0 ≤ st ≤ dr ≤ n. La egalitate nu se citește mijlocul. Pentru intervale închise se tratează separat st > dr. Se verifică indicii de la 1, șirul gol, un singur element, capetele, dimensiunile matricei, ordonarea, elementele distincte unde sunt cerute și progresul strict. Un iterator end poate fi afișat ca limită.
- **Recursie** — testul de bază precedă orice descindere. Se verifică descreșterea măsurii problemei, revenirea în cadrul corect și restaurarea marcajelor. La `bac-sarituri` baza include −1. La `adm-ordine` argumentele nepozitive nu emit text. La `adm-ramuri` și `fib-apeluri` același argument repetat are instanțe diferite.
- **Grafuri și structuri** — capete de muchii existente, rădăcină validă, părinți fără cicluri la arbori, condițiile de conexitate ale exercițiului, extragere numai din structură nevidă. O muchie neorientată are două intrări în liste. Variantele cu marcări întârziate sau omise au limite proprii și sunt explicit demonstrative.
- **Calcule** — limite numerice, divizor nenul, domeniu valid, puteri ale lui doi unde sunt cerute, contoare întregi exacte și condiții de oprire. Se verifică operațiile, inclusiv cele intermediare. La comportament nedefinit sau date invalide se refuză simularea numerică.
- **Control de calitate viitor** — compararea rezultatului cu răspunsul canonic și a pașilor cu exemple independente. Verificări pentru salturi în ambele sensuri, pauză în tranziție, resetare, modificarea vitezei, mișcare redusă și depășirea ambelor bugete. Repere utile sunt 15 apeluri față de 8 frunze la n=5, 49 de comparații la `merge-exact`, maximum 64 în coadă la `frontiera-arbore` și 31 de mutări la `push-copii`.

## Limite și cazuri incerte

- Clasificarea este o judecată pedagogică. Nu există aici rezultate măsurate cu elevi. Pentru B aș verifica dacă predicția pe un exemplu nou se îmbunătățește față de lectura tabelului. `bac-mijloc`, `schimb` și `prag-interogari` pot rămâne statice dacă nu apare acest beneficiu.
- `rotire` și `revenire-back` sunt aproape de Debug Arena. Le păstrez în A pentru comparația dintre două trasee scurte și observarea invariantului încălcat. Editarea și testarea unei reparații aparțin arenei. La `cpp-alias` scopul este schimbarea unui prag în timpul buclei. La `copii-active` se numără întregii vii și cadrele separat, fără presupuneri despre adrese sau octeți.
- `adm-capacitate` poate fi explicat și prin două rânduri de grupuri. A se justifică dacă elevul poate încerca o limită și vede precis unde se deschide cursa următoare. `adm-armonic` și `cost-alternant` au nevoie în continuare de argumentul matematic. Eșantioanele finite ilustrează o demonstrație.
- La `alg-remove` și `cpp-unique` se prezintă un model de compactare compatibil cu garanțiile algoritmului, fără valori pretinse pentru sufixul nespecificat. Dublarea capacității și creșterea exactă cu unu sunt ipoteze locale. Costurile și ordinea concretă a operațiilor STL se etichetează drept modele atunci când există libertate de implementare.
- La 127 de noduri sau arbori cu multe ramuri, vederea de ansamblu poate grupa niveluri. Ramura activă, valorile exacte și ordinea operațiilor trebuie să rămână inspectabile. Plafoanele propuse sunt estimări tehnice pentru validare ulterioară.
- Analiza privește catalogul curent. Cele 88 de fișe sunt opțiuni pentru selecție. Nu se introduc exerciții, motor, animații, evenimente de progres sau date persistente. Implementarea așteaptă aprobarea selecției.

## Verificarea livrabilelor

Am extras catalogul din `samples` cu dependența locală esbuild și am comparat inventarul cu datele rezultate. Sunt 340 de ID-uri unice, fără omisiuni sau dubluri, cu versiunea, conceptul și pachetul corespunzător. Lista de priorități coincide cu cele 39 de fișe A. Toate cele 88 de fișe A/B au cele șase rubrici de analiză și un cod de reutilizare. Am verificat existența ID-urilor din ambele tabele istorice. Verificarea privește documentația și coerența cu sursa. Eficiența pedagogică și performanța animațiilor rămân de evaluat după aprobare.
