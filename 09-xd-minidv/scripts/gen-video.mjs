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
const REFS = ["home90c-base", "front", "back", "three-quarter"].map((f) => `${U}/${f}.png`);

// 第二版（12-07）：XD 说第一版像韩国女孩的场景，要偏中式、90 年代计算机那种感觉，还在家里；人设是那个年代中国的
//   "乔布斯、比尔·盖茨"——在家里写软件的年轻创业者。底图换成 img/base90-0.png（S3 上叫 home90-base.png）。
const STYLE = "Late-1990s Chinese home camcorder tape: faded colours, video noise, soft focus, slight interlacing, colour "
  + "bleeding, auto-exposure breathing, handheld and candid, filmed by his friend who is in the room with him. "
  + "Real-world sound only, no music.";
// 第三版（12-07）：XD 说头歪了、不合逻辑。自检出的毛病：头套和身子不同向（身子朝屏幕，脸朝镜头）、近景里头套歪着被肩膀顶起、
//   扶头套时整只箱子转过去、墙上镜子里的像对不上、过肩镜头头套占满半个画面、暖壶倒水时变成电水壶。
//   改法：底图换成侧坐、头套和身子同向（home90b-base.png）；去掉镜子和扶头套；不拍过肩近景；头套写成头盔，跟着胸口转。
// 第四版（12-07）：XD 说故事照第一版（门口收拾 → 拿伞出门 → 楼道试伞 → 走进雨里 → 走远 → 朋友喊，他回头挥手），
//   只把场景换成 90 年代中国家里；结尾那句不要台湾腔的"路上小心"。底图 home90c-base.png：家门口收拾公文包。
//   第三版自检出的头套规矩全保留（跟着胸口转、不碰头套、不吃喝、没有镜子、不拍过肩近景）。
const CHAR = "The man is the one in image 1, a young software founder of that era, like a Chinese Bill Gates in his early days; "
  + "images 2-4 show his head from the front, back and three-quarter view. He wears a big rigid crumpled-orange-paper box head "
  + "covering his whole head and neck: pixel face printed on the front (X left eye, green pixel right eye in a black square, "
  + "pixel smile), plain orange paper on the sides and back, a grey stepped top with a small hook. White shirt, navy zip-up "
  + "jacket, grey trousers, a black pager on his belt, a worn black briefcase.";
const HEAD = "The box head is worn like a helmet and moves with his body: it always sits level and straight on his shoulders, "
  + "never tilts, never slides, never floats, and always points where his chest points. We see the printed face only when his "
  + "whole body faces the camera; from behind we see the plain orange back. The box never bends or changes shape and the "
  + "printed face never moves. He never touches the box head, never eats or drinks. No mirrors anywhere. The camera stays at "
  + "least two metres away and always shows his whole upper body.";

const TAKES = {
  // 屋里到楼道：门口收拾公文包 → 摘下门后的黑伞 → 开门进昏暗的楼道 → 在楼道里撑开伞试一下，收好往下走
  a: `${STYLE} ${CHAR} ${HEAD} Scene: the entryway of an ordinary 1990s Chinese apartment on a rainy night, exactly as in image 1: `
    + `wooden front door with a 1997 calendar, a black long umbrella on a hook, a shoe rack, a coat rack, and through the doorway `
    + `the little room with his PC and CRT glowing blue. `
    + `Shot 1: by the door he slips a floppy disk into his briefcase and snaps it shut. `
    + `Shot 2: he turns back to the little room, switches off the green desk lamp; only the blue CRT glow remains. `
    + `Shot 3: he takes the black umbrella off the hook behind the door. `
    + `Shot 4: he opens the door into a dim concrete stairwell of an old Chinese residential building: a bare bulb, bicycles `
    + `parked on the landing, a coal-briquette stack, hand-painted notices on the wall. Under the flickering bulb he pops the `
    + `umbrella open once to test it, folds it again and goes down the stairs. `
    + `Sound: rain on the window, the briefcase clasp, the lamp switch, the door creaking, footsteps echoing in the stairwell.`,
  // 楼下到雨里：楼门口撑伞走进大雨 → 大院里走（自行车棚、路灯）→ 背影走远 → 朋友在楼门口喊，他回头挥手
  b: `${STYLE} ${CHAR} ${HEAD} Scene: the courtyard of an old 1990s Chinese residential compound at night in heavy rain: `
    + `five-storey brick apartment blocks, a covered bicycle shed full of bicycles, a yellow street lamp, wet concrete with `
    + `puddles, a small corner shop with a lit sign. `
    + `Shot 1: at the building entrance he opens the black umbrella and steps out into the pouring rain, briefcase in hand. `
    + `Shot 2: side view, he walks past the bicycle shed, rain drumming on the umbrella. `
    + `Shot 3: from behind, his back slowly grows smaller across the wet courtyard under the street lamp. `
    + `Shot 4: the friend, still filming from the building entrance, shouts in a Beijing accent "慢点儿啊！"; far away he turns `
    + `his whole body around and waves back with the briefcase hand. `
    + `Sound: heavy rain, rain on the umbrella, footsteps in puddles, a bicycle bell far away, the friend's voice close to the mic.`,
};

const id = process.argv[2];
if (!TAKES[id]) throw new Error(`id 是 ${Object.keys(TAKES).join(" / ")} 之一`);
const out = execFileSync(path.join(MAIN, "03-ghost-mv/bin/cr-video"), [
  "--model", "doubao-seedance-2-5-260628", "--duration", "15", "--aspect-ratio", "16:9",
  "--out", path.join(HERE, "vid"), "--name", `home90c-${id}`,
  ...REFS.flatMap((r) => ["--reference-image", r]), "--prompt", TAKES[id],
], { encoding: "utf8" });
console.log(out.trim().split("\n").at(-1));
