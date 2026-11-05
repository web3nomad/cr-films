// 把 XD 的长镜头装进工程，并量出每条时长写进 len.json（XdHost.tsx 按实际时长排期）。
//   node scripts/install-xd-clips.mjs [--lang cn] [<id>=<文件名> ...]     默认每个 id 用同名文件；挑了别的版本时写 id=文件名
// 英文版：vid/xd-host5/<id>.mp4 → public/xd/clips/<id>.mp4、public/xd/clips/len.json
// 中文版：vid/xd-host5/cn/<id>.mp4 → public/xd/clips/cn/<id>.mp4、public/xd/clips/cn/len.json
//   包袱段 qual 全程不说话，两版共用英文版那条，中文版不装
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const li = args.indexOf("--lang");
const lang = li >= 0 ? args.splice(li, 2)[1] : "en";
const sub = lang === "en" ? "" : lang;
const IDS = ["open", "turing", "qual", "rephr", "depth", "test", "end"].filter((id) => lang === "en" || id !== "qual");
const SRC = path.resolve(import.meta.dirname, "../../vid/xd-host5", sub);
const OUT = path.resolve(import.meta.dirname, "../public/xd/clips", sub);
fs.mkdirSync(OUT, { recursive: true });
const pick = Object.fromEntries(args.map((a) => a.split("=")));
const lenFile = path.join(OUT, "len.json");
const len = fs.existsSync(lenFile) ? JSON.parse(fs.readFileSync(lenFile, "utf8")) : {};
for (const id of IDS) {
  const src = path.join(SRC, `${pick[id] ?? id}.mp4`);
  if (!fs.existsSync(src)) { console.log(`${id}: 没有 ${path.basename(src)}`); continue; }
  fs.copyFileSync(src, path.join(OUT, `${id}.mp4`));
  len[id] = +Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], { encoding: "utf8" })).toFixed(3);
  console.log(`${id}: ${path.basename(src)} ${len[id]}s`);
}
fs.writeFileSync(lenFile, JSON.stringify(len, null, 2));
