# STACKLAB v0.3.0 — Învățare interactivă

STACKLAB v0.3.0 este un **pre-release** în pregătirea primei versiuni stabile a platformei. Această versiune introduce Interactive Learning, un modul care leagă explicațiile exercițiilor de execuția pas cu pas a algoritmilor.

## Conținut educațional

Cele șapte pachete cuprind **340 de carduri** în limba română, dintre care 334 de exerciții evaluabile și 6 recapitulări. Cele 33 de concepte acoperă fundamentele limbajului C++, structurile de date, biblioteca standard, algoritmii și analiza complexității.

Dintre cele 80 de exerciții pentru examene, 20 sunt adaptări după subiecte de Bacalaureat din 2025, iar 30 au la bază subiecte de la concursul Mate-Info UBB și de la admiterile UniBuc, UAIC și UVT. Celelalte 30 sunt exerciții originale STACKLAB. Cardurile adaptate indică sursa și folosesc cerințe reformulate și exemple proprii. Baremele oficiale se aplică variantelor de examen.

## Învățare interactivă

Pentru **39 dintre cele 334 de exerciții evaluabile**, simulările arată cum se schimbă datele la fiecare pas. După o încercare independentă, elevul poate compara propriul raționament cu execuția algoritmului și poate reveni la pasul în care a apărut o diferență.

La căutarea binară, simularea arată de ce o comparație elimină o parte din interval. La parcurgerea în lățime a unui graf, marcarea nodurilor explică de ce fiecare nod intră în coadă o singură dată. În exemplele de recursivitate, stiva apelurilor evidențiază ordinea în care funcțiile întorc rezultatele.

## Studiu și evaluare

Biblioteca permite filtrarea exercițiilor după concept, dificultate, format și standard C++. În timpul studiului, răspunsul poate fi corectat până la confirmare. După evaluare, elevul poate consulta explicația și alege dificultatea următoarei întrebări.

Observatorul permite reluarea sesiunilor și afișează progresul pe concepte din familiile CORE, MEMORY, LOGIC și NEXUS. Numai încercările independente contează la evaluarea competențelor. Practica asistată și explorarea simulărilor nu modifică această evaluare.

## Instalare

Urmează [instrucțiunile de instalare pentru v0.3.0](https://github.com/crispy-source/stacklab/blob/v0.3.0/README.md#instalare) pentru a clona tagul versiunii, a compila motorul WebAssembly și a porni aplicația local.

## Limitări cunoscute

- Colecția și progresul se păstrează în browser, fără sincronizare între dispozitive. Importul JSON acceptă fișiere de cel mult 8 MiB.
- Simulările folosesc exemple predefinite și nu execută cod arbitrar.
- Testele automate ale interfeței web au rulat în Chromium. Verificarea completă în Firefox și WebKit, pe dispozitive fizice și cu cititoare de ecran rămâne de făcut.

## Direcții de dezvoltare

Prioritățile pentru prima versiune stabilă includ modernizarea interfeței și a experienței de studiu, îmbunătățirea accesibilității și verificarea compatibilității între browsere. Pentru versiunile viitoare sunt planificate **Memory Lab**, dedicat explorării memoriei, și **Debug Arena**, dedicat exersării depanării.
