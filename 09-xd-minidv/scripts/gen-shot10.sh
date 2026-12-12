#!/usr/bin/env bash
# 09 第十版关键帧（XD 12-11 定：回到一镜到底，故事先写给他看，他说 ok）：
#   寒假前一晚，室友拿刚借来的 DV 试机，顺手拍下 XD 拎箱子出门赶火车。
#   一条不剪的镜头：屋里拉箱子、穿外套 → 掀棉门帘开门 → 拖箱子穿过下雪的院子 → 在院门口转身挥一下手 → 出门，空院子。
# 这些不是分镜，是一条连续镜头上的几个时间点。视频按"上一段尾帧 = 下一段首帧"一段段接，关键帧管每段到哪。
# 镜头后面始终是室友：先坐在床上拍，再起身跟到门口，停在门框里。
# 动作只要日常的，不设计"有意思"的动作。头套规矩：跟胸口同向、不碰头套、没有镜子、不拍纯侧面。
#   bash scripts/gen-shot10.sh <k1-k6> [名字后缀]      在 09-xd-minidv/ 下跑，输出 shots10/<号><后缀>-0.png
# k3 第一张：门边挂钩上又出现了外套（k2 已经穿上身），写明挂钩空着。 k3b 挂钩对了，但头套浮在肩膀上、底下露出灰领子，写明头套压在肩上。
# k2 第一张：手伸到肩上找袖子，看着像碰到头套，头套也歪；改成手在腰后找袖子、头套放正。
# 12-13 XD 看完第一轮："K5 头稍微有点大"；"不要故作深沉，不要阴沉沉、很沉重，太 AI 味，画面热闹一点"。
#   第一轮是深夜、空院子、冷蓝光，结尾停在空院子的脚印上，就是在装深沉。第二轮（后缀 n 开头）：
#   景换成 room11-a / yard11-a（腊月傍晚快过年，亮、暖、颜色多）；院子里有两个放呲花的小孩和端饺子的邻居大妈；
#   结尾不再是空院子，是小孩举着呲花跑到镜头前。头套大小写明和定妆照一样，人远了也不放大。
# 第二轮查出来改的：k6 两个小孩贴着镜头咧嘴笑，像图库照片 → 改成四米外跑过来、抓拍；k2 吉他跑到门边、手里多了个东西 → 写明吉他不动、手空着。
# 12-13 第三轮（后缀 o）：XD 说第二轮"不是这种热闹，不要这么显性、这么多人"，然后"正常一点"。
#   景换 room12-a / yard12-a（第一轮布局，普通傍晚灯光，不装饰）；画面里只有他；不要小孩、大妈；结尾就是他转身挥手出门，不收在空镜上。
#   k5o 站定正对镜头、直直举手招手，XD 说"有点儿傻"：改成边走出门边半转身、随手一扬。
# 第四轮（后缀 p）：XD 说所有图颜色不好（AI 电影调色：橙黄配蓝紫、暗部发灰）。景换 room13-a / yard13-a（照原帖：机头灯平光、自动白平衡、不调色、天就是黑的）。
#   活气交给声音和对话（室友问几点的车、带齐没、路上慢点），不放进画面。
#   k2o 里冒出一把吉他：第二轮提示词留下的"吉他不动"把吉他带了回来，改成"没有吉他、什么都不加"。
# 传给模型的图：1-3 本片定妆照（瘦 geek，身材衣服），4-5 头套定妆照，6 景（屋里 room10-a 或院子 yard10-a），有的再加 7 另一个景。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"
GEEK="$HERE/cells"; BOX="$MAIN/characters/xd/cells"
ROOMSET="$HERE/set/room13-a-0.png"; YARDSET="$HERE/set/yard13-a-0.png"
N="${1:?关键帧 k1-k6}"; NAME="$N${2:-}"
mkdir -p "$HERE/shots10"

LOOK='A single frame from a real early-2003 consumer camcorder home video, filmed handheld by his roommate who is trying \
out a borrowed camera: true everyday colours, clean but slightly soft video image, natural, not graded, not moody, an \
ordinary winter evening, nothing staged. Colour and light exactly as in image 6: lit flat from the small light on \
the camcorder, automatic white balance, neutral true colours, plain dark shadows, no orange or blue tint, no grading. One single frame, not a split screen. 16:9. No text, no logos, no brand names anywhere.'
MAN='The man is exactly the character of images 1-5: a tall, very slim young man with narrow shoulders and thin wrists, \
in a faded light-blue washed denim jacket over a plain white T-shirt with a tiny green pixel terminal-prompt print, a \
black digital watch, dark jeans, white canvas sneakers. He wears the big rigid crumpled-orange-paper box head of images \
1-5: it covers his whole head and neck and rests level on his shoulders like a helmet, pixel face on the front only (X \
left eye, green pixel right eye in a black square, pixel smile, darker orange strip on the right), plain orange paper \
sides and back with no face, a grey stepped pixel top with a little hook. It is a rigid cube of stiff card with crisp \
straight edges, never a soft paper bag, and it always faces exactly where his chest faces. His hands never touch it. \
The box head keeps exactly the proportion of images 1-5, about one and a half times as wide as his shoulders are thick, \
not bigger; it is not enlarged when he is far from the camera.'
COAT='Over the denim jacket he now wears a plain dark navy padded winter jacket, open at the front, no logos.'
CASE='The suitcase is a plain dark-blue soft suitcase on two wheels with a pull-out handle, no logos.'
ROOM='Image 6 is the room: keep it exactly, the desk and window on the left, the wooden door with the quilted dark-blue \
cotton curtain on the back wall, the coat hook, the coal stove with its kettle, the bed edge in the foreground. The \
computer monitor shows a plain blue desktop with a couple of grey windows. Lit flat and neutral by the camcorder light and the \
ceiling bulb, true colours, nothing moody. No decorations. No mirror anywhere.'
YARD='Image 6 is the courtyard: keep it exactly, an ordinary winter night, the sky simply black, the open red \
gate straight ahead with the bulb above it, the lit neighbours windows, briquettes, covered cabbages, bicycle, the jujube \
tree, thin snow on the ground, light snow falling. No decorations, no lanterns. Nobody else in the courtyard.'
KIDS='Two neighbour children play in the courtyard: a boy of about eight in a bright red padded jacket and a girl of about \
six in a yellow padded jacket with a white woolly hat, each holding a lit hand-held sparkler throwing golden sparks, \
laughing.'
AUNT='At the lit doorway on the left a neighbour auntie in a flowered padded jacket and an apron stands holding a big \
plate of steaming dumplings, smiling toward him.'

