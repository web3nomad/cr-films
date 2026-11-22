// XD 小窗的声音：ElevenLabs Voice Design 按描述一次出 3 个候选声音，都念同一段台词，给 XD 挑。
//   node --env-file=../../.env scripts/gen-xd-voice.mjs
// 输出 ../../audio/xd-voice/cand-<n>.mp3，描述、台词、generated_voice_id 记在 ../../audio/xd-voice/design.json
// XD 挑定以后，用 generated_voice_id 存成正式声音再出台词。
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(import.meta.dirname, "../../audio/xd-voice");
fs.mkdirSync(OUT, { recursive: true });

// XD 戴纸板像素头套，在片子右下角像 KOL 一样带观众看 AI 访谈
const DESC = "A young man in his late twenties, an upbeat tech YouTuber talking straight to camera. "
  + "Warm, friendly and energetic but not shouty, natural American accent, casual and confident, clear studio microphone.";
// 试听用的台词：就是英文版的全部 XD 台词（接口要求至少 100 个字符）
const TEXT = "Whoa. Today I'm showing you an AI that runs user interviews. Watch. "
  + "Yep. It passed the Turing test. "
  + "See? It didn't freeze. It rephrased, like a real researcher. "
  + "First, a depth interview. Watch how it digs. "
  + "Now a live product test. She tries it, it asks. "
  + "An hour long. Live. On camera. Go try it.";

const client = new ElevenLabsClient();
const r = await client.textToVoice.design({ voiceDescription: DESC, text: TEXT });
const log = { voiceDescription: DESC, text: TEXT, previews: [] };
r.previews.forEach((p, i) => {
  const f = `cand-${i + 1}.mp3`;
  fs.writeFileSync(path.join(OUT, f), Buffer.from(p.audioBase64, "base64"));
  log.previews.push({ file: f, generatedVoiceId: p.generatedVoiceId, durationSecs: p.durationSecs });
  console.log(f, p.durationSecs);
});
fs.writeFileSync(path.join(OUT, "design.json"), JSON.stringify(log, null, 2));
