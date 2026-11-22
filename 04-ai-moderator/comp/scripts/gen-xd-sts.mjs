// XD 说话段的声音：视频模型自己"说"台词（手势跟着它自己的语音节奏走），
// 再用 ElevenLabs speech-to-speech 换成 XD 的声音（voice.json，候选 1），语速和停顿不变，所以声画是对上的。
//   node --env-file=../../.env scripts/gen-xd-sts.mjs <台词 id> <视频.mp4> [--lang cn]      --lang cn：XD 说中文的版本（默认 en）
// 输出 ../public/xd/vo/<id>.mp3（和视频同一时间轴，0 秒对齐视频 0 秒），
//      ../public/xd/vo/<id>.words.json（逐词时间，英文逐词、中文逐字，字幕用），参数记在 ../../audio/xd-voice/sts-<id>.json
// 中文版放在 ../public/xd/vo/cn/ 下，参数记在 sts-cn-<id>.json
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { XD_LINES } from "../src/xd-lines.mjs";

const args = process.argv.slice(2);
const li = args.indexOf("--lang");
const lang = li >= 0 ? args.splice(li, 2)[1] : "en";
const [id, video] = args;
if (!id || !video) throw new Error("用法: gen-xd-sts.mjs <id> <video.mp4> [--lang cn]");
const VOICE_DIR = path.resolve(import.meta.dirname, "../../audio/xd-voice");
const OUT = path.resolve(import.meta.dirname, "../public/xd/vo", lang === "en" ? "" : lang);
fs.mkdirSync(OUT, { recursive: true });
const MODEL = "eleven_multilingual_sts_v2";
const { voiceId } = JSON.parse(fs.readFileSync(path.join(VOICE_DIR, "voice.json"), "utf8"));

// 视频里的原声 → wav
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "xd-sts-"));
const wav = path.join(tmp, "in.wav");
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "44100", wav]);

const client = new ElevenLabsClient();
const stream = await client.speechToSpeech.convert(voiceId, {
  audio: fs.createReadStream(wav), modelId: MODEL, removeBackgroundNoise: true,
});
const chunks = [];
for await (const c of stream) chunks.push(c);
const mp3 = path.join(OUT, `${id}.mp3`);
fs.writeFileSync(mp3, Buffer.concat(chunks));

// 逐词时间：先转写，找到台词正句从哪儿开始（veo 有时会在"停顿"里先嘟囔几句），
// 只取这一段，再用 forced alignment 按台词原文对时间。字幕用原文，不用转写（转写会把 atypica 写成 "a Typica"）
const line = XD_LINES[id][lang];
// 只留字母和数字比较（中文没有空格，按"转写出的这个词是不是台词的开头"找，英文中文都适用）
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const head = norm(line);
const stt = await client.speechToText.convert({ file: fs.createReadStream(mp3), modelId: "scribe_v1", timestampsGranularity: "word" });
const heard = stt.words.filter((w) => w.type === "word");
let i = heard.length - 1;
while (i > 0 && !(norm(heard[i].text) && head.startsWith(norm(heard[i].text)))) i--;
const t0 = Math.max(0, heard[i].start - 0.05), t1 = heard.at(-1).end + 0.1;
const span = path.join(tmp, "span.wav");
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mp3, "-ss", String(t0), "-to", String(t1), "-ac", "1", "-ar", "44100", span]);
const fa = await client.forcedAlignment.create({ file: fs.createReadStream(span), text: line });
// 中文逐字对齐，标点（！。，）单独成一个词，并回前一个字，字幕里不留空
const words = fa.words.filter((w) => w.text.trim()).reduce((acc, w) => {
  const text = w.text.trim();
  if (acc.length && !norm(text)) acc.at(-1).text += text;
  else acc.push({ text, start: +(w.start + t0).toFixed(3), end: +(w.end + t0).toFixed(3) });
  return acc;
}, []);
// forced alignment 的首字时间常比真实出声晚一两百毫秒（sh 这类清辅音被当成静音），"深度访谈"的"深"被切掉过半个字。
// 用 silencedetect 找首字之前最后一次"静音结束"（真正出声的时刻），把首字提前到那里（偏差太大说明找到的不是这句，就不动）
const det = spawnSync("ffmpeg", ["-i", mp3, "-af", "silencedetect=n=-35dB:d=0.15", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const onset = [...det.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]).filter((t) => t <= words[0].start + 0.05).at(-1);
if (onset !== undefined && onset < words[0].start && words[0].start - onset < 0.5) {
  console.log(`   首字提前 ${(words[0].start - onset).toFixed(3)}s（对齐 ${words[0].start}s → 出声 ${onset}s）`);
  words[0].start = +onset.toFixed(3);
}
fs.writeFileSync(path.join(OUT, `${id}.words.json`), JSON.stringify(words));
fs.writeFileSync(path.join(VOICE_DIR, `sts-${lang === "en" ? "" : lang + "-"}${id}.json`), JSON.stringify({ voiceId, modelId: MODEL, video: path.basename(video), heard: stt.text, line, span: [t0, t1] }, null, 2));
console.log(`${id}: 听到 "${stt.text}"\n   正句 ${words[0].start}s – ${words.at(-1).end}s: ${words.map((w) => w.text).join(" ")}`);
