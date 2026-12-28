// Harta Atlas: texte, concepte și geometrie în coordonatele ilustrațiilor (1254 × 1254).
// Contururile sunt aproximări trasate pe PNG-urile aprobate; aplicația folosește copiile lor transparente (tools/atlas/alpha.py).
import core from "../../../assets/atlas/alpha/core.webp"
// MEMORY nu are imagine întreagă în aplicație: trei straturi independente (docs/atlas-memory-layers.md).
import vectorLayer from "../../../assets/atlas/layers/vector.webp"
import dequeLayer from "../../../assets/atlas/layers/deque.webp"
import mapLayer from "../../../assets/atlas/layers/map.webp"
import logic from "../../../assets/atlas/alpha/logic.webp"
import nexus from "../../../assets/atlas/alpha/nexus.webp"
// Miniaturile benzii de pachete din inspecție.
import coreFar from "../../../assets/atlas/far/far-core.webp"
import memoryFar from "../../../assets/atlas/far/far-memory.webp"
import logicFar from "../../../assets/atlas/far/far-logic.webp"
import nexusFar from "../../../assets/atlas/far/far-nexus.webp"
import coreThumb from "../../../../public/assets/families/core-t3.webp"
import memoryThumb from "../../../../public/assets/families/memory-t3.webp"
import logicThumb from "../../../../public/assets/families/logic-t3.webp"
import nexusThumb from "../../../../public/assets/families/nexus-t3.webp"
import bacThumb from "../../../assets/atlas/badges/bac.svg"
import admitereThumb from "../../../assets/atlas/badges/admitere.svg"
import aprofundareThumb from "../../../assets/atlas/badges/aprofundare.svg"
import { basePacks, catalog, samples } from "../../../../../content/samples"
import { topics, type Topic } from "../../../../../content/exercise"
import type { Card, Deck } from "../../../services/model"
import { eligible } from "../../../services/session"

export type Point = readonly [number, number]
export type Piece = {
  id: string
  name: string
  // Piesa fizică din ilustrație; galaxiile NEXUS nu au un nume de piesă.
  part?: string
  // Textul mic al etichetei.
  hint: string
  concepts: Topic[]
  text: string
  code: string
  outline: Point[]
  anchor: Point
  // Poziția etichetei și alinierea ei față de acel punct. În coloana din dreapta („start”) contează numai x:
  // înălțimea vine din ancora proiectată (labels.ts).
  label: Point
  align: "start" | "center" | "end"
  camera: { x: number; y: number; z: number }
  match?: RegExp
}
export type Family = {
  id: "core" | "memory" | "logic" | "nexus"
  title: string
  accent: string
  // Ori imaginea întreagă, ori câte un strat pentru fiecare piesă.
  image?: string
  layers?: Record<string, string>
  thumb: string
  // Varianta mică, pentru vederea de ansamblu și pentru cât se încarcă ilustrația mare.
  far: string
  // Titlul scurt al capitolului, pentru banda îngustă.
  short: string
  // Punctul în care se oprește legătura din cuprins.
  entry: Point
  pieces: Piece[]
}

const rest = { x: 627, y: 627, z: 1 }
// Apropierea în inspecție: obiectul întreg rămâne în cadru, cu toate cele trei piese.
// MEMORY stă puțin spre stânga, ca etichetele să înceapă în dreapta sticlei și a plăcii.
const layered = { x: 648, y: 607, z: 1.18 }
const tree = { x: 615, y: 595, z: 1.18 }
const points = (s: string) => s.split(" ").map((p) => p.split(",").map(Number) as unknown as Point)

