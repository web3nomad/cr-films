#!/usr/bin/env bash
# 09 第六版成片：v6-a-2（镜子 → 楼道）接 v6-b-6（门口 → 小雨 → 回头挥手），共 30 秒。
#   bash scripts/assemble.sh      在 09-xd-minidv/ 下跑，输出 final/xd-beijing-v6.mp4
# 声音只修一处：MiniMax 把朋友那声"慢点啊"放在第二段第 0–0.7 秒，他要到第 10 秒才回头。
#   把喊声挪到第二段 9.3 秒（他回头前），原位置用 1.0–1.75 秒的雨声补上。
# 不加颗粒和调色：原帖的好看是家用摄像机的干净平光，第五版加噪点是误解。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
A="$HERE/vid/v6-a-2.mp4"; B="$HERE/vid/v6-b-6.mp4"
CALL_AT=9300   # 毫秒，第二段里喊声的新位置

ffmpeg -loglevel error -y -i "$A" -i "$B" -filter_complex "\
[1:a]asplit=3[b1][b2][b3];\
[b1]atrim=1.0:1.75,asetpts=PTS-STARTPTS[fill];\
[b2]atrim=0.75,asetpts=PTS-STARTPTS[rest];\
[fill][rest]concat=n=2:v=0:a=1[bed];\
[b3]atrim=0:0.72,asetpts=PTS-STARTPTS,afade=t=out:st=0.6:d=0.12,adelay=${CALL_AT}|${CALL_AT}[call];\
[bed][call]amix=inputs=2:duration=first:normalize=0[bmix];\
[0:a]afade=t=out:st=14.9:d=0.18[aa];\
[bmix]afade=t=in:d=0.15[bb];\
[0:v][aa][1:v][bb]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k "$HERE/final/xd-beijing-v6.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$HERE/final/xd-beijing-v6.mp4"
