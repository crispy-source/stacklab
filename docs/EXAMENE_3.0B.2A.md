# STACKLAB 3.0B.2A · Integrarea examenelor

Cele 60 de carduri se găsesc în Bibliotecă, în pachetele „BAC · Informatică”, „Admitere · Informatică” și „Aprofundare C++”. În lista unui pachet poți căuta, de exemplu, „UBB” sau „BAC SN”. Linkul de pe card deschide documentul de referință. Baremul se aplică variantei de examen. Datele și răspunsurile adaptărilor pot diferi.

## Documente verificate

| Reper | Carduri | Subiect și barem |
| --- | ---: | --- |
| BAC, iunie 2025, varianta 1 | 12 MI + 8 SN | [Arhiva Ministerului, proba E.d)](http://subiecte2025.edu.ro/2025/bacalaureat/Subiecte_si_bareme/E_d_2025_ses_iunie.zip). În arhivă caută fișierele Informatică pentru MI sau SN cu sufixele `C_var_01_LRO` și `bar_01_LRO`. |
| UBB, concurs Mate-Info, 12 aprilie 2025 | 9 | [Subiect și barem la pag. 9](https://www.cs.ubbcluj.ro/files/admitere/2025-concurs/621204687b2770cef4316644d4bc05f3/subiect%20Informatica%20concurs%20MateInfo%20UBB%202025%20RO.pdf) |
| UniBuc, admitere FMI, 17 iulie 2026 | 7 | [Publicarea FMI](https://fmi.unibuc.ro/admitere-licenta-iulie-2026/), [varianta 1](https://drive.google.com/file/d/1DCMJAMi4Z_DnPmrkzUXxZYYlfkvlWmpz/view), [barem, coloana I](https://drive.google.com/file/d/1O6ZhTixhargNocf51ju4drjBWKY8fS5p/view) |
| UAIC, admitere, iulie 2024 | 7 | [Subiect](https://profs.info.uaic.ro/alex.moruz/admitere/subiect-info-2024.pdf) și [barem](https://profs.info.uaic.ro/alex.moruz/admitere/barem-info-2024.pdf) |
| UVT, admitere FMI, septembrie 2023 | 7 | [Subiect și explicațiile răspunsurilor](https://admitere.uvt.ro/wp-content/uploads/listing-uploads/modele-subiecte-prob-admitere-su/2024/07/Subiect_Barem-Informatica_Admitere_FMI_UVT__Septembrie_2023-3.pdf) |

Arhiva Ministerului este accesibilă prin HTTP. Certificatul HTTPS nu corespunde domeniului arhivei. Pentru POLITEHNICA București, [PDF-ul de preadmitere găsit](https://admiterepoli.com/pdfs/preadmitere2025-info-subiect.pdf) se declară neoficial. Nu am confirmat perechi oficiale de subiect și barem la informatică pentru POLITEHNICA sau UTCN.

[Registrul de proveniență](../content/exams/sources.ts) păstrează instituția, examenul, sesiunea, anul și URL-ul. Fiecare adaptare adaugă numărul exercițiului. Cele 50 de adaptări folosesc cerințe reformulate și exemple proprii. Cele 10 carduri originale de aprofundare sunt marcate separat. Tipul `authentic` necesită documentarea permisiunii de reproducere. Catalogul nu conține reproduceri autentice. Cardurile vechi fără proveniență documentată nu primesc atribuiri retroactive.

## Simulatoare propuse

| Simulator | ID-uri de pornire | Ce ar urmări elevul |
| --- | --- | --- |
| Grafuri | `bac-arce`, `bac-euler`, `ub-arce`, `iasi-izomorf`, `bfs` | Gradul fiecărui nod, componentele conexe, direcția arcelor și coada parcurgerii |
| Arbori | `ub-parinti`, `log-map` | Drumul spre rădăcină din vectorul de părinți și comparațiile la coborârea într-un arbore echilibrat |
| Complexitate | `ubb-putere`, `bac-vizite`, `limita` | Numărul operațiilor și memoria auxiliară pentru intrări de mărimi diferite |
| Căutare binară | `bac-mijloc`, `ubb-insertie`, `mijloc` | Limitele intervalului, indicele central și situația în care intervalul nu se micșorează |
| Sortare | `ub-bule`, `bac-interclasare`, `cpp-stabil` | Comparațiile, schimburile și ordinea elementelor cu chei egale |
| Recursivitate | `bac-ordine`, `ubb-cifre`, `arbore-apel` | Stiva apelurilor, valorile întoarse și textul afișat înainte și după apel |
| Realocarea vectorilor | `capacitate`, `amortizat`, `realocare` | Numărul de elemente, capacitatea, mutările și validitatea iteratorilor. Factorul de creștere este o ipoteză a exemplului. |

## Persistență

La prima încărcare a unei colecții cu pachete demonstrative și versiune anterioară lui `web.curriculum = 4`, aplicația adaugă exercițiile lipsă după ID. Dacă utilizatorul a eliminat toate pachetele demonstrative, opțiunea rămâne respectată. După actualizare, o ștergere nu declanșează reimportul. Proveniența este citită din catalog după ID, fără a duplica URL-urile în IndexedDB. Editarea conținutului desprinde exemplarul personalizat de exercițiul din catalog.