export const families: Family[] = [
  {
    id: "core",
    title: "CORE",
    accent: "#bef264",
    image: core,
    thumb: coreThumb,
    far: coreFar,
    short: "Fundamente",
    entry: [45, 640],
    pieces: [
      {
        id: "tipuri",
        name: "Tipuri",
        part: "Radiator",
        hint: "ce valori încap și ce poți face cu ele",
        concepts: ["variables", "expressions", "integers"],
        text: "Tipul unei variabile stabilește ce valori poate păstra și ce operații poți face cu ea. Pentru o temperatură cu zecimale alege double; într-un int, partea zecimală s-ar pierde.",
        code: "double temperatura = 42.5;\nbool rece = temperatura < 50;  // true",
        outline: points("390,135 300,160 200,240 110,350 55,465 30,590 42,730 90,860 170,970 270,1060 390,1112 510,1048 500,1022 400,955 335,860 320,790 345,720 345,575 318,500 332,420 390,320 470,255 515,222 505,200"),
        anchor: [185, 330],
        label: [150, 115],
        align: "center",
        // În CORE camera doar se deplasează (z = 1): scalată împreună cu procesorul, ancorele n-ar mai urmări imaginea.
        camera: { x: 600, y: 627, z: 1 },
      },
      {
        id: "clase",
        name: "Clase",
        part: "Procesor",
        hint: "aceeași descriere, obiecte independente",
        concepts: ["classes"],
        text: "O clasă descrie ce date și ce operații au obiectele ei. Obiectele a și b urmează aceeași descriere, dar fiecare își păstrează propria frecvență: dacă o modifici pe a lui a, b rămâne neschimbat.",
        code: "class Cip { public: int MHz; };\nCip a, b;\na.MHz = b.MHz = 800;\na.MHz += 200;  // a: 1000, b: 800",
        outline: points("482,348 772,348 772,372 815,372 866,442 866,840 815,892 772,892 484,892 440,892 390,840 388,442 440,372 482,372"),
        anchor: [627, 355],
        label: [627, 150],
        align: "center",
        camera: rest,
      },
      {
        id: "referinte",
        name: "Referințe",
        part: "Soclu",
        hint: "alt nume pentru același obiect",
        concepts: ["references"],
        text: "O referință este un alt nume pentru un obiect care există deja. Orice modificare făcută prin referință se vede în obiectul original.",
        code: "int pini = 8;\nint& alias = pini;\nalias += 4;  // pini este 12",
        outline: points("865,135 955,160 1055,240 1140,350 1198,465 1225,590 1213,730 1165,860 1085,970 985,1060 865,1112 743,1046 752,1022 818,960 818,930 890,850 940,760 950,620 940,450 888,345 820,262 745,205 742,180"),
        anchor: [1065, 325],
        label: [1100, 115],
        align: "center",
        camera: { x: 655, y: 627, z: 1 },
      },
    ],
  },
  {
    id: "memory",
    title: "MEMORY",
    accent: "#55d6d0",
    // Contururile urmează marginea opacă a straturilor (tools/atlas/outlines.py), cu tot cu partea completată, care se
    // vede numai când stratul de deasupra se ridică.
    layers: { vector: vectorLayer, deque: dequeLayer, map: mapLayer },
    thumb: memoryThumb,
    far: memoryFar,
    short: "Containere",
    entry: [128, 575],
    pieces: [
      {
        id: "vector",
        name: "vector",
        part: "Sticlă optică",
        hint: "elementele stau unul după altul",
        concepts: ["containers"],
        text: "Un vector ține elementele unul după altul în memorie, de aceea ajungi direct la oricare dintre ele după index.",
        code: "std::vector<int> v(3, 0);\nv[1] = 7;  // 0, 7, 0",
        outline: points("128,269 144,256 181,244 670,99 690,97 1096,254 1109,260 1124,274 1124,282 1119,331 1109,344 1101,348 844,442 840,446 781,466 761,476 756,475 688,502 628,520 610,520 592,514 587,515 566,504 552,501 491,475 471,470 388,434 145,342 128,326"),
        anchor: [1045, 290],
        label: [1216, 290],
        align: "start",
        camera: layered,
        match: /\bvector\b/,
      },
      {
        id: "deque",
        name: "deque",
        part: "Controler",
        hint: "adaugi și scoți la ambele capete",
        concepts: ["containers"],
        text: "Un deque este o coadă cu două capete: poți adăuga și scoate elemente eficient atât la început, cât și la sfârșit.",
        code: "std::deque<int> d;\nd.push_back(4);\nd.push_front(2);  // 2, 4",
        outline: points("135,553 142,544 155,537 395,437 401,436 403,439 406,431 504,393 610,433 641,430 738,396 842,436 844,441 882,454 1099,544 1107,548 1118,560 1118,568 1113,595 1108,602 908,694 894,701 893,705 890,704 833,730 820,739 812,740 779,755 776,759 767,760 717,785 714,784 713,787 712,785 655,814 637,819 621,819 608,815 605,811 601,812 600,809 570,795 501,764 493,763 486,757 477,756 468,749 452,744 451,741 445,741 421,728 420,730 417,726 411,726 410,723 357,701 347,693 157,608 143,601 135,593"),
        anchor: [1045, 565],
        label: [1216, 565],
        align: "start",
        camera: layered,
        match: /\bdeque\b/,
      },
      {
        id: "map",
        name: "map",
        part: "Bază",
        hint: "fiecare cheie are o valoare",
        concepts: ["containers"],
        text: "Un map asociază fiecărei chei o valoare și ține cheile ordonate. O cheie apare o singură dată, deci a doua operație modifică valoarea existentă.",
        code: "std::map<int, int> m;\nm[7] = 10;\nm[7] += 2;  // m[7] este 12",
        outline: points("128,805 145,787 161,778 354,694 444,651 521,686 527,689 528,693 532,691 612,728 624,731 649,729 810,654 897,699 1098,783 1124,806 1124,819 1119,870 1106,886 765,1069 653,1124 624,1122 595,1111 148,895 128,877"),
        anchor: [1045, 825],
        label: [1216, 825],
        align: "start",
        camera: layered,
        // „unordered_map” nu se potrivește: „_” face parte din cuvânt.
        match: /\bmap\b/,
      },
    ],
  },
  {
    id: "logic",
    title: "LOGIC",
    accent: "#ffb454",
    image: logic,
    thumb: logicThumb,
    far: logicFar,
    short: "Algoritmi",
    entry: [160, 880],
    pieces: [
      {
        id: "iteratori",
        name: "Iteratori",
        part: "Coroană",
        hint: "o poziție într-un container",
        concepts: ["iterators"],
        text: "Un iterator indică poziția unui element dintr-un container. Parcurgerea pornește de la begin() și se oprește la end(), poziția de după ultimul element.",
        code: "std::vector<int> v(3, 2);\nint s = 0;\nfor (auto i = v.begin(); i != v.end(); ++i)\n  s += *i;  // 6",
        outline: points("40,385 80,300 190,215 300,235 430,260 490,330 570,330 580,225 700,120 860,68 1050,130 1170,230 1150,292 990,315 850,320 720,420 630,480 560,520 470,480 430,440 260,500 110,500"),
        anchor: [1040, 190],
        label: [1190, 190],
        align: "start",
        camera: tree,
      },
      {
        id: "cautare",
        name: "Căutare",
        part: "Ramificație",
        hint: "renunți mereu la o jumătate",
        concepts: ["search"],
        text: "Căutarea binară cere un șir ordonat: compară valoarea căutată cu elementul din mijloc și renunță la jumătatea în care ea nu poate fi. Alege x și urmărește, pas cu pas, ce interval rămâne.",
        code: "int v[] = {1, 3, 5, 7, 9};\nbool gasit = std::binary_search(v, v + 5, 7);",
        outline: points("700,540 790,435 870,390 1000,430 1170,520 1160,562 1000,592 880,600 790,592 725,630 690,602"),
        anchor: [1040, 510],
        label: [1190, 510],
        align: "start",
        camera: tree,
      },
      {
        id: "sortare",
        name: "Sortare",
        part: "Rădăcini",
        hint: "valorile, în ordinea cerută",
        concepts: ["sort"],
        text: "Sortarea rearanjează valorile într-o ordine dată. Dacă nu ceri altceva, std::sort le așază crescător.",
        code: "int v[] = {4, 1, 3};\nstd::sort(v, v + 3);  // 1, 3, 4",
        outline: points("160,860 460,745 540,720 720,720 800,745 1090,852 1090,915 640,1125 590,1125 160,915"),
        anchor: [1040, 870],
        label: [1190, 870],
        align: "start",
        camera: tree,
      },
    ],
  },
  {
    id: "nexus",
    title: "NEXUS",
    accent: "#b4a1ff",
    image: nexus,
    thumb: nexusThumb,
    far: nexusFar,
    short: "Complexitate",
    entry: [265, 960],
    pieces: [
      {
        id: "o1",
        name: "O(1)",
        hint: "Timp constant",
        concepts: ["cost"],
        text: "O(1) nu înseamnă „rapid”, ci un număr de pași mărginit, independent de n. Accesul prin index într-un vector este O(1), oricât de lung ar fi vectorul.",
        code: "int x = v[0];  // v nu este gol",
        outline: points("150,195 230,118 380,88 520,120 605,178 520,250 370,292 230,282 150,235"),
        anchor: [515, 185],
        label: [1190, 185],
        align: "start",
        camera: { x: 625, y: 600, z: 1.14 },
      },
      {
        id: "on2",
        name: "O(n²)",
        hint: "Creștere pătratică",
        concepts: ["cost"],
        text: "Două bucle imbricate, fiecare cu n pași, execută corpul de n · n ori. Dacă dublezi n, numărul de execuții devine de patru ori mai mare.",
        code: "for (int i = 0; i < n; ++i)\n  for (int j = 0; j < n; ++j)\n    viziteaza(i, j);",
        outline: points("420,345 560,290 760,245 990,280 1135,390 1112,500 980,592 760,642 600,610 500,540 390,540 320,512 262,455 232,405 250,378 300,392 350,412 400,430"),
        anchor: [1060, 385],
        label: [1190, 385],
        align: "start",
        camera: { x: 650, y: 605, z: 1.12 },
      },
      {
        id: "on",
        name: "O(n)",
        hint: "Creștere liniară",
        concepts: ["cost"],
        text: "O parcurgere completă vizitează fiecare element o dată: n elemente, n vizite. Dacă dublezi n, se dublează și numărul de vizite.",
        code: "for (int i = 0; i < n; ++i)\n  viziteaza(i);",
        outline: points("330,680 430,650 620,655 820,678 920,722 830,762 620,778 420,742 340,712"),
        anchor: [765, 732],
        label: [1190, 732],
        align: "start",
        camera: { x: 625, y: 610, z: 1.12 },
      },
    ],
  },
]

