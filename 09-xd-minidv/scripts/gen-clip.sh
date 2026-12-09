#!/usr/bin/env bash
# 09 第八版视频：每个分镜一段，MiniMax 首帧生视频，首帧就是 XD 看过的分镜静帧（shots/<号>-0.png，本地文件 MiniMax 直接收）。
#   bash scripts/gen-clip.sh <镜头号 01-10> [后缀]      在 09-xd-minidv/ 下跑，输出 vid/v8-<号><后缀>.mp4
# v8-03 第一条：点头时前景头套往前歪、露出真头发，镜子里却不动；改成极小的整身点头（03b/03c）。
# 一段只做一个动作，时长 4-6 秒，剪起来约 45 秒。没有台词；MiniMax 总会出声，写明只要环境声。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"
N="${1:?镜头号}"

# 选定的分镜（和 final/board-v8.jpg 一致）
# macOS 自带 bash 3.2 没有关联数组，用 case
pick() { case "$1" in 04) echo 04b;; 05) echo 05d;; 06) echo 06c;; 07) echo 07b;; 08) echo 08d;; 09) echo 09b;; 10) echo 10b;; *) echo "$1";; esac; }
F="$HERE/shots/$(pick "$N")-0.png"

LOOK='Filmed by his friend on an early-2000s consumer camcorder with the on-camera light on: natural colours, gentle \
handheld sway, one continuous shot, no cuts. Slow, quiet, real.'
BOX='He wears a big rigid orange paper box head with a grey stepped pixel top. It sits level on his shoulders like a \
helmet, never tilts, never bends, keeps its sharp straight edges, and always faces exactly where his chest faces. His \
hands never touch it.'
CABLE='The thick bright yellow cable stays one unbroken line.'
QUIET='Sound: only the room or the rain, no music, no speech, no voices.'

case "$N" in
01) D=5; ACT="He finishes buttoning the denim jacket in the mirror, top button last, then straightens the collar with both \
hands and stands still for a beat, looking at himself. The camera stays over his shoulder. $QUIET Light rain on the window." ;;
02) D=4; ACT="He pushes the brass connector into the socket and gives it a small twist to lock it. The instant it locks, the \
row of amber lamps above his hand flickers and then glows steadily, one after another. He holds still, watching the lamps. \
$QUIET A soft click, the hum of the machine." ;;
03) D=5; ACT="He stands still in front of the mirror with the yellow coil on his shoulder and looks at himself. A long pause. \
Then he gives one tiny nod, barely visible: his whole upper body and the box dip together by a \
finger's width and come back; the box never tilts on his shoulders and never lifts, no gap appears under it. The \
reflection in the mirror moves exactly with him. He does not turn around. $CABLE $QUIET The hum of the machines." ;;
04) D=4; ACT="His hand lifts the folded black umbrella out of the wooden stand while his sneakers step on toward the door; \
the yellow cable slides across the floor after him. The camera stays low. $CABLE $QUIET Footsteps on the wooden floor." ;;
05) D=4; ACT="Nobody is in the room. Everything is still except the yellow cable on the floor, which slides slowly and \
steadily toward the open door, being pulled from outside, and the green oscilloscope trace moving. The amber lamps glow. \
$CABLE $QUIET The hum of the machines, distant footsteps going down stairs." ;;
06) D=5; ACT="$BOX He walks steadily down the stairs away from the camera, step by step, the umbrella in his hand; the \
yellow cable pays out from the coil on his shoulder and lies down on the steps behind him. The camera follows a few steps \
behind. He does not look back. $CABLE $QUIET Footsteps echoing in the stairwell, the fluorescent hum." ;;
07) D=5; ACT="$BOX He stands in the doorway facing the drizzle with his back to the camera. He takes one breath, his \
shoulders rising and falling once, then pushes the black umbrella open above him with a firm snap and steps out onto the \
wet ground. The camera stays inside. $CABLE $QUIET Fine drizzle, the snap of the umbrella." ;;
08) D=6; ACT="$BOX The camera stays in the doorway. He walks away steadily across the wet courtyard toward the lit window, \
the umbrella tilted over the coil on his shoulder, never looking back; the yellow cable pays out behind him along the \
shining ground. Only a fine drizzle. $CABLE $QUIET Fine drizzle, his footsteps." ;;
09) D=5; ACT="$BOX He stands still at the foot of the building and looks up at the lit window, the box head tilting up a \
little with his gaze, his whole upper body leaning back slightly with it. He waits. Fine drizzle drifts in the lamp light. \
$CABLE $QUIET Fine drizzle." ;;
10) D=6; ACT="$BOX Far away under the lit window, facing the camera, he raises the brass end of the yellow cable high above \
his head like a salute and holds it there. Behind him the lit window goes dark and light again, twice, a slow blink. He \
keeps the salute. Fine drizzle. $CABLE $QUIET Fine drizzle." ;;
*) echo "镜头号 01-10"; exit 2 ;;
esac

P=$(printf '%s' "$LOOK $ACT" | perl -0pe 's/\\\n//g')
[ -n "${DRY:-}" ] && { echo "$D s, $F"; echo "$P"; exit 0; }
"$MAIN/03-ghost-mv/bin/cr-video" --model minimax-h3-image-to-video --duration "$D" \
  --first-frame "$F" --timeout 1800 \
  --out "$HERE/vid" --name "v8-$N${2:-}" --prompt "$P"
