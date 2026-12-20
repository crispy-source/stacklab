# STACKLAB · Dezvoltare

Comunică în română, cu diacritice, inclusiv în interfață, documentație și mesajele de commit. Păstrează numele STACKLAB, identificatorii tehnici și comenzile. Lucrează singur. Pornește subagenți numai la cererea explicită a utilizatorului.

Respectă stiva și convențiile produsului. Folosește dependențe locale. Verifică API-urile, PostgreSQL unde e folosit, performanța și testele relevante. Supabase rămâne doar pentru citire.
Pentru interfețe folosește skill-ul web-ui-check. Creează o identitate distinctă pentru proiectele originale. Testează fluxurile în Playwright, examinează capturi pe mobil și desktop, corectează designul și reverifică funcționarea și accesibilitatea.

## Continuitate
- Consultă doar secțiunile relevante din [stare](docs/STAREA_PROIECTULUI.md), [arhitectură](docs/ARHITECTURA.md), [viziune](docs/VIZIUNE.md) și [plan](docs/PLAN_DE_DEZVOLTARE.md).
- Implementează doar etapa cerută. Separă funcțiile verificate de cele planificate. Păstrează intacte `legacy/main.cpp` și istoricul Git.
- Protejează colecțiile utilizatorilor. Testează cu date izolate, verifică compatibilitatea salvărilor și evită includerea datelor personale sau a secretelor în Git.
- Optimizează pentru Intel UHD și păstrează o interfață utilizabilă cu efecte reduse. Înainte de finalizare verifică compilările și testele relevante, corectează problemele și actualizează starea proiectului.

## Ramuri Git
- Folosește exclusiv depozitul existent https://github.com/crispy-source/stacklab pentru commituri și push.
- Lucrează pe `develop` pentru toate schimbările viitoare și publică-le pe `origin/develop`.
- Păstrează `main` pentru versiunile stabile. Verifică versiunea și obține aprobarea explicită a utilizatorului pentru fiecare integrare în `main`, inclusiv prin fast-forward. Nu publica direct pe `main` fără această aprobare.
- Nu folosi niciodată force push pe nicio ramură, inclusiv `--force-with-lease`.
