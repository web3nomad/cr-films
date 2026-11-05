// XD 主持版的视频片段：doubao-seedance-2-5-260628 参考图生视频。
//   node scripts/gen-xd-video.mjs <id> [<输出名>]      id 见下面 SHOTS
// 参考图（S3 cr-film-refs/f23ef11f-…/）：1 场景底图 img/xd-host/base-v9-0.png；2–4 定妆照第二版的正面、侧面、四分之三侧
//   （characters/xd/cells/01、02、05）。给模型看头套每一面长什么样，转头时它就不会自己编侧面。
// 说话的片段让模型自己把台词说出来，手势跟着它的语音走；声音再用 gen-xd-sts.mjs 换成 XD 的声音。
// 为什么用 2.5 不用 seedance 2.0：同一句开场 2.0 拖到 7.2 秒（凑满 8 秒），2.5 是 4.3 秒，语速正常；原片空档很紧。
// 输出 ../../vid/xd-host3/<名>.mp4 和 .json
import { execFileSync } from "node:child_process";
import path from "node:path";

const U = "https://bmrlab-prod.s3.cn-north-1.amazonaws.com.cn/atypica/public/cr-film-refs/f23ef11f-724e-49b5-83ea-71b2b3f9113a";
const REFS = ["base.png", "front.png", "side.png", "three-quarter.png"].map((f) => `${U}/${f}`);
const CHAR = "Image 1 is the scene and the opening shot. Images 2-4 show the same man from the front, side and three-quarter "
  + "view: a big rigid crumpled-paper box head that covers his head and neck and sits on his shoulders.";
const RIGID = "The box head is rigid and keeps its exact shape from every angle, as in images 2-4; the printed face never moves. "
  + "Static camera. No music.";
const talk = (voice, line, action) => `${CHAR} A tech YouTuber at his desk talking to camera, hand gestures that follow his speech. `
  + `He says in ${voice} American voice: "${line}" ${action} ${RIGID}`;

const SHOTS = {
  open: `${CHAR} A tech YouTuber at his desk, talking straight to camera with lively hand gestures that follow his speech. `
    + `He says in an excited, friendly American voice: "Whoa. Today I'm showing you an AI that runs user interviews. Watch." `
    + `On "Watch" he turns his head toward a screen on the left side of the frame and leans back to watch it. ${RIGID}`,
  turing: talk("a confident, friendly", "Yep. It passed the Turing test.", `He nods on "Yep" and gives a thumbs up on "Turing test".`),
  rephr: talk("an impressed, friendly", "See? It didn't freeze. It rephrased, like a real researcher.",
    `He raises one finger on "See?" and opens both palms on "like a real researcher".`),
  depth: talk("a curious, friendly", "Depth interview. Watch it dig.", `He leans in; on "dig" he makes a small digging motion with one hand.`),
  // 小窗在右下角，主画面在它左上方，所以 "Watch" 指向左上
  test: talk("an upbeat, friendly", "Live product test. Watch.",
    `On "Live product test" he rubs his hands together as if applying hand cream; on "Watch" he points up toward the upper left of the frame.`),
  end: talk("a warm, confident", "That's atypica AI Interview. Go try it.",
    `On "Go try it" he points right at the camera, then gives a small wave goodbye.`),
  watch: `${CHAR} A tech YouTuber at his desk silently watching a video on a screen to the left side of the frame. His head stays turned `
    + `toward the left of the frame; he watches attentively, nods slowly now and then, leans back and crosses his arms. He does not speak. `
    + `${RIGID} No speech.`,
};

const [id, name = id] = process.argv.slice(2);
if (!SHOTS[id]) throw new Error(`id 是 ${Object.keys(SHOTS).join(" / ")} 之一`);
const ROOT = path.resolve(import.meta.dirname, "../../..");
const out = execFileSync(path.join(ROOT, "03-ghost-mv/bin/cr-video"), [
  "--model", "doubao-seedance-2-5-260628", "--out", path.join(ROOT, "04-ai-moderator/vid/xd-host3"), "--name", name,
  ...REFS.flatMap((r) => ["--reference-image", r]), "--prompt", SHOTS[id],
], { encoding: "utf8" });
console.log(out.trim().split("\n").at(-1));
