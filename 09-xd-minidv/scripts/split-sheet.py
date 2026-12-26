"""把 img/<名字>-0.png 按白缝拆成 cells/01.png……（从左到右、从上到下）。切法照 characters/sheet.py。
用法：~/workspace/muse/cr-films/03-ghost-mv/.venv/bin/python scripts/split-sheet.py sheet-geek2"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "characters"))
from sheet import gutters
from PIL import Image

here = Path(__file__).resolve().parents[1]
im = Image.open(here / "img" / f"{sys.argv[1]}-0.png").convert("RGB")
g = im.convert("L"); px = g.load()
xs = gutters([min(px[x, y] for y in range(0, g.height, 4)) for x in range(g.width)])
ys = gutters([min(px[x, y] for x in range(0, g.width, 4)) for y in range(g.height)])
xb = [0] + [v for a, b in xs for v in (a, b)] + [g.width]
yb = [0] + [v for a, b in ys for v in (a, b)] + [g.height]
cells = here / "cells"; cells.mkdir(exist_ok=True)
for f in cells.glob("*.png"): f.unlink()
n = 0
for r in range(len(yb) // 2):
    for c in range(len(xb) // 2):
        n += 1
        im.crop((xb[2*c], yb[2*r], xb[2*c+1], yb[2*r+1])).save(cells / f"{n:02d}.png")
print(f"{len(yb)//2} x {len(xb)//2} = {n}")
