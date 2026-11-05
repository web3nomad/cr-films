// XD 小窗的台词。规则（XD 2026-11-05）：原片有人说话的地方 XD 不出声，没人说话的地方 XD 来讲。
// 配音脚本 scripts/gen-xd-vo.mjs 和片子里的字幕共用这一份。
export const XD_LINES = {
  open:   { en: "Whoa. Today I'm showing you an AI that runs user interviews. Watch." },  // 新加的开场，片头之前
  turing: { en: "Yep. It passed the Turing test." },                                     // 大字主标 + logo
  rephr:  { en: "See? It didn't freeze. It rephrased, like a real researcher." },        // IT LISTENS / IT FOLLOWS UP… 大字
  depth:  { en: "Depth interview. Watch it dig." },   // 章节卡 01 + 耳机空镜，只有 1.8 秒空档，原句 2.6 秒塞不下
  test:   { en: "Live product test. Watch." },        // 章节卡 02 + 护手霜空镜 + 膏体，2.3 秒空档
  end:    { en: "That's atypica AI Interview. Go try it." },  // logo 之后 XD 全屏收尾；不重复屏幕上已有的 Hour-long. Live. On camera.
};
