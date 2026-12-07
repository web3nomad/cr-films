#!/usr/bin/env bash
# 09 第六版成片：两段，各 15 秒，MiniMax 首帧生视频（XD 12-08 看完四模型对比选的）。
#   bash scripts/gen-take.sh a|b [后缀]      在 09-xd-minidv/ 下跑，输出 vid/v6-<段><后缀>.mp4
#   a：首帧 base6-mirror。镜子前收拾好 → 拿伞 → 开门 → 下楼道。
#   b：首帧 base6-door、尾帧 base6-wave。镜头停在楼门里，他走进小雨 → 朋友喊 → 他整个人转回来挥手，停在挥手上。
#     第一次只给首帧（v6-b-1/-2）：转回来的脸是 MiniMax 编的，不是 avatar；加尾帧把正脸定死，结尾也和原帖一样停在回头挥手。
# 对比时 MiniMax 转身后头套歪了约 20 度、背面没有灰顶；这里把"转身时头套跟肩膀一起转、始终正、背面也看得到灰顶"写明。
# 第五版里镜头太近时头套变成软纸袋，所以写镜头离他一臂多远。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"
U=$(grep -oE '[0-9a-f-]{36}' "$HERE/refs.txt" | head -1)
S3="https://bmrlab-prod.s3.cn-north-1.amazonaws.com.cn/atypica/public/cr-film-refs/$U"

LOOK='One continuous handheld shot, no cuts, filmed by his friend with an early-2000s consumer camcorder, on-camera light, \
natural colours, gentle handheld sway. Slow, quiet, real.'
MAN='The tall, very slim young man in the grey zip hoodie, plaid shirt, lanyard badge and black backpack wears a big rigid \
orange paper box head with a grey stepped pixel top. The box is worn like a helmet: it sits level on his shoulders and never \
tilts, keeps its sharp straight edges, and always faces exactly where his chest faces. When he turns, his whole body turns \
and the box turns with his shoulders, staying upright; from behind you still see the grey stepped top above the plain \
orange back. His hands never touch the box.'

LAST=()
case "${1:?a|b}" in
a) FIRST="$S3/v6-mirror.png"
   PROMPT="$LOOK $MAN \
He finishes zipping up the hoodie in front of the mirror and looks at himself for a moment. Then his whole body turns to the \
wooden door, he picks up the folded black umbrella leaning by it, opens the door and walks out into the dim stairwell of the \
old apartment block: cold greenish fluorescent light, painted walls, worn concrete steps. He walks down the stairs, the \
umbrella in his hand. The friend follows him at a little more than an arm's length, keeping the whole box head and its grey \
top in frame. \
Sound: light rain on the window, the zip, the door creaking, footsteps echoing in the stairwell. No music, no speech." ;;
b) FIRST="$S3/v6-door.png"; LAST=(--last-frame "$S3/v6-wave2.png")   # v6-wave 太近，他会往回走（v6-b-3/-4）
   PROMPT="$LOOK $MAN \
The camera stays inside the doorway of the apartment block and does not follow him. He walks away slowly under the black \
umbrella into the light rain, past the bicycles, along the wet lamp-lit path. After a few steps the friend calls after him \
in a Beijing accent: \"慢点儿啊！\". He stops, turns his whole body back toward the camera so we see the pixel face on the \
front of the box under the umbrella, and raises his free hand and waves, holding the wave at the end. \
Sound: soft rain on the umbrella and the pavement, his footsteps, the friend's one call. No music." ;;
*) echo "a|b"; exit 2 ;;
esac

"$MAIN/03-ghost-mv/bin/cr-video" --model minimax-h3-image-to-video --duration 15 --first-frame "$FIRST" "${LAST[@]}" --timeout 1800 \
  --out "$HERE/vid" --name "v6-$1${2:-}" --prompt "$PROMPT"
