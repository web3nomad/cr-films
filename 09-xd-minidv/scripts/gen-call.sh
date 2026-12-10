#!/usr/bin/env bash
# 09 第九版：室友在楼门口冲他背影喊的那一声。ElevenLabs 中文母语男声 Liu Ping（年轻、北京口音），eleven_v3。
# 要像随口一喊，不像播音。
#   bash scripts/gen-call.sh      在 09-xd-minidv/ 下跑，输出 sfx/call-<n>.mp3
# 过程：
#   1) 稳定度 0.25、"哎——！伞！伞没拿！"（multilingual_v2）：三条都念糊了，指定中文转写成"茅碗三妹娜"之类。
#   2) 稳定度 0.5、"哎！你伞没拿！"：multilingual_v2 两条仍糊，eleven_v3 的 call-4 单听念对了。
#   3) call-4 混进雨声后，转写三次都丢了"伞"字（"你想买哪""你咋没拿"）。台词改成"伞"出现两次：现在这版。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"; cd "$HERE"; mkdir -p sfx
K=$(grep -E '^ELEVENLABS_API_KEY=' "$HOME/workspace/muse/cr-films/.env" | cut -d= -f2- | tr -d '"')
VOICE=pTOe8BQRdydOEIgv0wFL   # Liu Ping
for n in 5 6 7; do
  curl -s -o "sfx/call-$n.mp3" -w "call-$n %{http_code}\n" "https://api.elevenlabs.io/v1/text-to-speech/$VOICE" \
    -H "xi-api-key: $K" -H "Content-Type: application/json" \
    -d '{"text":"欸！伞！你没拿伞！","model_id":"eleven_v3","voice_settings":{"stability":0.5,"similarity_boost":0.8,"style":0.3}}'
done
# 结果：call-5 单听和混进雨声后转写都是“欸，伞，你没拿伞”，成片用它；call-6、call-7 混音后变成“散”。
