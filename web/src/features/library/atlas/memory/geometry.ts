// Coordonatele desenelor MEMORY (SPEC-ATLAS-MEMORY, secțiunea 6), în unitățile ilustrației (1254 × 1254).
// Fără importuri: testele verifică direct aceste coordonate.

export type Point = readonly [number, number]

// Primul slot al blocului din față, respectiv din spate.
const front: Point = [388, 344]
const back: Point = [333, 324]
// Pasul dintre sloturi și adâncimea unui slot.
const pitch: Point = [57, -15]
const depth: Point = [48, 18]

// Blocurile alternează: primul alocat este în față, următorul în spate.
export const blockOrigin = (block: number) => (block % 2 ? front : back)

// Colțul p al slotului.
export const slotStart = ([x, y]: Point, index: number): Point => [x + index * pitch[0], y + index * pitch[1]]

// Paralelogramul slotului; „share” este cât din pas ocupă, restul rămâne distanță până la slotul următor.
export function slotCorners(origin: Point, index: number, share = 1): Point[] {
  const [x, y] = slotStart(origin, index)
  const [dx, dy] = [pitch[0] * share, pitch[1] * share]
  return [
    [x, y],
    [x + dx, y + dy],
    [x + dx + depth[0], y + dy + depth[1]],
    [x + depth[0], y + depth[1]],
  ]
}

// Unde stă valoarea.
export function slotCenter(origin: Point, index: number, share = 1): Point {
  const [x, y] = slotStart(origin, index)
  return [x + (pitch[0] * share + depth[0]) / 2, y + (pitch[1] * share + depth[1]) / 2]
}

// deque: un singur rând pe axa y = 558, între x 360 și 900. Cinci locuri de bloc, cu spațiu între ele.
export const dequeAxis = 558
export const cellWidth = 24.7
const cellHeight = 40
export const blockStep = 4 * cellWidth + 11

// Colțul din stânga-sus al celulei „cell” (0–3) din blocul aflat pe locul „slot” (0–4).
export const cellStart = (slot: number, cell: number): Point => [
  361 + slot * blockStep + cell * cellWidth,
  dequeAxis - cellHeight / 2,
]

export function box([x, y]: Point, width: number, height: number): Point[] {
  return [
    [x, y],
    [x + width, y],
    [x + width, y + height],
    [x, y + height],
  ]
}

export const cellCorners = (slot: number, cell: number) => box(cellStart(slot, cell), cellWidth, cellHeight)
export const blockCorners = (slot: number) => {
  const [x, y] = cellStart(slot, 0)
  return box([x, y - 5], 4 * cellWidth, cellHeight + 10)
}

// Traseele plăcii dinspre capete spre cip.
export const traces: Record<"front" | "back", readonly Point[]> = {
  front: [
    [265, 600],
    [375, 562],
    [480, 572],
  ],
  back: [
    [1025, 590],
    [915, 562],
    [818, 570],
  ],
}

// map: noduri în cavitatea bazei, centrate în (630, 872).
export const mapCenter: Point = [630, 872]
export const nodeWidth = 54
export const nodeX = (index: number, count: number) => mapCenter[0] + (index - (count - 1) / 2) * 62
