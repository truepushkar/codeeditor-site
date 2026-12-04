#!/usr/bin/env python3
"""Pixel-art generator for the Code Editor site.
Dusk grammar: square-stepped silhouette, one flat fill, two tall eyes cut out.
"""
import os, sys

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "art")
os.makedirs(OUT, exist_ok=True)

PAL = {
    "green": "#1fb866",
    "blue": "#2f7bf2",
    "orange": "#ff7d1f",
    "yellow": "#f8c623",
    "pink": "#ff5c9d",
    "lilac": "#8d5cf0",
    "sky": "#04a2ed",
    "white": "#ffffff",
    "ink": "#131316",
    "wash": "#f5f5f3",
    "cream": "#fff5bf",
}

def sprite(name, rows, color, eye="#ffffff", px=1, pad=0):
    """Render rows of '.', 'X' (fill), 'O' (eye) as run-length SVG rects."""
    h = len(rows)
    w = max(len(r) for r in rows)
    rects = []
    for y, row in enumerate(rows):
        x = 0
        row = row.ljust(w, ".")
        while x < w:
            ch = row[x]
            if ch == ".":
                x += 1
                continue
            run = 0
            while x + run < w and row[x + run] == ch:
                run += 1
            fill = color if ch == "X" else eye
            rects.append(
                f'<rect x="{x*px}" y="{y*px}" width="{run*px}" height="{px}" fill="{fill}"/>'
            )
            x += run
    body = "".join(rects)
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w*px} {h*px}" '
        f'shape-rendering="crispEdges" role="img" aria-hidden="true">{body}</svg>'
    )
    path = os.path.join(OUT, f"{name}.svg")
    with open(path, "w") as f:
        f.write(svg)
    return path

# ---------------------------------------------------------------- characters
# "Caret" — squarish blob with two tall eyes, a stepped top like a text cursor.
CARET = [
    "..........",
    "....XX....",
    "..XXXXXX..",
    ".XXXXXXXX.",
    "XXXXXXXXXX",
    "XXXOXXOXXX",
    "XXXOXXOXXX",
    "XXXOXXOXXX",
    "XXXXXXXXXX",
    "XXXXXXXXXX",
    ".XXXXXXXX.",
    ".XX.XX.XX.",
    ".XX.XX.XX.",
    "..X..X..X.",
]
# "Bracket" — tall, narrow, arms out like { }
BRACKET = [
    "....XXXX..",
    "...XX.....",
    "..XX......",
    "..XX......",
    "..XX......",
    ".XXOXX....",
    ".XXOXX....",
    ".XXOXX....",
    "..XX......",
    "..XX......",
    "..XX......",
    "...XX.....",
    "....XXXX..",
]
# "Pip" — small round-ended sprite
PIP = [
    "..XXXX..",
    ".XXXXXX.",
    "XXXOOXXX",
    "XXXOOXXX",
    "XXXXXXXX",
    "XXXXXXXX",
    ".X.XX.X.",
    ".X.XX.X.",
]
# "Hop" — wider, low
HOP = [
    "...XXXXXX...",
    ".XXXXXXXXXX.",
    "XXXXOXXOXXXX",
    "XXXXOXXOXXXX",
    "XXXXXXXXXXXX",
    ".X.XX..XX.X.",
    ".X.XX..XX.X.",
]

sprite("caret", CARET, PAL["green"], px=8)
sprite("caret-blue", CARET, PAL["blue"], px=8)
sprite("caret-orange", CARET, PAL["orange"], px=8)
sprite("caret-yellow", CARET, PAL["yellow"], px=8)
sprite("caret-pink", CARET, PAL["pink"], px=8)
sprite("bracket", BRACKET, PAL["blue"], px=8)
sprite("bracket-lilac", BRACKET, PAL["lilac"], px=8)
sprite("pip", PIP, PAL["yellow"], px=8)
sprite("pip-pink", PIP, PAL["pink"], px=8)
sprite("hop", HOP, PAL["orange"], px=6)

# ---------------------------------------------------------------- objects
MUG = [
    "............",
    "..XXXXXXXX..",
    ".XX......XX.",
    "XX.XXXXXXXX.X",
    "XX.XXXXXXXX.X",
    "XX.XXXXXXXX.X",
    "XX.XXXXXXXX.X",
    ".XX......XX.X",
    "..XXXXXXXX..X",
    "...XXXXXX...",
    "............",
]
sprite("mug", MUG, PAL["pink"], px=6)

LAPTOP = [
    "..XXXXXXXXXXXXXXXX..",
    ".XX..XXXXXXXXXX..XX.",
    "XX...XXXXXXXXXX...XX",
    "XX...XXXXXXXXXX...XX",
    "XX...XXXXXXXXXX...XX",
    "XX...XXXXXXXXXX...XX",
    ".XX..XXXXXXXXXX..XX.",
    "..XXXXXXXXXXXXXXXX..",
    "XXXXXXXXXXXXXXXXXXXX",
    ".XXXXXXXXXXXXXXXXXX.",
]
sprite("laptop", LAPTOP, PAL["lilac"], px=7)

FOLDER = [
    "...XXXX..........",
    "..XXXXXX.........",
    ".XXXXXXXXXXXXXXX.",
    "XXXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXX",
    ".XXXXXXXXXXXXXXX.",
]
sprite("folder", FOLDER, PAL["blue"], px=8)

STAR = [
    "......XX......",
    "......XX......",
    ".....XXXX.....",
    "XXXXXXXXXXXXXX",
    ".XXXXXXXXXXXX.",
    "..XXXXXXXXXX..",
    "...XXXXXXXX...",
    "..XXXXXXXXXX..",
    ".XXXX....XXXX.",
    "XXX........XXX",
]
sprite("star", STAR, PAL["yellow"], px=8)

PHONE = [
    ".XXXXXXXXXX.",
    "XX........XX",
    "XX........XX",
    "XX........XX",
    "XX........XX",
    "XX........XX",
    "XX........XX",
    "XX........XX",
    "XX........XX",
    "XXXX....XXXX",
    ".XXXXXXXXXX.",
]
sprite("phone-sm", PHONE, PAL["green"], px=7)

print("sprites done:", len(os.listdir(OUT)))
