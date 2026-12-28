# Jurnalul modificărilor

Modificările sunt grupate după efectul lor asupra utilizatorilor. Structura urmează [Keep a Changelog](https://keepachangelog.com/ro/1.1.0/), iar numerotarea urmează [Semantic Versioning](https://semver.org/).

## Nepublicate

### Adăugate

- Butonul „Bibliotecă” duce la vederea de ansamblu.
- Contoarele din cuprins urmează căutarea și filtrele, iar „Resetează tot” le readuce la zero.
- Volumul se poate regla și la CORE.

### Corectate

- Artefactele apar mult mai repede în Bibliotecă.
- În ansamblu, un artefact se alege numai cu cursorul pe el.

## [0.4.0] - 2026-12-28

**Atlas** · Pre-release

### Adăugate

- Biblioteca se deschide cu toate artefactele văzute de departe; alegerea unuia apropie camera de el.
- Fiecare dintre cele 12 piese are o demonstrație interactivă, cu efect la selectare și sunete proprii fiecărei familii.
- Clic pe fundal lasă numai artefactul apropiat; clic pe capitolul activ închide inspecția.
- Colecțiile BAC, Admitere și Aprofundare au embleme proprii.

### Modificate

- Atlas înlocuiește biblioteca veche.
- Căutarea se face direct în bara din antet.
- Antetul, bara de navigare, cuprinsul și filtrele au un aspect nou.
## [0.3.0] - 2026-12-24


**Învățare interactivă** · Pre-release

### Adăugate

- Interactive Learning oferă simulări pas cu pas pentru 39 dintre cele 334 de exerciții evaluabile. Poți urmări instrucțiunea curentă, valorile variabilelor, stiva apelurilor sau coada unei parcurgeri.
- Cele șapte pachete includ exerciții pentru Bacalaureat și admitere. Cardurile adaptate indică examenul și sursa.
- Observatorul afișează activitatea și progresul pe concepte. Poți relua o sesiune întreruptă și transfera colecția prin fișiere JSON.

### Modificate

- Catalogul a crescut la 340 de carduri, inclusiv 6 recapitulări. Capitolul de complexitate include exerciții despre costul algoritmilor și alegerea funcției apelate.
- Poți modifica răspunsul înainte de confirmare și reveni la întrebare după evaluare. Practica asistată și explorarea simulărilor nu acordă competențe.
- Actualizarea catalogului păstrează selecțiile, istoricul și editările personale.

### Corectate

- Pe mobil, cardul despre ștergerea unui element prin iterator își păstrează înălțimea când apare butonul de explorare după verificarea răspunsului.
- La navigarea cu tastatura, explicația din simulator poate primi focus.

### Limitări cunoscute

- Datele rămân în browser, fără sincronizare între dispozitive. Un export mai mare de 8 MiB depășește limita de import.
- Simulările urmăresc exemplele din catalog și sunt disponibile după o încercare independentă, pe cardurile eligibile cu conținutul original.
