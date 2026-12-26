#!/usr/bin/env python3
"""The small ink drawings on the wish list, one per wish.

Each drawing is a few simple shapes on a 240 x 180 sheet. The pen below turns them into
uneven ink lines and loose washes in the wedding palette. Same input, same output.
Run: python3 wedding-tools/drawings.py  -> writes public/wedding/assets/oensker/<name>.svg

A wish picks its drawing with `drawing: <name>` in wishes.yaml.
"""
import math
import random
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'public' / 'wedding' / 'assets' / 'oensker'
# From site.css: --ink, --red, --blue, --purple, .day background, and --paper-soft (the card).
INK, RED, BLUE, PURPLE, BLUSH, PAPER = '#641b33', '#bd2944', '#a8b7c5', '#686fa6', '#eadbd4', '#fffaf0'
STEP = 4


# --- shapes: every shape is a list of points -------------------------------------------------

def line(*pts):
    """Straight segments through the points."""
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        n = max(1, round(math.dist(a, b) / STEP))
        out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    return out


def curve(*pts):
    """A smooth curve through the points."""
    p = [pts[0], *pts, pts[-1]]
    out = [pts[0]]
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        n = max(2, round(math.dist(b, c) / STEP))
        for i in range(1, n + 1):
            t = i / n
            out.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
                                   + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return out


def oval(cx, cy, rx, ry, start=0, end=360):
    n = max(6, round(math.radians(abs(end - start)) * (rx + ry) / 2 / STEP))
    return [(cx + rx * math.cos(math.radians(start + (end - start) * i / n)),
             cy + ry * math.sin(math.radians(start + (end - start) * i / n))) for i in range(n + 1)]


def box(x, y, w, h):
    return line((x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y))


def mirror(half, cx):
    """Close a left half (drawn top to bottom) with its mirror image."""
    return half + [(2 * cx - x, y) for x, y in reversed(half)] + [half[0]]


# --- the pen ----------------------------------------------------------------------------------

class Sheet:
    def __init__(self, name):
        self.rnd = random.Random(name)
        self.parts = []
        self.turn = None

    def place(self, angle=0, cx=120, cy=90, dx=0, dy=0):
        """Turn and move everything drawn from here on."""
        self.turn = (math.radians(angle), cx, cy, dx, dy)

    def _placed(self, pts):
        if not self.turn:
            return pts
        a, cx, cy, dx, dy = self.turn
        return [(cx + (x - cx) * math.cos(a) - (y - cy) * math.sin(a) + dx,
                 cy + (x - cx) * math.sin(a) + (y - cy) * math.cos(a) + dy) for x, y in pts]

    def _noise(self, wave):
        knots = [self.rnd.uniform(-1, 1) for _ in range(400)]

        def at(s):
            i, t = divmod(s / wave, 1)
            t = t * t * (3 - 2 * t)
            return knots[int(i) % 400] * (1 - t) + knots[(int(i) + 1) % 400] * t
        return at

    def _shaky(self, pts, amount, wave=34):
        nx, ny = self._noise(wave), self._noise(wave)
        out, s = [], 0
        for i, p in enumerate(pts):
            s += math.dist(p, pts[i - 1]) if i else 0
            out.append((p[0] + nx(s) * amount, p[1] + ny(s) * amount))
        return out

    def _path(self, pts, fill, opacity=1):
        x, y = (round(v * 10) for v in pts[0])
        d = [f'M{x / 10:g} {y / 10:g}l']
        for p in pts[1:]:
            px, py = round(p[0] * 10), round(p[1] * 10)
            if (px, py) != (x, y):
                d.append(f'{(px - x) / 10:g} {(py - y) / 10:g} ')
            x, y = px, py
        o = f' opacity="{opacity:g}"' if opacity != 1 else ''
        self.parts.append(f'<path fill="{fill}"{o} d="{"".join(d).strip().replace(" -", "-")}z"/>')

    def ink(self, pts, w=1.9, color=INK, shake=.8, opacity=1):
        """One pen stroke: it wavers, and swells and thins like a nib."""
        pts = self._placed(pts)
        if len(pts) > 12 and math.dist(pts[0], pts[-1]) < .1:
            pts = pts + pts[1:3]  # a closed line runs a little past where it began
        pts = self._shaky(pts, shake)
        press, total = self._noise(26), len(pts) - 1
        left, right = [], []
        for i, (x, y) in enumerate(pts):
            a, b = pts[max(0, i - 1)], pts[min(total, i + 1)]
            length = math.dist(a, b) or 1
            nx, ny = (a[1] - b[1]) / length, (b[0] - a[0]) / length
            half = w / 2 * (1 + .38 * press(i * STEP)) * min(1, .45 + min(i, total - i) * .3)
            left.append((x + nx * half, y + ny * half))
            right.append((x - nx * half, y - ny * half))
        self._path(left + right[::-1], color, opacity)

    def wash(self, pts, color, opacity=.55, off=(2.2, 1.8), shake=1.8):
        """Watercolour that does not quite keep inside the lines."""
        pts = [(x + off[0], y + off[1]) for x, y in self._placed(pts)]
        self._path(self._shaky(pts, shake, 22), color, opacity)

    def body(self, pts, color=None, opacity=.55, w=1.9):
        """A solid thing: hides what is behind it, then wash, then outline."""
        self._path(self._placed(pts), PAPER)
        if color:
            self.wash(pts, color, opacity)
        self.ink(pts, w)

    def dots(self, *pts, r=1.3, color=INK):
        for x, y in pts:
            self._path(self._placed(oval(x, y, r, r)), color)

    def shadow(self, cx, y, rx, ry=5):
        self._path(self._shaky(oval(cx, y, rx, ry), 1.6, 20), BLUE, .35)

    def svg(self):
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180">' + ''.join(self.parts) + '</svg>\n')


