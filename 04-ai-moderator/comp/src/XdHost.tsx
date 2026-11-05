import React from "react";
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing,
} from "remotion";
import { T, ZH, HOST } from "./theme";
import { INTRO_SEC } from "./Intro";
import { s, DROP_AT, HIT, T_QUAL } from "./Sample";
import { FilmBody, T_DEPTH, T_TEST, T_END, END_LOGO, D_P, P_ASK } from "./FullFilm";
import openW from "../public/xd/vo/open.words.json";
import turingW from "../public/xd/vo/turing.words.json";
import rephrW from "../public/xd/vo/rephr.words.json";
import depthW from "../public/xd/vo/depth.words.json";
import testW from "../public/xd/vo/test.words.json";
import endW from "../public/xd/vo/end.words.json";
import clipLen from "../public/xd/clips/len.json";

// XD 主持版（2026-11-05 XD 定的结构）：XD 像博主做 reaction 视频一样带观众看 Nina 的发布片。
//   XD 全屏开场 → 缩进右下角小窗 → 小窗陪看整支原片 → 收尾转向镜头、放大成全屏
// 原片一帧不改，整支叠在下面（FilmBody）。原片有人说话时 XD 不出声，只看、反应；没人说话的空档他讲。
//
// 小窗里一段原片配一条长镜头（scripts/gen-xd-video.mjs，seedance 2.5 参考图生视频），换镜头只在原片自己切段落的时候：
//   B 片头到 logo · C 包袱 · D 炸裂大字 · E 01 深访 · F 02 产品测试 · G 收尾
// （v3 用 5 秒短片轮流拼，XD 动作反复、每隔几秒跳一下。）
// 每条长镜头里最多一句台词，模型自己说，声音换成 XD 的（scripts/gen-xd-sts.mjs），和画面同一条时间轴。
// 台词在原片里有一个能说的窗口（前后都不能压到原片对白）；在窗口里挑一个开口时间，让这条镜头尽量从开头放起，
// 再按开口时间决定从镜头的哪一秒放起。

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.65, 0, 0.35, 1);

type Word = { text: string; start: number; end: number };
const WORDS: Record<string, Word[]> = { open: openW, turing: turingW, rephr: rephrW, depth: depthW, test: testW, end: endW };
const span = (id: string) => WORDS[id].at(-1)!.end - WORDS[id][0].start;
// 每条镜头的实际时长（scripts/install-xd-clips.mjs 装镜头时量的）
const LEN: Record<string, number> = clipLen;
const MARGIN = 0.05;   // 不放到镜头最后一帧

// ---------- 时间线（秒，从这支片子第 0 帧算） ----------
const SHRINK = 0.6;                                       // 全屏缩成小窗 / 小窗放大成全屏用的时间
const OPEN_LEN = WORDS.open.at(-1)!.end + 0.5 + SHRINK;   // A 全屏开场：说完 "Watch" 转头看左边，然后缩
const FILM0 = OPEN_LEN - SHRINK;                          // 原片从开始缩的那一刻在下面放起，缩完正好露出片头
const M = (t: number) => FILM0 + INTRO_SEC + t;           // 原片正片时间 → 这支片子的时间
const OUTRO_AT = M(T_END[0] + END_LOGO + 1.6);            // logo 落定 1.6 秒后，XD 转向镜头，小窗放大成全屏
const END_SAY = OUTRO_AT + 0.5;
// 收尾镜头放完整支片就结束（说完以后还有挥手）
const END_AT = END_SAY + (LEN.end - MARGIN - WORDS.end[0].start);
export const HOST_TOTAL = s(END_AT);

