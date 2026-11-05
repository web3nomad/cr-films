import React from "react";
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing,
} from "remotion";
import { T, ZH, HOST } from "./theme";
import { INTRO_SEC } from "./Intro";
import { s, DROP_AT, HIT } from "./Sample";
import { FilmBody, T_DEPTH, T_TEST, T_END, END_LOGO } from "./FullFilm";
import openW from "../public/xd/vo/open.words.json";
import turingW from "../public/xd/vo/turing.words.json";
import rephrW from "../public/xd/vo/rephr.words.json";
import depthW from "../public/xd/vo/depth.words.json";
import testW from "../public/xd/vo/test.words.json";
import endW from "../public/xd/vo/end.words.json";

// XD 主持版（2026-11-05 XD 定的结构）：XD 像博主做测评视频一样带观众看 Nina 的发布片。
//   XD 全屏开场 → 缩进右下角小窗 → 小窗陪看整支原片 → 放大成全屏收尾
// 原片一帧不改，整支叠在下面（FilmBody）。原片有人说话时 XD 不出声，只在小窗里看、点头；没人说话的空档他来讲。
// XD 说话的每段视频是 veo3.1-fast 图生视频，模型自己把台词说出来，手势跟着它的语音走；
// 声音再用 ElevenLabs speech-to-speech 换成 XD 的声音（scripts/gen-xd-sts.mjs），和视频同一条时间轴，所以声画对得上。
// 首帧都是同一张底图（img/xd-host/base-v6-1.png），段与段之间交叉淡化。

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.65, 0, 0.35, 1);

// 每段说话视频里的逐词时间（视频自己的时间轴）
type Word = { text: string; start: number; end: number };
const ALL_WORDS: Record<string, Word[]> = { open: openW, turing: turingW, rephr: rephrW, depth: depthW, test: testW, end: endW };
// veo 说得比空档长的两句，只用前半句（原片节奏不动）：
//   rephr 只到 "See? It didn't freeze."——后半句 "It rephrased" 屏幕上正好是大字 IT REPHRASES
//   test 只到 "Live product test."
const USE: Record<string, number> = { rephr: 4, test: 3 };
const WORDS: Record<string, Word[]> = Object.fromEntries(Object.entries(ALL_WORDS).map(([k, w]) => [k, w.slice(0, USE[k] ?? w.length)]));
const CLIP_LEN = 8.0;  // veo 固定 8 秒
// turing 那段说完 0.3 秒后头套歪了、露出下巴，提早收
const TAIL: Record<string, number> = { turing: 0.2 };
// 从视频里剪出来用的那一段：开口前 0.4 秒到说完后 0.5 秒（只用半句时，在下一个词开口前收住）
const cut = (id: string) => {
  const w = WORDS[id], next = ALL_WORDS[id][w.length];
  const inn = Math.max(0, w[0].start - 0.4);
  const out = Math.min(CLIP_LEN, w.at(-1)!.end + (TAIL[id] ?? 0.5), next ? next.start - 0.1 : Infinity);
  return { inn, out, len: out - inn, lead: w[0].start - inn };
};

// ---------- 时间线（秒，从这支片子第 0 帧算） ----------
const SHRINK = 0.6;                           // 全屏缩成小窗用的时间
const OPEN_LEN = cut("open").out + SHRINK;    // 全屏开场：说完以后再缩
const FILM0 = OPEN_LEN - SHRINK;              // 原片从 XD 开始缩的那一刻在下面开始播，缩完正好露出片头
const M = (t: number) => FILM0 + INTRO_SEC + t;  // 原片正片时间 → 这支片子的时间
const OUTRO_AT = M(T_END[0] + END_LOGO + 1.6); // logo 落定 1.6 秒后，小窗放大成全屏收尾
const OUTRO_LEN = cut("end").len + 0.4;
export const HOST_TOTAL = s(OUTRO_AT + OUTRO_LEN);