# --- things that appear more than once ----------------------------------------------------------

def knife(s, x, y, blade, depth, handle, color=INK, serrated=False, slim=False):
    """A knife lying flat, tip to the left, heel of the blade at (x, y)."""
    if slim:
        edge = curve((x - blade, y + 1), (x - blade * .7, y + depth * .75), (x - blade * .3, y + depth * .62), (x, y + depth))
    else:
        edge = curve((x - blade, y + 2), (x - blade * .72, y + depth * .72), (x - blade * .35, y + depth), (x, y + depth))
    spine = line((x, y), (x - blade * .75, y)) + curve((x - blade * .75, y), (x - blade, y + (1 if slim else 2)))[1:]
    s.body(spine + edge[1:] + line((x, y + depth), (x, y)), BLUE, .5)
    if serrated:
        n = int(blade / 6)
        s.ink([(x - 4 - i * (blade - 14) / n / 2, y + depth - 4.5 + (3 if i % 2 else 0)
                - max(0, i / (2 * n) - .55) * depth * 1.4) for i in range(2 * n)], 1.1, shake=.3)
    else:
        s.ink(line((x - 8, y + depth * .62), (x - blade * .62, y + depth * .55)), .9, opacity=.6)
    s.body(line((x, y - 1), (x + 9, y - 1), (x + 9, y + 10), (x, y + 10), (x, y - 1)), BLUE, .8, 1.5)
    s.body(line((x + 9, y - 2), (x + 9 + handle, y - 2)) + curve((x + 9 + handle, y - 2), (x + 15 + handle, y + 5), (x + 10 + handle, y + 13))
           + curve((x + 10 + handle, y + 13), (x + 9 + handle * .5, y + 10), (x + 9, y + 12)) + line((x + 9, y + 12), (x + 9, y - 2)), color, .78)
    s.dots((x + 9 + handle * .25, y + 4.5), (x + 9 + handle * .75, y + 5), r=1.5, color=PAPER)


def tweezers(s, x, y, h):
    s.body(curve((x - 3, y), (x - 9, y + h * .3), (x - 8, y + h * .6), (x - 3, y + h)) + curve((x - 1, y + h), (x - 4, y + h * .6), (x - 4, y + h * .3), (x, y + 8)), BLUE, .7, 1.6)
    s.body(curve((x + 3, y), (x + 9, y + h * .3), (x + 8, y + h * .6), (x + 3, y + h)) + curve((x + 1, y + h), (x + 4, y + h * .6), (x + 4, y + h * .3), (x, y + 8)), BLUE, .7, 1.6)
    s.ink(curve((x - 3, y), (x, y - 3), (x + 3, y)), 1.8)
    for i in range(4):
        s.ink(line((x - 9, y + h * (.34 + i * .045)), (x - 5, y + h * (.34 + i * .045))), 1, shake=.2)
        s.ink(line((x + 5, y + h * (.34 + i * .045)), (x + 9, y + h * (.34 + i * .045))), 1, shake=.2)


def stripes(s, half, cx, n, w=1, skip=0):
    """Lines down a round body whose left outline is `half`, crowding towards the sides."""
    for i in range(1 + skip, n - skip):
        k = math.cos(math.pi * i / n)
        s.ink([(cx - (cx - x) * k, y) for x, y in half], w, shake=.3, opacity=.7)


