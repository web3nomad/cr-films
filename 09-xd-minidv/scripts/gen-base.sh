#!/usr/bin/env bash
# 09 XD MiniDV 试片：第一镜的底图。flare 照定妆照第二版（characters/xd/cells/ 正面、侧面、背面、四分之三侧）出一张
# 2000 年代 MiniDV 家用录像截图：XD 在老公寓门口的镜子前把头套扶正，镜子里照出头套背面。
#   bash scripts/gen-base.sh [名字]      在 09-xd-minidv/ 下跑，输出 img/<名字>-0.png 和 .json
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"          # bin/cr-image 按自身位置读主仓库根 .env
CELLS="$MAIN/characters/xd/cells"
NAME="${1:-base}"
PROMPT='A frame grabbed from an early-2000s MiniDV home video: faded colours, soft focus, digital noise, slight interlacing, \
warm tungsten light, handheld camera held by a friend at chest height. \
Scene: the narrow entryway of an old apartment on a rainy night. A plain wall mirror by the front door, a wooden shoe cabinet, \
a folded umbrella leaning by the door, a rain-streaked window, a jacket on a hook. \
Character: the man in images 1-4. He wears a big rigid crumpled-orange-paper box head that covers his whole head and neck and \
sits on his shoulders, exactly as in images 1-4: pixel face printed on the front (X left eye, green pixel right eye in a black \
square, pixel smile, a darker orange strip on the right), plain orange paper on the sides and back, a grey stepped top with a small \
hook. Black hoodie, dark jeans, white sneakers, a small canvas tote bag on his shoulder. \
He stands three-quarter to the camera in front of the mirror, both hands on the box head, straightening it before going out. \
The mirror shows the plain orange back of the box head. Ordinary, candid, not posed, nothing staged. 16:9.'
"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 \
  --image "$CELLS/01.png" --image "$CELLS/02.png" --image "$CELLS/03.png" --image "$CELLS/05.png" \
  --out "$HERE/img" --name "$NAME" --prompt "$PROMPT"
