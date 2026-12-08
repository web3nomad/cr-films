#!/usr/bin/env bash
# 09 第八版：先搭景。房间、院子各出一张没有人的空景，做到好看，后面每个镜头都拿它当参考，景就始终是同一个地方。
#   bash scripts/gen-set.sh room|yard [名字后缀]      在 09-xd-minidv/ 下跑，输出 set/<景><后缀>-0.png
#
# 故事（XD 12-09 说试试）：天没亮下着雨，他把一根很长的黄色粗同轴线（早年以太网那种）一头插在自己那台闪着灯的老机器上，
#   另一头一大卷扛在肩上，出门、下楼、走进雨里，线在身后一路放开，横过院子拉到对面楼一扇亮灯的窗下。
#   结尾他回身举起线头敬礼，对面窗里的灯闪两下。不交代对面是谁。
# room：XD 要"凌乱、乱糟糟的 nerd 房间，很多线，很黑客，但很古早，PDP 那个年代"。乱，但每根线都有用。不出现真实品牌标志。
# yard：从楼门里往外看的院子。对面那栋楼要看得见，一扇窗亮着暖灯；路灯在中间；毛毛雨。
# 原帖同一类镜头的截图（board/ref/）当第 1 张图，只借家用摄像机的画质和光，不借内容。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"
REF2=""; WHICH="${1:?room、room2 或 yard}"; NAME="$WHICH${2:-}"
mkdir -p "$HERE/set"

LOOK='A frame from a real early-2000s consumer camcorder home video, handheld, with the little on-camera light: true \
everyday colours, clean but slightly soft video image, natural not graded, a candid intimate feel. 16:9. \
Image 1 is only a reference for this kind of image quality and light; do not copy anything in it. \
No people in the frame. No text, no logos, no brand names anywhere.'

case "$WHICH" in
room) REF="$HERE/board/ref/01.png"
  PROMPT="$LOOK An empty shot of a small cluttered room in an old Beijing apartment block, before dawn on a rainy day: the \
den of a hardware nerd who lives among old minicomputers from the early 1970s. Against the back wall stands a tall metal \
cabinet computer with a front panel: a long row of chunky toggle switches in alternating dark red and violet, and above \
them rows of small round amber lamps, some lit, glowing in the dim room. Beside it a big teletype terminal on its own stand, \
a long loop of punched paper tape curling out of it down to the floor. A reel-to-reel tape unit, an oscilloscope with a \
soft green trace, open card cages full of circuit boards with dense colourful wire-wrap, a soldering iron on its stand. \
Cables everywhere but each one going somewhere: grey ribbon cables, coiled telephone cords, bundles tied with string, \
looping off hooks and across the ceiling. Hand-drawn schematics and printouts pinned to the wall. A narrow bed with a \
rumpled blanket, stacks of thick manuals, an enamel mug. The lower half of the walls painted deep green, the upper half \
off-white. A small window streaked with rain, blue pre-dawn light outside. A warm enamel desk lamp is the main light, the \
panel lamps glowing amber. By the wooden door, a mirror with a wooden frame on the wall, and on the floor a big coil of \
thick bright yellow coaxial cable, the only bright colour in the room." ;;
yard) REF="$HERE/board/ref/08.png"
  PROMPT="$LOOK View from just inside the open ground-floor door of an old six-storey brick apartment block in Beijing, \
before dawn, in a light drizzle. The door frame edges both sides of the picture. Outside, a wet courtyard of an old \
work-unit compound, the asphalt shining. About twenty-five metres away, straight ahead, stands another old six-storey \
brick block with enclosed balconies; all its windows are dark except one on the second floor, lit warm yellow. Halfway \
across the yard a single street lamp with a white light. To the left a long tin-roofed bicycle shelter full of old bicycles; \
poplar trees with white-painted trunks. A light drizzle, far lighter than in image 1: only a few fine silver threads \
where the street lamp lights them, the rest of the air clear and dark, the ground wet and shining." ;;
# room-2 布局最好（前面板居中、黄线挂门边），但和 room-1 一样墙面斑驳发霉、整体灰暗，像废弃地下室（AI 爱出的末世感）。
# 原帖的房间暖、干净、有人好好住着。room2：保留 room-2 的布局，改墙和光。
room2) REF="$HERE/set/room-2-0.png"; REF2="$HERE/board/ref/01.png"
  PROMPT="Image 1 is the room to keep: the same layout, the same machines and objects in the same places, the same camera \
position. Change only the walls and the light. Image 2 is only a reference for image quality and light; copy nothing else \
from it. The walls are an old but well-kept painted room: deep green lower half, warm off-white upper half, a little worn, \
clean, no stains, no mould, no peeling. The room is lived in and loved, a busy mess of someone's work, not abandoned. \
Warm tungsten light: the enamel desk lamp and a bare bulb fill the room with warm light, the amber panel lamps glow, the \
oscilloscope trace is soft green, the window is cool blue pre-dawn with rain on the glass. Shot like a real early-2000s \
consumer camcorder home video with the little on-camera light on: flat, bright enough to see everything, true everyday \
colours, clean but slightly soft, not graded, not moody. 16:9. No people. No text, no logos, no brand names." ;;
*) echo "room、room2 或 yard"; exit 2 ;;
esac

P=$(printf '%s' "$PROMPT" | perl -0pe 's/\\\n//g')   # 单引号里的续行符会原样留下，去掉
[ -n "${DRY:-}" ] && { echo "$P"; exit 0; }
"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 \
  --image "$REF" ${REF2:+--image "$REF2"} --out "$HERE/set" --name "$NAME" --prompt "$P"