def fork(s, x, y, h, color, wide=9, tines=4):
    neck = y + h * .3
    head = curve((x - wide, y), (x - wide + .5, neck - 12), (x - 2.5, neck))
    s.body(head + [(2 * x - a, b) for a, b in reversed(head)] + line((x + wide, y), (x - wide, y)), BLUE, .6, 1.5)
    for i in range(1, tines):
        gx = x - wide + 2 * wide * i / tines
        s.ink(line((gx, y - 1), (gx, neck - 14)), 2.6, color=PAPER, shake=.1)
        s.ink(line((gx, y), (gx, neck - 14)), 1.1, shake=.2)
    handle(s, x, neck, y + h, color)


def spoon(s, x, y, h, color, rx=10, ry=17):
    s.body(oval(x, y + ry, rx, ry, -90, 270), BLUE, .6, 1.6)
    s.ink(oval(x, y + ry, rx * .6, ry * .68, 120, 250), 1, opacity=.6)
    handle(s, x, y + 2 * ry, y + h, color)


def table_knife(s, x, y, h, color):
    mid = y + h * .5
    s.body(curve((x + 4, y), (x - 6, y + 9), (x - 6, mid - 10), (x - 3, mid)) + line((x - 3, mid), (x + 4, mid), (x + 4, y)), BLUE, .6, 1.6)
    handle(s, x + .5, mid, y + h, color)


def handle(s, x, top, bottom, color):
    shape = line((x - 2.5, top), (x + 2.5, top)) + curve((x + 2.5, top), (x + 4, bottom - 6), (x, bottom), (x - 4, bottom - 6), (x - 2.5, top))
    s._path(s._placed(shape), PAPER)
    s.wash(shape, color, .8, (.7, .5), .3)
    s.ink(shape, 1.3, shake=.3)


# --- the wishes ---------------------------------------------------------------------------------

def knivsaet(s):
    s.place(-8, dx=4)
    knife(s, 132, 26, 112, 27, 66)
    knife(s, 128, 82, 70, 14, 56)
    s.body(line((26, 133), (140, 131)) + oval(140, 136, 3, 5, -90, 90) + line((140, 141), (26, 139)) + oval(26, 136, 3, 3, 90, 270), PAPER, 1)
    s.ink(line((34, 136), (130, 136)), .9, opacity=.6)
    s.body(oval(147, 136, 5, 12, -90, 270), BLUE, .8, 1.6)
    s.body(line((152, 130), (206, 128)) + oval(206, 136, 6, 8, -90, 90) + line((206, 144), (152, 142), (152, 130)), INK, .78)


def udbenerkniv(s):
    s.place(-24)
    knife(s, 136, 82, 122, 17, 68, slim=True)


def broedkniv(s):
    s.shadow(90, 143, 62)
    s.body(curve((34, 116), (30, 92), (54, 80), (90, 78), (128, 82), (146, 96), (142, 122)) + curve((142, 122), (128, 142), (88, 144), (46, 142), (34, 116)), BLUSH, .95)
    s.wash(curve((40, 104), (52, 86), (92, 82), (132, 90), (136, 104), (90, 98), (40, 104)), RED, .25)
    for x in (62, 86, 110):
        s.ink(curve((x - 8, 104), (x, 92), (x + 10, 84)), 1.4)
    s.place(-14)
    knife(s, 152, 40, 132, 19, 62, serrated=True)


def knivmagnet(s):
    s.body(box(20, 46, 200, 36), BLUSH, 1)
    for y, a, b in ((54, 28, 120), (59, 90, 212), (68, 26, 96), (74, 110, 212)):
        s.ink(curve((a, y), ((a + b) / 2, y + 2), (b, y - 1)), .9, opacity=.55)
    for x, blade, depth in ((58, 82, 24), (103, 56, 13), (146, 74, 17), (187, 48, 12)):
        s.place(90, x, 80)  # the wood holds the blade, tip up; the handle hangs below
        knife(s, x + 14, 80 - depth / 2, blade, depth, 40)


def slibesten(s):
    s.shadow(122, 156, 88)
    s.body(line((34, 128), (166, 150), (212, 122), (212, 132), (166, 162), (34, 140), (34, 128)), INK, .75)
    s.body(line((42, 102), (166, 122), (204, 96), (82, 78), (42, 102)), BLUE, .55)
    s.body(line((42, 102), (166, 122), (166, 146), (42, 125), (42, 102)), BLUE, .95)
    s.body(line((166, 122), (204, 96), (204, 119), (166, 146), (166, 122)), PURPLE, .55)
    s.place(-24, 120, 80, 10, -8)
    knife(s, 134, 66, 112, 24, 56)


