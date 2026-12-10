#!/usr/bin/env bash
# 09 第九版视频：6 个分镜各一段，MiniMax 首帧生视频，首帧就是 XD 看过说"还不错"的分镜（shots9/，final/board-v9.jpg）。
#   bash scripts/gen-clip9.sh <镜头号 01-06> [后缀]      在 09-xd-minidv/ 下跑，输出 vid/v9-<号><后缀>.mp4
# 一段只做一个动作。声音最后整条另铺（assemble-v9.sh），这里只写"没有人声"让画面里的人不张嘴说话。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
MAIN="$HOME/workspace/muse/cr-films"
N="${1:?镜头号}"
pick() { case "$1" in 05) echo 05b;; 06) echo 06d;; *) echo "$1";; esac; }
F="$HERE/shots9/$(pick "$N")-0.png"

LOOK='Filmed by his roommate on an early-2000s consumer camcorder: natural colours, gentle handheld sway, one continuous \
shot, no cuts. Real, unhurried.'
BOX='He wears a big rigid orange paper box head with a grey stepped pixel top. It sits level on his shoulders like a \
helmet, never tilts, never bends, keeps its sharp straight edges, and always faces exactly where his chest faces. When he \
turns, his whole body turns with it. His hands never touch it.'
QUIET='No speech, no voices, no music.'

case "$N" in
01) D=5; ACT="$BOX Still holding his palm up to block the lens, he steps sideways out of the shot, a little embarrassed; the \
camera follows him playfully and he turns his whole body away toward the mirror, waving the camera off with one hand, and \
goes back to buttoning the jacket. $QUIET" ;;
02) D=5; ACT="$BOX He hoists the beige computer tower a little higher against his chest, gets a better grip on it, and turns \
his whole body toward the door, carrying it carefully. The camera follows. $QUIET" ;;
03) D=5; ACT="$BOX He walks steadily away from the camera along the stairwell landing, carrying the beige tower in both \
arms; the camera follows a few steps behind. $QUIET" ;;
04) D=5; ACT="$BOX He stands still in the doorway with his back to the camera, looking out at the drizzle. After a moment his \
whole upper body bends a little to look down at the computer in his arms, then straightens to look at the rain again. A \
quiet beat. Fine drizzle only. $QUIET" ;;
05) D=5; ACT="$BOX Kneeling on the step, he pulls the knot of the denim sleeves tight on top of the wrapped computer, pats the \
bundle once, then lifts it in his arms and stands up, ready to go. Fine drizzle beyond him. $QUIET" ;;
06) D=6; ACT="$BOX He keeps walking away across the wet courtyard in his white T-shirt, the wrapped bundle under one arm, \
waving his raised hand back over his shoulder a few times without turning round, then lowering it and walking on toward the \
far building. The camera stays in the doorway. Fine drizzle only. $QUIET" ;;
*) echo "镜头号 01-06"; exit 2 ;;
esac

P=$(printf '%s' "$LOOK $ACT" | perl -0pe 's/\\\n//g')
[ -n "${DRY:-}" ] && { echo "$D s, $F"; echo "$P"; exit 0; }
"$MAIN/03-ghost-mv/bin/cr-video" --model minimax-h3-image-to-video --duration "$D" --first-frame "$F" --timeout 1800 \
  --out "$HERE/vid" --name "v9-$N${2:-}" --prompt "$P"
