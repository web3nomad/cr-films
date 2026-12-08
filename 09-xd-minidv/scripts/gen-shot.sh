#!/usr/bin/env bash
# 09 第八版："一根黄线"的分镜静帧。景已搭好（scripts/gen-set.sh）：房间 set/room2-a，院子 set/yard-1。
#   bash scripts/gen-shot.sh <镜头号 01-10> [名字后缀]      在 09-xd-minidv/ 下跑，输出 shots/<号><后缀>-0.png
#
# 故事：天没亮下着雨，他把一根很长的亮黄色粗同轴线（早年以太网那种）一头插在自己那台闪着灯的老机器上，
#   另一头一大卷扛在肩上，出门、下楼、走进雨里，线在身后一路放开，横过院子，拉到对面楼四楼那扇亮灯的窗下。
#   结尾他回身举起线头朝镜头敬礼。不交代对面是谁。没有台词，坚定靠动作。
# 传给模型的图：1-3 本片定妆照（瘦 geek，身材），4-5 定妆照第二版（头套怎么戴），6 景（房间或院子），7 原帖同类镜头（只借构图、景别和光）。
# 第二轮：06b 工牌挂到了背上；08b 线在镜头前断出一个线头；05b 线插在了机柜旁的板架上，和 02 接不上。
# 第一轮（12-09）：06 线跑到他前面的台阶上；07、09 盒子朝向和身子相反；07-10 雨都太大；09 没走到对面楼下。
# 第一轮（12-09）：01、02、03 好；04 线卷挂回了钩子（ROOM 写错了）；05 出成两张拼图还有人。
# 他这次不背包：肩上扛线卷、手里拿伞，再背包太乱。衣服是第七版定的牛仔外套 + 白 T。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"
GEEK="$HERE/cells"; BOX="$MAIN/characters/xd/cells"
ROOMSET="$HERE/set/room2-a-0.png"; YARDSET="$HERE/set/yard-1-0.png"
N="${1:?镜头号 01-10}"; NAME="$N${2:-}"
mkdir -p "$HERE/shots"

LOOK='A frame from a real early-2000s consumer camcorder home video, filmed handheld by his friend with the little \
on-camera light on: true everyday colours, clean but slightly soft video image, natural not graded, candid and intimate. \
16:9. No text, no logos, no brand names anywhere.'
MAN='The man is exactly the character of images 1-5: a tall, very slim young man with narrow shoulders and thin wrists, in \
a faded light-blue washed denim jacket, slightly loose on him, over a plain white T-shirt with a tiny green pixel \
terminal-prompt print, a lanyard with a plain white badge, a black digital watch, dark jeans, white canvas sneakers; no \
backpack. He wears the big rigid crumpled-orange-paper box head of images 1-5: it covers his whole head and neck and rests \
on his shoulders, pixel face on the front only (X left eye, green pixel right eye in a black square, pixel smile, darker \
orange strip on the right), plain orange paper sides and back with no face, a grey stepped pixel top with a little hook. \
It is a rigid cube of stiff card with crisp straight edges, never a soft paper bag, and it always faces where his chest faces.'
CABLE='The cable is thick bright yellow coaxial cable, like early office network cable, with a brass connector on its end; \
it is the brightest colour in every frame.'
# 房间里线卷在哪随镜头变：01、02 还挂在门边钩子上；03 起在他肩上，钩子空了。所以 ROOM 不写线卷，各镜头自己写
#   （第一轮 ROOM 写了"保留门边线卷"，04 里线卷又挂回了钩子上，和 03 接不上）。
ROOM='Image 6 is the room: keep it exactly, the same machines, walls, window and lamp. Warm tungsten light, amber panel \
lamps, blue rainy pre-dawn window.'
HOOKED='The big coil of yellow cable still hangs on its hook by the door.'
TAKEN='The hook by the door is empty now: the coil is on his shoulder.'
YARD='Image 6 is the place: the view from inside the open ground-floor door of his block across the wet courtyard to the \
building opposite, with one lit window on its fourth floor, a street lamp halfway, the bicycle shelter and white-painted \
trees. Keep it exactly. It is barely raining, a fine drizzle: no rain streaks anywhere except a faint silver haze of \
tiny drops inside the cone of the street lamp; the ground is wet and shining from earlier rain, with no splashes.'
COMP='Image 7 is a frame from another home video: copy only its camera position, framing, shot size and lighting, nothing \
else from it.'

