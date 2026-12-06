#!/usr/bin/env bash
# 09 XD 家用录像试片：第一镜的底图。flare 照定妆照第二版（characters/xd/cells/ 正面、侧面、背面、四分之三侧）出一张
# 90 年代末家用摄像机录像截图。
#   bash scripts/gen-base.sh [名字]      在 09-xd-minidv/ 下跑，输出 img/<名字>-0.png 和 .json
# 第二版（12-07）：XD 说第一版像韩国女孩的场景；要偏中式、90 年代计算机那种感觉，还是在家里。
#   人设是那个年代中国的"乔布斯、比尔·盖茨"：在家里写软件的年轻创业者。头套不变，衣服和布景换。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"          # bin/cr-image 按自身位置读主仓库根 .env
CELLS="$MAIN/characters/xd/cells"
NAME="${1:-base}"
PROMPT='A frame grabbed from a late-1990s Chinese home camcorder tape: faded colours, video noise, soft focus, slight \
interlacing, a little colour bleeding, the timestamp style of a consumer camcorder is NOT shown. Handheld, filmed by a friend. \
Scene: a small room in an ordinary 1990s Chinese apartment at night, used as a home office. A desk against the wall with a beige \
586 PC tower and a bulky beige CRT monitor showing a blue DOS-style code editor, a mechanical keyboard, a stack of 3.5-inch floppy \
disks, a green-shaded desk lamp, an enamel mug with tea, a thermos flask. A bookshelf full of thick computer manuals, a paper \
wall calendar, a wall clock, a window with a mosquito screen and lace curtain, whitewashed walls with green-painted lower half. \
A small mirror hangs on the wall beside the desk. \
Character: the man in images 1-4, a young software founder of that era, like a Chinese Bill Gates or Jobs in his early days. \
He wears a big rigid crumpled-orange-paper box head that covers his whole head and neck and sits on his shoulders, exactly as \
in images 1-4: pixel face printed on the front (X left eye, green pixel right eye in a black square, pixel smile, a darker orange \
strip on the right), plain orange paper on the sides and back, a grey stepped top with a small hook. \
1990s clothes: a white shirt with sleeves rolled up, tucked into grey suit trousers, a belt with a pager clipped on it, black \
leather shoes. A navy zip-up jacket hangs on the back of his chair. \
He sits at the desk turned three-quarter to the camera, one hand on the keyboard, looking at the screen. The small mirror on the \
wall shows the plain orange back of his box head. Ordinary, candid, lived-in, not staged, no other people. 16:9.'
"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 2048x1152 \
  --image "$CELLS/01.png" --image "$CELLS/02.png" --image "$CELLS/03.png" --image "$CELLS/05.png" \
  --out "$HERE/img" --name "$NAME" --prompt "$PROMPT"
