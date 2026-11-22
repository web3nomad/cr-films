# cr-films

用 CR 模型做的视频作品和相关调研，都放在这里。每件事一个子目录，新的视频任务也在这里新开子目录。

| 目录 | 内容 | 状态 |
|---|---|---|
| `01-echo/` | 《回响》ECHO：成片 `final/echo_trailer.mp4`，说明 `final/说明.md`，模型实测总结 `final/模型实测总结.md` | 做完了。`work/` 下 2.8G 中间文件，XD 说回头再删 |
| `02-blank-card/` | 《空白卡》BLANK CARD 动画预告：成片 `final/blank_card_trailer.mp4`，说明 `final/说明.md` | 做完了，XD 看过（"太抽象，没有对话"），方向转到 03 |
| `03-ghost-mv/` | 绿幽灵 MV《BLANK CARD》：成片 `final/blank-card-mv-60s-v2.mp4`，说明 `final/说明.md`，成本 `final/成本.md`，交接 `构思.md` | 60 秒 v2，XD："蛮好，比想象中的要好" |
| `04-ai-moderator/` | Atypica AI Interview 发布片（Nina 做，从她的 fork 合进来）。Remotion 工程 `comp/`：原片 `FullFilm`、双语 `FullFilmZH`；XD 主持版 `FullFilmHost`（英文）、`FullFilmHostZH`（英文配音、中英字幕）、`FullFilmHostCN`（中文配音），台词在 `comp/src/xd-lines.mjs`，主持层在 `comp/src/XdHost.tsx`。双语落地页 `landing/`。脚本 `脚本.md`，交接 `交接.md` | 原片双语 v17；主持版 11-06 定稿。渲染要的 `comp/public/` 素材只在本机 |
| `08-gea-builder-eval/` | GEA Agent Builder 101 讲解课（11-18 大师课）：讲稿截图 + ElevenLabs 配音 + 字幕，讲稿 55 页全讲，现场讨论整理成问答卡。说明 `说明.md` | 第二版 11-23，42.9 分钟，等 XD 看。讲解词和素材只在本机 |
| `characters/` | 角色定妆照，各部片共用。脚本 `sheet.py`：flare 照 XD 原图一次出整张，再按格子拆。每个角色一个子目录：原图 `ref/`，总览 `sheet.jpg`，格子 `cells/`，说明 `说明.md` | |
| `characters/alv/` | 阿绿（03 主角） | 2026-10-15 定稿 |
| `characters/xd/` | XD 本人：把自己的像素 avatar 做成纸板像素头套，大纸箱头罩到肩上；另有头套单独的道具图 `mask.jpg` | 2026-11-05 第二版定稿 |
| `research/` | Higgsfield、LibTV 视频工作流调研：`报告.md`，官方页面原文 `证据/` | 做完了 |

2026-10-13 从 `muse/cr-film-trailer-01`、`muse/cr-film-02`、`muse/cr-video-workflow-research` 搬过来。`01-echo/scripts/` 里的 `kf.sh`、`gen.sh` 写死了旧路径，片子已经做完不再跑，没改。`02-blank-card/.venv` 链接到 `01-echo/.venv`。

## git
- 这个目录是一个 git 仓库，只管文字和代码：脚本、Remotion 工程、方案和说明、生成记录（每个任务的 `*.json`，里面有提示词、参数、任务 id 和用量）。
- 生成出来的图、视频、音频和 `work/` 中间文件都不进 git，见 `.gitignore`。它们合计约 9G，只在本机。丢了可以用脚本加 json 重新生成，但每次生成结果不会一模一样。
- key 都放在仓库根目录的 `.env`（已 gitignore，模板是 `.env.example`）：`CR_API_KEY`、`ELEVENLABS_API_KEY`。`bin/cr-image`、`bin/cr-video` 先读它，没有再读 `~/.config/cr/env`。以后新加的 key 也只放这里。
