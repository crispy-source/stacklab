#!/usr/bin/env python3
"""Contururile straturilor MEMORY, urmărite pe marginea opacă a fișierelor WebP: pentru `outline` din pieces.ts."""
import sys
from pathlib import Path
from PIL import Image

LAYERS = Path(__file__).resolve().parents[2] / "web/src/assets/atlas/layers"
OPAQUE, MARGIN, SMOOTH = 128, 3, 2.0  # abaterea simplificării nu trece de margine, deci tot ce este opac rămâne înăuntru


def simplify(points):
    (ax, ay), (bx, by) = points[0], points[-1]
    length = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5 or 1
    away = [abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length for x, y in points]
    far = max(range(len(points)), key=away.__getitem__)
    if away[far] <= SMOOTH:
        return [points[0], points[-1]]
    return simplify(points[: far + 1])[:-1] + simplify(points[far:])


for name in sys.argv[1:] or ["vector", "deque", "map"]:
    alpha = Image.open(LAYERS / f"{name}.webp").convert("RGBA").getchannel("A")
    left, _, right, _ = alpha.point(lambda v: 255 * (v >= OPAQUE)).getbbox()
    top, bottom = [], []
    for x in range(left, right):
        ys = [y for y, v in enumerate(alpha.crop((x, 0, x + 1, 1254)).tobytes()) if v >= OPAQUE]
        top.append((x, ys[0] - MARGIN))
        bottom.append((x, ys[-1] + 1 + MARGIN))
    # Capetele se lărgesc cu marginea, ca prima și ultima coloană să fie înăuntru.
    top = [(left - MARGIN, top[0][1]), *top[1:-1], (right + MARGIN, top[-1][1])]
    bottom = [(left - MARGIN, bottom[0][1]), *bottom[1:-1], (right + MARGIN, bottom[-1][1])]
    outline = simplify(top) + simplify(bottom)[::-1]
    print(name, len(outline), " ".join(f"{x},{y}" for x, y in outline))
