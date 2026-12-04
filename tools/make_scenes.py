#!/usr/bin/env python3
"""Pixel-art landscapes for the Code Editor site.

Concept: the landscape is drawn as terraced, indented bands — a hillside that
reads like an outline of nested code blocks. Every edge steps in whole pixels,
so it stays in the same vocabulary as the characters.
"""
import os

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "assets", "scenes")
os.makedirs(OUT, exist_ok=True)

CELL = 8  # one art pixel

SKY_TOP = "#8fd8fb"
SKY_BOT = "#c6ecfe"
CLOUD = "#ffffff"
CLOUD_SH = "#dff3fe"
SUN = "#f8c623"
SUN_HI = "#ffe680"

BANDS = [
    ("#cdeff7", 0.62),   # far haze
    ("#7ac70f", 0.70),   # lime ridge
    ("#1fb866", 0.78),   # green
    ("#17a05a", 0.86),   # deep green
    ("#0f8a4c", 1.00),   # foreground
]


def rects(rows, color, cell, ox=0, oy=0):
    out = []
    for y, row in enumerate(rows):
        x = 0
        n = len(row)
        row = row.ljust(n, ".")
        while x < n:
            if row[x] == ".":
                x += 1
                continue
            run = 0
            while x + run < n and row[x + run] == row[x]:
                run += 1
            out.append(
                f'<rect x="{ox + x*cell}" y="{oy + y*cell}" width="{run*cell}" height="{cell}" fill="{color}"/>'
            )
            x += run
    return "".join(out)


def terrace_band(w_cells, base_row, indent_seq, cell, color, seed_row=0):
    """A band whose left edge steps inward following the indent sequence."""
    rows = []
    for i in range(seed_row):
        rows.append("." * w_cells)
    for depth in indent_seq:
        pad = depth
        rows.append("." * pad + "X" * max(0, w_cells - pad))
    return rects(rows, color, cell)


