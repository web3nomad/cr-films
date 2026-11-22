"""ElevenLabs 配音：每句一个 mp3，已有的不重新生成（省额度）。改自 Nina 06-gea-community-talk/scripts/tts.py。

用法：在 08-gea-builder-eval/ 下，用仓库里带依赖的 Python（01-echo/.venv/bin/python）：
    python scripts/tts.py --dry          # 只算这次要配多少句、多少字，不花额度
    python scripts/tts.py                # 配音
    python scripts/tts.py --only 12,13   # 只配这几句（删掉对应 mp3 再跑 = 重配）
key 读仓库根目录 .env 的 ELEVENLABS_API_KEY。输出 audio/NNN.mp3 + audio/NNN.json（参数和字数）。
这把 key 没有查用量的权限，所以按本地 json 累计字数，超过 CAP 就停。
"""
import json, sys, urllib.request
from lines import HERE, ROOT, LINES

OUT = HERE / "audio"
KEY = next(l.split("=", 1)[1].strip().strip('"') for l in (ROOT / ".env").read_text().splitlines()
           if l.startswith("ELEVENLABS_API_KEY="))

VOICE = "Xb7hH8MSUJpSbSDYk0k2"   # Alice - Clear, Engaging Educator，和 Nina 06 同一个声音
MODEL = "eleven_multilingual_v2"
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.1}
CAP = 15000  # 这一条最多用这么多字


def say(n, text):
    body = json.dumps({"text": text, "model_id": MODEL, "voice_settings": SETTINGS}).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    (OUT / f"{n:03d}.mp3").write_bytes(urllib.request.urlopen(req).read())
    (OUT / f"{n:03d}.json").write_text(json.dumps(
        {"voice": VOICE, "model": MODEL, "settings": SETTINGS, "text": text, "chars": len(text)},
        ensure_ascii=False, indent=1))


def main():
    OUT.mkdir(exist_ok=True)
    only = None
    if "--only" in sys.argv:
        only = {int(x) for x in sys.argv[sys.argv.index("--only") + 1].split(",")}
    todo = [(n, t) for n, _, t in LINES if (only is None or n in only) and not (OUT / f"{n:03d}.mp3").exists()]
    done = sum(json.loads(p.read_text())["chars"] for p in OUT.glob("*.json"))
    need = sum(len(t) for _, t in todo)
    print(f"已配 {done} 字；这次 {len(todo)} 句 {need} 字；合计 {done + need} / {CAP}")
    if done + need > CAP:
        sys.exit("会超过上限，停下")
    if "--dry" in sys.argv:
        return
    for n, t in todo:
        say(n, t)
        print("ok", n, len(t), flush=True)


if __name__ == "__main__":
    main()
