// XD 主持版的长镜头：doubao-seedance-2-5-260628 参考图生视频。
//   node scripts/gen-xd-video.mjs <id> [<输出名>] [--lang cn]      id 见下面 TAKES；--lang cn 是 XD 说中文的版本（默认 en）
// 一段原片配一条长镜头（v3 用 5 秒短片轮流拼，XD 动作反复、每隔几秒跳一下；XD："一直在重复类似动作，还会突然切换一个镜头"）。
// 换镜头只在原片自己切段落的时候。每条里 XD 有自己的反应，台词最多一句，模型自己说（手势跟语音走），声音再换成 XD 的。
// 台词在 src/xd-lines.mjs（en 英文版说的，cn 中文版说的）；同一条镜头两种语言动作一样，只有说的话和口音不同。
// 参考图（S3 cr-film-refs/f23ef11f-…/）：1 场景底图 img/xd-host/base-v10-1.png（桌子左边固定一台显示器，他看的就是它；
//   没有它时模型会各自编一台、或者干脆正对镜头，换镜头时布景跳）；2–4 定妆照第二版的正面、侧面、四分之三侧
//   （characters/xd/cells/01、02、05），模型知道头套每一面长什么样，转头时不会自己编侧面。
// 为什么用 2.5 不用 seedance 2.0：同一句开场 2.0 拖到 7.2 秒，2.5 是 4.3 秒，语速正常。
// 秒数是 XD 在这段里做事的大概时间，合成时按台词实际落在哪一秒对齐（XdHost.tsx）。
// 输出 ../../vid/xd-host5/<名>.mp4（英文）或 ../../vid/xd-host5/cn/<名>.mp4（中文），和 .json
import { execFileSync } from "node:child_process";
import path from "node:path";
import { XD_LINES } from "../src/xd-lines.mjs";

const U = "https://bmrlab-prod.s3.cn-north-1.amazonaws.com.cn/atypica/public/cr-film-refs/f23ef11f-724e-49b5-83ea-71b2b3f9113a";
const REFS = ["base-monitor.png", "front.png", "side.png", "three-quarter.png"].map((f) => `${U}/${f}`);
const CHAR = "Image 1 is the scene and the opening shot. Images 2-4 show the same man from the front, side and three-quarter "
  + "view: a big rigid crumpled-paper box head that covers his head and neck and sits on his shoulders. "
  + "One continuous shot, no cuts, same room and framing as image 1. A tech YouTuber at his desk; the monitor at the left edge of "
  + "the frame is where he watches the video, like a reaction video.";
const RIGID = "The box head is rigid and keeps its exact shape from every angle, as in images 2-4; the printed face never moves. "
  + "Static camera. No music.";

const args = process.argv.slice(2);
const li = args.indexOf("--lang");
const lang = li >= 0 ? args.splice(li, 2)[1] : "en";
// 怎么说：英文版美式口音，中文版普通话（像国内科技博主）
const VOICE = { en: "American", cn: "Mandarin Chinese, like a Chinese tech vlogger," }[lang];
const say = (id, mood) => `says in ${mood} ${VOICE} voice: "${XD_LINES[id][lang]}"`;
// 手势落在哪个词上：英文按原词；中文句子结构不同，按位置说（开头 / 最后几个字）
const on = (en, cn) => (lang === "en" ? `on "${en}"` : cn);
const On = (en, cn) => on(en, cn).replace(/^o/, "O");

const TAKES = {
  // A 全屏开场：对着镜头说，说到最后一句（You gotta see this / 给你们看看）转头看左边的显示器（接下来小窗缩下去，原片出现）
  open: () => ({ duration: 7, prompt: `${CHAR} He talks straight to camera with lively hand gestures that follow his speech, like he `
    + `just found something cool and can't wait to share it. He `
    + `${say("open", "an excited, energetic")} ${On("You gotta see this", "on the last words")} he turns to the monitor on the left `
    + `and leans back to watch it. ${RIGID}` }),
  // B 片头 + 冷开场 + 主标 + logo，约 11 秒；主标打出来（约 8 秒处）他转过来说话
  turing: () => ({ duration: 12, prompt: `${CHAR} For about 8 seconds he silently watches the monitor on the left with growing `
    + `interest, leaning in, then nods. Then he turns to the camera and ${say("turing", "an amused, impressed")} with a knowing nod `
    + `and an open palm toward the monitor, and turns back to it. ${RIGID}` }),
  // C 包袱，约 13 秒，全程不说话：受访者说没听懂（约 4 秒）→ AI 道歉换个说法（约 8 秒起）。两种语言共用这一条
  qual: () => ({ duration: 15, prompt: `${CHAR} He never speaks and never looks at the camera; he keeps watching the monitor on the `
    + `left. Around 4 seconds in he tilts his head, puzzled; around 7 seconds in he laughs silently, shoulders shaking, covering his `
    + `box head with one hand; then he slowly nods, impressed, arms crossed. ${RIGID} No speech.` }),
  // D 炸裂大字，约 6 秒：一开始就转过来说
  rephr: () => ({ duration: 8, prompt: `${CHAR} Right away he turns to the camera and ${say("rephr", "a genuinely surprised, excited")} `
    + `He raises one finger ${on("Wait", "on the first words")} and opens both palms `
    + `${on("actually rephrased it", "on the last words")}, then turns back to the monitor. ${RIGID}` }),
  // E 01 深访，约 11 秒：先念章节名，然后安静看，越凑越近
  depth: () => ({ duration: 12, prompt: `${CHAR} Right away he turns to the camera and ${say("depth", "a curious, friendly")} `
    + `Then he turns back to the monitor on the left and watches silently, leaning in closer and closer, chin on his hand, `
    + `fascinated. He does not speak again. ${RIGID}` }),
  // F 02 产品测试，约 13.5 秒：先念章节名，然后看；她抹护手霜时（约 6 秒）他也搓手
  test: () => ({ duration: 15, prompt: `${CHAR} Right away he turns to the camera and ${say("test", "an upbeat, friendly")} `
    + `Then he turns back to the monitor on the left and watches silently; around 6 seconds in he rubs his own hands together as `
    + `if trying a hand cream, nodding. He does not speak again. ${RIGID}` }),
  // G 收尾，约 8 秒：先看大字约 4 秒，然后转向镜头（小窗这时放大成全屏）说最后一句——他自己想明白了开头那个结果
  end: () => ({ duration: 10, prompt: `${CHAR} For about 4 seconds he silently watches the monitor on the left, nodding. Then he `
    + `turns to the camera and ${say("end", "a genuinely amazed, convinced")} He spreads both hands as if it all makes sense now, `
    + `then gives a small wave goodbye. ${RIGID}` }),
};

const [id, name = id] = args;
if (!TAKES[id]) throw new Error(`id 是 ${Object.keys(TAKES).join(" / ")} 之一`);
if (!VOICE) throw new Error("--lang 是 en 或 cn");
const take = TAKES[id]();
const ROOT = path.resolve(import.meta.dirname, "../../..");
const out = execFileSync(path.join(ROOT, "03-ghost-mv/bin/cr-video"), [
  "--model", "doubao-seedance-2-5-260628", "--duration", String(take.duration),
  "--out", path.join(ROOT, "04-ai-moderator/vid/xd-host5", lang === "en" ? "" : lang), "--name", name,
  ...REFS.flatMap((r) => ["--reference-image", r]), "--prompt", take.prompt,
], { encoding: "utf8" });
console.log(out.trim().split("\n").at(-1));
