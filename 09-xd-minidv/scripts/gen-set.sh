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
REF2=""; WHICH="${1:?景名}"; NAME="$WHICH${2:-}"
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
# ---- 第九版（XD 12-10 定的故事）：室友拿新买的 DV 拍他第一天去自己公司上班。他把家里那台电脑抱去当公司第一台服务器；
#   出门下小雨，他脱外套裹住机箱冒雨走；室友喊"伞！"，他头也不回摆摆手。年代是 2000 年前后，早上。
# room9：2000 年前后北京合租屋里的 nerd 房间（XD 要的"乱糟糟、很多线"保留，但年代从 PDP 改到 2000，和故事对上）。
#   书桌上那台米色机箱是主角，线已经拔下来卷好放在旁边。不发霉，有人好好住着。
room9) REF="$HERE/board/ref/01.png"
  PROMPT="$LOOK An empty shot of a small cluttered bedroom in an old Beijing apartment block around the year 2000, shared \
by two young men, on a grey rainy morning: the room of a computer nerd. A wooden desk under the window, and on it a beige \
desktop computer tower standing on its own, all its cables already unplugged and neatly coiled beside it, ready to be \
carried away. Around it the happy mess of a hardware nerd: a big beige CRT monitor, a second computer case open on the \
floor with its side panel off, a small network hub with green blinking lights, coils of grey network cable with clear \
plastic plugs, ribbon cables, a screwdriver set, spindles of blank CDs, a stack of thick computer books, a soldering iron, \
an enamel mug, a bowl of instant noodles. Cables everywhere but each one going somewhere: along the walls, over the \
bookshelf, taped to the floor. A narrow bed with a rumpled blanket. The lower half of the walls painted deep green, the \
upper half off-white, old but clean and well kept, no stains, no mould. Rain on the window, soft grey daylight from it, and \
a warm desk lamp on. By the wooden door a mirror with a wooden frame on the wall and a folded black umbrella leaning below \
it. Lived in and loved, not abandoned." ;;
# yard9：保留 yard-1 的院子布局，时间改成阴雨天早上七点多。
yard9) REF="$HERE/set/yard-1-0.png"; REF2="$HERE/board/ref/08.png"
  PROMPT="Image 1 is the place to keep: the same view from inside the open ground-floor door, the same courtyard, the same \
bicycle shelter, trees, street lamp and the same building opposite, the same camera position. Change only the time and \
the weather: now it is a grey overcast morning a little after seven, in a light drizzle. Soft even daylight, the street \
lamp off, the windows of the building opposite dark or faintly lit, the wet asphalt reflecting the pale sky, a few \
puddles. Only fine drizzle: barely visible thin streaks, no heavy rain, no splashes. Image 2 is only a reference for image \
quality; copy nothing else from it. Shot like a real early-2000s consumer camcorder home video: true everyday colours, \
clean but slightly soft, not graded, not moody. 16:9. No people. No text, no logos, no brand names." ;;
# ---- 第十版（XD 12-11 定）：一镜到底。寒假前一晚，室友拿借来的 DV 试机，顺手拍下 XD 拎箱子出门赶火车。
#   一条镜头从屋里跟到门口，所以屋门要直接开在院子里：住的是胡同大杂院的平房，不是楼房（楼房出门要下楼，一镜到底接不上）。
#   头套规矩：屋里不放镜子。
# room10：2003 年 1 月夜里，大杂院平房里两个人合住的屋，镜头在室友床上。右边是屋门，挂着厚棉门帘。地上摊着一只箱子。
room10) REF="$HERE/board/ref/01.png"
  PROMPT="$LOOK An empty shot of a small rented one-storey room in an old Beijing courtyard house (a hutong siheyuan), a \
winter night in January 2003, shared by two young men, one of them a computer nerd. Seen from the corner of one bed, \
looking across the room. Left: a wooden desk under a window with small square panes, the glass dark outside with a little \
frost in the corners; on the desk a beige CRT monitor and a beige computer tower, a keyboard, a warm desk lamp switched \
on, a stack of computer books, spindles of CDs, a small hub with green lights, a few coiled grey network cables. In the \
middle of the floor an open, half-packed dark-blue soft suitcase on wheels lying flat, a few folded clothes in it. Right: \
the old wooden door to the courtyard, its upper half small glass panes, with a heavy quilted dark-blue cotton door curtain \
hanging in front of it, the Beijing winter kind. Beside the door a coat hook with a dark navy padded winter jacket and a \
scarf. A small cast-iron coal stove with a tin chimney pipe running up and out, a kettle on it. Whitewashed walls, a little \
worn but clean, an old calendar and a hand-drawn network diagram pinned up, a bare bulb on the ceiling. Warm tungsten \
light, cosy and lived in. No mirror anywhere." ;;
# yard10：从这间屋的门口往外看大杂院。雪夜，地上薄薄一层新雪，正前方七八米是院门。
yard10) REF="$HERE/board/ref/08.png"
  PROMPT="$LOOK View from just inside the open wooden door of a small one-storey room, looking out into an old Beijing \
courtyard house (a hutong siheyuan) on a winter night in January 2003, light snow falling. The door frame and the edge \
of a heavy quilted dark-blue cotton door curtain pushed aside edge the picture. Outside: a small brick-paved courtyard \
under a thin fresh layer of snow, untouched, no footprints. Straight ahead, about eight metres away, the courtyard gate: \
an old double wooden gate with worn red paint, standing open onto the dark hutong. A single warm bare bulb in a tin shade \
above the gate lights the falling snow, big soft flakes drifting slowly, only a few. Along the left, grey brick walls and \
the lit paper-and-glass windows of the neighbours, warm yellow; a stack of round coal briquettes under a sheet of plastic, \
a pile of winter cabbages covered with an old quilt, an old bicycle with snow on its seat. On the right a bare jujube tree \
with snow on its branches. Quiet, cold, beautiful. Only light snow, not a blizzard." ;;
# ---- 第十版改（XD 12-13）："不要故作深沉，不要阴沉沉、很沉重，太 AI 味；画面热闹一点"。
#   第一轮的景是深夜、没人、冷蓝雪地、斑驳的墙，结尾还是空院子脚印，全是"沉"。改成腊月傍晚、快过年：亮、暖、颜色多、有人气。
#   布局不动（拿 room10-a / yard10-a 当第 1 张图），只改气氛和摆设。人不放在空景里，放在关键帧里。
room11) REF="$HERE/set/room10-a-0.png"; REF2="$HERE/board/ref/01.png"
  PROMPT="Image 1 is the room to keep: the same layout and camera position, the desk and window on the left, the door \
with the quilted cotton curtain on the back wall, the coat hook with the navy padded jacket, the coal stove with its \
kettle, the bed edge in the foreground, the suitcase on the floor. Change the mood: make it bright, warm, colourful and \
cheerful, a happy messy room of two young friends a few days before Chinese New Year, early evening. Clean freshly \
whitewashed walls, no stains, no peeling, no grime. Bright even light, as from a ceiling lamp plus the little light on \
the camcorder: everything clearly visible, no dark corners, no gloom. Add life and colour: a red paper-cut and a red \
Chinese knot on the wall, colourful film and band posters, a string of small coloured fairy lights along the window, a \
small TV on a cabinet showing a colourful variety show, a bag of oranges and a plate of sunflower seeds and candy on the \
desk, a thermos with a flower pattern, a guitar leaning on the wall, bright quilts on the bed, a red plastic basin. The \
computer monitor shows a colourful old pixel video game. The window is dusk blue with warm lights outside. Image 2 is \
only a reference for image quality; copy nothing else from it. Shot like a real early-2000s consumer camcorder home \
video: true everyday colours, clean but slightly soft, bright, not graded, not moody. One single frame. 16:9. No people. \
No mirror. No text, no logos, no brand names." ;;
yard11) REF="$HERE/set/yard10-a-0.png"; REF2="$HERE/board/ref/08.png"
  PROMPT="Image 1 is the courtyard to keep: the same view from inside the room door, the same layout, the red gate \
straight ahead, the neighbours windows on the left, the briquettes, the cabbages, the bicycle, the jujube tree on the \
right, the same camera position. Change the mood: make it lively, warm and festive, an early evening a few days before \
Chinese New Year, the sky still deep dusk blue, not black night. Light snow falling, a thin layer on the ground already \
crossed by many footprints and bicycle tracks, an ordinary busy courtyard. Two big round red lanterns glowing on either \
side of the gate, red spring couplet paper strips on the gate posts and on the neighbours doors (plain red, no readable \
writing), strings of small coloured lights along the eaves, every window lit warm with shapes of people inside, steam \
drifting from a kitchen window, a line of red chillies and corn hanging under the eave, a small snowman with a red scarf \
by the tree, a red plastic basin, a child tricycle. Bright enough to see everything, warm light everywhere, cheerful, \
not lonely, not gloomy. Image 2 is only a reference for image quality; copy nothing else from it. Shot like a real \
early-2000s consumer camcorder home video: true everyday colours, clean but slightly soft, not graded, not moody. One \
single frame. 16:9. No people. No logos, no brand names." ;;
# ---- 第十版第三轮（XD 12-13）：第二轮过年装饰、小孩大妈，XD 说"不是这种热闹……不要这么显性、这么多人"，然后"正常一点"。
#   room12 / yard12：第一轮的布局不动，不加装饰，只把深夜冷蓝改成普通的傍晚，屋里就是平常开着灯的样子。
room12) REF="$HERE/set/room10-a-0.png"; REF2="$HERE/board/ref/01.png"
  PROMPT="Image 1 is the room to keep: the same layout, the same objects in the same places, the same camera position. \
Change only the time and the light: an ordinary early evening in winter, just after dark, the ceiling bulb and the desk \
lamp on, the room evenly and normally lit like any lived-in room at that hour, nothing dark, nothing moody. The walls are \
ordinary whitewash, a little old but clean, no stains, no peeling. The window shows the deep blue of early evening. The \
computer monitor shows a plain desktop with a few windows. Add nothing: no decorations, no extra objects. Image 2 is only \
a reference for image quality; copy nothing else from it. Shot like a real early-2000s consumer camcorder home video: \
true everyday colours, clean but slightly soft, not graded. One single frame. 16:9. No people. No mirror. No text, no \
logos, no brand names." ;;
yard12) REF="$HERE/set/yard10-a-0.png"; REF2="$HERE/board/ref/08.png"
  PROMPT="Image 1 is the courtyard to keep: the same view from inside the room door, the same layout and objects, the same \
camera position. Change only the time and the light: an ordinary early evening in winter, just after dark, the sky deep \
blue, not black. The bulb over the gate is on, the neighbours windows are lit in the ordinary way. A thin layer of snow \
on the ground with a few ordinary footprints and a bicycle track, light snow falling. Normal, everyday, not lonely, not \
moody, not cold-blue. Add nothing: no decorations, no lanterns, no people. Image 2 is only a reference for image quality; \
copy nothing else from it. Shot like a real early-2000s consumer camcorder home video: true everyday colours, clean but \
slightly soft, not graded. One single frame. 16:9. No people. No logos, no brand names." ;;
# ---- 第十版第四轮（XD 12-13）："颜色都不大好，所有图"。原因：flare 出的是 AI 爱用的电影调色（屋里橙黄、屋外蓝紫、暗部发灰）。
#   原帖是机头小灯正面平光 + 自动白平衡：近处平、亮、颜色真、饱和；暗部纯黑；灯泡窗户直接冲白；天黑就是黑，不是蓝紫滤镜。
#   room13 / yard13：拿 room12-a / yard12-a 当布局，原帖的帧当颜色和光的参考，不调色。
room13) REF="$HERE/set/room12-a-0.png"; REF2="$HERE/board/ref/01.png"
  PROMPT="Image 1 is the room to keep: the same layout, the same objects in the same places, the same camera position. \
Change only the colour and the light so it looks exactly like image 2, a frame from a real early-2000s consumer \
camcorder home video: copy its colour, light and image quality, nothing else from it. The light comes mostly from the \
small light on top of the camcorder, straight from the camera position: near things are lit flat and bright, with true, \
fairly saturated everyday colours, the wood brown, the walls plain off-white, the quilt its real blue. Automatic white \
balance: neutral, no orange tint, no blue tint, no colour grading, no teal and orange. Shadows are plain dark, not grey, \
not blue. The ceiling bulb and the window glare clip to white the way cheap video does. The window is simply dark night. \
Slightly soft video image. One single frame. 16:9. No people. No mirror. No text, no logos, no brand names." ;;
yard13) REF="$HERE/set/yard12-a-0.png"; REF2="$HERE/board/ref/08.png"
  PROMPT="Image 1 is the courtyard to keep: the same view from inside the door, the same layout and objects, the same \
camera position. Change only the colour and the light so it looks exactly like image 2, a frame from a real early-2000s \
consumer camcorder home video at night: copy its colour, light and image quality, nothing else from it (no rain, no \
umbrella, no person). It is night: the sky is simply black, not blue. The light comes from the bulb over the gate, the \
neighbours windows and a little from the small light on the camcorder: the snow near the camera is lit bright white, \
neutral, not blue, not purple; further away the courtyard falls into plain darkness. The bulb clips to white with a small \
glow. True everyday colours, the gate its real red, the bricks grey. No colour grading, no teal and orange, no blue \
filter. Light snow falling, a few flakes lit white near the camera. Slightly soft video image. One single frame. 16:9. \
No people. No logos, no brand names." ;;
*) echo "room、room2、room9、room10、yard、yard9 或 yard10"; exit 2 ;;
esac

P=$(printf '%s' "$PROMPT" | perl -0pe 's/\\\n//g')   # 单引号里的续行符会原样留下，去掉
[ -n "${DRY:-}" ] && { echo "$P"; exit 0; }
"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 \
  --image "$REF" ${REF2:+--image "$REF2"} --out "$HERE/set" --name "$NAME" --prompt "$P"
