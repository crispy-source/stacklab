# STACKLAB 3.0C.1 · Revizie editorială și complexitate

Baza de comparație este colecția locală 3.0B.3, inclusiv extinderea la 300 care nu fusese încă înregistrată în Git. Comparația folosește ID-ul și câmpurile exercițiului rezultat după construirea variantelor. Un card cu mai multe intervenții este numărat o singură dată.

| Pachet | Citite individual | Modificate | Păstrate integral | Noi | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fundamente C++ | 90 | 44 | 46 | 0 | 90 |
| Containere STL | 25 | 16 | 9 | 0 | 25 |
| Iteratori și algoritmi | 40 | 21 | 19 | 0 | 40 |
| Complexitate și dispatch | 15 | 11 | 4 | 40 | 55 |
| BAC · Informatică | 35 | 17 | 18 | 0 | 35 |
| Admitere · Informatică | 45 | 24 | 21 | 0 | 45 |
| Aprofundare C++ | 50 | 39 | 11 | 0 | 50 |
| **Total** | **300** | **172** | **128** | **40** | **340** |

S-au schimbat 130 de cerințe, 71 de explicații, 16 liste de variante, 11 niveluri și textul unei chei. Nu s-au schimbat ID-urile, standardele, fragmentele de cod, proveniențele sau conceptele existente. [Diferențele față de versiunea 5](../content/curriculum5.ts) permit reconstituirea textului fiecărui card modificat. Catalogul rezultat are 334 de exerciții evaluabile și 6 recapitulări. Cele 19 completări sunt anterioare etapei.

## Exemple înainte și după

Textele sunt cele din catalog. La ultimele trei exemple comparăm rezolvările.