def vinglas(s):
    s.shadow(120, 166, 40)
    bowl = curve((97, 16), (88, 52), (82, 72)) + curve((82, 72), (92, 92), (117, 104))
    s._path(mirror(bowl, 120), PAPER)
    wine = curve((84, 66), (82, 72), (92, 92), (117, 104))
    s.wash(mirror(wine, 120), RED, .75, (1, 1))
    s.ink(oval(120, 66, 36, 5), 1.2, opacity=.8)
    s.ink(bowl)
    s.ink([(240 - x, y) for x, y in bowl])
    s.ink(oval(120, 16, 23, 4), 1.5)
    s.ink(line((117, 104), (118, 158)), 1.5)
    s.ink(line((123, 104), (122, 158)), 1.5)
    s.body(oval(120, 163, 32, 6), BLUE, .5, 1.6)
    s.ink(curve((101, 28), (95, 50)), 1.1, opacity=.6)


def champagneglas(s):
    for angle, cx, dx in ((-9, 88, 0), (9, 152, 0)):
        s.place(angle, cx, 100, dx)
        half = curve((cx - 13, 18), (cx - 17, 48), (cx - 13, 80), (cx - 2, 106))
        s._path(s._placed(mirror(half, cx)), PAPER)
        s.wash(mirror(curve((cx - 16, 42), (cx - 16, 60), (cx - 13, 80), (cx - 2, 106)), cx), BLUSH, 1, (1, 1))
        s.ink(half)
        s.ink([(2 * cx - x, y) for x, y in half])
        s.ink(oval(cx, 18, 13, 3), 1.4)
        s.ink(oval(cx, 42, 16, 3), 1.1, opacity=.7)
        s.ink(line((cx, 106), (cx, 158)), 2.2)
        s.body(oval(cx, 161, 23, 4.5), BLUE, .5, 1.6)
        for x, y in ((-5, 56), (4, 64), (-2, 76), (6, 50), (1, 88)):
            s.ink(oval(cx + x, y, 1.6, 1.6), .9, shake=.1)
    s.place()
    for a, b in (((120, 12), (120, 3)), ((110, 14), (105, 6)), ((130, 14), (135, 6))):
        s.ink(line(a, b), 1.5, RED)


def madpincet(s):
    s.place(52)
    for m in (1, -1):
        arm = curve((120, -2), (120 + m * 13, 40), (120 + m * 17, 90), (120 + m * 8, 140), (120 + m * 4, 172))
        inner = curve((120 + m * 1, 172), (120 + m * 3, 140), (120 + m * 11, 90), (120 + m * 7, 40), (120, 10))
        s.body(arm + inner + [arm[0]], BLUE, .8)
        for i in range(6):
            s.ink(line((120 + m * 12, 74 + i * 6), (120 + m * 17, 74 + i * 6)), 1.2, shake=.2)
    s.body(curve((120, 168), (134, 176), (136, 192), (120, 204), (104, 192), (106, 176), (120, 168)), RED, .7)
    s.ink(curve((120, 172), (121, 186), (120, 199)), 1.1, opacity=.7)


def serveringske(s):
    s.place(52)
    s.body(oval(120, 26, 24, 34, -90, 270), BLUE, .6)
    s.ink(oval(120, 28, 17, 25, 110, 255), 1.1, opacity=.6)
    s.body(line((116, 59), (124, 59)) + curve((124, 59), (123, 110), (128, 178), (120, 186), (112, 178), (117, 110), (116, 59)), BLUE, .6)
    s.ink(line((120, 130), (120, 172)), .9, opacity=.6)


def ovalt_fad(s):
    s.shadow(120, 124, 84, 8)
    s.body(curve((20, 86), (36, 108), (74, 121), (120, 124), (166, 121), (204, 108), (220, 86)) + oval(120, 86, 100, 36, 0, -180), BLUE, .45)
    s.body(oval(120, 86, 100, 36), None)
    s.ink(oval(120, 89, 84, 26), 1.3)
    s.wash(curve((42, 92), (60, 74), (100, 64), (76, 78), (62, 96), (42, 92)), BLUE, .4, (0, 0))
    s.ink(curve((150, 108), (174, 103), (190, 95)), 1.1, opacity=.5)


def vandglas(s):
    def tumbler(x, y, w, h):
        s.body(line((x, y), (x + 2, y + h)) + oval(x + w / 2, y + h, w / 2 - 2, 3, 180, 0) + line((x + w - 2, y + h), (x + w, y), (x, y)), BLUE, .3, 1.6)
        s.wash(line((x + 2, y + h * .45), (x + w - 2, y + h * .45), (x + w - 3, y + h), (x + 3, y + h), (x + 2, y + h * .45)), BLUE, .6, (0, 1))
        s.body(oval(x + w / 2, y, w / 2, 4), None, w=1.5)
        s.ink(line((x + 6, y + 10), (x + 7, y + h - 8)), .9, opacity=.6)
    s.shadow(120, 148, 100, 7)
    for i in range(4):
        tumbler(26 + i * 48, 38, 38, 64)
    for i in range(4):
        tumbler(16 + i * 52, 98, 40, 46)


