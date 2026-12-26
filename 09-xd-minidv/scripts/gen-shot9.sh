#!/usr/bin/env bash
# 09 第九版分镜静帧（XD 12-10 定的故事，一句话说得清）：
#   室友拿新买的 DV 拍他第一天去自己公司上班。他把家里那台电脑抱去当公司第一台服务器；出门下小雨，
#   他脱下牛仔外套裹住机箱，只穿白 T 冒雨走；室友在门口喊"伞！"，他头也不回，腾出一只手往后摆了摆。
# 镜头后面始终是室友，所以每个镜头都是"一个人拿 DV 跟着拍"能拍到的位置。
#   bash scripts/gen-shot9.sh <镜头号 01-06> [名字后缀]      在 09-xd-minidv/ 下跑，输出 shots9/<号><后缀>-0.png
# 传给模型的图：1-3 本片定妆照（瘦 geek，身材衣服），4-5 头套定妆照（头套怎么戴），6 景，7 原帖同类镜头（只借构图和光，有的镜头没有）。
# 第一轮：05 外套只垫在机箱底下没裹；06 机箱光着、外套搭在胳膊上，故事接不上。改成“袖子在顶上打结，像包包裹”。06b/06c 包裹又小又软像布袋，写明“手提箱大小、方角、看得出是箱子”。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"
GEEK="$HERE/cells"; BOX="$MAIN/characters/xd/cells"
ROOMSET="$HERE/set/room9-b-0.png"; YARDSET="$HERE/set/yard9-a-0.png"
N="${1:?镜头号 01-06}"; NAME="$N${2:-}"
mkdir -p "$HERE/shots9"

LOOK='A frame from a real early-2000s consumer camcorder home video, filmed handheld by his roommate who just bought the \
camera: true everyday colours, clean but slightly soft video image, natural not graded, candid and a little playful. 16:9. \
No text, no logos, no brand names anywhere.'
MAN='The man is exactly the character of images 1-5: a tall, very slim young man with narrow shoulders and thin wrists, \
in a plain white T-shirt with a tiny green pixel terminal-prompt print, a lanyard with a plain white badge, a black digital \
watch, dark jeans, white canvas sneakers. He wears the big rigid crumpled-orange-paper box head of images 1-5: it covers his \
whole head and neck and rests level on his shoulders, pixel face on the front only (X left eye, green pixel right eye in a \
black square, pixel smile, darker orange strip on the right), plain orange paper sides and back with no face, a grey \
stepped pixel top with a little hook. It is a rigid cube of stiff card with crisp straight edges, never a soft paper bag, \
and it always faces exactly where his chest faces.'
JACKET='Over the T-shirt he wears a faded light-blue washed denim jacket, slightly loose on him.'
PC='The computer is a plain beige desktop tower case from around 2000, about 45 cm tall, no logos.'
ROOM='Image 6 is the room: keep it exactly, the same desk under the rainy window, the bookshelf, the bed, the mess of \
network cables, the mirror by the door. Soft grey rainy morning light from the window and the warm desk lamp.'
YARD='Image 6 is the place: the view from inside the open ground-floor door of his block across the wet courtyard, the \
bicycle shelter, the white-painted poplars, the building opposite, a grey overcast morning. Keep it exactly. Only a fine \
drizzle: barely visible thin streaks, the ground wet and shining, no splashes.'
COMP='Image 7 is a frame from another home video: copy only its camera position, framing, shot size and lighting, nothing \
else from it.'

SET="$ROOMSET"; REFN=""
case "$N" in
01) SHOT="$ROOM $JACKET The roommate films from beside the bed. He stands at the wooden-framed mirror by the door, buttoning \
the denim jacket; he has just noticed the camera: his body and the box head turn toward the camera, the pixel face looking \
straight at us, and he raises one open palm toward the lens to block it, the palm close and a little blurred, half covering \
the frame. Embarrassed, playful. Waist-up." ;;
02) SHOT="$ROOM $JACKET $PC At the desk under the window: the beige computer tower stands on the desk with its cables \
already unplugged and neatly coiled beside it. He bends and lifts the tower in both arms, hugging it against his chest, a \
little heavy. His chest and the box head both face the tower and the desk. Seen from the side at a slight angle, medium \
shot, the rainy window behind him." ;;
03) REFN=06; SET=""; SHOT="$JACKET $PC The stairwell of the old apartment block: worn concrete steps going down, a painted \
handrail, pale green walls, a cold greenish fluorescent tube. Shot from a few steps above and behind him as he walks down, \
as in image 6: his back, the plain orange back of the box head with its grey stepped top, the denim jacket, the beige \
tower held in both arms in front of him, only its corners showing past his elbows. Seen from behind there is no lanyard \
and no badge: they hang on his chest, out of sight. No umbrella." ;;
04) REFN=07; SET="$YARDSET"; SHOT="$YARD $JACKET $PC At the open ground-floor door, as in image 7: he stands just inside the \
doorway with his back to the camera, holding the beige tower in both arms, looking out at the drizzle. We see the back of \
the denim jacket and the plain orange back of the box head, no face. He has no umbrella." ;;
05) SET="$YARDSET"; SHOT="$YARD $PC Just outside the door, under the small concrete door canopy, on the dry top step: he \
kneels beside the beige tower in just the white T-shirt and is wrapping his light-blue denim jacket all the way around it: \
the jacket's back covers the front of the tower, and he is pulling the two sleeves round and tying them in a knot on top, \
like wrapping a parcel. Only one beige corner still shows. His chest and the box head both face down toward the bundle. \
The roommate films from inside the doorway, a medium shot from the side, the wet courtyard beyond." ;;
06) REFN=08; SET="$YARDSET"; SHOT="$YARD $PC The camera stays inside the doorway, as in image 7: he has walked about eight \
metres out into the drizzle, walking away from us, in just the white T-shirt. He hugs a big rigid boxy bundle against his \
side with one arm, as big as a small suitcase, about 45 cm tall, with flat sides and square corners: the beige computer \
tower wrapped in the light-blue denim jacket, the sleeves knotted on top, one beige corner peeking out at the bottom. It is \
clearly heavy and clearly a box, not a soft bag. \
Without turning round, he raises his other hand high over his shoulder and waves it back at us. His back and the plain \
orange back of the box head face us, no face, no lanyard visible from behind. The white T-shirt is speckled with rain. No \
umbrella." ;;
*) echo "镜头号 01-06"; exit 2 ;;
esac

IMGS=(--image "$GEEK/01.png" --image "$GEEK/03.png" --image "$GEEK/05.png" --image "$BOX/01.png" --image "$BOX/03.png")
# 没有景图时（楼道），原帖那帧就是第 6 张图
[ -n "$SET" ] && IMGS+=(--image "$SET") || COMP="${COMP//Image 7/Image 6}"
[ -n "$REFN" ] && IMGS+=(--image "$HERE/board/ref/$REFN.png")
[ -z "$REFN" ] && COMP=""
P=$(printf '%s' "$LOOK $COMP $MAN $SHOT" | perl -0pe 's/\\\n//g')   # 单引号里的续行符会原样留下，去掉
[ -n "${DRY:-}" ] && { echo "$P"; echo "${#IMGS[@]}"; exit 0; }
"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 "${IMGS[@]}" \
  --out "$HERE/shots9" --name "$NAME" --prompt "$P"
