# MEMORY: straturile ilustrației

`tools/atlas/layers.py` împarte ilustrația aprobată `web/src/assets/atlas/memory.png` în trei imagini transparente de
1254 × 1254, în `web/src/assets/atlas/layers/`:

| Strat | Piesa | Ce acoperă |
|---|---|---|
| `vector.webp` | sticla optică | colțul din spate al PCB-ului |
| `deque.webp` | PCB-ul | colțul din spate al bazei și al cavității |
| `map.webp` | baza metalică | nimic |

Suprapuse fără deplasare, dau ilustrația originală, cu o abatere de cel mult 2 din 255 pe canal. Scriptul se oprește cu
eroare dacă abaterea este mai mare. Sursa nu se modifică.

## Ce este completat

Ilustrația nu arată ce se află sub sticlă și sub placă. Când straturile se depărtează, acele zone s-ar vedea goale. Scriptul
completează numai fâșia care se poate descoperi, înaltă de cel mult 84 de unități deasupra muchiei care o acoperă:

| Strat | Coloane | Limita de jos a fâșiei | Suprafață completată |
|---|---|---|---|
| `deque` | 404–843 | muchia de jos a sticlei: (404, 439), (620, 518), (843, 443) | circa 28 000 px, 11,5% din strat |
| `map` | 357–893 | muchia de jos a PCB-ului: (357, 696), (630, 814), (893, 701) | circa 38 000 px, 13% din strat |

Completarea folosește doar materialul vizibil din jur:

- **PCB:** culoarea suprafeței de lângă muchie, profilul muchiei luminoase din spate, colțul cipului central și rândul lui de
  pini, repetat cu același pas. Traseele și piesele mici care intrau sub sticlă nu sunt inventate: se sting în umbră.
- **Bază:** muchiile cavității și metalul periat merg paralel spre colțul ascuns, deci sunt prelungite pe direcția lor.
- Ambele fâșii se întunecă spre interior, ca umbra stratului de deasupra.

Aceste zone sunt o reconstrucție plauzibilă, nu o parte a ilustrației aprobate.

## Limitele mișcării

Fâșiile ajung pentru deplasările verticale: `vector` între −44 și 0, `deque` între −14 și 14, `map` între 0 și 44 de unități,
plus parallax și levitație mici. O deplasare mai mare ar arăta marginea completării, deci limitele nu se depășesc fără o
nouă rulare a scriptului cu `DEPTH` mai mare și o nouă verificare vizuală.

Limitele se referă la selecție și parallax. Levitația se adaugă peste ele: între −5,64 și +4,39 unități, deci sticla poate
ajunge la −49,64. Distanța suplimentară dintre două straturi vecine este de cel mult circa 66 de unități (sticlă și placă: 62),
sub cele 84 completate. Verificat vizual în cinci stări extreme, cu parallaxul la capăt: nu apare niciun gol și nicio margine.
