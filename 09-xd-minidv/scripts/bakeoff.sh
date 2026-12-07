#!/usr/bin/env bash
# 09 第六版：换模型对比。XD："实在不行你换换模型……MiniMax 试试看，不一定要用 Seedance"。
# 同一张首帧（img/base6-mirror，过肩照镜子）、同一段提示词、都是 10 秒，只换模型，比的就只是模型。
#   bash scripts/bakeoff.sh minimax|kling|wan|seedance      在 09-xd-minidv/ 下跑，输出 vid/bake-<模型>.mp4
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"
U=$(grep -oE '[0-9a-f-]{36}' "$HERE/refs.txt" | head -1)
FIRST="https://bmrlab-prod.s3.cn-north-1.amazonaws.com.cn/atypica/public/cr-film-refs/$U/v6-mirror.png"

PROMPT='One continuous handheld shot, no cuts, filmed by a friend standing right behind him with an early-2000s consumer \
camcorder, on-camera light, natural colours, gentle handheld sway. Slow, quiet, real. \
The slim young man in the grey hoodie wears a big rigid orange paper box head with a grey stepped pixel top. The box is \
worn like a helmet: it stays level on his shoulders, keeps its sharp straight edges, always faces where his chest faces, \
and his hands never touch it. \
He finishes zipping up the hoodie while looking at himself in the mirror, straightens the lanyard badge on his chest, \
glances at his black digital watch, then turns away from the mirror toward the wooden door, picks up the folded black \
umbrella leaning by the door and reaches for the door handle. The camera stays close behind his shoulder the whole time. \
Sound: light rain on the window, the zip, his footsteps on the wooden floor. No music, no speech.'

case "${1:?minimax|kling|wan|seedance}" in
minimax)  ARGS=(--model minimax-h3-image-to-video --duration 10) ;;
kling)    ARGS=(--model kling-v3-turbo-image-to-video --duration 10) ;;
wan)      ARGS=(--model wan2.7-image-to-video --duration 10) ;;
seedance) ARGS=(--model doubao-seedance-2-5-260628 --duration 10) ;;   # 首帧模式不收 aspect-ratio，比例跟首帧
*) echo "minimax|kling|wan|seedance"; exit 2 ;;
esac

"$MAIN/03-ghost-mv/bin/cr-video" "${ARGS[@]}" --first-frame "$FIRST" --timeout 1500 \
  --out "$HERE/vid" --name "bake-$1" --prompt "$PROMPT"