| Pachet și ID | Înainte | După |
| --- | --- | --- |
| Fundamente C++ · `litri` | Câți litri rămân în vasul a? | Variabila a indică numărul de litri dintr-un vas. Cât valorează a după executarea secvenței? |
| Fundamente C++ · `prima` | De câte ori intri în corpul buclei? | De câte ori se execută instrucțiunea ++k? |
| Fundamente C++ · `local` | Adevărat sau fals? Două funcții diferite pot declara fiecare câte o variabilă locală i. Justifică răspunsul. | Cum se explică faptul că două funcții pot folosi același nume i pentru variabile locale diferite? |
| Containere STL · `eliminare` | Elementele vectorului apar ca 0. A, 1. B, 2. C. De ce se șterge A când introduci nr = 1? | Vectorul v conține, în ordine, elementele A, B și C. Utilizatorul introduce indicele nr = 1 pentru a șterge B. De ce este șters A? |
| Containere STL · `stl-rezerva` | Înainte de fiecare push_back apelezi reserve(size()+1). Dacă fiecare rezervare alocă exact cât ceri, câte elemente existente muți în total pentru n inserări într-un vector gol? | Pornim cu un std::vector&lt;int> gol, cu capacitatea 0. Înainte de fiecare push_back apelăm reserve(v.size()+1), iar capacitatea crește exact cu o poziție. Câte elemente vechi se copiază în total la cele n realocări? |
| Containere STL · `stl-hash` | Un unordered_set cu max_load_factor setat la 2 are 12 elemente repartizate în 8 compartimente. Care este factorul de încărcare, scris cu virgulă și o zecimală? | Un std::unordered_set conține 12 elemente în 8 compartimente. Valoarea maximă admisă pentru factorul de încărcare este 2. Cât este factorul actual? Scrie rezultatul cu virgulă și o zecimală. |
| Iteratori și algoritmi · `mijloc` | Aplicăm căutarea binară într-un tablou ordonat crescător. În care dintre situațiile date bucla repetă același interval [st, dr] la nesfârșit? | Căutăm valoarea x în tabloul a, ordonat crescător. Indicii st și dr delimitează intervalul de căutare. În care dintre situațiile de mai jos bucla repetă același interval la nesfârșit? |
| Iteratori și algoritmi · `alg-invers` | Spre ce element indică base() pentru primul iterator invers după avansarea cu o poziție? | Ce valoare se afișează prin *r.base() după incrementarea iteratorului invers r? |
| Iteratori și algoritmi · `alg-remove` | Ce lungime logică și ce dimensiune fizică are vectorul imediat după remove? | Ce valori se afișează pentru numărul de elemente păstrate de remove și pentru v.size()? |
| Complexitate și dispatch · `comanda` | Cum evită codul apelul unei funcții pentru o comandă inexistentă? Dacă lipsește cheia cmd, alege toate afirmațiile adevărate înainte de a întoarce cardul. A) find întoarce meniu.end(). B) Se adaugă cheia cmd. C) Apelul se omite. | În dicționarul meniu, fiecărei comenzi îi corespunde o funcție fără parametri. Ce se întâmplă dacă utilizatorul introduce o comandă cmd care nu există în meniu? |
| Complexitate și dispatch · `cost-matrice` | Pentru un graf simplu neorientat cu n noduri și n−1 muchii, câtă memorie ocupă o matrice de adiacență completă, cu o celulă pe pereche ordonată de noduri? | Un graf neorientat are n noduri și n−1 muchii. Graful este reprezentat printr-o matrice de adiacență cu n linii și n coloane. Care este complexitatea spațială a acestei reprezentări? |
| Complexitate și dispatch · `cost-etaje` | Pentru n=16, la fiecare nivel împarți fiecare grup în două jumătăți până la grupuri de un element. Procesezi fiecare element o dată înaintea fiecărei împărțiri a grupului său. Câte procesări faci? | Împărțim un grup de 16 elemente în două jumătăți egale și repetăm procedeul pentru fiecare grup cu cel puțin două elemente. Înainte de fiecare împărțire vizităm o dată toate elementele grupului. Câte vizite facem în total? |
| BAC · Informatică · `bac-regiune` | Într-o matrice pătratică de ordin n, indexată de la 1, ce condiție selectează exact elementele strict deasupra diagonalei secundare? | Liniile și coloanele unei matrice pătratice de ordin n sunt numerotate de la 1. Ce condiție trebuie să îndeplinească linia i și coloana j pentru ca elementul a[i][j] să fie strict deasupra diagonalei secundare? |
| BAC · Informatică · `bac-flux` | Dintr-un fișier cu un milion de întregi vrei să numeri schimbările de semn între vecini. Zero nu formează pereche validă cu nimic. Ce date sunt suficiente în afara valorii curente și a contorului? | Citim pe rând un milion de întregi și numărăm perechile de valori consecutive cu semne opuse. Perechile care conțin zero nu se numără. Pe lângă valoarea curentă și contor, ce informație trebuie păstrată pentru următorul pas? |
| Admitere · Informatică · `ubb-perechi` | Parcurgem un tablou cu n ≥ 2 elemente, indexat de la 0, adunând perechile de poziții (0, 1), (2, 3) și așa mai departe. Când rămâne un element neadunat dacă folosim doar perechi complete? | Grupăm cele n elemente ale unui tablou în perechi de la stânga la dreapta (n ≥ 2). Adunăm elementele de pe pozițiile 0 și 1, apoi 2 și 3 și așa mai departe. Când rămâne un element fără pereche? |
| Admitere · Informatică · `adm-bfs` | Un graf neorientat are muchiile 1–2, 1–3, 2–5, 3–4, 4–5, 5–6. Din 1, vizitezi în lățime, adaugi vecinii în ordine crescătoare și îi marchezi la adăugare. Scrie ordinea scoaterii din coadă fără spații. | Un graf neorientat are muchiile 1–2, 1–3, 2–5, 3–4, 4–5 și 5–6. Pornim parcurgerea în lățime din 1. Introducem vecinii nevizitați în coadă în ordine crescătoare și îi marcăm imediat. În ce ordine extragem nodurile? Scrie cifrele fără spații. |
| Aprofundare C++ · `cpp-cadre` | f(4) apelează f(3), apoi apelurile continuă până la f(0) inclusiv. Fiecare apel creează un int local înainte de apelul următor și îl folosește după revenire. Câte astfel de obiecte sunt în viață la intrarea în corpul lui f(0), după inițializarea variabilei sale? | Funcția f(n) declară un întreg local. Dacă n > 0, apelează f(n−1) și folosește întregul după revenire. Pornim cu f(4). Câte astfel de variabile sunt în viață imediat după inițializarea celei din f(0)? |
| Aprofundare C++ · `cpp-blocare` | Un std::lock_guard preia un mutex. Ce se întâmplă dacă o excepție părăsește blocul și este prinsă în apelant? | Un obiect local std::lock_guard a blocat un mutex. Ce se întâmplă cu mutexul dacă o excepție părăsește blocul și este prinsă de apelant? |
| Aprofundare C++ · `cpp-cast` | B este polimorfă. B* p indică un obiect de tip B, iar D derivă public din B. Ce produce dynamic_cast&lt;D*>(p)? | Clasa B are cel puțin o metodă virtuală, iar D derivă public din B. Pointerul B* p indică un obiect al cărui tip dinamic este chiar B. Ce rezultat are dynamic_cast&lt;D*>(p)? |
| Fundamente C++ · `ciclu` | Fiecare legătură puternică ține în viață celălalt obiect. Un weak_ptr permite observarea fără să crească numărul proprietarilor. | Dacă fiecare obiect are un proprietar extern și unul intern, ambele contoare pornesc de la 2. După eliminarea proprietarilor externi rămân la 1. Cu o legătură weak_ptr, unul dintre contoare ajunge la 0, iar distrugerea primului obiect eliberează și legătura spre al doilea. |
| Admitere · Informatică · `adm-componente` | În fiecare componentă unești toate perechile. Mutarea unui nod dintr-o componentă mai mică, de cel puțin două noduri, în cea mai mare adaugă mai multe muchii decât pierde. Maximul apare la 7, 1, 1 și este 7·6/2. | Pentru un maxim, fiecare componentă trebuie să fie completă. Dacă două componente au a ≥ b ≥ 2 noduri, mutarea unui nod din a doua în prima pierde b−1 muchii și câștigă a. Numărul crește, deci la maxim rămân două noduri izolate și o componentă de 7 noduri, cu 7 · 6/2 = 21 de muchii. |
| Aprofundare C++ · `cpp-alias` | Pragul este un alt nume pentru a[0] (aliasing). Prima comparație reușește și a[0] devine 0. Acum nici 2, nici 4 nu mai sunt sub prag. O copie a pragului inițial ar fi dat 004. | Inițial, prag și a[0] desemnează același întreg, cu valoarea 3. La primul pas, 3 &lt;= 3 este adevărat și scriem 0 prin x. De acum prag valorează 0, iar 2 și 4 rămân neschimbate. Cu int prag = a[0] am fi păstrat o copie și s-ar fi afișat 004. |

