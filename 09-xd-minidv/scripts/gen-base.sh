#!/usr/bin/env bash
# 09 XD MiniDV 试片：两段的底图。flare 照定妆照第二版（characters/xd/cells/ 正面、侧面、背面、四分之三侧）出图。
#   bash scripts/gen-base.sh mirror|street [名字]      在 09-xd-minidv/ 下跑，输出 img/<名字>-0.png 和 .json
#
# 第五版（12-08，从头重做）：参考片是一个 30 秒不剪的手持长镜头——朋友拿 DV 从镜子前一路跟到楼门口，
#   停在门口看她走进大雨、回头。好看在：过肩照镜子开场（前景后脑、镜里正脸）、光从屋里暖黄 → 楼道冷绿 → 屋外蓝灰、
#   镜头贴近人、事情少、画面简单。XD：本世纪初的北京，他是很 geek 的计算机人，家里有 MIT CSAIL 那种 hack 氛围但不复刻；
#   保留参考片的电影感，虽然是男生。
#   mirror：第一段开场，过肩照镜子。头套朝镜子，镜头在他身后：前景是头套素橘色背面，镜子里是像素脸——逻辑自洽。
#   street：第二段开场，从老楼门口望出去的雨夜北京，他撑伞的背影。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"          # bin/cr-image 按自身位置读主仓库根 .env
CELLS="$MAIN/characters/xd/cells"
WHICH="${1:?mirror 或 street}"; NAME="${2:-base-$WHICH}"

LOOK='A frame from an early-2000s MiniDV home video, filmed handheld by a friend: soft focus, gentle digital noise, \
slightly blown practical highlights, low dynamic range, muted colour, a candid intimate cinematic feel. 16:9. No text overlay.'
HEAD='He wears a big rigid crumpled-orange-paper box head that covers his whole head and neck and sits level on his \
shoulders, exactly as in images 1-4: pixel face printed on the front (X left eye, green pixel right eye in a black square, \
pixel smile, a darker orange strip on the right), plain orange paper on the sides and back, a grey stepped top with a small hook.'
OUTFIT='He is a young computer geek in Beijing around 2002: a faded grey zip hoodie over a plaid flannel shirt, a conference \
lanyard with a badge, a black digital watch, dark jeans, worn canvas sneakers, a black laptop backpack.'

case "$WHICH" in
mirror) PROMPT="$LOOK Scene: the narrow entryway of an old Beijing apartment on a rainy night, warm tungsten light from a \
bare bulb, a wooden door, deep green painted wall, a dark window streaked with rain. A few hacker traces, nothing cluttered: \
the door is covered in faded tech stickers (a Linux penguin, an old Debian swirl), a coil of blue network cable hangs on a hook, \
and through a half-open doorway a CRT glows with a green text terminal beside a whiteboard full of scribbled diagrams. \
$HEAD $OUTFIT \
Composition: an over-the-shoulder shot from right behind him. He faces a plain wall mirror and zips up his hoodie. In the \
right foreground, close to the lens and soft, is the plain orange back of his box head and his shoulder. In the mirror on the \
left we see him from the front: the pixel face looking back, the hoodie, the lanyard. The reflection matches him exactly." ;;
street) PROMPT="$LOOK Scene: looking out from the open doorway of an old six-storey Beijing apartment block at night in heavy \
rain. Cold blue-grey light, the rain falling in visible sheets, wet concrete reflecting a white street lamp, a row of parked \
bicycles under a tin shelter, a red Xiali taxi parked by the kerb, a small corner shop with a lit Chinese sign, brick walls. \
The doorframe edges the left and right of the frame. \
$HEAD $OUTFIT \
He has just stepped out under a black umbrella, seen from behind at a few metres: the plain orange back of the box head under \
the umbrella, his backpack, rain bouncing off the umbrella." ;;
*) echo "mirror 或 street"; exit 2 ;;
esac

"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 \
  --image "$CELLS/01.png" --image "$CELLS/02.png" --image "$CELLS/03.png" --image "$CELLS/05.png" \
  --out "$HERE/img" --name "$NAME" --prompt "$PROMPT"
