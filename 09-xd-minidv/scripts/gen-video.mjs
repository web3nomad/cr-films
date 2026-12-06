// 09 XD MiniDV 试片：两段 15 秒，doubao-seedance-2-5 参考图生视频，每段一个提示词里写 4 个分镜（学小红书那条
// "2000 年代 MiniDV 家用录像"：风格写成器材、人物写到细节、每个分镜一件小事、拍摄的人是片里的朋友、只有现场声）。
//   node scripts/gen-video.mjs a|b       在 09-xd-minidv/ 下跑，输出 vid/<id>.mp4 和 .json
// 参考图（S3 cr-film-refs/<UUID>/，UUID 见 refs.txt）：1 底图 img/base1-0.png（镜子前扶正头套，管画质、布景和人），
//   2–4 定妆照第二版正面、背面、四分之三侧（characters/xd/cells/01、03、05），转身、背影时头套不走样。
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const HERE = path.resolve(import.meta.dirname, "..");
const MAIN = path.join(process.env.HOME, "workspace/muse/cr-films");
const UUID = readFileSync(path.join(HERE, "refs.txt"), "utf8").trim();
const U = `https://bmrlab-prod.s3.cn-north-1.amazonaws.com.cn/atypica/public/cr-film-refs/${UUID}`;
const REFS = ["minidv-base", "front", "back", "three-quarter"].map((f) => `${U}/${f}.png`);

const STYLE = "Early-2000s MiniDV home video: faded colours, digital noise, soft focus, slight interlacing, auto-exposure "
  + "breathing, handheld and candid, filmed by his friend who follows him with the camcorder. Real-world sound only, no music.";
const CHAR = "The man is the one in image 1; images 2-4 show his head from the front, back and three-quarter view. He wears a big "
  + "rigid crumpled-orange-paper box head covering his whole head and neck: pixel face printed on the front (X left eye, green "
  + "pixel right eye in a black square, pixel smile), plain orange paper on the sides and back, a grey stepped top with a small "
  + "hook. The box head never bends, never changes shape from any angle, and the printed face never moves. Black hoodie, dark "
  + "jeans, white sneakers, a canvas tote bag on his shoulder.";

const TAKES = {
  // 屋里到楼道：镜子 → 拿伞 → 开门 → 楼道里试伞
  a: `${STYLE} ${CHAR} Scene: the entryway of an old apartment on a rainy night, as in image 1: a wall mirror, a wooden shoe `
    + `cabinet, a black umbrella by the door, a rain-streaked window. `
    + `Shot 1: he stands at the mirror and straightens the box head with both hands; the mirror shows its plain orange back. `
    + `Shot 2: he leans to the mirror and taps the box head, checking how he looks today. `
    + `Shot 3: he bends down and pulls the folded black umbrella from beside the door. `
    + `Shot 4: he opens the door into a dim, echoing stairwell and, under the flickering light, pops the umbrella open once to `
    + `test it, then folds it again. `
    + `Sound: rain on the window, his footsteps, the door creaking, the umbrella snapping open, stairwell echo.`,
  // 楼下到雨里：撑伞走进大雨 → 小区路上背影 → 朋友在楼门口喊，他回头挥手
  b: `${STYLE} ${CHAR} Scene: outside an old apartment building in a Seoul-style residential alley at night, heavy rain, wet `
    + `asphalt reflecting street lamps, brick walls, potted plants. `
    + `Shot 1: at the building entrance he opens the black umbrella and steps out into the pouring rain. `
    + `Shot 2: side view, he walks along the alley, rain drumming on the umbrella, the box head dry under it. `
    + `Shot 3: from behind, his back slowly grows smaller down the wet alley under the umbrella. `
    + `Shot 4: the friend, still filming from the doorway, calls out in Mandarin "路上小心！拜拜！"; far away he turns around `
    + `and waves back with his free hand. `
    + `Sound: heavy rain, rain on the umbrella, footsteps in puddles, the friend's voice close to the camcorder mic.`,
};

const id = process.argv[2];
if (!TAKES[id]) throw new Error(`id 是 ${Object.keys(TAKES).join(" / ")} 之一`);
const out = execFileSync(path.join(MAIN, "03-ghost-mv/bin/cr-video"), [
  "--model", "doubao-seedance-2-5-260628", "--duration", "15", "--aspect-ratio", "16:9",
  "--out", path.join(HERE, "vid"), "--name", id,
  ...REFS.flatMap((r) => ["--reference-image", r]), "--prompt", TAKES[id],
], { encoding: "utf8" });
console.log(out.trim().split("\n").at(-1));
