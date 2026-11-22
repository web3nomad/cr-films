"""08 GEA Agent Builder 101 讲解课：讲稿截图 + ElevenLabs 配音 + 字幕。改自 Nina 06-gea-community-talk/scripts/build.py。

用法：在 08-gea-builder-eval/ 下，用 01-echo/.venv/bin/python
    python scripts/build.py                     # 出片 → final/gea-agent-builder-101.mp4
    python scripts/build.py --only 3,4          # 只出这几个镜头 → final/preview.mp4
    python scripts/build.py --placeholder ...   # 没配音时用 macOS 系统语音占位，看版式和节奏，不花额度

画面：讲稿那一页（src/slides/NN.png）放在浅底上的框里；问答卡在同一个框里画成白卡。
下方字幕带：左边小字标章节，正中是字幕。一个镜头的几句配音首尾相接，每句后留 GAP 秒。
配色同 Nina 05/06：浅底 #F5F5F4、黑字，atypica 绿 #18FF19 只做色块和短线，绿色文字用 #007C00。
"""
import os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
from lines import HERE, SHOTS, LINES, chapter

PLACEHOLDER = "--placeholder" in sys.argv
AUD = HERE / "audio"
WORK = HERE / "work"
FINAL = HERE / "final"

W, H, FPS = 1920, 1080, 25
BG, TEXT, DIM, SUB, BORDER = "#F5F5F4", "#0A0A0A", "#6B6B6B", "#404040", "#E5E5E5"
GREEN, GREEN_TEXT = "#18FF19", "#007C00"
PF = "/System/Library/AssetsV2/com_apple_MobileAsset_Font8/86ba2c91f017a3749571a82f2c6d890ac7ffb2fb.asset/AssetData/PingFang.ttc"
MONO = "/System/Library/Fonts/Menlo.ttc"
def zh(size, w="m"): return ImageFont.truetype(PF, size, index={"r": 3, "m": 7, "b": 11}[w])
def mono(size): return ImageFont.truetype(MONO, size)

VH = 860
VW = VH * 16 // 9 // 2 * 2       # 讲稿是 16:9
VX, VY = (W - VW) // 2, 22
BAND_Y = VY + VH + 22
GAP = 0.35                       # 每句后留的空

ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS),
       "-c:a", "aac", "-ar", "44100", "-ac", "2", "-b:a", "160k"]


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.stderr.write(" ".join(map(str, cmd))[:400] + "\n" + r.stderr[-2500:]); sys.exit(1)
    return r.stdout


def dur(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]).strip())


# ---- 字幕切分（同 Nina 06） ----
def width(s):
    return sum(0.55 if ord(c) < 128 else 1 for c in s)

def chunks(text, maxw=26):
    parts = re.findall(r"[^，。；：？！、]+[，。；：？！、]?", text)
    out, cur = [], ""
    for p in parts:
        if cur and width(cur + p) > maxw:
            out.append(cur); cur = p
        else:
            cur += p
    if cur: out.append(cur)
    res = []
    for c in out:
        while width(c) > maxw + 6:
            # 太长：在 maxw 以内最后一个空格或书名号前断，找不到才硬切
            k, wsum = 0, 0
            while wsum < maxw: wsum += 0.55 if ord(c[k]) < 128 else 1; k += 1
            cut = c.rfind("《", 0, k)
            if cut <= k // 2:
                cut = c.rfind(" ", 0, k)
            k = cut if cut > k // 2 else k
            res.append(c[:k].strip()); c = c[k:].strip()
        res.append(c)
    return [c.rstrip("，。；：、") for c in res if c.strip()]


def wrap(d, text, font, maxw):
    """按像素宽度折行（问答卡的要点用）：中文逐字，英文和数字整词不拆。"""
    out, cur = [], ""
    for tok in re.findall(r"[（(《“]?[A-Za-z0-9_\-./$@]+|[（(《“]?.", text):
        if cur and d.textlength(cur + tok, font=font) > maxw:
            out.append(cur.rstrip()); cur = tok.lstrip()
        else:
            cur += tok
    return out + [cur]


