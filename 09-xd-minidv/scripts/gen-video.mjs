// 09 XD MiniDV 试片，第五版（12-08，从头重做）：两段 15 秒，doubao-seedance-2-5 参考图生视频，接起来像一个 30 秒不剪的长镜头。
//   node scripts/gen-video.mjs a|b       在 09-xd-minidv/ 下跑，输出 vid/v5-<id>.mp4 和 .json
//
// 学参考片（小红书"2000 年代 MiniDV 家用录像"）的：一个手持长镜头不剪；朋友拿 DV 贴身跟拍；过肩照镜子开场；
//   光从屋里暖黄 → 楼道冷绿日光灯 → 屋外蓝灰大雨；事情少、节奏慢；镜头停在楼门口，看他走进雨里、走远、回头挥手。
// 两段在楼门口接：a 从镜子前跟到楼门口他撑开伞；b 镜头停在门口不动，看他走进雨里。
// 头套规矩（第三版自检得来）：头套像头盔跟着胸口转、他不碰头套、不吃喝；镜子只在开场，镜像必须和真人一致。
// 参考图（S3 cr-film-refs/<UUID>/，UUID 见 refs.txt）：1 这一段的底图（v5-mirror / v5-street），
//   2–4 定妆照第二版正面、背面、四分之三侧（characters/xd/cells/01、03、05）。
// 第一到第四版的提示词在 git 历史里（d0dbc1f、b141a7d）。
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const HERE = path.resolve(import.meta.dirname, "..");
const MAIN = path.join(process.env.HOME, "workspace/muse/cr-films");
const UUID = readFileSync(path.join(HERE, "refs.txt"), "utf8").trim();
const U = `https://bmrlab-prod.s3.cn-north-1.amazonaws.com.cn/atypica/public/cr-film-refs/${UUID}`;
const refs = (base) => [base, "front", "back", "three-quarter"].map((f) => `${U}/${f}.png`);

const LOOK = "Early-2000s MiniDV home video, one continuous handheld take with no cuts, filmed by his friend who walks "
  + "right behind him with the camcorder: soft focus, gentle digital noise, auto-exposure breathing as the light changes, "
  + "slightly blown practical lights, muted colour, intimate and cinematic, slow unhurried pace. Real sound only, no music.";
const MAN = "The man is the one in image 1; images 2-4 show his box head from the front, back and three-quarter view. "
  + "A young computer geek in Beijing around 2002: faded grey zip hoodie over a plaid flannel shirt, a conference lanyard "
  + "with a badge, a black digital watch, dark jeans, worn canvas sneakers, a black laptop backpack. He wears a big rigid "
  + "crumpled-orange-paper box head covering his whole head and neck: pixel face printed on the front, plain orange paper on "
  + "the sides and back, a grey stepped top with a small hook. The box head is worn like a helmet: level, straight, always "
  + "pointing where his chest points, never bending or changing shape; the printed face never moves. He never touches it. "
  + "It is a crisp cube of stiff card with sharp straight edges, the same size in every frame, and the grey stepped pixel top "
  + "with its little hook is always on top of it, from behind too; it never turns into a soft paper bag.";

const TAKES = {
  // 屋里 → 楼道 → 楼门口：镜子前拉拉链、理工牌 → 看表 → 摘下门边的伞、开门 → 冷绿日光灯楼道下楼 → 楼门口撑开伞（b 从这里接）
  a: {
    base: "v5-mirror", prompt: `${LOOK} ${MAN} `
      + "It starts exactly as image 1: warm tungsten entryway of an old Beijing apartment on a rainy night, over his shoulder, "
      + "the soft plain orange back of the box head in the foreground and his front reflected in the wall mirror. The "
      + "reflection always matches him exactly. "
      + "He zips the hoodie up to the collar and straightens the lanyard badge, looking at himself for a moment. "
      + "He glances down at his digital watch. "
      + "He takes a folded black umbrella from the hook by the stickered door and opens the door; the camera follows close "
      + "behind him at about two metres, always showing the whole box head with its grey stepped top and his shoulders. "
      + "Into a dim stairwell of an old Beijing apartment block lit by a flickering cold-green fluorescent tube: painted green "
      + "lower walls, small ads stencilled on the plaster, a bicycle on the landing. He walks down the stairs, the camera "
      + "following. "
      + "At the bottom the building door is open onto heavy night rain; he stops in the doorway and pops the black umbrella open. "
      + "Sound: rain on the window, a zipper, keys, the door creaking, footsteps echoing in the stairwell, the fluorescent hum, "
      + "the rain getting louder, the umbrella snapping open.",
  },
  // 楼门口不动：他走进大雨 → 背影穿过院子越走越远 → 朋友在门口喊"慢点儿啊！" → 他远远地整个人转过来挥手
  b: {
    base: "v5-street", prompt: `${LOOK} ${MAN} `
      + "It starts exactly as image 1: the friend stands still in the doorway of the old Beijing apartment block, filming out "
      + "into the heavy night rain, cold blue-grey light, a white street lamp, a bicycle shelter, a red taxi, a lit corner shop. "
      + "The camera stays in the doorway the whole time, only gently handheld. "
      + "He walks away under the black umbrella, rain drumming on it, splashing through puddles past the bicycle shelter. "
      + "His back slowly grows small in the rain. "
      + "The friend calls out in a Beijing accent, close to the camcorder mic: \"慢点儿啊！\" "
      + "Far away he stops, turns his whole body around to face the camera, and waves once with his free hand, then turns and "
      + "walks on. "
      + "Sound: heavy rain, rain on the umbrella, footsteps in puddles, a taxi passing with a hiss of tyres, the friend's voice.",
  },
};

const id = process.argv[2];
const t = TAKES[id];
if (!t) throw new Error(`id 是 ${Object.keys(TAKES).join(" / ")} 之一`);
const out = execFileSync(path.join(MAIN, "03-ghost-mv/bin/cr-video"), [
  "--model", "doubao-seedance-2-5-260628", "--duration", "15", "--aspect-ratio", "16:9",
  "--out", path.join(HERE, "vid"), "--name", `v5-${id}${process.argv[3] ?? ""}`,
  ...refs(t.base).flatMap((r) => ["--reference-image", r]), "--prompt", t.prompt,
], { encoding: "utf8" });
console.log(out.trim().split("\n").at(-1));