def morter(s):
    s.shadow(118, 160, 62)
    s.place(28, 150, 60)
    s.body(line((143, 4), (145, 92), (157, 92), (155, 4)) + curve((155, 4), (149, -4), (143, 4)), INK, .55)
    s.place()
    half = curve((58, 72), (62, 112), (84, 142), (90, 148)) + curve((90, 148), (84, 156), (80, 160))
    front = half + line((80, 160), (156, 160)) + [(236 - x, y) for x, y in reversed(half)] + oval(118, 72, 60, 15, 0, 180)
    s.body(front, INK, .55)
    s.ink(oval(118, 72, 60, 15, 175, 365))
    s.ink(oval(118, 74, 52, 11, 0, 180), 1.1, opacity=.6)
    for x, y in ((80, 104), (94, 120), (110, 108), (128, 124), (146, 104), (104, 136), (138, 138), (88, 94), (124, 98)):
        s.dots((x, y), r=1.2, color=PAPER)


def karaffel(s):
    s.shadow(120, 162, 72, 7)
    half = curve((104, 14), (111, 32), (110, 66), (98, 92), (62, 122), (52, 144), (66, 160))
    s._path(mirror(half, 120), PAPER)
    s.wash(mirror(curve((56, 130), (52, 144), (66, 160)), 120), RED, .75, (1, 0))
    s.ink(half)
    s.ink([(240 - x, y) for x, y in half])
    s.ink(oval(120, 160, 54, 4, 180, 0), 1.6)
    s.ink(oval(120, 14, 16, 4), 1.6)
    s.ink(oval(120, 130, 64, 6), 1.3)
    s.ink(curve((104, 96), (82, 112), (72, 122)), 1.1, opacity=.6)


def _ribs(s, cx, cy, rx1, ry1, rx2, ry2, n, a0=0, a1=360):
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + .5) / n)
        s.ink([(cx + rx1 * math.cos(a), cy + ry1 * math.sin(a)), (cx + (rx1 + rx2) / 2 * math.cos(a + .02), cy + (ry1 + ry2) / 2 * math.sin(a + .02)),
               (cx + rx2 * math.cos(a), cy + ry2 * math.sin(a))], 1.1, shake=.3, opacity=.75)


def flad_tallerken(s):
    s.wash(oval(120, 92, 80, 80), BLUE, .5, (4, 5))
    s.body(oval(120, 90, 80, 80), None)
    s.wash(oval(120, 90, 50, 50), BLUE, .28)
    _ribs(s, 120, 90, 56, 56, 77, 77, 44)
    s.ink(oval(120, 90, 52, 52), 1.5)


def dyb_tallerken(s):
    s.shadow(120, 138, 70, 8)
    s.body(curve((24, 78), (46, 112), (84, 134), (120, 137), (156, 134), (194, 112), (216, 78)) + oval(120, 78, 96, 36, 0, -180), BLUE, .4)
    for i in range(1, 14):
        k = math.cos(math.pi * i / 14)
        s.ink(curve((120 - 92 * k, 78 + 38 * math.sqrt(1 - k * k)), (120 - 66 * k, 104 + 22 * math.sqrt(1 - k * k)), (120 - 42 * k, 122 + 13 * math.sqrt(1 - k * k))), 1, shake=.3, opacity=.65)
    s.body(oval(120, 78, 96, 36), None)
    _ribs(s, 120, 78, 72, 25, 93, 34, 40)
    s.wash(oval(120, 82, 64, 20), BLUE, .5)
    s.ink(oval(120, 79, 69, 23), 1.5)


def roereskaale(s):
    s.shadow(120, 160, 58)
    for cy, r, d, c in ((54, 44, 40, .4), (76, 58, 50, .5), (100, 74, 58, .65)):
        # handle to the right, spout to the left
        s.body(curve((120 + r - 6, cy - 6), (120 + r + 22, cy - 8), (120 + r + 26, cy + 2), (120 + r + 4, cy + 10)), BLUSH, .9)
        half = curve((120 - r, cy), (120 - r * .9, cy + d * .6), (120 - r * .55, cy + d))
        s.body(half + [(240 - x, y) for x, y in reversed(half)] + oval(120, cy, r, r * .2, 0, -180), PURPLE, c * .6)
        s.body(oval(120, cy, r, r * .2), None)
        s.wash(oval(120, cy + 1, r * .86, r * .13), PURPLE, .3, (0, 0))
        s.ink(curve((120 - r + 4, cy - 5), (120 - r - 12, cy - 4), (120 - r + 1, cy + 8)), 1.7)
    s.ink(curve((62, 118), (72, 140), (82, 152)), 1.1, PAPER)


