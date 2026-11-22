"""读讲解词 scripts/script.mjs（只在本机），给 tts.py 和 build.py 共用。

SHOTS：每个镜头一项，slide 是讲稿第几页，card 是现场问答卡；say 是这个镜头的几句话。
LINES：所有句子按顺序编号，(句号, 镜头号, 文字)；配音文件 audio/NNN.mp3 按句号命名。
"""
import json, pathlib, subprocess

HERE = pathlib.Path(__file__).resolve().parents[1]
ROOT = HERE.parent

SHOTS = json.loads(subprocess.run(
    ["node", "--input-type=module", "-e",
     f"import('{HERE / 'scripts' / 'script.mjs'}').then(m => console.log(JSON.stringify(m.SCRIPT)))"],
    capture_output=True, text=True, check=True).stdout)

LINES = [(n, k, t) for n, (k, t) in enumerate((k, t) for k, s in enumerate(SHOTS) for t in s["say"])]

# 讲稿第几页属于哪一章（字幕带左边的小字）
CHAPTERS = [(1, "", "GEA Agent Builder 101"), (3, "01", "Agent Builder"), (7, "02", "工程结构与交付标准"),
            (10, "03", "示例：桌面研究 Agent"), (35, "04", "Benchmark 的建立"), (46, "05", "生产交付"), (54, "", "回顾")]


def chapter(k):
    """镜头 k 的章节；问答卡跟前一页讲稿同一章。"""
    page = next(SHOTS[j]["slide"] for j in range(k, -1, -1) if "slide" in SHOTS[j])
    return [c for c in CHAPTERS if c[0] <= page][-1][1:]
