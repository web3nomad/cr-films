#!/usr/bin/env bash
# 09 第七版：分镜静帧。先把每一帧做到好看，XD 点头后再出视频。
#   bash scripts/gen-board.sh <镜头号 01-09> [名字后缀]     在 09-xd-minidv/ 下跑，输出 board/<号><后缀>-0.png
#
# 为什么：XD 看第六版"好傻啊，一点美感都没……你太着急，总是急于完成"。第六版只修了"出错"，没人问过每一帧好不好看。
# 重看原帖（board/ref/，原帖同一时刻的截图，不进 git），它好看在四件事：
#   1. 景别在变：过肩中景 → 推到镜子里的脸部特写 → 往下拍细节 → 跟拍背影 → 停在门口看她走远。
#   2. 细节：衣服上的亮片、耳坠、发箍在灯下闪；人在做小动作（理衣服、拨头发、拿伞）。
#   3. 雨是被路灯逆光照亮的，一条条发亮，地面反光。
#   4. 结尾回头那一下有性格，不是站着挥手。
# 头套没有表情，所以美感从这些地方来：纸面皱褶在暖光下的质感、手上的小动作、geek 小物件的特写
#   （电子表、会议胸牌、白色耳机线、贴满贴纸的电脑包）、构图、逆光的雨、结尾的小动作。
# 第五轮：08e 背对镜头走，头套朝我们这面却画了脸；写明这面是素橘色背面。
# 第四轮：04e 逻辑对了，头套成了软纸袋；写明硬纸盒、镜头退到一米半。
# 第三轮：01d 没换上牛仔（用 01denim）；04d 头套脸朝右、胸口朝左，改成从左后方拍；07–09 雨还大，写成毛毛雨。
# 第二轮：08b、09b 场景对了，雨还是跟着原帖下大了，写明比参考帧小得多。牛仔样张比灰卫衣好看，全套用 OUTFIT_ALT=denim 出一遍。
# 第一轮（12-08）：08、09 照搬了原帖的韩国小巷和大雨，加 LANE 写明北京老小区、中雨；05 拍成了半身，改成膝盖高度的特写。
# 每个镜头把原帖同一时刻的那一帧当第 6 张图传进去，只借构图、景别、光，不借人。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"
GEEK="$HERE/cells"                     # 本片定妆照（瘦 geek）：01 正面、03 背面、05 四分之三侧
BOX="$MAIN/characters/xd/cells"        # 定妆照第二版：01 正面、03 背面（头套罩到肩上）
N="${1:?镜头号 01-09}"; NAME="$N${2:-}"

# 衣服：默认照定妆照（灰卫衣 + 格子衬衫）。第一轮对照发现整片发闷：原帖是浅牛仔蓝配粉，我们一片灰。
#   OUTFIT=denim 试洗旧浅色牛仔外套 + 白 T 恤：浅蓝和橘色头套互补，也贴近原帖的色调。给 XD 看样张再定。
if [ "${OUTFIT_ALT:-}" = denim ]; then
OUTFIT='a faded light-blue washed denim jacket, slightly loose on his thin frame, over a plain white T-shirt with a tiny \
green pixel terminal-prompt print, a conference lanyard with a white badge, a black digital watch, dark jeans, white canvas \
sneakers, a black laptop backpack covered in small tech stickers of the time (a Linux penguin, a GNU head, a Debian swirl, a Perl camel; nothing from after 2002).'
else
OUTFIT='a faded grey zip hoodie over a blue-and-grey plaid flannel shirt, a conference lanyard with a white badge, a black \
digital watch, dark jeans, white canvas sneakers, a black laptop backpack covered in small tech stickers of the time (a Linux penguin, a GNU head, a Debian swirl, a Perl camel; nothing from after 2002).'
fi
LOOK='A frame from a real early-2000s consumer camcorder home video, filmed handheld by his friend with the little \
on-camera light on: true everyday colours, clean but slightly soft video image, natural not graded. 16:9. No text.'
MAN="The man is exactly the character of images 1-5: a tall, very slim young man with narrow shoulders and thin wrists, \
$OUTFIT He wears the big rigid \
crumpled-orange-paper box head of images 1-5: it covers his whole head and neck and rests level on his shoulders, pixel \
face on the front (X left eye, green pixel right eye in a black square, pixel smile, darker orange strip on the right), \
plain orange paper sides and back, grey stepped pixel top with a little hook. Its edges stay crisp and straight."
COMP='Image 6 is a frame from another home video: copy only its camera position, framing, shot size, lens feel and lighting. \
Do not copy the person, her clothes, hair or jewellery.'
LANE='The lane outside is in an old Beijing work-unit apartment compound around 2002: six-storey grey-and-red brick blocks \
with lit windows and enclosed balconies, a row of bicycles under a tin shelter, a bare poplar tree, a small corner shop \
with a lit Chinese sign. Ignore the buildings, walls and signs of image 6; take only its backlit rain, wet ground and \
framing.'
RAIN='A light drizzle, far lighter than in image 6: no sheets or curtains of rain anywhere, only a few fine \
silver threads where the street lamp lights them, the rest of the air clear and dark, the ground wet and shining.'
ROOM='The place: the narrow entryway of an old Beijing apartment around 2002, before dawn on a rainy day. Warm bare bulb, \
a mirror with a varnished wooden frame on a deep green painted wall, a wooden door with a few faded tech stickers (a Linux \
penguin), a dark window beaded with raindrops, a wooden umbrella stand with a folded black umbrella.'