// 小窗的长镜头。from–to 是这条镜头占的那段原片；say 是这条里那句台词，lo–hi 是开口时间能落的窗口
type Take = { clip: string; from: number; to: number; say?: string; lo?: number; hi?: number };
const TAKES: Take[] = [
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

// 每条镜头怎么放：at 开口时间；inn 从镜头第几秒放起；rate 播放速度（镜头比这段原片短一点时稍微放慢，不循环）
type Placed = Take & { at?: number; inn: number; rate: number };
const PLACED: Placed[] = TAKES.map((k) => {
  const segLen = k.to - k.from, len = LEN[k.clip] - MARGIN;
  if (!k.say) {
    const inn = 0.3;   // 开头几帧和底图一样、还没动，跳过
    return { ...k, inn, rate: Math.min(1, (len - inn) / segLen) };
  }
  const w0 = WORDS[k.say][0].start;
  // 想让镜头从 0.3 秒放起：开口时间 = from + (w0 - 0.3)，再夹到窗口里
  const at = Math.min(k.hi!, Math.max(k.lo!, k.from + w0 - 0.3));
  // 开口那一刻，镜头正好放到 w0；开口之后剩下的镜头不够撑到这段结束时，整条稍微放慢
  const rate = Math.min(1, (len - w0) / (k.to - at));
  const inn = w0 - (at - k.from) * rate;
  if (inn < 0) console.warn(`XD 镜头 ${k.clip}：开口太早，开头差 ${(-inn).toFixed(2)} 秒`);
  return { ...k, at, inn: Math.max(0, inn), rate };
});
const XFADE = 4;   // 帧：和原片的硬切一起换，只留一点点溶解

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

// XD 的字幕：全屏时放下面正中，小窗时放在小窗上方、右对齐。t0 是第一个词在这段字幕里的时间
const XdLine: React.FC<{ id: string; pip: boolean }> = ({ id, pip }) => {
  const f = useCurrentFrame();
  const words = WORDS[id], w0 = words[0].start;
  const t = f / 30 + w0;   // 这段从开口那一刻放起
  const endT = words.at(-1)!.end;
  const fade = interpolate(t, [w0, w0 + 0.15, endT + 0.15, endT + 0.4], [0, 1, 1, 0], clamp);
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

// XD 说一句：声音（换声后的，和画面同一条时间轴）+ 字幕，从开口前 0.05 秒放起（模型偶尔开口前嘟囔，不带进来）
const Say: React.FC<{ id: string; at: number; pip: boolean }> = ({ id, at, pip }) => {
  const w0 = WORDS[id][0].start, len = span(id) + 0.5;
  return (
    <>
      <Sequence from={s(at - 0.05)} durationInFrames={s(len)} layout="none">
        <Audio src={staticFile(`xd/vo/${id}.mp3`)} startFrom={s(w0 - 0.05)} />
      </Sequence>
      <Sequence from={s(at)} durationInFrames={s(len)}><XdLine id={id} pip={pip} /></Sequence>
    </>
  );
};

const Window: React.FC = () => {
  const f = useCurrentFrame();
  const shrink = interpolate(f, [s(FILM0), s(OPEN_LEN)], [0, 1], { ...clamp, easing: ease });
  const grow = interpolate(f, [s(OUTRO_AT), s(OUTRO_AT + SHRINK)], [0, 1], { ...clamp, easing: ease });
  const p = shrink * (1 - grow);
  return (
    <div style={{
      position: "absolute", ...rect(p), overflow: "hidden", background: "#000",
      boxShadow: p > 0 ? `0 18px 50px rgba(0,0,0,${0.55 * p})` : undefined,
      outline: p > 0 ? `${2 * p}px solid rgba(255,154,60,${0.9 * p})` : undefined,
    }}>
      {/* A 全屏开场 */}
      <Sequence durationInFrames={s(OPEN_LEN)}><Clip src="xd/clips/open.mp4" /></Sequence>
      {/* B–G 长镜头。B 在开始缩小的那一刻换上（开场镜头只有 5 秒），切换藏在缩放动作里；其余和原片的硬切一起换 */}
      {PLACED.map((k, i) => {
        const fade = XFADE;
        return (
          <Sequence key={k.clip} from={s(k.from)} durationInFrames={s(k.to - k.from) + XFADE}>
            <Fade frames={fade}><Clip src={`xd/clips/${k.clip}.mp4`} startFrom={k.inn} rate={k.rate} /></Fade>
          </Sequence>
        );
      })}
    </div>
  );
};

export const XdHostFilm: React.FC<{ zh?: boolean }> = ({ zh = false }) => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [HOST_TOTAL - 12, HOST_TOTAL], [0, 1], clamp);
  return (
    <ZH.Provider value={zh}>
    <HOST.Provider value={true}>
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={s(FILM0)} durationInFrames={s(OUTRO_AT + SHRINK - FILM0)}><FilmBody /></Sequence>
      <Window />
      <Say id="open" at={WORDS.open[0].start} pip={false} />
      {PLACED.filter((k) => k.say).map((k) => <Say key={k.say} id={k.say!} at={k.at!} pip={k.say !== "end"} />)}
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
    </AbsoluteFill>
    </HOST.Provider>
    </ZH.Provider>
  );
};

// 合成前核对用：每条镜头放哪一段、开口在哪、会不会不够长（scripts/check-xd-host.mjs 打印）
export const XD_PLAN = PLACED.map((k) => ({
  clip: k.clip, from: +k.from.toFixed(2), to: +k.to.toFixed(2), at: k.at && +k.at.toFixed(2),
  inn: +k.inn.toFixed(2), rate: +k.rate.toFixed(2), need: +(k.inn + (k.to - k.from) * k.rate).toFixed(2), len: LEN[k.clip],
}));

// 渲染时在终端打印排期，核对每条镜头够不够长（need ≤ len）
console.info("XD_PLAN " + JSON.stringify(XD_PLAN));
