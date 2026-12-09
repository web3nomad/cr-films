#!/usr/bin/env bash
# 09 第八版的声音：MiniMax 配的声音里查出笑声和音乐，而且转写对短声音判断不稳，所以整片不用 MiniMax 的声音，
# 改用 ElevenLabs 音效生成（key 在仓库根 .env，不打印）出 3 条（屋里底噪、室外毛毛雨、插头声），assemble-v8.sh 只用这 3 条。
# rain 第一次写"Fine light drizzle ... distant hush"，出来几乎是静音（-75 dB），改成"steady gentle rain"。
#   bash scripts/gen-sfx.sh      在 09-xd-minidv/ 下跑，输出 sfx/<名字>.mp3
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"; cd "$HERE"; mkdir -p sfx
K=$(grep -E '^ELEVENLABS_API_KEY=' "$HOME/workspace/muse/cr-films/.env" | cut -d= -f2- | tr -d '"')
gen() {
  curl -s -o "sfx/$1.mp3" -w "$1 %{http_code}\n" https://api.elevenlabs.io/v1/sound-generation \
    -H "xi-api-key: $K" -H "Content-Type: application/json" \
    -d "{\"text\":\"$2\",\"duration_seconds\":$3,\"prompt_influence\":0.6}"
}
gen room "Quiet small room before dawn: steady low hum of old electronic machines, faint light rain tapping on a window glass. No voices, no music." 22
gen rain "Steady gentle rain falling outdoors at night, clear soft patter of raindrops on wet pavement and on an open umbrella overhead, continuous and even. No voices, no music." 22
gen plug "A heavy brass connector pushed into a metal socket with a firm click and twist, then a soft electrical hum rising and relay clicks. No voices." 4
