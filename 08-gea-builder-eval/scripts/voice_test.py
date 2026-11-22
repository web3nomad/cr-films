"""出几个候选声音的试听：同一段讲解词，每个声音一条 mp3，放 audio/voice-test/。只在本机。"""
import json, pathlib, urllib.request
from lines import HERE, ROOT

KEY = next(l.split("=", 1)[1].strip().strip('"') for l in (ROOT / ".env").read_text().splitlines()
           if l.startswith("ELEVENLABS_API_KEY="))
OUT = HERE / "audio" / "voice-test"
OUT.mkdir(parents=True, exist_ok=True)
TEXT = ("先看项目结构。一个 Agent 由几份很小的声明组成。agent.ts 注册模型、prompt 和能力；"
        "connectors 下面是 Exa 搜索和它的认证方式。还有一点：Benchmark 和代码放在一起，跟 Agent 一起交付。")
VOICES = {
    "1-evan-zhao": "MI36FIkp9wRP7cpWKPTl",    # 男，年轻，北京普通话，沉稳
    "2-liuping": "pTOe8BQRdydOEIgv0wFL",      # 男，年轻，北京普通话，清楚、专业
    "3-helen-sun": "Iqi0ix5WGtiSXX9VDZB4",    # 女，中年，标准普通话，讲解类
    "4-james-gao": "4VZIsMPtgggwNg7OXbPY",    # 男，中年，标准普通话，温和
}
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.05}
for name, vid in VOICES.items():
    body = json.dumps({"text": TEXT, "model_id": "eleven_multilingual_v2", "voice_settings": SETTINGS}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128",
                                 data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    (OUT / f"{name}.mp3").write_bytes(urllib.request.urlopen(req).read())
    print("ok", name)
print(len(TEXT), "字 ×", len(VOICES))