def kagefad(s):
    s.shadow(120, 166, 46)
    s.body(line((112, 102), (128, 102)) + curve((128, 102), (127, 136), (156, 160)) + oval(120, 161, 36, 5, 0, 180) + curve((84, 160), (113, 136), (112, 102)), BLUSH, .8)
    s.body(line((32, 90), (36, 98)) + oval(120, 98, 84, 13, 180, 0) + line((204, 98), (208, 90)) + oval(120, 90, 88, 14, 0, -180), BLUSH, .8)
    s.body(oval(120, 90, 88, 14), None)
    s.body(line((68, 46), (68, 86)) + oval(120, 86, 52, 9, 180, 0) + line((172, 86), (172, 46)) + oval(120, 46, 52, 9, 0, -180), BLUSH, 1)
    s.wash(line((68, 62), (172, 62), (172, 72), (68, 72), (68, 62)), RED, .5, (0, 3))
    s.ink(oval(120, 60, 52, 9, 180, 0), 1.1, opacity=.7)
    s.ink(oval(120, 71, 52, 9, 180, 0), 1.1, opacity=.7)
    s.body(oval(120, 46, 52, 9), None)
    for x, y in ((96, 42), (142, 42), (119, 38), (119, 49)):
        s.body(curve((x - 6, y - 6), (x, y - 9), (x + 6, y - 6), (x, y + 6), (x - 6, y - 6)), RED, .85, 1.4)


def kvaerne(s):
    s.shadow(120, 162, 66)
    for x, top, tone in ((78, 34, .9), (150, 18, .9)):
        h = 160 - top
        s.body(line((x - 21, top + 40), (x - 24, 158)) + oval(x, 158, 24, 4, 180, 0) + line((x + 24, 158), (x + 21, top + 40), (x - 21, top + 40)), BLUSH, 1)
        s.body(curve((x - 21, top + 38), (x - 20, top + 12), (x, top), (x + 20, top + 12), (x + 21, top + 38)) + line((x + 21, top + 38), (x - 21, top + 38)), BLUSH, 1)
        s.wash(line((x + 8, top + 42), (x + 20, top + 42), (x + 22, 156), (x + 8, 156), (x + 8, top + 42)), RED, .16)
        for dx in (-12, -2, 9):
            s.ink(curve((x + dx, top + 48), (x + dx + 3, top + 40 + h * .35), (x + dx - 2, 150)), .9, opacity=.5)
    s.dots((78, 46), r=2)
    s.dots((146, 30), (154, 30), (150, 36), r=1.6)


def rivejern(s):
    # two hinged plates standing like a small tent
    s.shadow(122, 162, 66)
    s.body(line((128, 34), (188, 150), (168, 162), (112, 46), (128, 34)), BLUE, .85)
    s.place(9, 100, 90)
    s.body(line((70, 22), (126, 22), (126, 162), (70, 162), (70, 22)), BLUE, .45)
    s.ink(line((76, 42), (120, 42)), 1.2)
    for row in range(8):
        for col in range(4):
            x, y = 80 + col * 11 + (row % 2) * 4, 54 + row * 12
            s.ink(oval(x, y, 3, 2.2, 160, 380), 1.4, shake=.2)
    s.body(line((66, 16), (130, 16), (130, 28), (66, 28), (66, 16)), INK, .75)


def redskabssaet(s):
    # whisk, tweezers, spoon, palette knife
    x = 46
    for r in (17, 9):
        s.ink(curve((x - 2, 84), (x - r, 48), (x - r * .7, 22), (x, 14), (x + r * .7, 22), (x + r, 48), (x + 2, 84)), 1.4)
    s.ink(line((x, 14), (x, 84)), 1.2)
    s.body(line((x - 4, 82), (x + 4, 82), (x + 5, 164)) + oval(x, 164, 5, 4, 0, 180) + line((x - 5, 164), (x - 4, 82)), BLUE, .7)
    tweezers(s, 98, 18, 148)
    s.body(oval(148, 38, 16, 25, -90, 270), BLUE, .6)
    s.ink(oval(148, 40, 10, 17, 110, 250), 1, opacity=.6)
    s.body(line((145, 62), (151, 62), (153, 164)) + oval(148, 164, 5, 4, 0, 180) + line((143, 164), (145, 62)), BLUE, .7)
    s.body(curve((188, 90), (187, 40), (188, 20), (196, 12), (204, 20), (205, 40), (204, 90)) + line((204, 90), (188, 90)), BLUE, .45)
    s.body(line((192, 90), (200, 90), (201, 164)) + oval(196, 164, 5, 4, 0, 180) + line((191, 164), (192, 90)), INK, .75)


