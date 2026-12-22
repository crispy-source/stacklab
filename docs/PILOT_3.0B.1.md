# STACKLAB 3.0B.1 · Pilot editorial

Am revizuit enunțul și explicația pentru 24 dintre cele 141 de carduri. Selecția urmărește confuzii concrete, de exemplu între dimensiune și capacitate, între apelurile active și totalul apelurilor sau între costul unei operații și costul amortizat.

| Familie | ID-uri |
| --- | --- |
| CORE | `constructor`, `local`, `comanda`, `asociere`, `interval-inchis`, `if-vid` |
| LOGIC | `limita`, `amortizat`, `log-map`, `mijloc`, `arbore-apel`, `simplu-prim` |
| MEMORY | `capt`, `locale`, `revenire`, `cast`, `const-move`, `concat` |
| NEXUS | `capacitate`, `ordine-map`, `compartiment`, `realocare`, `bfs`, `coliziuni` |

Exercițiile evaluate păstrează răspunsul unic dintre trei variante, predicția afișării sau urmărirea execuției. Cele două recapitulări permit autoverificarea. La `local` se cere un verdict adevărat/fals cu justificare. La `comanda` se aleg toate afirmațiile adevărate, iar explicația identifică A și C. Nu există selecție multiplă cu punctaj în evaluatorul actual.

## Șase exemple

| ID | Înainte | După |
| --- | --- | --- |
| `constructor` | Creezi un obiect de tip Cont cu soldul inițial 100. Ce rol are constructorul? | Creăm un obiect de tip Cont cu un sold de 100 de lei. Ce rol are constructorul clasei Cont? |
| `amortizat` | Inserezi n întregi cu push_back într-un vector inițial gol. Care este cea mai strânsă limită superioară pentru costul amortizat al unei inserări? | Pornind de la un std::vector<int> gol, adăugăm n elemente la sfârșit prin apeluri push_back. Care dintre limitele date descrie cel mai precis costul amortizat al unui apel? |
| `log-map` | Ce limită superioară garantează map pentru numărul de comparații la o căutare între n chei? Alege-o pe cea mai strânsă. | Căutăm o cheie cu find într-un std::map cu n elemente. În cazul cel mai nefavorabil, ce limită superioară are numărul de comparații? Alege cea mai strânsă limită dintre cele date. |
| `locale` | Apelezi f(3). Câte apeluri ale funcției f sunt active când începe f(0)? | Se apelează f(3). Câte apeluri ale lui f sunt active la intrarea în f(0), inclusiv f(0)? |
| `capacitate` | După reserve, câte elemente poți citi din vector? | Ce valoare afișează v.size() după apelul v.reserve(10)? |
| `compartiment` | Două chei distincte dintr-un unordered_map au același cod hash. Cum identifică find elementul cerut? | Două chei diferite au același cod de dispersie (hash) într-un std::unordered_map. Cum le deosebește find? |

La `amortizat`, exemplul cu 8 inserări arată de unde provin cele 7 mutări în cazul dublării capacității. Dublarea este o ipoteză a exemplului. La `log-map`, drumul 4 → 6 → 5 ilustrează căutarea, iar trecerea de la 7 la 15 chei explică de ce un arbore perfect echilibrat câștigă un singur nivel. La `constructor`, două solduri inițiale distincte arată ce înseamnă starea fiecărui obiect.

## Repere editoriale și proveniență

Am urmărit precizarea datelor și a rezultatului cerut în [BAC 2019, varianta 4](https://meditatiidirect.ro/subiecte-bac/2019/informatica-mate-info/iunie-iulie-varianta-4), precum și formularea ipotezelor și a afirmațiilor de evaluat din [arhiva UBB, concursul Mate-Info 2025](https://www.cs.ubbcluj.ro/admitere/nivel-licenta/subiecte-din-anii-precedenti/) și [culegerea UBB 2026](https://www.cs.ubbcluj.ro/probleme-si-teste-pregatitoare-de-informatica-pentru-admiterea-2026/). Paginile [POLITEHNICA 2025](https://admiterepoli.com/preadmitere-2025-info-subiect) și [FMI UniBuc 2025](https://fmi.unibuc.ro/admitere-licenta-iulie-2025/) au fost accesibile, dar nu am putut verifica textul subiectelor din aceste două pagini. Niciun enunț de examen nu a fost importat sau adaptat în pilot.

Propun un câmp editorial opțional `source`, separat de progres. Absența lui indică proveniență nedocumentată. Modelul rămâne o propunere.

| Câmp | Utilizare |
| --- | --- |
| `kind` | `original` pentru creație proprie documentată, `adapted` pentru prelucrarea unui subiect identificabil, `authentic` pentru reproducere fidelă |
| `url`, `locator` | Pentru adaptări și reproduceri se cer documentul sursă, instituția, sesiunea, varianta și numărul exercițiului |
| `rights` | Pentru ambele tipuri de reutilizare se consemnează temeiul, dovada permisiunii sau licenței, atribuirea cerută și data verificării |
| `changes` | Pentru adaptări se descriu modificările față de original |

Înainte de import se verifică documentul oficial, baremul și dreptul de reproducere sau adaptare. Accesul public la document nu confirmă permisiunea. În lipsa dovezilor, importul rămâne blocat. Simpla folosire a unui stil de redactare nu justifică atribuirea unui exercițiu unei instituții.

## Explicații vizuale reutilizabile propuse

- Pentru `capacitate`, `amortizat` și `realocare`, un vector cu poziții ocupate și libere, un contor de mutări și adresa indicată de iterator înainte și după realocare.
- Pentru `locale`, `revenire` și `arbore-apel`, stiva apelurilor alături de arborele complet și de textul deja afișat.
- Pentru `log-map` și `ordine-map`, același arbore cu traseul căutării și ordinea parcurgerii.
- Pentru `compartiment` și `coliziuni`, distribuția cheilor în compartimente și numărul de comparații pentru o cheie absentă.
- Pentru `mijloc` și `capt`, o bandă de indici care evidențiază limita inclusă, poziția curentă și primul indice invalid.
- Pentru `bfs`, graful pe niveluri și conținutul cozii după fiecare extragere.

## Compatibilitate

Niciun exercițiu nu necesită ID nou sau migrarea istoricului. La încărcare, aplicația recunoaște exemplarele originale după textele anterioare și metadate. Păstrează versiunile, codul, variantele, răspunsurile și regulile de progres. Testul din `study.spec.ts` verifică actualizarea celor 24 de carduri, o editare personală, o selecție în curs și reîncărcarea colecției.