# ---- 画面 ----
def base_png(path, k):
    s = SHOTS[k]
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([VX - 2, VY - 2, VX + VW + 1, VY + VH + 1], radius=6, outline=BORDER, width=2, fill="#FFFFFF")
    if "slide" in s:
        sl = Image.open(HERE / "src" / "slides" / f"{s['slide']:02d}.png").convert("RGB").resize((VW, VH), Image.LANCZOS)
        im.paste(sl, (VX, VY))
    else:
        c = s["card"]
        x, y, maxw = VX + 110, VY + 120, VW - 220
        d.text((x, y), c["kicker"], font=zh(30, "m"), fill=GREEN_TEXT)
        d.rounded_rectangle([x, y + 52, x + 80, y + 58], radius=3, fill=GREEN)
        y += 90
        for ln in wrap(d, c["title"], zh(64, "b"), maxw):
            d.text((x, y), ln, font=zh(64, "b"), fill=TEXT); y += 88
        y += 30
        f = zh(34, "r")
        for p in c["points"]:
            d.ellipse([x, y + 15, x + 12, y + 27], fill=GREEN)
            for j, ln in enumerate(wrap(d, p, f, maxw - 34)):
                d.text((x + 34, y), ln, font=f, fill=SUB); y += 50
            y += 14
    num, name = chapter(k)
    d.rounded_rectangle([72, BAND_Y + 22, 78, BAND_Y + 52], radius=3, fill=GREEN)
    if num:
        d.text((92, BAND_Y + 18), num, font=mono(24), fill=GREEN_TEXT)
    d.text((134 if num else 92, BAND_Y + 15), name, font=zh(24, "m"), fill=DIM)
    im.save(path)


def sub_png(path, text):
    f = zh(40, "m")
    im = Image.new("RGBA", (W, 80), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    tw = d.textlength(text, font=f)
    d.text((max((W - tw) / 2, 420), 10), text, font=f, fill=TEXT)
    im.save(path)


# ---- 配音 ----
def audio(n, text):
    """第 n 句的配音；--placeholder 时没有 ElevenLabs 配音就用系统语音占位。"""
    mp3 = AUD / f"{n:03d}.mp3"
    if mp3.exists() or not PLACEHOLDER:
        return mp3
    ph = WORK / "placeholder" / f"{n:03d}.aiff"
    if not ph.exists():
        ph.parent.mkdir(parents=True, exist_ok=True)
        run(["say", "-v", "Flo", "-r", "260", "-o", str(ph), text])
    return ph


# ---- 一个镜头 ----
def segment(k, out):
    lines = [(n, t) for n, kk, t in LINES if kk == k]
    files = [audio(n, t) for n, t in lines]
    missing = [str(f) for f in files if not f.exists()]
    if missing:
        sys.exit(f"缺配音：{missing[0]} 等 {len(missing)} 句。先跑 tts.py，或加 --placeholder")
    ds = [dur(f) for f in files]
    D = sum(ds) + GAP * len(ds)
    base = WORK / f"base_{k:03d}.png"; base_png(base, k)
    spans, t = [], 0.0
    for (n, text), d in zip(lines, ds):
        cs = chunks(text)
        tot = sum(width(c) for c in cs)
        t0 = t
        for j, c in enumerate(cs):
            png = WORK / f"sub_{n:03d}_{j}.png"; sub_png(png, c)
            t1 = t0 + d * width(c) / tot
            spans.append((png, t0, t1 + (GAP if j == len(cs) - 1 else 0)))
            t0 = t1
        t += d + GAP
    inputs = ["-loop", "1", "-t", f"{D:.3f}", "-i", str(base)]
    for f in files:
        inputs += ["-i", str(f)]
    for png, _, _ in spans:
        inputs += ["-loop", "1", "-t", f"{D:.3f}", "-i", str(png)]
    na = len(files)
    fc = [f"[{1 + i}:a]aresample=44100,apad=whole_dur={d + GAP:.3f}[a{i}]" for i, d in enumerate(ds)]
    fc.append("".join(f"[a{i}]" for i in range(na)) + f"concat=n={na}:v=0:a=1[ao]")
    last = "[0:v]"
    for j, (_, s, e) in enumerate(spans):
        fc.append(f"{last}[{1 + na + j}:v]overlay=0:{BAND_Y + 44}:enable='between(t,{s:.3f},{e:.3f})'[s{j}]")
        last = f"[s{j}]"
    fc.append(f"{last}fade=in:st=0:d=0.15:color=0xF5F5F4,fade=out:st={D - 0.15:.3f}:d=0.15:color=0xF5F5F4[o]")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(fc),
         "-map", "[o]", "-map", "[ao]", "-t", f"{D:.3f}", *ENC, str(out)])
    return D


def main():
    WORK.mkdir(exist_ok=True); FINAL.mkdir(exist_ok=True)
    only = None
    if "--only" in sys.argv:
        only = {int(x) for x in sys.argv[sys.argv.index("--only") + 1].split(",")}
    parts, total = [], 0.0
    for k in range(len(SHOTS)):
        if only is not None and k not in only:
            continue
        out = WORK / f"seg_{k:03d}.mp4"
        total += segment(k, out)
        parts.append(out)
        print(f"ok {k:02d} {total / 60:5.1f}min", flush=True)
    lst = WORK / "list.txt"
    lst.write_text("".join(f"file '{p}'\n" for p in parts))
    name = "preview.mp4" if only is not None else ("placeholder.mp4" if PLACEHOLDER else "gea-agent-builder-101.mp4")
    out = FINAL / name
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", "-movflags", "+faststart", str(out)])
    print(out, f"{dur(out) / 60:.1f} min")


if __name__ == "__main__":
    main()