def sukkerskaal(s):
    s.shadow(120, 160, 52)
    half = curve((66, 78), (62, 104), (74, 136), (94, 150))
    s.body(half + oval(120, 152, 26, 5, 180, 0) + [(240 - x, y) for x, y in reversed(half)] + oval(120, 78, 54, 9, 0, 180), BLUE, .4)
    stripes(s, curve((66, 86), (62, 106), (74, 136), (94, 150)), 120, 15)
    lid = curve((60, 76), (72, 54), (100, 42), (120, 40), (140, 42), (168, 54), (180, 76))
    s.body(lid + oval(120, 76, 60, 10, 0, 180), BLUE, .3)
    stripes(s, curve((66, 78), (80, 58), (110, 43)), 120, 15)
    s.body(curve((114, 41), (112, 34), (106, 26), (120, 16), (134, 26), (128, 34), (126, 41)), BLUE, .6)


def stempelkande(s):
    s.shadow(114, 164, 56)
    s.ink(line((112, 6), (112, 34)), 2.4)
    s.body(oval(112, 9, 8, 6), INK, .8)
    s.body(curve((154, 62), (188, 58), (192, 100), (184, 138), (154, 142)) + curve((154, 130), (174, 126), (178, 100), (174, 74), (154, 76)) + line((154, 76), (154, 62)), INK, .8)
    s.body(line((70, 48), (70, 158)) + oval(112, 158, 42, 6, 180, 0) + line((154, 158), (154, 48), (70, 48)), INK, .75)
    s.body(line((56, 46), (66, 34), (156, 34), (156, 50), (68, 50), (56, 46)), INK, .75)
    s.body(oval(112, 34, 44, 7), INK, .5)
    s.ink(line((112, 14), (112, 34)), 2.4)
    s.ink(line((82, 66), (82, 146)), 1.6, PAPER)
    for x, y in ((40, 24), (30, 40)):
        s.ink(curve((x, y), (x - 6, y - 8), (x + 2, y - 16), (x - 3, y - 24)), 1.2, opacity=.5)


def gryde(s):
    s.shadow(120, 160, 76)
    for m in (1, -1):
        s.body([(120 + m * (x - 120), y) for x, y in curve((192, 84), (214, 82), (218, 94), (192, 100))], BLUE, .8)
    s.body(line((48, 72), (50, 146)) + curve((50, 146), (56, 156), (120, 160), (184, 156), (190, 146)) + line((190, 146), (192, 72), (48, 72)), BLUE, .75)
    s.body(oval(120, 70, 75, 9, 0, 180) + curve((45, 70), (70, 48), (120, 42), (170, 48), (195, 70)), BLUE, .4)
    s.body(line((108, 42), (110, 32), (130, 32), (132, 42)), BLUE, .8)
    s.body(oval(120, 29, 17, 5), INK, .75)
    s.ink(line((64, 92), (65, 142)), 1.1, opacity=.6)
    s.ink(line((71, 92), (72, 136)), 1.1, opacity=.6)