def make_stage(name, w, h, cloud_rows):
    cell = CELL
    wc = w // cell
    hc = h // cell
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" shape-rendering="crispEdges" aria-hidden="true">',
        f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{SKY_TOP}"/><stop offset="1" stop-color="{SKY_BOT}"/>'
        f"</linearGradient></defs>",
        f'<rect width="{w}" height="{h}" fill="url(#sky)"/>',
    ]
    # sun
    sx, sy = int(wc * 0.80), int(hc * 0.12)
    parts.append(f'<rect x="{sx*cell}" y="{sy*cell}" width="{cell*6}" height="{cell*6}" fill="{SUN}"/>')
    parts.append(f'<rect x="{(sx+1)*cell}" y="{(sy+1)*cell}" width="{cell*2}" height="{cell*2}" fill="{SUN_HI}"/>')
    # clouds
    for cx, cy, cw in cloud_rows:
        parts.append(
            f'<rect x="{cx*cell}" y="{cy*cell}" width="{cw*cell}" height="{cell*2}" fill="{CLOUD}"/>'
            f'<rect x="{(cx+2)*cell}" y="{(cy-1)*cell}" width="{(cw-4)*cell}" height="{cell*2}" fill="{CLOUD}"/>'
            f'<rect x="{cx*cell}" y="{(cy+2)*cell}" width="{cw*cell}" height="{cell}" fill="{CLOUD_SH}"/>'
        )
    # terrace bands: each band starts lower, its left edge indents by whole pixels
    y = int(hc * 0.62)
    for idx, (color, pos) in enumerate(BANDS):
        bh = int(hc * 0.11)
        rows = []
        for i in range(bh):
            pad = idx * 3 + ((i // 5) % 3) * 5
            rows.append("." * pad + "X" * (wc - pad))
        parts.append(rects(rows, color, cell, 0, y * cell))
        y += bh
    parts.append(f'<rect x="0" y="{y*cell}" width="{w}" height="{h - y*cell}" fill="{BANDS[-1][0]}"/>')
    parts.append("</svg>")
    svg = "".join(parts)
    with open(os.path.join(OUT, name), "w") as f:
        f.write(svg)
    return svg

# ---- terrace divider: symmetric feather with scattered square steps
def make_terrace(name, w, h):
    cell = 8
    wc, hc = w // cell, h // cell
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" shape-rendering="crispEdges" aria-hidden="true">',
        f'<rect width="{w}" height="{h}" fill="{SKY_TOP}"/>',
    ]
    rows = []
    for i in range(hc):
        t = i / max(1, hc - 1)
        left = max(0, int((1 - t) * wc * 0.34))
        right = max(0, int((1 - t) * wc * 0.30))
        row = "." * left + "X" * (wc - left - right) + "." * right
        rows.append(row)
    parts.append(rects(rows, "#1fb866", cell))
    # a lime highlight one step in
    rows2 = []
    for i in range(hc):
        t = i / max(1, hc - 1)
        left = max(0, int((1 - t) * wc * 0.34)) + 3
        right = max(0, int((1 - t) * wc * 0.30)) + 3
        if i > hc * 0.35:
            rows2.append("." * left + "X" * max(0, wc - left - right) + "." * right)
        else:
            rows2.append("." * wc)
    parts.append(rects(rows2, "#7ac70f", cell))
    parts.append("</svg>")
    with open(os.path.join(OUT, name), "w") as f:
        f.write("".join(parts))


make_terrace("terrace.svg", 1440, 400)

# ---- stage used behind the live editor window
make_stage(
    "stage.svg", 1340, 860,
    [(6, 8, 16), (26, 15, 10), (48, 6, 13), (105, 19, 9), (128, 10, 14), (58, 25, 7)],
)

# ---- closing coast
def make_coast(name, w, h):
    cell = 8
    wc, hc = w // cell, h // cell
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" shape-rendering="crispEdges" aria-hidden="true">',
        f'<defs><linearGradient id="deep" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="#0b5ea8"/><stop offset="0.55" stop-color="#1273c4"/>'
        f'<stop offset="1" stop-color="#2f9fe0"/></linearGradient></defs>',
        f'<rect width="{w}" height="{h}" fill="url(#deep)"/>',
    ]
    # stars
    import random
    random.seed(7)
    for _ in range(46):
        x = random.randrange(0, wc) * cell
        y = random.randrange(0, int(hc * 0.42)) * cell
        s = cell if random.random() > 0.5 else cell * 2
        parts.append(f'<rect x="{x}" y="{y}" width="{s}" height="{cell}" fill="#ffffff" opacity="{random.choice([.35,.55,.85])}"/>')
    # moon
    mx, my = int(wc * 0.78) * cell, int(hc * 0.10) * cell
    parts.append(f'<rect x="{mx}" y="{my}" width="{cell*7}" height="{cell*7}" fill="#fff5bf"/>')
    # horizon waterline bands
    y0 = int(hc * 0.52)
    for i, (w_, op) in enumerate([(2, 0.30), (3, 0.22), (4, 0.16)]):
        parts.append(f'<rect x="0" y="{(y0+i*4)*cell}" width="{w}" height="{w_*cell}" fill="#ffffff" opacity="{op}"/>')
    # foam steps
    rows = []
    fstart = int(hc * 0.86)
    for i in range(hc - fstart):
        t = i / max(1, hc - fstart)
        pad = int(t * wc * 0.06)
        rows.append("." * wc)
    parts.append(rects(rows, "#ffffff", cell) if rows else "")
    for j, yy in enumerate(range(int(hc * 0.80), hc, 2)):
        pad = 2 + (j % 3) * 6
        parts.append(
            f'<rect x="{pad*cell}" y="{yy*cell}" width="{(wc-pad*2)*cell}" height="{cell//2}" fill="#ffffff" opacity="{0.10 + (j%3)*0.06}"/>'
        )
    # shore
    parts.append(f'<rect x="0" y="{int(hc*0.94)*cell}" width="{w}" height="{h - int(hc*0.94)*cell}" fill="#fff5bf"/>')
    parts.append("</svg>")
    with open(os.path.join(OUT, name), "w") as f:
        f.write("".join(parts))


make_coast("coast.svg", 1440, 900)

# ---- poster: sailboat-ish scene for the "who it's for" card
def make_poster(name, w, h):
    cell = 8
    wc, hc = w // cell, h // cell
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" shape-rendering="crispEdges" aria-hidden="true">',
        f'<defs><linearGradient id="psky" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="#29a9f2"/><stop offset="1" stop-color="#b9e8fe"/></linearGradient></defs>',
        f'<rect width="{w}" height="{h}" fill="url(#psky)"/>',
    ]
    for cx, cy, cw in [(4, 4, 14), (30, 8, 10), (52, 3, 12), (72, 10, 9)]:
        parts.append(
            f'<rect x="{cx*cell}" y="{cy*cell}" width="{cw*cell}" height="{cell*2}" fill="#ffffff"/>'
            f'<rect x="{(cx+2)*cell}" y="{(cy-1)*cell}" width="{(cw-4)*cell}" height="{cell*2}" fill="#ffffff"/>'
        )
    rows = []
    start = int(hc * 0.66)
    for i in range(hc):
        if i < start:
            rows.append("." * wc)
        else:
            pad = int((i - start) / max(1, hc - start) * 3)
            rows.append("." * pad + "X" * (wc - pad * 2) + "." * pad)
    parts.append(rects(rows, "#ffd9a3", cell))
    rows = []
    start = int(hc * 0.74)
    for i in range(hc):
        if i < start:
            rows.append("." * wc)
        else:
            rows.append("X" * wc)
    parts.append(rects(rows, "#1fb866", cell))
    parts.append("</svg>")
    with open(os.path.join(OUT, name), "w") as f:
        f.write("".join(parts))


make_poster("poster.svg", 1160, 900)

print("scenes:", sorted(os.listdir(OUT)))
