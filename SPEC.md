# SPEC — Biblioteca / Atlas, versiune pilot

## 1. Intenția produsului

Biblioteca devine o hartă explorabilă a cunoștințelor. Utilizatorul alege un pachet, identifică o piesă a artefactului, îl inspectează, vede progresul real disponibil și deschide exercițiile aferente. Artefactele sunt reprezentări artistice și analogii pedagogice, nu descrieri fizice literale ale limbajului C++.

## 2. Compoziția de proiectat

- Un cuprins compact și numerotat, cu titlurile reale ale pachetelor și numărul din catalog. Cele șapte pachete din setul inițial și pachetele personale rămân accesibile. Păstrează căutarea, filtrele, importul/exportul și acțiunile existente, într-o ierarhie curată.
- Un obiect mare, central, deasupra unei suprafețe grafit unitare. Lasă spațiu negativ și distinge clar starea selectată. Folosește ilustrația preferată (05) drept direcție de compoziție.
- La selecție, un inspector cu numele conceptului, piesa aleasă, progresul și o acțiune clară spre exerciții. Poate intra în locul cuprinsului sau se poate deschide ca zonă contextuală, în funcție de spațiu. Păstrează masa vizuală a artefactului. Nu impune trei coloane înguste dacă fac obiectul mic. Revenirea restabilește selecția.
- Utilizează navigația aplicației existente și brandul lime #BEF264. Această etapă nu cere redesenarea Observatorului, Studiului sau Terminalului.
- Nu folosi grilă de casete uniforme, glow permanent pe toate comenzile, statistici fabricate, panouri de trafic administrativ, carusel publicitar, insigne repetitive sau titluri de umplutură.
- Mobil 390 px: cuprins accesibil, obiect, etichete și inspector lizibile, butoane de cel puțin 44 px înălțime pentru acțiunile principale, fără scroll orizontal. Etichetele pot trece într-o listă echivalentă dacă nu au loc lângă imagine.

## 3. Etichete clare, ancorate și interactive

Propunere inițială (numele din catalog au prioritate). Verifică identificatorii și disponibilitatea exercițiilor. Dacă o piesă reprezintă mai multe concepte, afișează un grup și listează conceptele verificabile în inspector. Nu promite că aceste analogii sunt implementări hardware reale ale containerelor.

| Familie | Piesă și etichetă scurtă | Explorare de referință |
|---|---|---|
| CORE | Radiator · Tipuri | Exemplu cu un senzor și tipul de dată |
| CORE | Procesor · Clase | Două obiecte cu stări independente |
| CORE | Soclu · Referințe | Modificarea unui obiect printr-o referință |
| MEMORY | Sticlă optică · vector | Elemente consecutive, indexare |
| MEMORY | Controler · deque | Operații la ambele capete |
| MEMORY | Bază · map | Cheie și valoare |
| LOGIC | Coroană · Iteratori | Parcurgere |
| LOGIC | Ramificație · Căutare | Decizie pe traseu |
| LOGIC | Rădăcini · Sortare | Ordine și comparații |
| NEXUS | Galaxie superioară · O(1) | Un acces constant |
| NEXUS | Galaxie centrală · O(n²) | Enumerarea tuturor perechilor ordonate |
| NEXUS | Galaxie inferioară · O(n) | Parcurgere liniară |

În starea completă, cele trei marcaje sunt simultan vizibile și distincte. Fiecare are nume și ancoră vizuală exactă, cu linii desenate discret. Clicul pe piesă sau etichetă produce aceeași selecție. Hover/focus indică piesa. Nu suprapune textele unul peste altul sau peste zonele de navigare. Folosește butoane text și focus vizibil. Verifică direct zonele de clic, inclusiv contururile curbate ale CORE. Focusul trebuie să se miște previzibil. Escape și Înapoi închid inspectorul.

## 4. Mișcare și micro-laborator

