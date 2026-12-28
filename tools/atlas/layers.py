#!/usr/bin/env python3
"""Separă MEMORY în trei straturi independente: vector (sticla), deque (PCB-ul) și map (baza).

    python3 tools/atlas/layers.py

În repaus, straturile suprapuse dau ilustrația aprobată (abatere de cel mult 2 din 255). Sub muchia de jos a sticlei și a
plăcii, ilustrația nu are nimic: acolo se completează numai o fâșie de DEPTH unități, din materialul vecin.
Zonele completate sunt descrise în docs/atlas-memory-layers.md.
"""
import random
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from alpha import NOISE, OUT, PAD, SRC, close, filled, grow, luminance, padded, save, shrink

LAYERS = OUT.parent / "layers"
DEPTH = 84  # cât se vede cel mult dintr-un strat când vecinul se ridică: 44 + 14 deplasare, restul parallax, levitație, scală
W = H = 1254
FRINGE = 3

# Muchiile de jos, aproximate; în zona de contact poziția exactă se caută în imagine.
GLASS = [(128, 318), (133, 326), (146, 339), (260, 386), (380, 433), (580, 509), (620, 518), (660, 511), (840, 444),
         (960, 402), (1080, 357), (1110, 341), (1122, 322)]
BOARD = [(134, 575), (139, 587), (150, 601), (300, 662), (420, 714), (580, 792), (620, 814), (640, 814), (680, 802),
         (800, 744), (960, 667), (1080, 609), (1112, 592), (1118, 575)]
ON_BOARD = (404, 843)  # coloanele în care sticla acoperă PCB-ul
ON_BASE = (357, 893)  # coloanele în care PCB-ul acoperă baza

# Marginile din spate ale stratului de jos, prelungite sub cel de sus.
board_rim = lambda x: 441 - 0.405 * (x - 396) if x < 627 else 445.4 + 0.385 * (x - 851)
base_rim = lambda x: 696 - 0.445 * (x - 357) if x < 625 else 701 + 0.43 * (x - 893)


def along(line, x):
    if x <= line[0][0]:
        return line[0][1]
    for (x0, y0), (x1, y1) in zip(line, line[1:]):
        if x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return line[-1][1]


def edges(px, line, contact, inside, rim):
    """Unde se termină stratul de sus, pe fiecare coloană.

    În contact include și cele FRINGE rânduri în care muchia se amestecă cu stratul de jos; lângă contact, limita trece imediat
    sub muchie, deasupra marginii (rim) stratului de jos."""
    found = {}
    for x in range(150, 1111):
        y = round(along(line, x))
        found[x] = max((k for k in range(y - 14, y + 14) if inside(px[x, k])), default=y) + 1
    smooth = {x: sorted(found.get(k, found[x]) for k in range(x - 2, x + 3))[2] for x in found}
    result = []
    for x in range(W):
        y = smooth.get(x, round(along(line, x)))
        if contact[0] <= x <= contact[1]:
            result.append(y + FRINGE)
        else:
            result.append(y + round(min(2 if x in smooth else 14, max(1, (rim(x) - y) / 2))))
    return result


step = lambda t: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, t)))
mix = lambda a, b, t: tuple(p + (q - p) * t for p, q in zip(a, b))


def sampler(px):
    def at(x, y):
        x, y = min(W - 2, max(0, x)), min(H - 2, max(0, y))
        i, j = int(x), int(y)
        return mix(mix(px[i, j], px[i + 1, j], x - i), mix(px[i, j + 1], px[i + 1, j + 1], x - i), y - j)
    return at


