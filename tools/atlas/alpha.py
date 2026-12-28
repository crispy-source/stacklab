#!/usr/bin/env python3
"""Adaugă transparență celor patru ilustrații aprobate, fără să le schimbe desenul.

    python3 tools/atlas/alpha.py [familie...]

Citește web/src/assets/atlas/<familie>.png și scrie web/src/assets/atlas/alpha/<familie>.webp (fără pierderi).
Regula de bază: peste negru, rezultatul este ilustrația originală (abatere de cel mult 2 din 255).
De aceea alfa nu coboară niciodată sub luminozitatea pixelului, iar culoarea se împarte la alfa.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / "web/src/assets/atlas", ROOT / "web/src/assets/atlas/alpha"
PAD = 20
NOISE = 2  # zgomotul fundalului negru, sub pragul vizibil

grow = lambda m, n: m.filter(ImageFilter.MaxFilter(n))
shrink = lambda m, n: m.filter(ImageFilter.MinFilter(n))
close = lambda m, n: shrink(grow(m, n), n)
above = lambda im, t: im.point(lambda v: 255 if v > t else 0)


def ramp(im, low, high):
    """0 sub low, 255 peste high, trecere netedă între ele."""
    def f(v):
        t = min(1, max(0, (v - low) / (high - low)))
        return round(255 * t * t * (3 - 2 * t))
    return im.point(f)


def luminance(rgb):
    r, g, b = rgb.split()
    return ImageChops.lighter(ImageChops.lighter(r, g), b)


def padded(lum, threshold):
    m = Image.new("L", (lum.width + 2 * PAD, lum.height + 2 * PAD))
    m.paste(above(lum, threshold), (PAD, PAD))
    return m


def filled(mask):
    """Umple tot ce nu este legat de exterior; mask are deja marginea PAD."""
    m = mask.copy()
    ImageDraw.floodfill(m, (0, 0), 128)
    w, h = m.size
    return m.point(lambda v: 0 if v == 128 else 255).crop((PAD, PAD, w - PAD, h - PAD))


# Scoarța: trunchiul și cele trei ramuri groase, până la intrarea în frunziș. Contur larg, trasat pe LOGIC.
BARK = [(398, 402), (430, 394), (446, 374), (470, 385), (530, 425), (560, 390), (615, 366), (650, 353), (690, 337),
        (722, 331), (750, 319), (776, 290), (794, 240), (815, 228), (838, 262), (890, 250), (905, 268), (862, 312),
        (800, 362), (745, 388), (680, 412), (640, 445), (628, 480), (645, 530), (692, 566), (712, 535), (780, 522),
        (838, 540), (866, 505), (905, 515), (893, 560), (840, 588), (772, 578), (738, 610), (752, 660), (790, 702),
        (440, 702), (560, 640), (480, 600), (465, 500), (400, 460)]
SKY = 420  # un gol mai mare, închis între ramuri, este cer, nu scoarță întunecată


def holes(mask, box, limit):
    """Umple golurile închise mai mici decât limit pixeli."""
    x0, y0, x1, y1 = box
    px, seen = mask.load(), set()
    for y in range(y0, y1):
        for x in range(x0, x1):
            if px[x, y] or (x, y) in seen:
                continue
            stack, part, open_ = [(x, y)], [], False
            seen.add((x, y))
            while stack:
                a, b = stack.pop()
                part.append((a, b))
                for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if not (x0 <= c < x1 and y0 <= d < y1):
                        open_ = True
                    elif not px[c, d] and (c, d) not in seen:
                        seen.add((c, d))
                        stack.append((c, d))
            if not open_ and len(part) < limit:
                for a, b in part:
                    px[a, b] = 255
    return mask


def logic(lum, solid):
    """Frunzișul are trecere netedă, nu prag; scoarța este un corp plin, oricât de întunecată ar fi."""
    size = lum.size
    zone = Image.new("L", size)
    ImageDraw.Draw(zone).polygon(BARK, fill=255)
    bark = ImageChops.multiply(close(padded(lum, 14), 5).crop((PAD, PAD, PAD + size[0], PAD + size[1])), zone)
    bark = holes(bark, (380, 220, 910, 705), SKY)
    # Înlătură firele de strălucire lipite de contur.
    bark = grow(shrink(bark, 3), 3)
    leaves = ramp(lum, 40, 92)
    # Umbrele dintre frunze sunt opace numai unde frunzele sunt dese de jur împrejur.
    dense = ramp(above(lum, 60).filter(ImageFilter.GaussianBlur(4.5)), 150, 205)
    crown = ImageChops.lighter(leaves, dense)
    edge = shrink(bark, 3).filter(ImageFilter.GaussianBlur(0.8))
    crown = ImageChops.lighter(crown, edge)
    base = shrink(solid, 3).filter(ImageFilter.GaussianBlur(0.8))
    # Sub coroană începe placa; cele două măști se întâlnesc în trunchi.
    base.paste(crown.crop((0, 0, size[0], 690)), (0, 0))
    return base


def mask_of(name, lum):
    w, h = lum.size
    raw = padded(lum, 16)
    wide = close(raw, 13)
    solid = close(raw, 5)
    if name == "core":  # soclul are interior aproape negru
        solid.paste(wide.crop((890, 0, w + 2 * PAD, h + 2 * PAD)), (890, 0))
    if name == "memory":
        solid = wide
        board = [(139, 560), (150, 546), (400, 438), (840, 440), (1100, 546), (1115, 560), (1112, 590), (1080, 607),
                 (960, 665), (800, 742), (680, 800), (640, 812), (620, 812), (580, 790), (420, 712), (300, 660),
                 (150, 600), (139, 585)]
        ImageDraw.Draw(solid).polygon([(x + PAD, y + PAD) for x, y in board], fill=255)  # muchia plăcii se pierde în negru
    solid = filled(grow(shrink(solid, 3), 3))
    if name == "nexus":  # galaxiile sunt lumină; numai soclul este obiect opac
        solid.paste(0, (0, 0, w, 825))
    if name == "logic":
        return logic(lum, solid)
    return shrink(solid, 3).filter(ImageFilter.GaussianBlur(0.8))


def cut(rgb, mask):
    """Compune RGBA astfel încât, peste negru, să dea exact rgb."""
    lum = luminance(rgb)
    alpha = ImageChops.lighter(mask, lum.point(lambda v: v if v > NOISE else 0))
    a, px = alpha.tobytes(), rgb.tobytes()
    out = bytearray(len(a) * 4)
    worst = 0
    for i, k in enumerate(a):
        for c in range(3):
            v = px[i * 3 + c]
            u = min(255, (v * 255 + k // 2) // k) if k else 0
            out[i * 4 + c] = u
            d = abs((u * k + 127) // 255 - v)
            if d > worst:
                worst = d
        out[i * 4 + 3] = k
    return Image.frombytes("RGBA", rgb.size, bytes(out)), worst


def save(im, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", lossless=True, quality=100, method=6)
    return path.stat().st_size


def run(name):
    rgb = Image.open(SRC / f"{name}.png").convert("RGB")
    im, worst = cut(rgb, mask_of(name, luminance(rgb)))
    return name, worst, save(im, OUT / f"{name}.webp")


if __name__ == "__main__":
    with ProcessPoolExecutor(4) as pool:  # familiile sunt independente
        for name, worst, size in pool.map(run, sys.argv[1:] or ["core", "memory", "logic", "nexus"]):
            print(f"{name}: abatere maximă pe negru {worst}/255, {size / 1024:.0f} KiB")
            assert worst <= 2
