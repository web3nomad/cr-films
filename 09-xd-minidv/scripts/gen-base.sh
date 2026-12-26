#!/usr/bin/env bash
# 09 XD MiniDV 试片：底图（视频的首帧）。在 09-xd-minidv/ 下跑：
#   bash scripts/gen-base.sh mirror|door [名字]      输出 img/<名字>-0.png 和 .json
#
# 第六版（12-08）。XD 看第五版："前后完全是两个人""没有原帖的美感""好宽好粗，geek 应该瘦瘦的""雨不用这么大"。
# 从头想的结论：
#   一个人：身材衣服只认一张定妆照 cells/（scripts/gen-sheet.sh 出的 sheet-geek2，瘦、窄肩）；
#     头套怎么戴（罩到肩上）认定妆照第二版 characters/xd/cells/。两组都传。
#   原帖的美：重看原帖，它不是糊、不是重噪点，是家用摄像机加机头灯：光平、颜色真、木门框暖、墙墨绿、景很近。
#     第五版写的"柔焦、噪点、过曝"做成了做旧滤镜，这版去掉。
#   雨：只在窗上和门外看得到，小雨。
#   mirror：第一段开场，过肩照镜子（头套朝镜子，前景是头套素橘色背面，镜里是像素脸）。
#   door：第二段开场，镜头停在老楼门里，他撑伞走进小雨的背影。
#   wave：第二段的尾帧。同一个门口（把 base6-door 也传进去当第 6 张图管背景），他在雨里转回来挥手，正脸对镜头。
#     只给首帧时 MiniMax 没见过正面，转回来的脸是它编的（不是 avatar），所以用尾帧把正脸定死。
#     第一张 base6-wave 他只在四米外，视频里他走远后又往回走；改成十五米外，出 base6-wave2。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"          # bin/cr-image 按自身位置读主仓库根 .env
GEEK="$HERE/cells"                            # 本片定妆照：01 正面、03 背面、05 四分之三侧
BOX="$MAIN/characters/xd/cells"               # 定妆照第二版：01 正面、03 背面
EXTRA=(); WHICH="${1:?mirror、door 或 wave}"; NAME="${2:-base6-$WHICH}"

LOOK='A frame from a real early-2000s consumer camcorder home video, shot handheld by a friend with the little on-camera \
light on: flat frontal light, true everyday colours, warm wood, deep green paint, clean but slightly soft video image, \
no film grading, no dramatic lighting. 16:9. No text overlay.'
MAN='The man is exactly the character in images 1-3: tall, very slim, narrow shoulders, faded grey zip hoodie over a \
blue-and-grey plaid flannel shirt, conference lanyard with a white badge, black digital watch, dark jeans. \
He wears the big rigid crumpled-orange-paper box head of images 1-5: it covers his whole head and neck and its bottom edge \
sits level on his shoulders as in images 4-5; pixel face on the front, plain orange paper sides and back, grey stepped top \
with the little hook.'

case "$WHICH" in
mirror) PROMPT="$LOOK Scene: the entryway of an old Beijing apartment around 2002, before dawn on a rainy day. A plain \
mirror with a varnished wooden frame on a deep green wall, a wooden door with a few faded stickers (a Linux penguin), a \
dark window beaded with raindrops, a coil of blue network cable on a hook, a folded black umbrella leaning by the door. \
$MAN \
Composition, close and intimate: an over-the-shoulder shot from just behind his right shoulder. He faces the mirror and is \
zipping up his hoodie. The right third of the frame is the plain orange back of his box head and his grey shoulder, close to \
the lens. In the mirror we see him waist-up from the front: the pixel face looking at himself, the lanyard, his thin hands \
on the zip. The reflection is consistent with him." ;;
door) PROMPT="$LOOK Scene: inside the open ground-floor door of an old six-storey Beijing apartment block before dawn, light \
rain outside. A pale painted corridor wall with a row of old meter boxes, a green iron door held open, wet concrete outside \
reflecting a street lamp, a few bicycles under a tin shelter, fine rain visible only in the lamp light. \
$MAN \
He has just stepped out of the door under an open black umbrella and walks away from us, seen from behind at about three \
metres: the plain orange back of the box head under the umbrella, his thin frame, the black backpack." ;;
wave) EXTRA=(--image "$HERE/img/base6-door-0.png")
   PROMPT="$LOOK Image 6 is the shot to match: keep exactly the same camera position, doorway, corridor wall, meter boxes, \
green iron door, wet path, bicycles, shelter and street lamp, the same light rain and colours. \
$MAN \
He is now far down the wet path, about fifteen metres away, past the end of the bicycle shelter and just short of the \
street lamp, small in the frame: from his shoes to the top of the umbrella he is about a third of the frame height. \
He stands under the open black umbrella and has turned his whole body \
back toward the camera: we see the front of the box head with exactly the pixel face of images 1 and 4 (X left eye, green \
pixel right eye in a black square, pixel smile, darker orange strip on the right). He holds the umbrella in one hand and \
waves with the other raised hand." ;;
*) echo "mirror、door 或 wave"; exit 2 ;;
esac

"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 \
  --image "$GEEK/01.png" --image "$GEEK/03.png" --image "$GEEK/05.png" --image "$BOX/01.png" --image "$BOX/03.png" "${EXTRA[@]}" \
  --out "$HERE/img" --name "$NAME" --prompt "$PROMPT"