SET="$ROOMSET"; SET2=""
case "$N" in
k1) SHOT="$ROOM $CASE The roommate films from his bed. In the middle of the floor he crouches beside the suitcase, lying \
flat and now packed and closed, and pulls its zip round the last corner with one hand, the other hand pressing the lid \
down. His body is turned three-quarters toward the camera, his chest and the box head both bent forward and facing down at \
the suitcase. Medium-wide shot, he is about three metres from the camera, the whole of him and the suitcase in frame. The \
navy padded jacket still hangs on the hook by the door. The suitcase lid is closed." ;;
k2) SHOT="$ROOM $CASE The roommate films from his bed. He stands in the middle of the room beside the closed suitcase, \
now standing upright on its wheels, and is putting on the plain dark navy padded winter jacket over his denim jacket: one \
arm already in, the other arm reaching down behind his waist to find the second sleeve, both hands well below his \
shoulders. The box head sits level and straight on his shoulders. His body is turned three-quarters toward the camera, chest and box \
head facing the same way, slightly toward the camera, the pixel face visible. The coat hook by the door is now empty. Nothing in the room moves or is added compared with image 6; there is no guitar. His hands are empty. \
Medium shot, about two and a half metres from the camera." ;;
k3) SET2="$YARDSET"; SHOT="$ROOM $COAT $CASE At the door: the roommate has got up and follows him, filming from about \
two metres behind and to the side. He holds the suitcase handle in his right hand and with his left hand pushes the heavy \
quilted cotton curtain aside; the wooden door behind it stands open, and through it we see the snowy courtyard of image 7, \
the red gate with the bulb above it, snow falling. He is seen three-quarters from behind: the back of the \
navy jacket, the plain orange back and left side of the box head, no face. Ordinary room light on him, the evening outside. The bottom edge of the box head sits right down on his shoulders and jacket collar: no neck, no hood, no grey collar shows between box and jacket. The coat hook on the wall by the door is now empty: no jacket, no scarf hangs on it, he is wearing the jacket." ;;
k4) SET="$YARDSET"; SHOT="$YARD $COAT $CASE The roommate stands in the open doorway filming out, the edge of the door frame \
and the cotton curtain at the sides of the picture as in image 6. He has walked about four metres out into the courtyard \
toward the gate, pulling the suitcase behind him on its wheels; two thin wheel tracks run back through the trodden snow to the doorway. Seen from behind, a little to the side: the back of the navy jacket, the plain \
orange back of the box head with its grey top, no face. A few snowflakes on his shoulders and on top of the box head." ;;
k5) SET="$YARDSET"; SHOT="$YARD $COAT $CASE The roommate still films from the open doorway. He has reached the open gate, \
about eight metres away, under the bulb, and is already stepping through it, pulling the suitcase. Without stopping he \
turns his upper body three-quarters back toward us, chest and box head turning together, the pixel face half toward the \
camera, and lifts his free right hand loosely to about head height, arm bent and relaxed, a quick offhand flick of the \
hand, the way you wave goodbye to a roommate you will see again in two weeks. Caught mid-movement, a little motion blur \
on the hand. Not posing, not standing square to the camera, not a stiff raised arm. Nobody else in the courtyard. Snow \
falling between us. He is small in the frame." ;;
k6) SET="$YARDSET"; SHOT="$YARD The roommate still films from the open doorway. He has just gone out through the gate: \
it stands open and empty between the two red lanterns. $KIDS They are running across the courtyard toward the camera, still about four metres away, whole bodies in frame, \
small in the picture, caught mid-step and a little motion-blurred, sparklers held out, looking at each other and \
laughing, not posing, not looking into the lens. A candid home-video moment, not a portrait. $AUNT" ;;
*) echo "关键帧 k1-k6"; exit 2 ;;
esac

IMGS=(--image "$GEEK/01.png" --image "$GEEK/03.png" --image "$GEEK/05.png" --image "$BOX/01.png" --image "$BOX/03.png" --image "$SET")
[ -n "$SET2" ] && IMGS+=(--image "$SET2")
if [ "$N" = k6 ]; then IMGS=(--image "$SET"); SHOT="${SHOT//Image 6/Image 1}"; MAN=""; fi
P=$(printf '%s' "$LOOK $MAN $SHOT" | perl -0pe 's/\\\n//g')   # 单引号里的续行符会原样留下，去掉
[ -n "${DRY:-}" ] && { echo "$P"; echo "${#IMGS[@]}"; exit 0; }
"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 "${IMGS[@]}" \
  --out "$HERE/shots10" --name "$NAME" --prompt "$P"
