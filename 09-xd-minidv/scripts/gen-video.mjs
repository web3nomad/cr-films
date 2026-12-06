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
const REFS = ["home90-base", "front", "back", "three-quarter"].map((f) => `${U}/${f}.png`);

// 第二版（12-07）：XD 说第一版像韩国女孩的场景，要偏中式、90 年代计算机那种感觉，还在家里；人设是那个年代中国的
//   "乔布斯、比尔·盖茨"——在家里写软件的年轻创业者。底图换成 img/base90-0.png（S3 上叫 home90-base.png）。
const STYLE = "Late-1990s Chinese home camcorder tape: faded colours, video noise, soft focus, slight interlacing, colour "
  + "bleeding, auto-exposure breathing, handheld and candid, filmed by his friend who is in the room with him. "
  + "Real-world sound only, no music.";
const CHAR = "The man is the one in image 1, a young software founder of that era, like a Chinese Bill Gates in his early days; "
  + "images 2-4 show his head from the front, back and three-quarter view. He wears a big rigid crumpled-orange-paper box head "
  + "covering his whole head and neck: pixel face printed on the front (X left eye, green pixel right eye in a black square, "
  + "pixel smile), plain orange paper on the sides and back, a grey stepped top with a small hook. The box head never bends, "
  + "never changes shape from any angle, and the printed face never moves. White shirt with rolled-up sleeves, grey suit "
  + "trousers, a belt with a black pager clipped on it.";
const ROOM = "Scene: the small room of an ordinary 1990s Chinese apartment used as his home office, exactly as in image 1: "
  + "beige PC tower and CRT monitor with a blue code editor, stacks of floppy disks, a green desk lamp, an enamel tea mug, a "
  + "thermos, a bookshelf of computer manuals, a wall calendar, a wall clock, a small mirror on the wall, a lace-curtained window.";

const TAKES = {
  // 深夜写代码：敲键盘 → 换软盘 → 呼机响了看一眼 → 起身倒热水，对着小镜子扶正头套
  a: `${STYLE} ${CHAR} ${ROOM} Late at night. `
    + `Shot 1: close on his hands typing fast on the clattering keyboard, the blue screen glowing. `
    + `Shot 2: he pulls a floppy disk out of the PC, slots in another one, the drive whirrs. `
    + `Shot 3: the pager on his belt beeps; he unclips it, reads the small screen, nods, clips it back. `
    + `Shot 4: he stands up, pours hot water from the thermos into the enamel mug, then glances at the small mirror on the wall `
    + `and straightens his box head with both hands; the mirror shows its plain orange back. `
    + `Sound: keyboard clatter, floppy drive whirring, pager beeping, water pouring, a ticking wall clock, distant traffic.`,
  // 天亮程序跑通：窗外泛白 → 回车，屏幕跑出结果 → 朋友问"成了？"他转身竖大拇指 → 把软盘举到镜头前
  b: `${STYLE} ${CHAR} ${ROOM} Early dawn, pale blue light in the window, the desk lamp still on. `
    + `Shot 1: he sits at the desk, leans in, and presses the Enter key with one finger. `
    + `Shot 2: over his shoulder, the CRT screen fills with scrolling text and a simple window pops up; he freezes, leans closer. `
    + `Shot 3: the friend behind the camcorder asks in Mandarin "成了？"; he spins around on the chair toward the camera and gives `
    + `a big thumbs-up with both hands. `
    + `Shot 4: he ejects a floppy disk and holds it right up to the camcorder lens, proud, then stretches his arms wide. `
    + `Sound: the Enter key, the PC beeping, the floppy drive, chair creaking, birds outside, the friend's voice close to the mic.`,
};

const id = process.argv[2];
if (!TAKES[id]) throw new Error(`id 是 ${Object.keys(TAKES).join(" / ")} 之一`);
const out = execFileSync(path.join(MAIN, "03-ghost-mv/bin/cr-video"), [
  "--model", "doubao-seedance-2-5-260628", "--duration", "15", "--aspect-ratio", "16:9",
  "--out", path.join(HERE, "vid"), "--name", `home90-${id}`,
  ...REFS.flatMap((r) => ["--reference-image", r]), "--prompt", TAKES[id],
], { encoding: "utf8" });
console.log(out.trim().split("\n").at(-1));
