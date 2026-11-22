// XD 小窗的台词配音。声音是 gen-xd-voice.mjs 出的候选 1（2026-11-05 XD 挑的）。
//   node --env-file=../../.env scripts/gen-xd-vo.mjs [台词 id ...]
// 第一次跑先把候选 1 存成正式声音，voice id 记在 ../../audio/xd-voice/voice.json。
// 输出 ../public/xd/vo/<id>.mp3，逐字时间戳 ../public/xd/vo/<id>.json（字幕逐词出用），参数记在 ../../audio/xd-voice/vo-<id>.json
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import fs from "node:fs";
import path from "node:path";
import { XD_LINES } from "../src/xd-lines.mjs";

const VOICE_DIR = path.resolve(import.meta.dirname, "../../audio/xd-voice");
const OUT = path.resolve(import.meta.dirname, "../public/xd/vo");
fs.mkdirSync(OUT, { recursive: true });
const MODEL = "eleven_multilingual_v2";

const client = new ElevenLabsClient();
const voiceFile = path.join(VOICE_DIR, "voice.json");
if (!fs.existsSync(voiceFile)) {
  const design = JSON.parse(fs.readFileSync(path.join(VOICE_DIR, "design.json"), "utf8"));
  const v = await client.textToVoice.create({
    voiceName: "XD host (cr-films)", voiceDescription: design.voiceDescription,
    generatedVoiceId: design.previews[0].generatedVoiceId,
  });
  fs.writeFileSync(voiceFile, JSON.stringify({ voiceId: v.voiceId, from: "cand-1.mp3" }, null, 2));
}
const { voiceId } = JSON.parse(fs.readFileSync(voiceFile, "utf8"));

const only = process.argv.slice(2);
for (const [id, line] of Object.entries(XD_LINES).filter(([id]) => !only.length || only.includes(id))) {
  const r = await client.textToSpeech.convertWithTimestamps(voiceId, { text: line.en, modelId: MODEL });
  fs.writeFileSync(path.join(OUT, `${id}.mp3`), Buffer.from(r.audioBase64, "base64"));
  fs.writeFileSync(path.join(OUT, `${id}.json`), JSON.stringify(r.alignment));
  fs.writeFileSync(path.join(VOICE_DIR, `vo-${id}.json`), JSON.stringify({ voiceId, modelId: MODEL, text: line.en }, null, 2));
  const a = r.alignment;
  console.log(id, a.characterEndTimesSeconds.at(-1).toFixed(2) + "s");
}
