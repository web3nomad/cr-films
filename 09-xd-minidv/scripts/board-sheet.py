"""分镜对照图：每行左边原帖同一时刻（board/ref/NN.png），右边我们的分镜（board/NN<后缀>-0.png）。
用法：03-ghost-mv/.venv/bin/python scripts/board-sheet.py <输出.jpg> 01 02 ...   （镜头号可带后缀，如 03b）"""
import sys
from pathlib import Path
from PIL import Image
here = Path(__file__).resolve().parents[1] / "board"
out, shots = sys.argv[1], sys.argv[2:]
W, H, G = 640, 360, 8
sheet = Image.new("RGB", (W * 2 + G * 3, (H + G) * len(shots) + G), (30, 30, 30))
for i, s in enumerate(shots):
    y = G + i * (H + G)
    sheet.paste(Image.open(here / "ref" / f"{s[:2]}.png").convert("RGB").resize((W, H)), (G, y))
    sheet.paste(Image.open(here / f"{s}-0.png").convert("RGB").resize((W, H)), (W + G * 2, y))
sheet.save(out, quality=88)
