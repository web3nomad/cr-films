"""第八版分镜拼板：按故事顺序 2 列排开，左上角标镜头号。
用法：03-ghost-mv/.venv/bin/python scripts/shots-sheet.py <输出.jpg> 01 02 04b ...   （读 shots/<号>-0.png）"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import os
here = Path(__file__).resolve().parents[1] / os.environ.get("SHOTS", "shots")   # 第九版：SHOTS=shots9
out, shots = sys.argv[1], sys.argv[2:]
W, H, G, C = 960, 540, 10, 2
rows = (len(shots) + C - 1) // C
sheet = Image.new("RGB", (C * W + (C + 1) * G, rows * H + (rows + 1) * G), (24, 24, 24))
font = ImageFont.load_default(size=40)
for i, s in enumerate(shots):
    x, y = G + (i % C) * (W + G), G + (i // C) * (H + G)
    sheet.paste(Image.open(here / f"{s}-0.png").convert("RGB").resize((W, H)), (x, y))
    d = ImageDraw.Draw(sheet)
    d.rectangle((x, y, x + 70, y + 54), fill=(0, 0, 0))
    d.text((x + 12, y + 6), s[:2], fill=(255, 214, 0), font=font)
sheet.save(out, quality=90)
