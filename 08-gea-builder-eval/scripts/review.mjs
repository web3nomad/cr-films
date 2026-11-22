// 生成审阅页：每个镜头左边是讲稿那一页（或问答卡），右边是讲解词。只在本机。
import fs from "node:fs";
import path from "node:path";
import { SCRIPT } from "./script.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let n = 0;
const rows = SCRIPT.map((s) => {
  n++;
  const left = s.slide
    ? `<img src="src/slides/${String(s.slide).padStart(2, "0")}.png" loading="lazy"><div class="tag">讲稿第 ${s.slide} 页</div>`
    : `<div class="card"><div class="kicker">${esc(s.card.kicker)}</div><h3>${esc(s.card.title)}</h3><ul>${s.card.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div><div class="tag q">新增卡片 · 讲稿里没有，按逐字稿整理</div>`;
  return `<section class="${s.card ? "qa" : ""}"><div class="l">${left}</div><div class="r"><div class="no">#${n}</div>${s.say.map((t) => `<p>${esc(t)}</p>`).join("")}</div></section>`;
}).join("\n");
const chars = SCRIPT.flatMap((s) => s.say).join("").length;
const html = `<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>08 讲解词审阅</title><style>
:root{--bg:#F5F5F4;--fg:#1c1c1c;--mute:#777;--green:#007C00;--line:#e2e2e0}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.75 -apple-system,"PingFang SC",sans-serif}
header{padding:28px 32px 8px;max-width:1500px;margin:auto}h1{margin:0;font-size:24px}header p{color:var(--mute);margin:6px 0}
section{display:grid;grid-template-columns:minmax(0,46%) minmax(0,1fr);gap:28px;max-width:1500px;margin:0 auto;padding:22px 32px;border-top:1px solid var(--line)}
section.qa{background:#eef6ee}.l img{width:100%;border:1px solid var(--line);border-radius:6px;display:block}
.tag{font-size:13px;color:var(--mute);margin-top:6px}.tag.q{color:var(--green);font-weight:600}
.card{background:#fff;border-radius:6px;padding:22px 26px;border:1px solid var(--line)}.kicker{color:var(--green);font-size:13px;font-weight:600}
.card h3{margin:4px 0 10px;font-size:20px}.card ul{margin:0;padding-left:20px}
.no{color:var(--mute);font-size:13px}.r p{margin:0 0 8px}
@media(max-width:800px){section{grid-template-columns:1fr;padding:18px 16px}header{padding:20px 16px 4px}}
</style></head><body><header><h1>08 · GEA Agent Builder 101 讲解课 · 讲解词审阅</h1>
<p>${SCRIPT.length} 个镜头：讲稿 55 页全部覆盖，另加 ${SCRIPT.filter((s) => s.card).length} 张现场问答卡（绿色底）。共 ${chars} 字，按语速估约 ${Math.round(chars / 4.5 / 60)} 分钟。</p></header>
${rows}</body></html>`;
fs.writeFileSync(path.join(ROOT, "review.html"), html);
console.log(path.join(ROOT, "review.html"));
