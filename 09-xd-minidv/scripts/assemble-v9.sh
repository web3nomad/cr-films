#!/usr/bin/env bash
# 09 第九版成片：6 段 MiniMax 首帧视频按故事顺序硬切（室友拿 DV 一段段按开关录的）。
#   bash scripts/assemble-v9.sh      在 09-xd-minidv/ 下跑，输出 final/xd-first-day-v9.mp4
# 画面取舍（逐格查过）：
#   02 剪在 2.6 秒：之后机箱慢慢变成一块扁平的方板。
#   05 剪在 3.2 秒：之后他站起来身子转向右，头套脸却朝镜头，头身对不上。
# 声音：不用 MiniMax 配的声音。屋里底噪（sfx/room）铺 01-03，03 楼道压低；04 他站到楼门口时交叉淡到雨声（sfx/rain），铺到结尾。
#   室友那一声"欸！伞！你没拿伞！"（sfx/call-5，混进雨声后转写仍完整，scripts/gen-call.sh）在 05 结尾前 0.9 秒喊出，跨过剪接点；06 一开头他往后摆手，是在回应这一声。
#   喊的那 1.7 秒雨声压到 0.3，不然混在雨里转写听成“雨伞拿一下”。
#   雨声原文件小、尖峰多：先压缩、标准化到 -24，再固定加 9 dB（第八版量过，这样和屋里底噪差不多响）。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"; cd "$HERE"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
# 段号:文件:时长
SEGS="01:v9-01:5.167
02:v9-02:2.6
03:v9-03:5.167
04:v9-04:5.167
05:v9-05:3.2
06:v9-06:6.583"
LIST="$T/list.txt"; : > "$LIST"
echo "$SEGS" | while IFS=: read -r n f d; do
  ffmpeg -v error -y -t "$d" -i "vid/$f.mp4" -an -c:v libx264 -crf 17 -pix_fmt yuv420p -r 24 "$T/$n.mp4"
  echo "file '$T/$n.mp4'" >> "$LIST"
done
ffmpeg -v error -y -f concat -safe 0 -i "$LIST" -c copy "$T/video.mp4"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$T/video.mp4")
S03=$(echo "5.167+2.6" | bc); S04=$(echo "$S03+5.167" | bc); S06=$(echo "$S04+5.167+3.2" | bc)
CS=$(echo "$S06-0.9" | bc); CALL=$(echo "$CS*1000/1" | bc)
X=0.6
ROOM_END=$(echo "$S04+$X" | bc); RAIN_LEN=$(echo "$DUR-$S04+0.1" | bc)
mkdir -p final
ffmpeg -v error -y -i "$T/video.mp4" -stream_loop -1 -i sfx/room.mp3 -stream_loop -1 -i sfx/rain.mp3 -i "${CALLF:-sfx/call-5.mp3}" \
  -filter_complex "\
[1:a]loudnorm=I=-26,atrim=0:$ROOM_END,asetpts=PTS-STARTPTS,volume='if(gte(t,$S03),0.6,1)':eval=frame,afade=t=out:st=$S04:d=$X[room];\
[2:a]acompressor=threshold=-36dB:ratio=8:attack=3:release=80:makeup=12dB,loudnorm=I=-24,volume=9dB,atrim=0:$RAIN_LEN,asetpts=PTS-STARTPTS,afade=t=in:d=$X,adelay=$(echo "$S04*1000/1" | bc):all=1,volume='if(between(t,$CS-0.15,$CS+1.7),0.3,1)':eval=frame[rain];\
[3:a]loudnorm=I=-20,adelay=$CALL:all=1[call];\
[room][rain][call]amix=inputs=3:duration=longest:normalize=0,atrim=0:$DUR,alimiter=limit=0.8[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -ar 48000 -ac 2 final/xd-first-day-v9.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 final/xd-first-day-v9.mp4
