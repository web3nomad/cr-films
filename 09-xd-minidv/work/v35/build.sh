set -eo pipefail
out=../../final/v35
export PYTHONPATH=../v32:../v28:../v13/libs
python3 film.py | ffmpeg -v error -f rawvideo -s 1344x756 -pix_fmt bgr24 -r 24 -i - -i ../../final/v28/change.mp4 -map 0:v -map 1:a -map 1:s -c copy -c:v libx264 -preset fast -crf 15 -pix_fmt yuv420p -metadata title=改一下 -movflags faststart -y "$out/change.mp4"
ffmpeg -v error -i "$out/change.mp4" -map 0 -c copy -c:v libx264 -crf 21 -vf scale=896:504 -movflags faststart -y "$out/mobile.mp4"
for f in ../../final/v28/change.mp4 "$out/change.mp4" "$out/mobile.mp4"; do
 ffprobe -v error -show_entries stream=duration,nb_frames -of csv "$f"
 ffmpeg -v error -i "$f" -map 0:a -c copy -f hash -
done
ffmpeg -v error -i "$out/change.mp4" -vf "fps=2,scale=176:100,tile=8x10" -frames:v 1 -q:v 2 -y check.jpg
ffmpeg -v error -i "$out/change.mp4" -vf "select='eq(n,42)+eq(n,120)+eq(n,250)+eq(n,420)+eq(n,577)+eq(n,888)',scale=560:-2,tile=2x3" -frames:v 1 -q:v 2 -y "$out/desk.jpg"