def board_fill(px, glass):
    """Colțul din spate al PCB-ului: suprafață, muchia luminoasă, cipul central și pinii lui."""
    at, out, noise = sampler(px), {}, random.Random(1)
    rim_l = rim_r = board_rim
    pin_l, pin_r = (lambda x: 511 - 0.415 * (x - 586)), (lambda x: 501 + 0.425 * (x - 680))
    # Culoarea de sub muchie, mediată, fără franjul sticlei.
    below = {}
    for x in range(ON_BOARD[0] - 8, ON_BOARD[1] + 9):
        rows = [px[x, glass[x] + k] for k in range(3, 7)]
        below[x] = tuple(sum(c) / len(rows) for c in zip(*rows))
    middle = lambda cs: tuple(sorted(c)[len(cs) // 2] for c in zip(*cs))
    plain = middle([below[x] for x in below if x < 580 or x > 690])
    chip_color = middle([below[x] for x in range(600, 655)])
    for x in range(ON_BOARD[0], ON_BOARD[1] + 1):
        near = [below[k] for k in range(x - 3, x + 4) if k in below]
        soft = tuple(sum(c) / len(near) for c in zip(*near))
        left = x < 627
        for y in range(glass[x] + 2, glass[x] - DEPTH, -1):
            d = max(0, glass[x] + 2 - y)
            rim = y - (rim_l(x) if left else rim_r(x))
            if rim < -3:
                break
            color = mix(mix(below[x], soft, step(d / 5)), plain, step(d / 16))
            if rim < 9:  # profilul muchiei, luat din partea vizibilă
                source = at(395, rim_l(395) + rim) if left else at(853, rim_r(853) + rim)
                color = mix(source, color, step((rim - 4) / 5))
            pins = (y - pin_l(x), y - pin_r(x))
            chip = min(pins)
            if chip > 3:
                color = mix(soft if chip > 9 else plain, chip_color, step(d / 8))
            elif chip > -7:  # rândul de pini continuă cu pasul lui
                on_left = pins[0] < pins[1]
                dx, dy = (-9.35, 9.35 * 0.415) if on_left else (9.0, 9.0 * 0.425)
                n = 1
                while n < 14 and y + n * dy < glass[min(W - 1, max(0, round(x + n * dx)))] + 4:
                    n += 1
                source = at(x + n * dx, y + n * dy)
                color = mix(source, color, step((abs(chip + 2) - 4) / 2)) if chip < -2 else source
            grain = noise.gauss(0, 1.3)
            shade = 1 - 0.42 * step(d / 60)
            out[x, y] = tuple(max(0, min(255, round(c * shade + grain))) for c in color)
    return out


def base_fill(px, board):
    """Colțul din spate al bazei: toate muchiile ei merg paralel spre același colț, deci se prelungesc pe direcția lor."""
    at, out, noise = sampler(px), {}, random.Random(2)

    def ray(x, y, side):
        """Prima valoare vizibilă pe direcția muchiilor, mediată puțin de-a lungul lor."""
        # Muchia exterioară urcă puțin mai repede decât cavitatea.
        for n in range(1, 420):
            k = x + side * n
            if side < 0:
                off = y - (696 - 0.445 * (x - 357))
                slope = 0.47 - 0.04 * step(off / 60)
            else:
                off = y - (701 - 0.45 * (893 - x))
                slope = 0.49 - 0.047 * step(off / 34)
            v = y + slope * n
            if 0 <= k < W and v > board[int(k)] + 3:
                got = [at(k + side * i, v + slope * i) for i in (1, 3, 5, 7)]
                return tuple(sum(c) / 4 for c in zip(*got))
        return (0, 0, 0)

    for x in range(ON_BASE[0], ON_BASE[1] + 1):
        for y in range(board[x] + 2, board[x] - DEPTH, -1):
            d = max(0, board[x] + 2 - y)
            t = step((x - 597) / 60)
            color = ray(x, y, -1) if t < 1 else (0, 0, 0)
            if t > 0:
                color = mix(color, ray(x, y, 1), t)
            if d < 7:  # chiar lângă muchie, continuă coloana vizibilă
                color = mix(at(x, board[x] + 4), color, step(d / 7))
            if max(color) < 14 and y < 700:
                continue
            shade = 1 - 0.5 * step(d / 64)
            out[x, y] = tuple(max(0, min(255, round(c * shade + noise.gauss(0, 0.9)))) for c in color)
    return out


def region(top, bottom):
    m = Image.new("L", (W, H))
    p = m.load()
    for x in range(W):
        for y in range(top[x], bottom[x]):
            p[x, y] = 255
    return m


def main():
    rgb = Image.open(SRC / "memory.png").convert("RGB")
    px, lum = rgb.load(), luminance(rgb)
    glass = edges(px, GLASS, ON_BOARD, lambda c: c[2] - c[0] > 34 and c[2] > 60, board_rim)
    board = edges(px, BOARD, ON_BASE, lambda c: c[0] - c[2] > 12 and c[0] > 36, base_rim)
    zero, end = [0] * W, [H] * W
    zones = {"map": region(board, end), "deque": region(glass, board), "vector": region(zero, glass)}
    fills = {"map": base_fill(px, board), "deque": board_fill(px, glass), "vector": {}}

    solid = {}
    for name, zone in zones.items():
        part = ImageChops.multiply(lum, zone)
        wide = close(padded(part, 16), 13)
        if name == "deque":
            shape = [(140, 560), (151, 547), (396, 441), (404, 438), (404, 470), (846, 470), (843, 443), (851, 446), (1100, 547),
                     (1114, 560), (1111, 588)] + [(x, board[x] - 4) for x in range(1100, 150, -10)] + [(140, 585)]
            ImageDraw.Draw(wide).polygon([(x + PAD, y + PAD) for x, y in shape], fill=255)
        full = ImageChops.multiply(filled(grow(shrink(wide, 3), 3)), zone)
        solid[name] = shrink(full, 3).filter(ImageFilter.GaussianBlur(0.8))

    # De jos în sus: fiecare strat este rezolvat peste ce se vede dedesubt, ca suma să fie ilustrația.
    under = [(0.0, 0.0, 0.0)] * (W * H)
    source, worst = rgb.tobytes(), 0
    limits = {"map": board, "deque": glass}
    for name in ("map", "deque", "vector"):
        mask, zone, fill = solid[name].tobytes(), zones[name].tobytes(), fills[name]
        lums, edge = lum.tobytes(), limits.get(name)
        lower = {"deque": board, "vector": glass}.get(name)
        image = bytearray(W * H * 4)
        for i in range(W * H):
            x, y = i % W, i // W
            if edge and (x, y) in fill and y < edge[x] + 3:
                own, a = fill[x, y], 255
                if y >= edge[x]:  # sub muchie se vede ilustrația
                    own = source[i * 3:i * 3 + 3]
                image[i * 4:i * 4 + 4] = bytes((*own, a))
                under[i] = tuple(float(c) for c in own)
                continue
            if not zone[i]:
                continue
            want = source[i * 3:i * 3 + 3]
            a = max(mask[i], lums[i] if lums[i] > NOISE else 0)
            base = under[i]
            if lower and max(base) > 0 and y < lower[x]:  # deasupra completării: opac, iar franjul doar cât trebuie
                left = lower[x] - y
                if left > FRINGE:
                    a = 255
                else:
                    a = (12, 40, 130)[left - 1]
            if not a:
                continue
            while True:  # crește alfa până când culoarea necesară există
                k = a / 255
                own = [(v - (1 - k) * b) / k for v, b in zip(want, base)]
                if a >= 255 or all(-1 <= c <= 256 for c in own):
                    break
                a = min(255, a + 12)
            own = [min(255, max(0, round(c))) for c in own]
            got = tuple(c * k + b * (1 - k) for c, b in zip(own, base))
            image[i * 4:i * 4 + 4] = bytes((*own, a))
            under[i] = got
        im = Image.frombytes("RGBA", (W, H), bytes(image))
        size = save(im, LAYERS / f"{name}.webp")
        hidden = sum(1 for (x, y) in fill if y < edge[x]) if edge else 0
        print(f"{name}: {size / 1024:.0f} KiB, completat {hidden} px ({hidden / sum(1 for v in image[3::4] if v > 200):.1%} din strat)")
    stack = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    for name in ("map", "deque", "vector"):
        stack.alpha_composite(Image.open(LAYERS / f"{name}.webp").convert("RGBA"))
    diff = ImageChops.difference(stack.convert("RGB"), rgb)
    worst = max(e[1] for e in diff.getextrema())
    print(f"straturi suprapuse față de ilustrație: abatere maximă {worst}/255")
    return worst


if __name__ == "__main__":
    assert main() <= 2
