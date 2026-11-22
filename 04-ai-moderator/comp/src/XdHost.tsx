import React from "react";
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing,
} from "remotion";
import { T, ZH, ZH_FONT, HOST } from "./theme";
import { INTRO_SEC } from "./Intro";
import { s, DROP_AT, HIT, T_QUAL } from "./Sample";
import { FilmBody, T_DEPTH, T_TEST, T_END, END_LOGO, D_P, P_ASK } from "./FullFilm";
// @ts-expect-error 纯 JS 台词表，脚本和合成共用
import { XD_LINES } from "./xd-lines.mjs";
import enOpen from "../public/xd/vo/open.words.json";
import enTuring from "../public/xd/vo/turing.words.json";
import enRephr from "../public/xd/vo/rephr.words.json";
import enDepth from "../public/xd/vo/depth.words.json";
import enTest from "../public/xd/vo/test.words.json";
import enEnd from "../public/xd/vo/end.words.json";
import cnOpen from "../public/xd/vo/cn/open.words.json";
import cnTuring from "../public/xd/vo/cn/turing.words.json";
import cnRephr from "../public/xd/vo/cn/rephr.words.json";
import cnDepth from "../public/xd/vo/cn/depth.words.json";
import cnTest from "../public/xd/vo/cn/test.words.json";
import cnEnd from "../public/xd/vo/cn/end.words.json";
import enLen from "../public/xd/clips/len.json";
import cnLen from "../public/xd/clips/cn/len.json";

// XD 主持版（2026-11-05 XD 定的结构）：XD 像博主做 reaction 视频一样带观众看 Nina 的发布片。
//   XD 全屏开场 → 缩进右下角小窗 → 小窗陪看整支原片 → 收尾转向镜头、放大成全屏
// 原片一帧不改，整支叠在下面（FilmBody）。原片有人说话时 XD 不出声，只看、反应；没人说话的空档他讲。
//
// 三个版本（Root.tsx）：
//   FullFilmHost     XD 说英文，字幕英文，原片英文
//   FullFilmHostZH   XD 说英文，字幕英文 + 中文，原片双语
//   FullFilmHostCN   XD 说中文，字幕中文 + 英文，原片双语
// 两种语言各有一套镜头和配音（public/xd/clips/、public/xd/vo/ 下，中文版在 cn/ 子目录），动作一样、说的话不同；
// 说的话长短不同，所以开场长度、每句开口时间、整支片长都按各自的配音算（plan）。包袱段 qual 不说话，两版共用一条。
//
// 小窗里一段原片配一条长镜头（scripts/gen-xd-video.mjs，seedance 2.5 参考图生视频），换镜头只在原片自己切段落的时候：
//   B 片头到 logo · C 包袱 · D 炸裂大字 · E 01 深访 · F 02 产品测试 · G 收尾
// （v3 用 5 秒短片轮流拼，XD 动作反复、每隔几秒跳一下。）
// 每条长镜头里最多一句台词，模型自己说，声音换成 XD 的（scripts/gen-xd-sts.mjs），和画面同一条时间轴。
// 台词在原片里有一个能说的窗口（前后都不能压到原片对白）；在窗口里挑一个开口时间，让这条镜头尽量从开头放起，
// 再按开口时间决定从镜头的哪一秒放起。

type Lang = "en" | "cn";
type Word = { text: string; start: number; end: number };
const VO: Record<Lang, Record<string, Word[]>> = {
  en: { open: enOpen, turing: enTuring, rephr: enRephr, depth: enDepth, test: enTest, end: enEnd },
  cn: { open: cnOpen, turing: cnTuring, rephr: cnRephr, depth: cnDepth, test: cnTest, end: cnEnd },
};
// 每条镜头的实际时长（scripts/install-xd-clips.mjs 装镜头时量的）
const LEN: Record<Lang, Record<string, number>> = { en: enLen, cn: { ...cnLen, qual: (enLen as Record<string, number>).qual } };
const dir = (lang: Lang, id: string) => (lang === "en" || id === "qual" ? "" : `${lang}/`);
const clipSrc = (lang: Lang, id: string) => `xd/clips/${dir(lang, id)}${id}.mp4`;
const voSrc = (lang: Lang, id: string) => `xd/vo/${dir(lang, id)}${id}.mp3`;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.65, 0, 0.35, 1);
const MARGIN = 0.05;   // 不放到镜头最后一帧
const SHRINK = 0.6;    // 全屏缩成小窗 / 小窗放大成全屏用的时间
const XFADE = 4;       // 帧：和原片的硬切一起换，只留一点点溶解