// XD 说话的段落：at 是他开口的时间
const TALK: { id: string; at: number }[] = [
  { id: "turing", at: M(HIT[2] + 0.3) },      // 主标第三拍之后，到 logo
  { id: "rephr", at: M(DROP_AT + 0.5) },      // 炸：IT LISTENS / IT FOLLOWS UP… 大字
  { id: "depth", at: M(T_DEPTH[0] - 0.6) },   // 章节卡 01 + 耳机空镜；整句 2.4 秒，他 1.8 秒后开口，所以从炸的尾巴上提前 0.6 秒说
  { id: "test", at: M(T_TEST[0] + 0.05) },    // 章节卡 02 + 护手霜空镜（AI 2.3 秒后开口）
];
// 每段说话放在哪：小窗里从 from 开始放这段视频的 [inn, out]，声音同一段
type Talk = { id: string; from: number; inn: number; len: number; pip: boolean };
const TALKS: Talk[] = [
  { id: "open", from: 0, inn: 0, len: cut("open").out, pip: false },
  ...TALK.map((k) => { const c = cut(k.id); return { id: k.id, from: k.at - c.lead, inn: c.inn, len: c.len, pip: true }; }),
  { id: "end", from: OUTRO_AT, inn: cut("end").inn, len: cut("end").len, pip: false },
];

// 小窗的画面排期：说话段用说话的视频，其余时间轮流用两段"陪看"视频（侧头看主画面、点头）
const WATCH = [{ src: "xd/clips/watch-a.mp4", len: CLIP_LEN }, { src: "xd/clips/watch-b.mp4", len: CLIP_LEN }];
type Shot = { from: number; to: number; src: string; startFrom: number };
const SHOTS: Shot[] = (() => {
  const out: Shot[] = [];
  let t = OPEN_LEN, w = 0;
  const fill = (until: number) => {
    while (until - t > 0.05) {
      const clip = WATCH[w++ % WATCH.length];
      const len = Math.min(clip.len - 0.8, until - t);
      out.push({ from: t, to: t + len, src: clip.src, startFrom: 0.8 });   // 跳过开头和底图一样的那一小段
      t += len;
    }
  };
  for (const k of TALKS.filter((x) => x.pip)) {
    fill(k.from);
    out.push({ from: k.from, to: k.from + k.len, src: `xd/clips/${k.id}.mp4`, startFrom: k.inn });
    t = k.from + k.len;
  }
  fill(OUTRO_AT + 0.6);
  return out;
})();
const XFADE = 6; // 帧

// 小窗的位置（1920×1080 里）
const PIP = { w: 448, h: 252, right: 40, bottom: 40 };
const rect = (p: number) => {   // p: 0 = 全屏，1 = 小窗
  const w = interpolate(p, [0, 1], [1920, PIP.w]), h = interpolate(p, [0, 1], [1080, PIP.h]);
  const x = interpolate(p, [0, 1], [0, 1920 - PIP.right - PIP.w]), y = interpolate(p, [0, 1], [0, 1080 - PIP.bottom - PIP.h]);
  return { left: x, top: y, width: w, height: h, borderRadius: interpolate(p, [0, 1], [0, 20]) };
};