Păstrează mișcarea reușită din V2.1 ca reper. Preferă ilustrații separate + transformări CSS/WAAPI și overlay SVG pentru pilot. Nu reconstrui scena în Blender sau Three.js dacă tehnica 2.5D poate reproduce experiența aprobată. Mișcarea trebuie aplicată doar obiectului activ, cu oprire când pagina e ascunsă sau Biblioteca e închisă. Include preferința reduced motion și un control de oprire.

- CORE: levitație discretă, radiator și soclu se depărtează lateral când intri în Clase, procesorul se apropie. Contururi și etichete urmează piesele. La Clasa Cip avem a și b, fiecare la 800 MHz. Aplică +200 MHz modifică a la 1000 MHz, b rămâne 800; răspunsul vizual luminează numai a. Reset revine la 800/800. Demonstrație locală, fără modificarea unui procesor real.
- MEMORY: straturile au adâncime și separare vizibilă, cu impulsuri discrete și selecție pe strat.
- LOGIC: rădăcinile rămân fixe; seva se mișcă prin ramuri, selectarea unui concept evidențiază traseul relevant.
- NEXUS: galaxii, particule și rotație lentă. Zoom pe o galaxie. Fără înlocuirea galaxiilor cu inele mecanice.
- Tranziții de selecție fluide și reversibile. Țintă inițială 350–650 ms, ajustabilă după observare. Nu porni ceremoniile Legendary de întoarcere a cardului.

## 5. Progres și integrare

Citește schema și catalogul reale înainte de mapping. Reutilizează sursa existentă pentru starea învățării și nivelurile. Nivelul fiecărui concept poate fi diferit. În pilot, dacă progresul real poate fi legat sigur cu modificări restrânse, afișează-l. Dacă nu, afișează explicit o previzualizare demonstrativă de nivel I–V și păstrează-o separată de progres. Nu inventa un XP paralel, nu scrie în IndexedDB schema nouă și nu acorda competență pe baza micro-laboratorului. Cele 340 de carduri și simulările existente rămân intacte. Verifică numărul real, nu hardcoda.

## 6. Validare și buget

Criterii obligatorii de acceptare pentru pilot:
- toate cele patru PNG-uri originale verificate și utilizate în browser, cu identitate vizuală intactă;
- selectarea tuturor pachetelor, 12 marcaje/etichete verificabile unde există mapping, filtru de concept și deschiderea studiului prin fluxul real;
- a = 800 -> 1000, b = 800 -> 800; reset și navigare repetată fără pierdere de date;
- lizibilitate și lipsa suprapunerilor la 1440 × 900 și 390 × 844; teste pentru tastatură, pause și reduced motion;
- build/typecheck și suitele existente relevante. Nu modifica testele pentru a ascunde regresii.
- raportează dimensiunea transferată, erorile consolei, comportamentul la clic repetat, frame-time și layout shift dacă instrumentele sunt disponibile. 60 FPS pe dispozitivul țintă este o țintă, nu un rezultat presupus. Fără promisiune de Intel UHD dacă nu ai hardware-ul.
- capturi reale salvate în directorul consumat de profilul orchestratorului: CORE complet, CORE Clase înainte și după, MEMORY complet, LOGIC complet, NEXUS complet la desktop; CORE complet și Clase, MEMORY, LOGIC și NEXUS la mobil. Include două stări de tranziție dacă se pot captura stabil. Review vizual trimite o selecție reprezentativă, nu 12 cereri distincte.

Ordinea: build și teste → capturi reale → review tehnic independent → review vizual. Toți reviewerii au acces în citire la SPEC, referințe și capturile permise. Criticile indică fișierul sau imaginea exactă și remediul. Feedback-ul artistic rămâne criteriu calitativ, nu un scor fabricat. Oprește după limita de corecții sau de cotă configurată.

## 7. Limite de etapă

Interfața generală încă nu are referință finală. Livrează pilotul în repo/ramură de lucru separată, cu un concept de Bibliotecă bine finisat și acces la funcțiile existente. Nu migra alte pagini, nu publica și nu șterge artworkuri. Urmează o singură decizie umană asupra capturilor și pilotului. Abia apoi stabilim specificația finală.