// 小窗的长镜头。from–to 是这条镜头占的那段原片；say 是这条里那句台词，lo–hi 是开口时间能落的窗口；
// 排好以后 at 是开口时间，inn 从镜头第几秒放起，rate 播放速度（镜头比这段原片短一点时稍微放慢，不循环）
type Take = { clip: string; from: number; to: number; say?: string; lo?: number; hi?: number };
type Placed = Take & { at?: number; inn: number; rate: number };

// ---------- 时间线（秒，从这支片子第 0 帧算），按这一版的配音算 ----------
const plan = (lang: Lang) => {
  const W = VO[lang], len = LEN[lang];
  const span = (id: string) => W[id].at(-1)!.end - W[id][0].start;
  const OPEN_LEN = W.open.at(-1)!.end + 0.5 + SHRINK;   // A 全屏开场：说完最后一句转头看左边，然后缩
  const FILM0 = OPEN_LEN - SHRINK;                       // 原片从开始缩的那一刻在下面放起，缩完正好露出片头
  const M = (t: number) => FILM0 + INTRO_SEC + t;        // 原片正片时间 → 这支片子的时间
  const OUTRO_AT = M(T_END[0] + END_LOGO + 1.6);         // logo 落定 1.6 秒后，XD 转向镜头，小窗放大成全屏
  const END_SAY = OUTRO_AT + 0.5;
  const END_AT = END_SAY + (len.end - MARGIN - W.end[0].start);   // 收尾镜头放完整支片就结束（说完以后还有挥手）
  const takes: Take[] = [
    // B 片头 + 冷开场 + 主标 + logo：冷开场 AI 那句问完、主标第一拍以后才说，包袱段对白开始前说完
    { clip: "turing", from: FILM0, to: M(T_QUAL[0]), say: "turing", lo: M(HIT[0] + 0.1), hi: M(T_QUAL[0]) - span("turing") - 0.2 },
    // C 包袱：全程不说话
    { clip: "qual", from: M(T_QUAL[0]), to: M(DROP_AT) },
    // D 炸裂大字
    { clip: "rephr", from: M(DROP_AT), to: M(T_DEPTH[0]), say: "rephr", lo: M(DROP_AT + 0.2), hi: M(T_DEPTH[0]) - span("rephr") - 0.1 },
    // E 01 深访：章节卡上念章节名，受访者 D_P 秒后开口
    { clip: "depth", from: M(T_DEPTH[0]), to: M(T_TEST[0]), say: "depth", lo: M(T_DEPTH[0]), hi: M(T_DEPTH[0] + D_P) - span("depth") - 0.1 },
    // F 02 产品测试：章节卡上念章节名，AI P_ASK 秒后开口
    { clip: "test", from: M(T_TEST[0]), to: M(T_END[0]), say: "test", lo: M(T_TEST[0]), hi: M(T_TEST[0] + P_ASK) - span("test") - 0.1 },
    // G 收尾：先看大字，转向镜头时放大成全屏，说最后一句
    { clip: "end", from: M(T_END[0]), to: END_AT, say: "end", lo: END_SAY, hi: END_SAY },
  ];
  const placed: Placed[] = takes.map((k) => {
    const segLen = k.to - k.from, l = len[k.clip] - MARGIN;
    if (!k.say) {
      const inn = 0.3;   // 开头几帧和底图一样、还没动，跳过
      return { ...k, inn, rate: Math.min(1, (l - inn) / segLen) };
    }
    const w0 = W[k.say][0].start;
    // 想让镜头从 0.3 秒放起：开口时间 = from + (w0 - 0.3)，再夹到窗口里
    const at = Math.min(k.hi!, Math.max(k.lo!, k.from + w0 - 0.3));
    // 开口那一刻，镜头正好放到 w0；开口之后剩下的镜头不够撑到这段结束时，整条稍微放慢
    const rate = Math.min(1, (l - w0) / (k.to - at));
    const inn = w0 - (at - k.from) * rate;
    if (k.hi! < k.lo!) console.warn(`XD ${lang} ${k.clip}：台词太长，窗口放不下，差 ${(k.lo! - k.hi!).toFixed(2)} 秒`);
    if (inn < 0) console.warn(`XD ${lang} ${k.clip}：开口太早，开头差 ${(-inn).toFixed(2)} 秒`);
    return { ...k, at, inn: Math.max(0, inn), rate };
  });
  return { lang, W, span, OPEN_LEN, FILM0, OUTRO_AT, END_AT, total: s(END_AT), placed };
};
type Plan = ReturnType<typeof plan>;
const PLANS: Record<Lang, Plan> = { en: plan("en"), cn: plan("cn") };
export const HOST_TOTAL: Record<Lang, number> = { en: PLANS.en.total, cn: PLANS.cn.total };