## Cum am verificat formulările

Am citit separat cerința cu fragmentul de cod și toate opțiunile, apoi am confruntat rezultatul cu explicația. La întrebările cu afișare contează și separatorii. La grile am căutat o a doua variantă defensabilă, inclusiv în cazuri particulare, și am verificat dacă enunțul delimitează acele cazuri. Recapitulările rămân întrebări deschise.

- La `cost-matrice` se cere spațiul matricei. Cele n−1 muchii nu implică nici că graful e conex, nici că putem omite celulele zero. Înmulțirea celor două dimensiuni justifică trecerea de la greu la ușor.
- La `stl-rezerva` contează capacitatea inițială și politica de creștere. Un vector gol poate avea deja memorie rezervată. Am fixat capacitatea la zero și am precizat ipoteza realocării exacte. În `push-copii` dublarea este o ipoteză locală.
- La `limita`, T(n) = 1 infirmă atât dublarea obligatorie, cât și existența unei limite inferioare liniare. La `amortizat`, O(log n) și O(n) sunt și ele limite superioare valide. Cerința solicită explicit limita cea mai strânsă.
- La `ub-balans`, ordinea operațiilor depinde de ce conține suma din dreapta la început. Acum este specificată inițializarea ei. La `rehash` precizăm că numărul de compartimente chiar se schimbă.
- La `local` se cere o justificare deschisă. Toate grilele binare folosesc Adevărat/Fals. La `cpp-implicit` păstrăm distincția dintre declararea unei operații și generarea ei implicită.
- Am trecut la mediu exercițiile `pereche`, `insertie-map`, `stl-golire`, `stl-hash`, `aranjamente`, `triunghi`, `cost-etaje`, `ubb-prefix`, `adm-bfs` și `cpp-stabil`. Fiecare cere aplicarea directă a unei reguli sau urmărirea unei execuții scurte. La `adm-componente` rămâne necesară demonstrarea maximalității, deci nivelul rămâne greu.

