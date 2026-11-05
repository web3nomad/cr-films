// XD 主持版的台词。英文版 XD 说英文（en），中文版 XD 说中文（cn）。
//   en / cn：说的原话。gen-xd-video 让模型说，gen-xd-sts 按它对字幕时间（英文逐词，中文逐字）。
//     中文按英文的意思改写成口语，不逐字翻；用词跟 Nina 原片的中文字幕一致（深度访谈、现场产品测试）。
//   sub.en：英文版双语字幕里，英文下面那行中文；sub.cn：中文版字幕里，中文下面那行英文。
//     写法 "短语@锚 短语@锚"：说到上面那行的"锚"时这段出来（锚是上面那行从这里开始的几个字/词，按顺序往后找）。
//     短语里可以夹带空格（中文里的 AI、atypica；英文句子）。
export const XD_LINES = {
  open: {
    en: "Whoa. Today I'm showing you an AI that runs user interviews. Watch.",
    cn: "哇！今天给你们看一个会做用户访谈的 AI。看好了。",
    sub: { en: "哇，@Whoa 今天给你们看一个@Today 会做用户访谈的 AI，@AI 看好了。@Watch",
           cn: "Whoa!@哇 Today I'm showing you@今天 an AI that runs user interviews.@会做 Watch.@看好" },
  },
  turing: {
    en: "Yep. It passed the Turing test.",
    cn: "没错，它通过了图灵测试。",
    sub: { en: "没错，@Yep 它通过了图灵测试。@It",
           cn: "Yep.@没错 It passed the Turing test.@它通过" },
  },
  rephr: {
    en: "See? It didn't freeze. It rephrased, like a real researcher.",
    cn: "看到没？它没卡住，马上换了个问法，跟真的研究员一样。",
    sub: { en: "看到没？@See 它没卡住，@It 换了个问法，@rephrased 跟真的研究员一样。@like",
           cn: "See?@看到 It didn't freeze.@它没 It rephrased right away,@马上 like a real researcher.@跟真" },
  },
  depth: {
    en: "Depth interview.",
    cn: "深度访谈。",
    sub: { en: "深度访谈。@Depth", cn: "Depth interview.@深度" },
  },
  test: {
    en: "Live product test.",
    cn: "现场产品测试。",
    sub: { en: "现场产品测试。@Live", cn: "Live product test.@现场" },
  },
  end: {
    en: "That's atypica AI Interview. Go try it.",
    cn: "这就是 atypica AI Interview，快去试试！",
    sub: { en: "这就是 atypica AI Interview，@That's 快去试试。@Go",
           cn: "That's atypica AI Interview.@这就 Go try it!@快去" },
  },
};
