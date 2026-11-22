import { Composition } from "remotion";
import { Opening, FPS as OFPS, OPENING_TOTAL } from "./Opening";
import { Film, TOTAL } from "./Film";
import { Sample, SAMPLE_TOTAL } from "./Sample";
import { FullFilm, FILM_TOTAL } from "./FullFilm";
import { FPS } from "./script";
import { XdHostFilm, HOST_TOTAL } from "./XdHost";

export const Root = () => (
  <>
    <Composition id="FullFilm" component={FullFilm} fps={FPS} width={1920} height={1080} durationInFrames={FILM_TOTAL} />
    {/* 双语版：英文下面加中文 */}
    <Composition id="FullFilmZH" component={FullFilm} fps={FPS} width={1920} height={1080} durationInFrames={FILM_TOTAL} defaultProps={{ zh: true }} />
    {/* XD 主持版：XD 全屏开场 → 右下角小窗陪看 → 全屏收尾。英文 / 双语 */}
    <Composition id="FullFilmHost" component={XdHostFilm} fps={FPS} width={1920} height={1080} durationInFrames={HOST_TOTAL.en} />
    <Composition id="FullFilmHostZH" component={XdHostFilm} fps={FPS} width={1920} height={1080} durationInFrames={HOST_TOTAL.en} defaultProps={{ zh: true }} />
    <Composition id="FullFilmHostCN" component={XdHostFilm} fps={FPS} width={1920} height={1080} durationInFrames={HOST_TOTAL.cn} defaultProps={{ lang: "cn" }} />
    <Composition id="Sample" component={Sample} fps={FPS} width={1920} height={1080} durationInFrames={SAMPLE_TOTAL} />
    <Composition id="Film" component={Film} fps={FPS} width={1920} height={1080} durationInFrames={TOTAL} />
    {/* 开场样片（三版音乐对比），已定 B，留着对照 */}
    {(["a", "b", "c"] as const).map((m) => (
      <Composition key={m} id={`Opening-${m}`} component={Opening} fps={OFPS} width={1920} height={1080}
        durationInFrames={OPENING_TOTAL} defaultProps={{ music: m }} />
    ))}
  </>
);