## Surse și proveniență

[Paginile de pregătire UBB 2026](https://www.cs.ubbcluj.ro/probleme-si-teste-pregatitoare-de-informatica-pentru-admiterea-2026/) descriu culegerea. Nu am avut acces la cartea integrală. Din [arhivă](https://www.cs.ubbcluj.ro/admitere/nivel-licenta/subiecte-din-anii-precedenti/) am consultat [admiterea din iulie 2025](https://www.cs.ubbcluj.ro/files/admitere/2025-iulie/licenta/subiecte/flsdkieirwer/Admitere_informatica_iulie_2025_RO.pdf). La prima grilă, căutarea maximului are două implementări corecte, A și C. A doua pornește de la resturile algoritmului lui Euclid. Am preluat explicitarea domeniilor și comparația între strategii. În evaluatorul STACKLAB fiecare grilă are o singură cheie.

[POLITEHNICA București, iulie 2021, varianta C](https://posturivacante.upb.ro/wp-content/uploads/2021/08/Info_VariantaC.pdf) cere la 1 un maxim pe un domeniu finit și la 2 compară perechi timp–spațiu pentru Fibonacci. Am precizat costul urmărit și modelul de calcul. [Materialul pbInfo despre complexitate](https://www.pbinfo.ro/articole/28483/complexitatea-de-timp-a-unui-algoritm) a fost accesibil doar fragmentar, inclusiv comparația căutării liniare cu cea binară. În exemplele de căutare numărăm explicit elementele examinate. Aceste repere nu primesc atribuiri noi.

Am identificat în documente cele 50 de poziții indicate de [registrul examenelor](../content/exams/sources.ts). Confirmarea privește existența problemei și legătura cu tema adaptării. Unele carduri izolează un singur pas și schimbă datele sau chiar întrebarea. Literele baremului se referă exclusiv la subiectul publicat.

| Document | Poziții și verificări |
| --- | --- |
| [BAC iunie 2025, varianta 1, arhiva E.d](http://subiecte2025.edu.ro/2025/bacalaureat/Subiecte_si_bareme/E_d_2025_ses_iunie.zip) | 12 MI, I.1–5, II.1.a–b, II.2–3, III.1–3. 8 SN, I.2–5, II.2–3, III.2–3. Am citit variantele C/C++ în română și baremele. La MI, cerința II.1.b lucrează invers de la pătratul afișat spre datele posibile. La SN, II.2 cere identificarea comparațiilor din interclasare. Am păstrat direcția parcurgerii și limitele intervalelor explicite. |
| [UBB Mate-Info aprilie 2025, inclusiv baremul](https://www.cs.ubbcluj.ro/files/admitere/2025-concurs/621204687b2770cef4316644d4bc05f3/subiect%20Informatica%20concurs%20MateInfo%20UBB%202025%20RO.pdf) | 9 poziții. 1–6 tratează cifre, puteri, baze, reuniune, căutare și perechi. 11, 12 și 16 folosesc paritatea pozițiilor, produsul sumelor și diferențe de sume parțiale. Am separat ce se reinițializează și ce se păstrează la fiecare iterație. |
| [UniBuc iulie 2026, varianta 1](https://drive.google.com/file/d/1DCMJAMi4Z_DnPmrkzUXxZYYlfkvlWmpz/view) și [barem, coloana I](https://drive.google.com/file/d/1O6ZhTixhargNocf51ju4drjBWKY8fS5p/view) | 7 poziții reverificate în PDF-uri. 4 C – interclasare, 7 B – segment, 8 D – vector de părinți, 9 A – poziții balansate, 10 C – contur, 11 C – arce între cuvinte, 14 C – o trecere de sortare. De exemplu, la 8 examenul cere un vector generat prin backtracking, iar cardul cere lungimea unui drum dintr-un vector dat. |
| [UAIC iulie 2024](https://profs.info.uaic.ro/alex.moruz/admitere/subiect-info-2024.pdf) și [barem](https://profs.info.uaic.ro/alex.moruz/admitere/barem-info-2024.pdf) | 7 poziții. I.1–2, II.1, II.3.a, II.4.b, III.3.a–b. Matricea binară simetrică de ordin 4 are 10 poziții independente, deci 1024 de variante. Cardul de ordin 3 are 6, deci 64 de variante. La grupuri și izomorfism corespondența este tematică. |
| [UVT septembrie 2023, enunțuri și rezolvări](https://admitere.uvt.ro/wp-content/uploads/listing-uploads/modele-subiecte-prob-admitere-su/2024/07/Subiect_Barem-Informatica_Admitere_FMI_UVT__Septembrie_2023-3.pdf) | 7 poziții. 1, 4, 7, 9, 10, 11 și 20. Rezolvarea primei probleme separă cele 10 terminații de cele 60 de prefixe. La adaptare se verifică separat cele 3 terminații și cele 2 alegeri pentru sute. La 10 am ținut cont de schimbarea indexării. |

Cele 141 de carduri inițiale fără sursă documentată rămân neverificate ca origine. Cele 149 de originale au marcajul STACKLAB, inclusiv toate cele 40 noi. Nu există o confirmare din partea instituțiilor pentru versiunile adaptate.

## Extindere și Interactive Learning

> Tabel istoric. [Analiza 3.0C.2A](INTERACTIVE_LEARNING_3.0C.2A.md#revizuirea-asocierilor-anterioare) actualizează asocierile și identifică alternativele statice sau de laborator.

[Exercițiile noi](../content/algorithms/growth.ts) sunt grupate după raționament. Toate aparțin conceptului Complexitate. Tabelul dă și starea care merită afișată într-un simulator viitor.

| Grup | Ușor / mediu / greu | Asocieri reprezentative |
| --- | --- | --- |
| Bucle și operații | 2 / 3 / 1 | Contor de operații pentru `cursor-comun`, `triunghi`, `prag-radical`. Se păstrează j între iterații sau se reia de la zero. |
| O, Θ, Ω | 2 / 1 / 1 | Grafice pentru `limita`, `polinom-dominant`, `cost-alternant`. Raportul T(n)/n² trebuie urmărit separat pentru n par și impar. |
| Căutare și sortare | 1 / 2 / 2 | Intervalul activ la `jumatati`, comparațiile la `merge-exact`, pivotul și dimensiunile părților la `pivot-extrem`. |
| Recursivitate și backtracking | 1 / 2 / 3 | Arbori pentru `fib-apeluri`, `fara-vecini`, `putere-un-apel`. Se disting frunzele, apelurile totale și drumul activ. |
| Spațiu | 1 / 2 / 1 | Memoria simultan ocupată în `copii-active`, rolurile liniilor în `doua-linii` și cadrele din `stiva-binar`. |
| Grafuri și arbori | 1 / 2 / 2 | Parcurgeri pentru `adm-bfs`, `bfs-matrice`, `dfs-componente`, `frontiera-arbore`. Se văd coada, marcajele și celulele sau muchiile inspectate. |
| STL și amortizare | 1 / 3 / 1 | Cost pe operație și cost cumulat în `push-copii`, `stl-rezerva`, `coada-stive`. |
| Comparare și optimizare | 1 / 3 / 1 | Grafice pentru `prag-interogari`. Urmărirea indicilor și a sumei în `pereche-sortata`, `ferestre-negative` și `adm-fereastra`. Pentru referințe, `cpp-alias` arată când se schimbă pragul. |
| **Total** | **10 / 18 / 12** | **40** |

## Compatibilitate și validare

- [Migrarea](../web/src/services/model.ts) trece la web.curriculum 6. O colecție v5 primește numai cele 40 de exerciții noi. Se recunosc textele canonice anterioare după câmpurile originale. Un card personalizat rămâne cu textul utilizatorului. Ca în versiunea precedentă, un pachet redenumit fără niciun ID de exercițiu recunoscut nu poate fi identificat sigur. Nu se recreează pachetele eliminate.
- Singura cheie reformulată este `limita`. Am păstrat sensul matematic, versiunea și ID-ul. [Selecțiile vechi](../content/revision.ts) sunt interpretate cu opțiunile lor, inclusiv în ciorne. Nu am înlocuit niciun exercițiu cu o altă problemă. [Progresul](../web/src/services/knowledge.ts) folosește dificultatea vizitei pentru criteriul de varietate. Pragurile și intervalul de 24 de ore rămân aceleași.
- [Testele de studiu](../tests/e2e/study.spec.ts) reconstruiesc exemplarele v5, compară cele 300 de poziții, verifică cele 40 de ID-uri adăugate, pachetul redenumit, o explicație personalizată, istoricul, marcajele, sesiunea activă și aceeași arhivă după reîncărcare. Sunt acoperite și arhivele de 139, 141 și 201 carduri. [Testele de competențe](../tests/e2e/knowledge.spec.ts) verifică selecțiile istorice și păstrarea consolidării la reclasificare.
- [Testele de conținut](../tests/e2e/content.spec.ts) verifică ID-urile, enunțurile și opțiunile, compilează afișările și completările cu standardul declarat și verifică numeric toate răspunsurile noi de urmărire. Pentru fereastra cu numere negative se compară fiecare opțiune cu enumerarea tuturor intervalelor. Ordinele asimptotice se justifică pe verso prin limite, sume sau recurențe. Fragmentele cu comportament nedefinit nu au un rezultat numeric dedus din rulare.
- TypeScript și Vite au trecut prin `npm run build`. Vite avertizează asupra fișierului JavaScript principal de 578,44 kB, comprimat la 191,79 kB. Suita completă `npm test -- --workers=3` a trecut cu 64/64 teste. Am inspectat fața și verso-ul la 390 px pentru o alegere greșită la matrice și la 1440 px pentru o alegere corectă la căutarea unei perechi. [Testele interfeței](../tests/e2e/assessment.spec.ts) verifică focalizarea, selectarea de la tastatură și verdictul. Nu am inspectat vizual fiecare card pe fiecare ecran.
- Schema [Exercise](../content/exercise.ts) are o singură explicație textuală. Indiciile de metodă, exemplele și analiza răspunsurilor greșite se află pe verso. Nu sunt disponibile indicii progresive, tabele formatate sau mesaje separate pentru fiecare opțiune. Nu s-au introdus simulatoare.