const Clip: React.FC<{ src: string; startFrom?: number }> = ({ src, startFrom = 0 }) => (
  <OffthreadVideo src={staticFile(src)} startFrom={s(startFrom)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
);

// XD 的字幕：全屏时放下面正中，小窗时放在小窗上方、右对齐。时间从这段的 inn 算
const XdLine: React.FC<{ id: string; inn: number; pip: boolean }> = ({ id, inn, pip }) => {
  const f = useCurrentFrame();
  const t = f / 30 + inn;
  const words = WORDS[id];
  const endT = words.at(-1)!.end;
  const fade = interpolate(t, [words[0].start - 0.15, words[0].start, endT + 0.15, endT + 0.4], [0, 1, 1, 0], clamp);
  const box: React.CSSProperties = pip
    ? { position: "absolute", right: PIP.right, bottom: PIP.bottom + PIP.h + 16, maxWidth: 560, justifyContent: "flex-end" }
    : { position: "absolute", left: 0, right: 0, bottom: 90, justifyContent: "center" };
  return (
    <div style={{ ...box, display: "flex", opacity: fade }}>
      <div style={{
        padding: pip ? "12px 20px" : "22px 34px", borderRadius: pip ? 16 : 22, background: "rgba(10,10,10,0.72)",
        backdropFilter: "blur(18px)", border: `1px solid ${T.line}`, display: "flex", gap: 14, alignItems: "baseline", flexWrap: "wrap",
      }}>
        <span style={{ fontFamily: T.mono, fontSize: pip ? 16 : 20, letterSpacing: "0.14em", color: "#FF9A3C" }}>XD</span>
        <span style={{ fontFamily: T.display, fontSize: pip ? 28 : 46, fontWeight: 500, letterSpacing: "-0.02em", color: T.text, lineHeight: 1.2 }}>
          {words.filter((w) => w.start <= t).map((w, i) => {
            const p = interpolate(t - w.start, [0, 0.12], [0, 1], clamp);
            return <span key={i} style={{ display: "inline-block", marginRight: "0.26em", opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>{w.text}</span>;
          })}
        </span>
      </div>
    </div>
  );
};

const Window: React.FC = () => {
  const f = useCurrentFrame();
  const shrink = interpolate(f, [s(FILM0), s(OPEN_LEN)], [0, 1], { ...clamp, easing: ease });
  const grow = interpolate(f, [s(OUTRO_AT), s(OUTRO_AT + 0.6)], [0, 1], { ...clamp, easing: ease });
  const p = shrink * (1 - grow);
  const r = rect(p);
  return (
    <div style={{
      position: "absolute", ...r, overflow: "hidden", background: "#000",
      boxShadow: p > 0 ? `0 18px 50px rgba(0,0,0,${0.55 * p})` : undefined,
      outline: p > 0 ? `${2 * p}px solid rgba(255,154,60,${0.9 * p})` : undefined,
    }}>
      <AbsoluteFill>
        {/* 开场 */}
        <Sequence durationInFrames={s(OPEN_LEN) + XFADE}><Clip src="xd/clips/open.mp4" /></Sequence>
        {/* 中间：说话 / 陪看 */}
        {SHOTS.map((k, i) => (
          <Sequence key={i} from={s(k.from)} durationInFrames={s(k.to - k.from) + XFADE}>
            <Fade><Clip src={k.src} startFrom={k.startFrom} /></Fade>
          </Sequence>
        ))}
        {/* 收尾 */}
        <Sequence from={s(OUTRO_AT)}><Fade><Clip src="xd/clips/end.mp4" startFrom={cut("end").inn} /></Fade></Sequence>
      </AbsoluteFill>
    </div>
  );
};
const Fade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, XFADE], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

export const XdHostFilm: React.FC<{ zh?: boolean }> = ({ zh = false }) => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [HOST_TOTAL - 12, HOST_TOTAL], [0, 1], clamp);
  return (
    <ZH.Provider value={zh}>
    <HOST.Provider value={true}>
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={s(FILM0)} durationInFrames={s(OUTRO_AT + 0.6 - FILM0)}><FilmBody /></Sequence>
      <Window />
      {/* XD 的声音（换声后的，和视频同一段）和字幕 */}
      {TALKS.map((k) => (
        <React.Fragment key={k.id}>
          {/* 声音从开口前 0.05 秒才开始（veo 偶尔在开口前嘟囔几句，不能带进来） */}
          <Sequence from={s(k.from + cut(k.id).lead - 0.05)} durationInFrames={s(k.len - cut(k.id).lead + 0.05)} layout="none">
            <Audio src={staticFile(`xd/vo/${k.id}.mp3`)} startFrom={s(k.inn + cut(k.id).lead - 0.05)} />
          </Sequence>
          <Sequence from={s(k.from)} durationInFrames={s(k.len)}><XdLine id={k.id} inn={k.inn} pip={k.pip} /></Sequence>
        </React.Fragment>
      ))}
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
    </AbsoluteFill>
    </HOST.Provider>
    </ZH.Provider>
  );
};

