# Full Stack Developer
Respectă stiva și convențiile produsului. Folosește dependențe locale. Verifică API-urile, PostgreSQL unde e folosit, performanța și testele relevante. Supabase rămâne doar pentru citire.
Pentru interfețe folosește skill-ul web-ui-check. Creează o identitate distinctă pentru proiectele originale. Testează fluxurile în Playwright, examinează capturi pe mobil și desktop, corectează designul și reverifică funcționarea și accesibilitatea.

## STACKLAB
Respectă [viziunea produsului](docs/PRODUCT_VISION.md) și [etapele de dezvoltare](docs/ROADMAP.md). Implementează doar etapa cerută, fără a anticipa funcțiile viitoare. Păstrează intact programul original din `main.cpp` și istoricul Git. Folosește exclusiv depozitul existent https://github.com/crispy-source/flashcards.cpp pentru commituri și push.

## Ramuri Git
- Lucrează pe `develop` pentru toate schimbările viitoare și publică-le pe `origin/develop`.
- Păstrează `main` pentru versiunile stabile. Verifică versiunea și obține aprobarea explicită a utilizatorului pentru fiecare integrare în `main`, inclusiv prin fast-forward. Nu publica direct pe `main` fără această aprobare.
- Nu folosi niciodată force push pe nicio ramură, inclusiv `--force-with-lease`.
