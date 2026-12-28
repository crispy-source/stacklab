// Înălțimile etichetelor din coloana scenei, în px: fiecare cât mai aproape de ancora ei, cu cel puțin `gap` între ele.
// Fiecare etichetă primește o fâșie de înălțime `gap`, care rămâne între marginile scenei.
export function labelHeights(anchors: number[], scene: { top: number; bottom: number }, gap = 56) {
  const order = anchors.map((_, i) => i).sort((a, b) => anchors[a] - anchors[b])
  const heights = [...anchors]
  let floor = scene.top + gap / 2
  for (const i of order) {
    heights[i] = Math.max(anchors[i], floor)
    floor = heights[i] + gap
  }
  let ceiling = scene.bottom - gap / 2
  for (const i of order.reverse()) {
    heights[i] = Math.min(heights[i], ceiling)
    ceiling = heights[i] - gap
  }
  return heights
}