// 小窗的位置（1920×1080 里）
const PIP = { w: 448, h: 252, right: 40, bottom: 40 };
const rect = (p: number) => {   // p: 0 = 全屏，1 = 小窗
  const w = interpolate(p, [0, 1], [1920, PIP.w]), h = interpolate(p, [0, 1], [1080, PIP.h]);
  const x = interpolate(p, [0, 1], [0, 1920 - PIP.right - PIP.w]), y = interpolate(p, [0, 1], [0, 1080 - PIP.bottom - PIP.h]);
  return { left: x, top: y, width: w, height: h, borderRadius: interpolate(p, [0, 1], [0, 20]) };
};

const Clip: React.FC<{ src: string; startFrom?: number; rate?: number }> = ({ src, startFrom = 0, rate = 1 }) => (
  <OffthreadVideo src={staticFile(src)} startFrom={s(startFrom)} playbackRate={rate} muted
    style={{ width: "100%", height: "100%", objectFit: "cover" }} />
);
const Fade: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, frames], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

// 字幕第二行（xd-lines.mjs 的 sub）："短语@锚"，锚是上面那行从这里开始的几个字/词；按顺序往后找，说到锚时这段出来
const norm = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const subChunks = (words: Word[], sub: string): [string, number][] => {
  let from = 0;
  return [...sub.matchAll(/\s*(.+?)@(\S+)/g)].map(([, text, anchor]) => {
    let i = from;
    while (i < words.length && !norm(words.slice(i).map((w) => w.text).join("")).startsWith(norm(anchor))) i++;
    if (i === words.length) throw new Error(`字幕锚 "${anchor}" 在 "${words.map((w) => w.text).join(" ")}" 里找不到`);
    from = i + 1;
    return [text, words[i].start];
  });
};
const latinEnd = /[A-Za-z0-9'’]$/, latinStart = /^[A-Za-z0-9]/;

// XD 的字幕：全屏时放下面正中，小窗时放在小窗上方、靠右。
// 上面一行是 XD 说的原话（英文逐词、中文逐字出来）；第二行是翻译（英文版双语时是中文，中文版是英文）。
// 整句一开始就排好版（还没说到的字透明），说到哪儿显到哪儿，字幕框不会边说边变宽、换行
const XdLine: React.FC<{ plan: Plan; id: string; pip: boolean; second: boolean }> = ({ plan, id, pip, second }) => {
  const f = useCurrentFrame();
  const words = plan.W[id], w0 = words[0].start;
  const t = f / 30 + w0;   // 这段从开口那一刻放起
  const endT = words.at(-1)!.end;
  const fade = interpolate(t, [w0, w0 + 0.15, endT + 0.15, endT + 0.4], [0, 1, 1, 0], clamp);
  const cn = plan.lang === "cn";
  // 上面一行：英文词之间留空；中文字之间不留，中文里夹的英文词（atypica AI Interview）前后留
  const gap = (i: number) => !cn || (i < words.length - 1 && (latinEnd.test(words[i].text) || latinStart.test(words[i + 1].text)));
  const main: React.CSSProperties = cn
    ? { fontFamily: ZH_FONT, fontSize: pip ? 28 : 46, letterSpacing: "0.02em" }
    : { fontFamily: T.display, fontSize: pip ? 28 : 46, letterSpacing: "-0.02em" };
  const subFont: React.CSSProperties = cn
    ? { fontFamily: T.display, fontSize: pip ? 20 : 32, letterSpacing: "-0.01em" }
    : { fontFamily: ZH_FONT, fontSize: pip ? 22 : 36, letterSpacing: "0.03em" };
  const box: React.CSSProperties = pip
    ? { position: "absolute", right: PIP.right, bottom: PIP.bottom + PIP.h + 16, maxWidth: 560, justifyContent: "flex-end" }
    : { position: "absolute", left: 0, right: 0, bottom: 90, justifyContent: "center" };
  const rise = (a: number): React.CSSProperties => {
    const p = interpolate(t - a, [0, 0.12], [0, 1], clamp);
    return { display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * 8}px)` };
  };
  return (
    <div style={{ ...box, display: "flex", opacity: fade }}>
      <div style={{
        padding: pip ? "12px 20px" : "22px 34px", borderRadius: pip ? 16 : 22, background: "rgba(10,10,10,0.72)",
        backdropFilter: "blur(18px)", border: `1px solid ${T.line}`, display: "flex", gap: 14, alignItems: "baseline",
      }}>
        <span style={{ fontFamily: T.mono, fontSize: pip ? 16 : 20, letterSpacing: "0.14em", color: "#FF9A3C" }}>XD</span>
        <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span style={{ ...main, fontWeight: 500, color: T.text, lineHeight: 1.2 }}>
            {words.map((w, i) => <span key={i} style={{ ...rise(w.start), marginRight: gap(i) ? "0.26em" : 0 }}>{w.text}</span>)}
          </span>
          {second && <span style={{ ...subFont, fontWeight: 400, color: "rgba(250,250,250,0.72)", lineHeight: 1.3, marginTop: pip ? 6 : 10, minHeight: "1.3em" }}>
            {subChunks(words, XD_LINES[id].sub[plan.lang]).map(([text, a], i) => <span key={i} style={rise(a)}>{cn && i ? " " + text : text}</span>)}
          </span>}
        </span>
      </div>
    </div>
  );
};

// XD 说一句：声音（换声后的，和画面同一条时间轴）+ 字幕，从开口前 0.05 秒放起（模型偶尔开口前嘟囔，不带进来）
const Say: React.FC<{ plan: Plan; id: string; at: number; pip: boolean; second: boolean }> = ({ plan, id, at, pip, second }) => {
  const w0 = plan.W[id][0].start, len = plan.span(id) + 0.5;
  return (
    <>
      <Sequence from={s(at - 0.05)} durationInFrames={s(len)} layout="none">
        <Audio src={staticFile(voSrc(plan.lang, id))} startFrom={s(w0 - 0.05)} />
      </Sequence>
      <Sequence from={s(at)} durationInFrames={s(len)}><XdLine plan={plan} id={id} pip={pip} second={second} /></Sequence>
    </>
  );
};

const Window: React.FC<{ plan: Plan }> = ({ plan }) => {
  const f = useCurrentFrame();
  const shrink = interpolate(f, [s(plan.FILM0), s(plan.OPEN_LEN)], [0, 1], { ...clamp, easing: ease });
  const grow = interpolate(f, [s(plan.OUTRO_AT), s(plan.OUTRO_AT + SHRINK)], [0, 1], { ...clamp, easing: ease });
  const p = shrink * (1 - grow);
  return (
    <div style={{
      position: "absolute", ...rect(p), overflow: "hidden", background: "#000",
      boxShadow: p > 0 ? `0 18px 50px rgba(0,0,0,${0.55 * p})` : undefined,
      outline: p > 0 ? `${2 * p}px solid rgba(255,154,60,${0.9 * p})` : undefined,
    }}>
      {/* A 全屏开场 */}
      <Sequence durationInFrames={s(plan.OPEN_LEN)}><Clip src={clipSrc(plan.lang, "open")} /></Sequence>
      {/* B–G 长镜头。B 在开始缩小的那一刻换上，切换藏在缩放动作里；其余和原片的硬切一起换 */}
      {plan.placed.map((k) => (
        <Sequence key={k.clip} from={s(k.from)} durationInFrames={s(k.to - k.from) + XFADE}>
          <Fade frames={XFADE}><Clip src={clipSrc(plan.lang, k.clip)} startFrom={k.inn} rate={k.rate} /></Fade>
        </Sequence>
      ))}
    </div>
  );
};

// lang：XD 说哪种话；zh：原片用双语字幕，XD 的字幕也加第二行（中文版总是双语）
export const XdHostFilm: React.FC<{ lang?: Lang; zh?: boolean }> = ({ lang = "en", zh = false }) => {
  const plan = PLANS[lang];
  const second = zh || lang === "cn";
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [plan.total - 12, plan.total], [0, 1], clamp);
  return (
    <ZH.Provider value={second}>
    <HOST.Provider value={true}>
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={s(plan.FILM0)} durationInFrames={s(plan.OUTRO_AT + SHRINK - plan.FILM0)}><FilmBody /></Sequence>
      <Window plan={plan} />
      <Say plan={plan} id="open" at={plan.W.open[0].start} pip={false} second={second} />
      {plan.placed.filter((k) => k.say).map((k) => <Say key={k.say} plan={plan} id={k.say!} at={k.at!} pip={k.say !== "end"} second={second} />)}
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
    </AbsoluteFill>
    </HOST.Provider>
    </ZH.Provider>
  );
};

// 合成前核对用：每条镜头放哪一段、开口在哪、会不会不够长（need ≤ len）。渲染时在终端打印（--log=info）
export const XD_PLAN = Object.fromEntries((["en", "cn"] as Lang[]).map((lang) => [lang, PLANS[lang].placed.map((k) => ({
  clip: k.clip, from: +k.from.toFixed(2), to: +k.to.toFixed(2), at: k.at && +k.at.toFixed(2),
  inn: +k.inn.toFixed(2), rate: +k.rate.toFixed(2), need: +(k.inn + (k.to - k.from) * k.rate).toFixed(2), len: LEN[lang][k.clip],
}))]));
console.info("XD_PLAN " + JSON.stringify(XD_PLAN));
