#!/usr/bin/env bash
# 09 第八版成片：10 段 MiniMax 首帧视频按故事顺序硬切（家用摄像机就是一段段按开关录的；黄线每段都在画面里，是贯穿的线）。
#   bash scripts/assemble-v8.sh      在 09-xd-minidv/ 下跑，输出 final/xd-yellow-cable-v8.mp4
# 画面取舍：
#   03 用 03b 的前 2.2 秒：三条 03 在 2.5 秒左右都会把前景头套往前歪、露出真头发，只留点头前"镜前停一拍"。
#   04 只留前 3.6 秒：最后一秒镜头怼到腿上。
# 声音：不用 MiniMax 配的声音（转写查出笑声、音乐，且对短声音判断不稳）。整条另铺 scripts/gen-sfx.sh 出的音效：
#   屋里底噪从开头铺到楼道（06 压低一点）；07 他站到楼门口时交叉淡到室外毛毛雨，铺到结尾；
#   两条底噪混音前各自标准化到 -26 LUFS（雨声原文件很小、尖峰多，先压缩、标准化到 -24，再固定加 9 dB，量出来和屋里底噪差不多响），插头声 -22。
#   02 他拧上插头、灯亮起来的那一下（02 起点后 1.6 秒）放插头声。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"; cd "$HERE"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
# 段号:文件:起点:时长
SEGS="01:v8-01:0:5.167
02:v8-02:0:4.458
03:v8-03b:0:2.2
04:v8-04:0:3.6
05:v8-05:0:4.458
06:v8-06:0:5.167
07:v8-07:0:5.167
08:v8-08:0:6.583
09:v8-09:0:5.167
10:v8-10:0:6.583"
LIST="$T/list.txt"; : > "$LIST"
echo "$SEGS" | while IFS=: read -r n f ss d; do
  ffmpeg -v error -y -ss "$ss" -t "$d" -i "vid/$f.mp4" -an -c:v libx264 -crf 17 -pix_fmt yuv420p -r 24 "$T/$n.mp4"
  echo "file '$T/$n.mp4'" >> "$LIST"
done
ffmpeg -v error -y -f concat -safe 0 -i "$LIST" -c copy "$T/video.mp4"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$T/video.mp4")
# 各段起点（秒）：由时长累加
S02=5.167; S06=$(echo "5.167+4.458+2.2+3.6+4.458" | bc); S07=$(echo "$S06+5.167" | bc)
PLUG=$(echo "($S02+1.6)*1000/1" | bc)
X=0.6   # 室内转室外的交叉淡化时长
ROOM_END=$(echo "$S07+$X" | bc); RAIN_LEN=$(echo "$DUR-$S07+0.1" | bc)
mkdir -p final
ffmpeg -v error -y -i "$T/video.mp4" -stream_loop -1 -i sfx/room.mp3 -stream_loop -1 -i sfx/rain.mp3 -i sfx/plug.mp3 \
  -filter_complex "\
[1:a]loudnorm=I=-26,atrim=0:$ROOM_END,asetpts=PTS-STARTPTS,volume='if(gte(t,$S06),0.6,1)':eval=frame,afade=t=out:st=$S07:d=$X[room];\
[2:a]acompressor=threshold=-36dB:ratio=8:attack=3:release=80:makeup=12dB,loudnorm=I=-24,volume=9dB,atrim=0:$RAIN_LEN,asetpts=PTS-STARTPTS,afade=t=in:d=$X,adelay=$(echo "$S07*1000/1" | bc):all=1[rain];\
[3:a]loudnorm=I=-22,adelay=$PLUG:all=1[plug];\
[room][rain][plug]amix=inputs=3:duration=longest:normalize=0,atrim=0:$DUR,alimiter=limit=0.8[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -ar 48000 -ac 2 final/xd-yellow-cable-v8.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 final/xd-yellow-cable-v8.mp4