const ids = samples.map((s) => new Set(s.cards.map((c) => c.id)))

// Pachetul demonstrativ se recunoaște după exercițiile din el, nu după titlu.
export function sampleIndex(d: Deck) {
  if (!d.sample) return -1
  const score = ids.map((set) => d.cards.filter((c) => c.exercise && set.has(c.exercise)).length)
  const best = Math.max(...score)
  return best ? score.indexOf(best) : -1
}

// Capitolul unui pachet, cu titlul scurt; un capitol redenumit își păstrează titlul.
export function chapterOf(d: Deck) {
  const i = sampleIndex(d)
  if (i < 0 || i >= basePacks.length) return
  return { family: families[i], short: d.title === samples[i].title ? families[i].short : d.title }
}

// Colecțiile nu au capitol, dar au aceeași insignă în liste. Ordinea este cea din content/samples.ts.
const collections = [
  { title: "BAC", short: "Informatică", accent: "#ff7a90", thumb: bacThumb },
  { title: "ADMITERE", short: "Informatică", accent: "#6db3ff", thumb: admitereThumb },
  { title: "DEEP", short: "Aprofundare C++", accent: "#f0e6c8", thumb: aprofundareThumb },
]

export function badgeOf(d: Deck) {
  const chapter = chapterOf(d)
  if (chapter) {
    const { title, accent, thumb } = chapter.family
    return { title, accent, thumb, short: chapter.short }
  }
  const i = sampleIndex(d)
  const own = collections[i - basePacks.length]
  return own && { ...own, short: d.title === samples[i].title ? own.short : d.title }
}

