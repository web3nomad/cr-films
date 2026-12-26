#!/usr/bin/env bash
# 09 第六版：这身打扮的一图多角度定妆照。前后两段、所有模型都拿它当角色参考。
#   bash scripts/gen-sheet.sh [名字]      在 09-xd-minidv/ 下跑，输出 img/<名字>-0.png，再用 split-sheet.py 拆格
#
# 为什么要：第五版两段各自用一张场景图当参考，身材衣服被模型编了两次，XD 说"前后完全是两个人"；
#   也从没写过瘦，人被画得又宽又粗。XD："我是个 geek，应该要是瘦瘦的"。
# sheet-geek：身材对了，但头套缩小、只到下巴，侧面露头发脖子；只针对这点补一句，出 sheet-geek2。
# 头套照定妆照第二版（characters/xd/cells/ 正面、背面、四分之三侧 + mask.jpg 头套道具图），身体和衣服在这里一次定下来。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"          # bin/cr-image 按自身位置读主仓库根 .env
XD="$MAIN/characters/xd"
NAME="${1:-sheet-geek}"

PROMPT='Images 1-3 show a character wearing a big rigid crumpled-orange-paper box head; image 4 is that box head alone as a prop. \
Create a full turnaround character reference sheet of this character in a new outfit. Keep the box head exactly as in images 1-4: \
same pixel face on the front, plain orange paper sides and back, grey stepped top with the little hook, straight bottom edge \
resting on his shoulders, no skin showing. \
The box is as big and deep as in images 1-3: it comes all the way down over his neck and its bottom edge sits on his \
shoulders in every view, so no hair, neck or skin shows from any side. \
Body: a tall, very slim young man, narrow shoulders, thin arms and wrists, long thin legs, a lanky computer geek build. \
Outfit, Beijing around 2002: a faded grey zip hoodie, slightly loose on his thin frame, over a blue-and-grey plaid flannel \
shirt, a conference lanyard with a plain white badge, a black digital watch, straight dark jeans, worn white canvas sneakers, \
a black laptop backpack on one shoulder. \
Show front, both sides, back and both three-quarter views, full body, standing relaxed. Soft even daylight. \
Lay it out as a clean grid of equal-size panels on one plain light grey background, one view per panel, no text, no labels.'

"$MAIN/03-ghost-mv/bin/cr-image" --model gpt-image-2.5-flare --size 3840x2160 --timeout 900 \
  --image "$XD/cells/01.png" --image "$XD/cells/03.png" --image "$XD/cells/05.png" --image "$XD/mask.jpg" \
  --out "$HERE/img" --name "$NAME" --prompt "$PROMPT"
