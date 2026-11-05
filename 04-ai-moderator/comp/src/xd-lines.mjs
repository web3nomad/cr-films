// XD 的台词。规则（XD 2026-11-05）：原片有人说话的地方 XD 不出声，没人说话的地方 XD 来讲。
// 视频模型自己说台词（scripts/gen-xd-video.mjs），scripts/gen-xd-sts.mjs 换声并按这里的原文对字幕时间。
// key 同时是长镜头的名字：每条长镜头里最多说一句。
export const XD_LINES = {
  open:   { en: "Whoa. Today I'm showing you an AI that runs user interviews. Watch." },  // A 全屏开场
  turing: { en: "Yep. It passed the Turing test." },                 // B 主标打出来以后
  rephr:  { en: "See? It didn't freeze. It rephrased, like a real researcher." },  // D 炸裂大字
  depth:  { en: "Depth interview." },                                 // E 章节卡 01，只有 1.8 秒，念章节名
  test:   { en: "Live product test." },                               // F 章节卡 02，2.3 秒，念章节名
  end:    { en: "That's atypica AI Interview. Go try it." },          // G 收尾，转向镜头、小窗放大成全屏
};