SET="$ROOMSET"; REFN=""
case "$N" in
01) REFN=01; SHOT="$ROOM $HOOKED There is a mirror with a wooden frame on the wall by the door. Over-the-shoulder shot from just \
behind his right shoulder, as in image 7. The right part of the frame is the plain orange back of the box head and his denim \
shoulder, close to the lens and soft. In the mirror we see him waist-up from the front, buttoning the denim jacket with \
both thin hands, the pixel face looking at himself, and behind him in the reflection the warm room: the cabinet's rows of \
glowing amber lamps, the teletype, the cables." ;;
02) REFN=02; SHOT="$ROOM $HOOKED $CABLE Close detail shot at the tall cabinet computer: his thin hand with the black digital watch \
pushes the brass connector of the yellow cable into a socket on the cabinet's front panel. Just above his hand a row of small \
round amber lamps lights up. The rest of the panel, the red toggle switches, softly out of focus. Warm light, intimate." ;;
03) REFN=03; SHOT="$ROOM $TAKEN $CABLE A close shot of his reflection in the wooden-framed mirror by the door, framed like the \
close-up in image 7: he has slung the big coil of yellow cable over one shoulder like a climber's rope, the cable running \
from the coil back across the room to the cabinet. He stands still and looks at himself: the pixel face, the crumpled \
orange paper catching the warm light, the grey stepped top, the yellow coil on the denim shoulder. Behind him in the \
mirror, the glowing panel lamps, soft." ;;
04) REFN=05; SHOT="$ROOM $TAKEN $CABLE Tight low detail shot, the camera at knee height by the door, as in image 7: \
the yellow cable comes across the worn floor from the cabinet behind him and runs up out of frame to the coil on his \
shoulder, a few loose loops lying on the floor. His white canvas sneakers step toward the door. His thin hand with the \
watch lifts a folded black umbrella out of a small wooden umbrella stand by the door. The hook on the wall by the door is \
empty. Only his legs below the knee, the hand, the umbrella and the cable in frame; no face, no box." ;;
05) REFN=""; SHOT="$ROOM $CABLE One single frame, not a split screen or a diptych. An empty shot of the room after \
he has left: there is no person anywhere in the frame. Seen from the far corner by the window, looking toward the door: the \
rows of amber lamps on the cabinet glow, the oscilloscope trace is green, the desk lamp is still on, and the yellow cable \
is plugged into the front panel of the tall cabinet with the rows of amber lamps, just below the lamps, \
and runs from there in one unbroken line across the floor and out through the half-open wooden door into the dark stairwell. \
No spare coil left on the floor. The hook by the door is empty. Quiet, still." ;;
06) REFN=06; SET="";  SHOT="$CABLE The stairwell of the old apartment block: worn concrete steps, a painted handrail, pale \
green walls, a cold greenish fluorescent tube. Shot from a few steps above and behind him as he walks down, as in image 7: \
his back, the plain orange back of the box head with its grey stepped top, the denim jacket, the yellow coil on his \
shoulder, the folded umbrella in his hand. Seen from behind there is no lanyard and no badge: they hang on his \
chest, out of sight. The cable pays out from the coil on his shoulder and trails behind him only: it \
hangs from the coil, lies up the steps between him and the camera and runs out of the bottom of the frame toward the flat \
upstairs. The steps below him, ahead of him, are bare: no cable there yet." ;;
07) REFN=07; SET="$YARDSET"; SHOT="$YARD $CABLE At the open ground-floor door, as in image 7: he stands just inside the \
doorway facing out into the courtyard, his back to the camera: we see the back of the denim jacket, the back of his jeans \
and the plain orange back of the box head; no lanyard, no T-shirt, no face visible. He holds the black umbrella out in front \
of him over the threshold and it is just popping open, the canopy blooming. The yellow cable comes along the floor from \
behind the camera up to his feet and up to the coil on his shoulder; it does not go out of the door yet: the wet ground \
outside is bare. Beyond him the courtyard, the street lamp and the one lit window opposite." ;;
08) REFN=08; SET="$YARDSET"; SHOT="$YARD $CABLE The camera stays inside the doorway, as in image 7: he has walked about ten \
metres out into the courtyard under the black umbrella, walking away from us toward the lit window opposite, at a steady \
unhurried pace. The yellow cable comes in from behind the camera, with no end or connector in view: from the \
bottom edge of the frame it runs across the wet shining asphalt all the way to him and up to the coil on his shoulder, one \
unbroken bright line through the dark. He holds the umbrella tilted to one side, over the \
coil on his shoulder, so the cable stays dry and his other shoulder is in the drizzle. We see only the plain orange back of \
the box, no face." ;;
09) REFN=""; SET="$YARDSET"; SHOT="$YARD $CABLE A new angle, no longer from the doorway: he has crossed the courtyard and \
stands at the very foot of the building opposite, right under the lit window. The camera is low on the ground a few metres \
behind him, looking up past him: we see his back, the plain orange back of the box head tilted up, the black umbrella, and \
above him the tall dark brick wall rising to the one warm lit window. His chest and the box both face the wall. The yellow \
cable hangs from the coil on his shoulder down to the wet ground and runs back toward the camera and out of the bottom of the \
frame, toward his own block." ;;
10) REFN=09; SET="$YARDSET"; SHOT="$YARD $CABLE The camera still inside the doorway of his block, as in image 7: far across \
the courtyard, at the foot of the building opposite, under the lit fourth-floor window, he has turned back toward the \
camera. Under the umbrella in one hand, he raises the brass end of the yellow cable high in the other, like a salute. The \
on-camera light just catches the pixel face. The yellow cable runs across the wet courtyard from him straight to the \
camera's feet." ;;
*) echo "镜头号 01-10"; exit 2 ;;
esac

IMGS=(--image "$GEEK/01.png" --image "$GEEK/03.png" --image "$GEEK/05.png" --image "$BOX/01.png" --image "$BOX/03.png")
# 没有景图时（楼道），原帖那帧就是第 6 张图，提示词里的 7 改成 6
[ -n "$SET" ] && IMGS+=(--image "$SET") || { SHOT="${SHOT//image 7/image 6}"; COMP="${COMP//Image 7/Image 6}"; }
[ -n "$REFN" ] && IMGS+=(--image "$HERE/board/ref/$REFN.png")
[ -z "$REFN" ] && COMP=""
P=$(printf '%s' "$LOOK $COMP $MAN $SHOT" | perl -0pe 's/\\\n//g')   # 单引号里的续行符会原样留下，去掉
[ -n "${DRY:-}" ] && { echo "$P"; echo "图: ${IMGS[*]}" | tr ' ' '\n' | grep -c png; exit 0; }
"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 "${IMGS[@]}" \
  --out "$HERE/shots" --name "$NAME" --prompt "$P"
