# STACKLAB 3.0B.3 · Extinderea catalogului

| Pachet | Anterior | Noi | Total |
| --- | ---: | ---: | ---: |
| Fundamente C++ | 86 | 4 | 90 |
| Containere STL | 10 | 15 | 25 |
| Iteratori și algoritmi | 35 | 5 | 40 |
| Complexitate și dispatch | 10 | 5 | 15 |
| BAC · Informatică | 20 | 15 | 35 |
| Admitere · Informatică | 30 | 15 | 45 |
| Aprofundare C++ | 10 | 40 | 50 |
| **Total** | **201** | **99** | **300** |

Cele 99 de carduri sunt marcate „Original STACKLAB”. Sunt 29 de exerciții de afișare, 26 de urmărire a execuției sau calcul, 42 cu variante și 2 recapitulări. Cele 19 completări din catalogul anterior rămân intacte.

## Documente și limitele verificării

[Registrul etapei precedente](EXAMENE_3.0B.2A.md) conține linkurile la documente și [registrul din cod](../content/exams/sources.ts) păstrează metadatele. Verificarea de aici este punctuală. Nu certifică individual corespondența celor 50 de adaptări istorice cu fiecare exercițiu din sursă.

| Reper | Ce s-a consultat în 3.0B.3 |
| --- | --- |
| BAC 2025, iunie, varianta 1 | Copiile locale ale subiectelor MI și SN și ale baremelor din arhiva E.d, inclusiv I.1 despre restul împărțirii, răspuns d la ambele profiluri. Arhiva nu a putut fi redeschisă prin instrumentul web. |
| UBB, concurs Mate-Info, 12 aprilie 2025 | Algoritmul de la 1 și baremul de la pagina 9, varianta B. |
| UAIC, iulie 2024 | Condiția asupra cifrelor la I.1 și răspunsul B din barem. |
| UVT, septembrie 2023 | Problema 1, numere divizibile cu 4. Explicația numără zece terminații și 60 de prefixe pentru fiecare. |
| UniBuc, iulie 2026 | [Anunțul FMI](https://fmi.unibuc.ro/admitere-licenta-iulie-2026/) și copia subiectului, inclusiv expresia cu resturi de la 1. Fișierul de barem este identificabil în Drive, dar conținutul coloanei I nu a fost reconfirmat. Rămân de reverificat individual ub-distinct, ub-segment, ub-parinti, ub-balans, ub-contur, ub-arce și ub-bule. |
| [POLITEHNICA București](https://admitere.pub.ro/) și [UTCN](https://admitereonline.utcluj.ro/) | Nu am confirmat perechi oficiale de subiect și barem la informatică. Nicio atribuire nouă. |

Nu s-au atribuit surse retroactiv celor 141 de carduri inițiale fără proveniență documentată.

## Interactive Learning

> Tabel istoric. [Analiza 3.0C.2A](INTERACTIVE_LEARNING_3.0C.2A.md#revizuirea-asocierilor-anterioare) actualizează asocierile și identifică alternativele statice sau de laborator.

| Simulator recomandat | ID-uri | Starea de urmărit |
| --- | --- | --- |
| Grafuri și arbori | `adm-bfs`, `bac-frunze`, `adm-arbore` | Coada, marcajele, părinții și numărul de copii |
| Recursivitate | `bac-sarituri`, `adm-ordine`, `adm-ramuri` | Stiva, ramura activă, textul emis și numărul de frunze |
| Backtracking | `bac-parole`, `adm-biti`, `adm-permutari` | Prefixul, candidații respinși și revenirea la ultima alegere |
| Complexitate | `cost-etaje`, `adm-armonic`, `stl-rezerva` | Costul pe nivel, vizitele și elementele mutate |
| Căutare binară | `adm-capacitate`, `bac-mijloc` | Intervalul, mijlocul și testul de fezabilitate |
| Sortări și vectori | `bac-insertii`, `adm-inversiuni`, `alg-remove`, `stl-inserare` | Schimburile, prefixul valid și iteratorii invalidați |
| Urmărirea variabilelor | `bac-euclid`, `adm-fereastra`, `cpp-alias` | Valorile înainte și după instrucțiune și numele care desemnează același obiect |

## Migrare și competențe

Versiunea web.curriculum 5 adaugă doar noutățile pentru o colecție v4. Caută pachetele demonstrative după ID-urile exercițiilor și apoi după titlu. Un pachet redenumit în care toate cardurile și-au pierdut ID-urile prin personalizare nu poate fi identificat sigur și rămâne neatins. La versiunile mai vechi se aplică și migrarea anterioară. Nu se modifică schema IndexedDB, jurnalul sau evaluarea.

Pragurile actuale de 2 și 3 rezolvări independente acoperă doar 9,5% și 14,3% dintre cele 21 de exerciții evaluabile despre containere. La stiva apelurilor există doar 3 exerciții. O majorare uniformă ar face consolidarea imposibilă acolo.

Propunere pentru aprobare separată, în funcție de numărul de exerciții evaluabile pe concept, cu păstrarea cerinței de dificultate și a repetării după cel puțin 24 de ore la consolidare.

| Exerciții | Demonstrare | Consolidare |
| --- | ---: | ---: |
| 3–7 | 2 | 3 |
| 8–14 | 3 | 5 |
| 15 sau mai multe | 4 | 7 |

O eventuală schimbare ar trebui să păstreze realizările istorice I–V prin versionarea pragurilor. În această etapă algoritmul rămâne intact.

## Verificare

- [Catalog](../tests/e2e/content.spec.ts) — ID-uri și întrebări unice, formate, variante, standarde și evaluator. Compilare cu g++ și comparare exactă pentru afișări. Calcul, enumerare și execuție pentru toate cele 26 de răspunsuri noi de tip trace. Pentru grile, justificarea semantică se află pe verso. Fragmentele cu comportament nedefinit sunt analizate fără a deduce un rezultat din execuție.
- [Persistență](../tests/e2e/study.spec.ts) — arhiva completă trece de la 201 la 300, păstrează ordinea inițială în fiecare pachet, istoricul, marcajele, titlul personalizat și răspunsul în curs. A doua încărcare produce aceeași arhivă. Test separat pentru pachete eliminate și import parțial.
- [Proveniență](../tests/e2e/sources.spec.ts) — bibliotecă, studiu, linkuri, originale fără link și verdict în Chromium la 390 și 1440 px.