export const conceptCards =(d: Deck, concept: Topic) => eligible(d, { topic: topics[concept][0] })

// Un card cu mai multe teme ale aceleiași piese se numără o singură dată.
export const pieceCards = (d: Deck, p: Piece) => [...new Set(p.concepts.flatMap((c) => conceptCards(d, c)))]

export const specific = (d: Deck, p: Piece): Card[] =>
  p.match ? pieceCards(d, p).filter((c) => p.match!.test(c.question + "\n" + c.code)) : []

export type View = { family: Family; pieces: Piece[]; partial: boolean }

export function viewOf(d: Deck): View | undefined {
  const chapter = sampleIndex(d)
  if (chapter >= 0 && chapter < basePacks.length)
    return { family: families[chapter], pieces: families[chapter].pieces, partial: false }
  if (!d.cards.some((c) => c.exercise && catalog.has(c.exercise))) return
  // Celelalte pachete: familia cu cele mai multe carduri potrivite, numai piesele prezente.
  const score = families.map((f) => new Set(f.pieces.flatMap((p) => pieceCards(d, p))).size)
  const best = Math.max(...score)
  if (!best) return
  const family = families[score.indexOf(best)]
  return { family, pieces: family.pieces.filter((p) => pieceCards(d, p).length), partial: true }
}
