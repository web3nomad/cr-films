import React from "react";
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing,
} from "remotion";
import { T, ZH, HOST } from "./theme";
import { INTRO_SEC } from "./Intro";
import { s, DROP_AT, HIT } from "./Sample";
import { FilmBody, T_DEPTH, T_TEST, T_END, END_LOGO } from "./FullFilm";
import openA from "../public/xd/vo/open.json";
import turingA from "../public/xd/vo/turing.json";
import rephrA from "../public/xd/vo/rephr.json";
import depthA from "../public/xd/vo/depth.json";
import testA from "../public/xd/vo/test.json";
import endA from "../public/xd/vo/end.json";

// XD 主持版（2026-11-05 XD 定的结构）：XD 像博主做测评视频一样带观众看 Nina 的发布片。
//   XD 全屏开场 → 缩进右下角小窗 → 小窗陪看整支原片 → 放大成全屏收尾
// 原片一帧不改，整支叠在下面（FilmBody）。原片有人说话时 XD 不出声，只在小窗里看、点头；没人说话的空档他来讲。
// XD 的画面都是 minimax-h3 图生视频，首帧同一张底图（img/xd-host/base-v3-0.png），所以每段开头姿势一样，段与段之间交叉淡化。

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.65, 0, 0.35, 1);

type Align = { characters: string[]; characterStartTimesSeconds: number[]; characterEndTimesSeconds: number[] };
const ALIGN: Record<string, Align> = { open: openA, turing: turingA, rephr: rephrA, depth: depthA, test: testA, end: endA };
const voLen = (id: string) => ALIGN[id].characterEndTimesSeconds.at(-1)!;
// 逐字时间戳 → 每个词开口的时间
const wordsOf = (id: string): [string, number][] => {
  const a = ALIGN[id], out: [string, number][] = [];
  let cur = "", at = 0;
  a.characters.forEach((c, i) => {
    if (c === " ") { if (cur) out.push([cur, at]); cur = ""; return; }
    if (!cur) at = a.characterStartTimesSeconds[i];
    cur += c;
  });
  if (cur) out.push([cur, at]);
  return out;
};

// ---------- 时间线（秒，从这支片子第 0 帧算） ----------
const OPEN_LEN = 6.4;                         // 全屏开场：开场那句 0.3–5.7 秒，说完再缩
const SHRINK = 0.6;                           // 全屏缩成小窗用的时间
const FILM0 = OPEN_LEN - SHRINK;              // 原片从 XD 开始缩的那一刻在下面开始播，缩完正好露出片头
const M = (t: number) => FILM0 + INTRO_SEC + t;  // 原片正片时间 → 这支片子的时间
const OUTRO_AT = M(T_END[0] + END_LOGO + 1.6); // logo 落定 1.6 秒后，小窗放大成全屏收尾
const OUTRO_LEN = 3.6;
export const HOST_TOTAL = s(OUTRO_AT + OUTRO_LEN);

// XD 说话的段落：小窗用对应的那段视频，台词从 at 开始
const TALK: { id: string; at: number }[] = [
  { id: "turing", at: M(HIT[2] + 0.25) },     // 主标第三拍之后，到 logo
  { id: "rephr", at: M(DROP_AT + 0.5) },      // 炸：IT LISTENS / IT FOLLOWS UP… 大字
  { id: "depth", at: M(T_DEPTH[0] + 0.05) },  // 章节卡 01 + 耳机空镜（他 1.8 秒后开口）
  { id: "test", at: M(T_TEST[0] + 0.05) },    // 章节卡 02 + 护手霜空镜（AI 2.3 秒后开口）
];

// 小窗的画面排期：说话段用说话的视频，其余时间轮流用两段"陪看"视频（侧头看主画面、点头）
const WATCH = [{ src: "xd/clips/watch-a.mp4", len: 10.0 }, { src: "xd/clips/watch-b.mp4", len: 10.0 }];
type Shot = { from: number; to: number; src: string; startFrom: number };
const SHOTS: Shot[] = (() => {
  const out: Shot[] = [];
  let t = OPEN_LEN, w = 0;
  const fill = (until: number) => {
    while (until - t > 0.05) {
      const clip = WATCH[w++ % WATCH.length];
      const len = Math.min(clip.len - 0.5, until - t);
      out.push({ from: t, to: t + len, src: clip.src, startFrom: 0.5 });   // 跳过开头和底图一样的那半秒
      t += len;
    }
  };
  for (const k of TALK) {
    fill(k.at - 0.2);
    const to = k.at - 0.2 + Math.max(voLen(k.id) + 0.6, 2.4);
    out.push({ from: k.at - 0.2, to, src: `xd/clips/${k.id}.mp4`, startFrom: 0 });
    t = to;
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

// XD 的字幕：全屏时放下面正中，小窗时放在小窗上方、右对齐
const XdLine: React.FC<{ id: string; pip: boolean }> = ({ id, pip }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const words = wordsOf(id);
  const fade = interpolate(f, [0, 6, s(voLen(id) + 0.1), s(voLen(id) + 0.35)], [0, 1, 1, 0], clamp);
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
          {words.filter(([, a]) => a <= t).map(([w, a], i) => {
            const p = interpolate(t - a, [0, 0.12], [0, 1], clamp);
            return <span key={i} style={{ display: "inline-block", marginRight: "0.26em", opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>{w}</span>;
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
        <Sequence from={s(OUTRO_AT)}><Fade><Clip src="xd/clips/end.mp4" /></Fade></Sequence>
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
  const lineAt = (id: string, at: number, pip: boolean) => (
    <React.Fragment key={id}>
      <Sequence from={s(at)} durationInFrames={s(voLen(id) + 0.8)} layout="none"><Audio src={staticFile(`xd/vo/${id}.mp3`)} /></Sequence>
      <Sequence from={s(at)} durationInFrames={s(voLen(id) + 0.8)}><XdLine id={id} pip={pip} /></Sequence>
    </React.Fragment>
  );
  return (
    <ZH.Provider value={zh}>
    <HOST.Provider value={true}>
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={s(FILM0)} durationInFrames={s(OUTRO_AT + 0.6 - FILM0)}><FilmBody /></Sequence>
      <Window />
      {lineAt("open", 0.3, false)}
      {TALK.map((k) => lineAt(k.id, k.at, true))}
      {lineAt("end", OUTRO_AT + 0.7, false)}
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
    </AbsoluteFill>
    </HOST.Provider>
    </ZH.Provider>
  );
};

