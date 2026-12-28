// Sloturile vectorului în planul sticlei (SPEC-ATLAS-MEMORY, secțiunea 6), în unitățile ilustrației (1254 × 1254).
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