case "$N" in
01) SHOT="$ROOM Over-the-shoulder shot from just behind his right shoulder, as in image 6. Right part of the frame: the \
plain orange back of the box and his grey shoulder, close to the lens, soft. In the mirror: him waist-up from the front, \
zipping the grey hoodie halfway up with both thin hands, the plaid shirt and the white badge showing. The warm bulb makes \
soft highlights along every crumple of the paper." ;;
02) SHOT="$ROOM Same over-the-shoulder mirror shot, a little closer, as in image 6. In the mirror he lifts the lanyard and \
straightens the white conference badge on his chest with one hand, the other hand tucking a white earphone cable into \
the hoodie. The black digital watch on his thin wrist catches the light." ;;
03) SHOT="$ROOM The friend has moved in: a close-up of his reflection in the mirror, framed like the face close-up in image 6. \
The box face fills the upper middle of the frame: the crumpled orange paper texture, every fold catching the warm bulb, \
the little green pixel eye glinting, the grey stepped top with its hook. Below it the hoodie collar, the lanyard and a \
white earphone cable. The wooden mirror frame at one edge, the rain-beaded window soft behind." ;;
04) SHOT="$ROOM Medium-close shot from behind his left shoulder, about a metre and a half away, as in image 6: he has turned away from the mirror and steps \
toward the wooden door. We see the plain orange left side and back of the box head with its grey stepped top, his denim \
shoulder and the backpack strap; the pixel face is turned away from us, toward the door, the same way his chest faces. \
The box is a rigid cube of stiff card with sharp straight edges and flat sides, exactly as in images 2 and 5, never \
a soft paper bag. The rainy window glows softly beyond him." ;;
05) SHOT="$ROOM Tight low detail shot, the camera at knee height and close, pointing down at the worn wooden floor by the \
door, as in image 6. His thin hand with the \
black digital watch pulls the folded black umbrella out of the wooden umbrella stand. His white canvas sneakers and the \
hem of his dark jeans at the bottom of the frame. Only his hand, the umbrella, the stand and his sneakers in frame; no face, no box, no torso." ;;
06) SHOT="Shot from behind, following him closely down the narrow corridor of the old apartment block, as in image 6: \
pale painted walls, cold greenish fluorescent tube light, a red fire pipe, worn floor. His back: the black laptop backpack \
covered in small tech stickers, the grey hood, the plain orange back of the box head with the grey stepped top. The folded \
umbrella swings in his hand. Ahead, the open building door and rain outside." ;;
07) SHOT="$RAIN At the building door, as in image 6: he stands in the doorway with his back to us and pops the black \
umbrella open above his head, the canopy just blooming open. Beyond the door: the dark compound lane, wet ground shining \
under a street lamp. The orange box under the black umbrella against the dark." ;;
08) SHOT="$LANE $RAIN The camera stays inside the doorway, as in image 6: he walks away from us into the rainy lane of an old Beijing \
apartment compound, five or six metres away. A street lamp ahead of him backlights the rain, so every drop is a bright \
silver streak against the dark; the wet asphalt reflects the lamp. His slim back under the black umbrella, the backpack toward us. We see only the plain orange back of the box \
head with no face on it; the pixel face is on the far side, facing where he walks." ;;
09) SHOT="$LANE $RAIN The camera still in the doorway, as in image 6: in the backlit rainy lane about seven metres away he has turned \
back toward the camera with a playful little pose: umbrella tilted back over one shoulder, his free hand raised in a \
cheerful two-finger salute from the brow of the box, one knee slightly bent. The on-camera light catches the pixel face \
(X eye, green eye, smile). Silver rain streaks lit by the street lamp behind him, wet ground shining." ;;
*) echo "镜头号 01-09"; exit 2 ;;
esac

P=$(printf '%s' "$LOOK $COMP $MAN $SHOT" | perl -0pe 's/\\\n//g')   # 单引号里的续行符会原样留下，去掉
[ -n "${DRY:-}" ] && { echo "$P"; exit 0; }   # DRY=1 只打印提示词
"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 \
  --image "$GEEK/01.png" --image "$GEEK/03.png" --image "$GEEK/05.png" --image "$BOX/01.png" --image "$BOX/03.png" \
  --image "$HERE/board/ref/$N.png" \
  --out "$HERE/board" --name "$NAME" --prompt "$P"