def skaerebraet(s):
    s.shadow(122, 152, 90)
    a, b, c, d = (28, 90), (150, 122), (214, 72), (98, 46)
    s.body(line(a, b, c, d, a), BLUSH, .6)

    def at(u, v):
        return tuple((a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v for k in (0, 1))
    nu, nv = 7, 5
    for i in range(nu):
        for j in range(nv):
            if (i + j) % 2:
                s.wash(line(at(i / nu, j / nv), at((i + 1) / nu, j / nv), at((i + 1) / nu, (j + 1) / nv), at(i / nu, (j + 1) / nv), at(i / nu, j / nv)), INK, .38, (0, 0))
    for i in range(1, nu):
        s.ink(line(at(i / nu, 0), at(i / nu, 1)), .9, opacity=.7)
    for j in range(1, nv):
        s.ink(line(at(0, j / nv), at(1, j / nv)), .9, opacity=.7)
    s.body(line(a, b, (150, 146), (28, 114), a), BLUSH, 1)
    s.body(line(b, c, (214, 96), (150, 146), b), BLUSH, 1)
    s.wash(line(b, c, (214, 96), (150, 146), b), INK, .22)
    for i in range(1, nu):
        x, y = at(i / nu, 0)
        s.ink(line((x, y), (x, y + 24)), .9, opacity=.7)
    for j in range(1, nv):
        x, y = at(1, j / nv)
        s.ink(line((x, y), (x, y + 24)), .9, opacity=.7)


def bestik(s):
    fork(s, 52, 16, 148, INK)
    table_knife(s, 98, 14, 150, INK)
    spoon(s, 144, 16, 148, INK, 12, 19)
    spoon(s, 188, 50, 114, INK, 9, 14)


def paellapande(s):
    s.shadow(120, 140, 88, 8)
    for m in (1, -1):
        s.body([(120 + m * (x - 120), y) for x, y in curve((208, 72), (232, 70), (234, 90), (206, 92)) + curve((206, 86), (224, 84), (224, 76), (208, 78))], BLUE, .9)
    s.body(curve((20, 82), (30, 108), (64, 134), (120, 138), (176, 134), (210, 108), (220, 82)) + oval(120, 82, 100, 38, 0, -180), BLUE, .75)
    s.body(oval(120, 82, 100, 38), BLUE, .3)
    s.wash(oval(120, 88, 84, 27), RED, .3, (0, 0))
    s.ink(oval(120, 87, 86, 29), 1.4)
    for x, y, t in ((86, 80, -20), (150, 78, 30), (118, 102, 10)):
        s.ink(curve((x - 12, y + 4), (x - 6, y - 7), (x + 6, y - 6), (x + 10, y + 4), (x + 3, y + 5)), 2.4, RED)
    for x, y in ((112, 74), (66, 92), (134, 92), (172, 92), (92, 98), (152, 102), (126, 68), (180, 80)):
        s.ink(oval(x, y, 2.6, 2), 1.1, shake=.2)


def lysestager(s):
    s.shadow(120, 164, 90, 7)
    # three holders, each three cups on three curved legs
    for cx, y in ((50, 128), (190, 128), (120, 122)):
        for lx in (-19, 19, 0):
            foot = 162 if lx else 167
            s.ink(curve((cx + lx * .4, y + 6), (cx + lx * .95, y + 14), (cx + lx * 1.1, foot)), 3.4)
        for lx, tall in ((-19, 62), (19, 76), (0, 54)):
            t = y + (0 if lx else 7)
            s.body(box(cx + lx - 5, t - tall, 10, tall - 4), BLUSH, .5, 1.5)
            s.ink(line((cx + lx, t - tall), (cx + lx, t - tall - 5)), 1.2, shake=.1)
            s.body(curve((cx + lx, t - tall - 21), (cx + lx + 5, t - tall - 9), (cx + lx, t - tall - 4), (cx + lx - 5, t - tall - 9), (cx + lx, t - tall - 21)), RED, .75, 1.3)
            s.body(oval(cx + lx, t, 11, 10), RED, .4, 1.7)


def stoebejernsgryde(s):
    s.shadow(120, 162, 76)
    for m in (1, -1):
        s.body([(120 + m * (x - 120), y) for x, y in curve((190, 82), (212, 78), (216, 94), (190, 102)) + curve((190, 95), (204, 90), (204, 85), (190, 88))], RED, .85)
    s.body(line((48, 76), (50, 122)) + curve((50, 122), (60, 150), (86, 160), (120, 161), (154, 160), (180, 150), (190, 122)) + line((190, 122), (192, 76), (48, 76)), RED, .82)
    s.body(oval(120, 74, 76, 9, 0, 180) + curve((44, 74), (62, 54), (120, 42), (178, 54), (196, 74)), RED, .7)
    s.body(line((112, 43), (112, 35), (128, 35), (128, 43)), INK, .7, 1.5)
    s.body(oval(120, 30, 14, 6), INK, .75)
    s.ink(curve((64, 94), (64, 122), (74, 142)), 2, PAPER)
    s.ink(curve((76, 60), (96, 54), (110, 52)), 1.8, PAPER)


def steakbestik(s):
    # four pairs
    for i in range(4):
        x = 30 + i * 52
        fork(s, x, 20, 140, INK, 7, 3)
        top, mid = 18, 92
        s.body(curve((x + 28, top), (x + 17, top + 22), (x + 16, mid - 12), (x + 20, mid)) + line((x + 20, mid), (x + 27, mid), (x + 28, top)), BLUE, .6, 1.6)
        handle(s, x + 23.5, mid, 160, INK)


DRAWINGS = [knivsaet, udbenerkniv, broedkniv, knivmagnet, slibesten, vinglas, champagneglas, madpincet, serveringske,
            ovalt_fad, vandglas, morter, karaffel, flad_tallerken, dyb_tallerken, roereskaale, kagefad, kvaerne, rivejern,
            redskabssaet, sukkerskaal, stempelkande, gryde, skaerebraet, bestik, paellapande, lysestager, stoebejernsgryde,
            steakbestik]

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    for draw in DRAWINGS:
        name = draw.__name__.replace('_', '-')
        sheet = Sheet(name)
        draw(sheet)
        (OUT / f'{name}.svg').write_text(sheet.svg(), encoding='utf-8')
    print(f'Drew {len(DRAWINGS)} wishes.')
