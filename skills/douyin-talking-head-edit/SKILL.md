---
name: douyin-talking-head-edit
description: >-
  通用自包含抖音真人口播、AI 工具实操讲解与知识干货智能导演及成片规范（v4.3 · 任意 AGY 开箱即剪版 · 21道零冲突硬门禁 + 每日对标自动巡检与动效自进化吸收闭环 + 柱子哥融景底座 + 内置52+款真Remotion组件与触感混音库）。
  逐镜区分 A-roll 真人主讲、B-roll 真实补充画面与解释性动效，核对素材出处。
  在收到任何口播原视频需要初始化剪辑工程、规划分镜、制作封面、试剪样片、全片 Remotion 渲染、执行 21 道硬门禁验收或巡检拆解对标新视频动效留作己用时必须激活本 Skill。
---

# 抖音真人口播成片剪辑标准（v4.3 · 通用 AGY 开箱即剪自包含版 · 21 道零冲突硬门禁 + 每日对标自进化动效库）

> - **零配置自包含架构（无需改任何路径、无需额外下载外部仓库）**：
>   - 本 Skill 目录（记作 `<SKILL_DIR>`，在反重力 AGY 默认位于 `~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit`）已 **100% 内置**：
>     1. **52+ 款可编译纯代码真 Remotion TSX 组件 + 自进化吸收仓**：`<SKILL_DIR>/assets/motion-library/components/`（柱子哥 `tzfilm-pure`、浙大猫学长 `zjucat-pure`、3D 白模 `whitemodels`、一页枝鸥 `yiyizhiou-overlay`、可选 `ddde-styles` 以及每日对标好动效留用目录 `absorbed-custom/`）及白名单索引 `remotion_ready_index.json`、`catalog.json`；
>     2. **每日对标自动抓取、拆解吸收与自进化脚本套件**：`<SKILL_DIR>/assets/motion-library/scripts/`（`daily_douyin_benchmark_sync.py` 每日定时巡检抖音对标最新视频、`absorb_benchmark_effect.py` 拆解好动效并注册纯代码 TSX 留作己用 + 用完即焚、`weekly_sync_benchmarks.py` 周度开源动效增量同步、`build_pure_catalog.py` 自动更新白名单、`match_sfx.py` 音效语义匹配）及 `<SKILL_DIR>/scripts/ref_fetch_and_analyze.py`；
>     3. **触感音效与合成配乐库**：`<SKILL_DIR>/assets/motion-library/sfx/`（含 `custom/` 6 款轻巧触感短音与 `uisfx/` 312 款现代音色）及 `<SKILL_DIR>/assets/motion-library/bgm/`（内置 3 首合成配乐，另可用 `--bgm` 指定已授权的本地音频）；
>     4. **开箱即用 Remotion 4.0 工程模板与一键脚手架**：`<SKILL_DIR>/scripts/init_episode.py`（自动生成含 `x=540` 全宽对称 `ChapterProgressBar`、`CleanCaptions`、柱子哥空间融景 `TzSpatialStage` 与 30fps Apple Vision 抠像器的完整工程）；
>     5. **唯一共享混音引擎**：`<SKILL_DIR>/scripts/mix_episode_audio.py`（读取 `immutable_iron_rules.json`，锁死 **人声 100% / BGM -40% / SFX -50%** 与 **`0 / +2 / +4`** 半音无损升调）；
>     6. **21 道零冲突硬门禁自动裁判器**：`<SKILL_DIR>/scripts/verify_hard_gates.py`（未 100% 全绿通过严禁交片）。

## 一、收到任何原视频后的第 0 步（一键初始化标准 Remotion 4.0 工程）

已有工程先读现有时间线和分镜，只补缺失的主画面和素材字段，保留用户已有剪口与源文件。新视频（`.mov` / `.mp4`）使用新目录，运行内置脚手架自动搭好全部 Remotion 4.0 工程、挂载 52+ 款真 TSX 组件（含自进化 `absorbed-custom/`）、提取 16kHz/44.1kHz 音频并编译 30fps 真人抠像工具：

```bash
SKILL_DIR="${SKILL_DIR:-$HOME/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit}"
python3 "$SKILL_DIR/scripts/init_episode.py"   --project-dir "<目标剪辑工程目录>"   --video "<原始口播视频.mov或.mp4>"
```

若需要为实景三层夹层或两拍空间抽离段落提取 30fps 无硬白边透明真人抠像（`assets/matting/fg_XXXX.png`），直接调用脚手架编译好的原生工具：

```bash
"<目标剪辑工程目录>/scripts/fill_matting_30fps"   "<目标剪辑工程目录>/raw/source.mov"   "<目标剪辑工程目录>/assets/matting"   "<所需源帧号清单.txt>"
```

## 先听口播，再定主画面（Gate 1 / 15）

保留用户定好的语速、停顿和口播顺序。按每句话此时最需要观众看到的内容分镜，先盘点用户提供的实拍、截图、旧片和可实录的操作，再选动效。逐镜按 [分镜字段与例子](references/editing-example.md) 记录原话、用途、主画面、切入、停稳和回到真人或下一镜的时点。

- **A-roll 真人主讲**。打招呼、个人经历、判断、包袱和回应优先保留自然半身、眼神及停顿。人物身后的重点字作为辅助。观众需要看表情时及时回真人，别让人长期缩在角落。
- **B-roll 真实补充画面**。引用观众留言或展示软件、实物、实验结果时，用对应的脱敏原图、实拍、录屏或旧片。保留口播原声，关键词落下时切入，动作前看清目标，动作后看清结果。高亮和指示可以叠加，不能挡住证据。缺素材先列出缺哪一句、哪张图或哪段动作，继续做可做的段落。一般叙述可以留真人，需展示证据的段落先补齐，不造评论、界面或成功结果。
- **motion 解释性动效**。用于解释抽象关系、过程、对比或看不见的原理。按语义选用真实组件，讲清就收。3D 示意、模拟终端、文字重排均不能充当原始证据。真人或实录上加了动效，仍按主画面归类。

剪口处的空间抽离可以让真人退出主画面，切到完整覆盖剪口的真实 B-roll，原声继续。若只叠一张小图、真人跳头依然可见，不能把这段标成 B-roll。Gate 7 的组件要求针对动效制作，真人身后的大字、录屏上的指示也可使用真实组件，不改变本镜的主画面类别。Gate 20 检查连续静帧，长截图按原话分步标出关键信息，保留阅读时间。

不按秒数机械轮换，不给 B-roll 或动效凑比例。需要视觉推进时优先使用人物动作、真实操作和局部强调。原来的真人占比、组件、音效、封面和试剪审片要求继续执行。先交分镜，写 TSX 前执行 `python3 "$SKILL_DIR/scripts/verify_hard_gates.py" --manifest storyboard_manifest.json --shots-only`。交付仍跑全量检查并按手机尺寸核对实片。

## 二、21 道零冲突全局死命令硬门禁（每期样片与正片 100% 强制过检）

### A. 基础导演、空间构图与防偷懒门禁（Gate 1 – Gate 10）
1. **【硬门禁 1 · 先审 7 列镜头契约与分镜清单再写代码】**：听完全片 `audio/voice_16k.wav` 后，写 TSX 前必须先输出 7 列逐镜明细表（「原话与词点 | 观众要看懂什么 | 上一镜留下什么 | 主画面类别与素材来源/组件ID | 空间演变与怎么接下一镜 | 音效半音落点与停稳帧 | 手机 360px 验收」）并生成 `storyboard_manifest.json`，用户确认后再写代码。
2. **【硬门禁 2 · 硬性 `<= 3.5s` 防干晾】**：任何视觉推进间隔 `> 3.5s` 或单舞台 `> 3.8s` 内部无新推进拍点（`visual_beats`）直接报错拦截。
3. **【硬门禁 3 · 抠像 30fps 原生 + EDL 真实源帧 1 帧不缺】**：严禁 15fps 抽帧；必须按 `edl.json` 反算真实源帧号提取 30fps 无硬白边柔和投影透明抠像（`fg_XXXX.png`），缺 1 帧直接报错。
4. **【硬门禁 4 · 严禁焊死角落带框 PIP + 自动碰撞防挡字】**：带框浮层连续 `> 2` 场固定同坐标或 `pip_bbox` 与正文 `content_bboxes` 重叠面积 `> 0` 直接打回（柱子哥无框透明呼吸抠像 `borderless-cutout` 不受硬框配额束缚）。
5. **【硬门禁 5 · 竖屏 `3:4` 重心上提防上半屏发空】**：主视觉重心落在 `y=160..880`，上半主视觉区（`y=150..640`）有效前景占比 `< 5.5%` 直接由 `inspect_stills` 拦截。
6. **【硬门禁 6 · 100% 满屏 `1080×1440 @ 30fps` + 严禁大头贴 + 严禁 `height: 1008` 腰斩】**：永久废除 `height: 1008` 正方形黑底裁切；真人口播锁定 `0.85× ~ 1.0×` 自然半身原肤色（零磨皮美颜），**全片永久严禁 `1.14×+`（`liveScale > 1.06`）大头贴怼脸**。
7. **【硬门禁 7 · 100% 总库真 Remotion 代码动画（兼容融景/混搭双模）】**：严禁静态图微放大 PPT；默认采用 `style_mode: "zhuzige_fusion"`（柱子哥实景夹层 + 暗纹深空/暖纸浅底统一舞台底座，调用 `>= 2` 类总库家族真 TSX 组件；高能快剪选题可选 `style_mode: "hybrid"` 跨 `>= 3` 类家族、`>= 6` 款组件），0 外人头像残留。
8. **【硬门禁 8 · 不可变混音宪法（人声 100% / BGM -40% / SFX -50%）+ 唯一共享引擎 + `0 / +2 / +4` 半音升调】**：混音一律调用 `scripts/mix_episode_audio.py`（读取 `immutable_iron_rules.json`，公开版默认 `crisp_studio_108bpm.m4a`，可用 `--bgm` 自选），经 `ffmpeg` 4 轨实测锁死：SFX 峰值低于人声峰值 `3.0 ~ 13.0 dB`、BGM 均值低于人声均值 `8.5 ~ 13.5 dB`（柔和侧链闪避不压没）、成片 `-18.0 ~ -20.0 LUFS` / `<= -1.0 dBTP`、`separate_sfx_count == 0`（0 空响）；同组连续弹卡/拆项按 **`0 / +2 / +4`** 半音无损逐级升调，新组重置音高；最末 3 秒保尾音并留 `0.40s` 冷静停顿。
9. **【硬门禁 9 · 前置三件套（美式前刺/创作者本人 400% 锁脸小人物封面）+ 20–25 秒样片把关 + 干净纯白字幕】**：
   - 封面以创作者本人清晰头像或原片高光帧为基准（默认推荐 **美式前刺**干练短发质感 + `face_zoom_crop` `400%` 五官锁脸 + 小人物 `bgScale≈0.85` + 大字占宽 `>= 75%`，服饰/动作/道具/Slogan 按选题自由设计），原生编入 Remotion `Frame 0–5`（`public/cover_selected.jpg`）、`Frame 6` 零黑屏直入正文；
   - 字幕默认采用内置 `CleanCaptions.tsx`（按 **`x=540`** 全宽正中对称、`left: 48, width: 984, bottom: 268`、`35–38px` 纯白 `#FFFFFF` 无粗黑描边 + 轻柔投影，`<= 16` 字、`0` 句内句号、停顿清屏）；全帧隐藏本机隐私路径与二维码（**0 二维码**）。
10. **【硬门禁 10 · 禁用 `npx`、显式归档、不可变回归锁与清场纪律】**：统一用 `node scripts/render_episode.mjs` 自动调用本机浏览器 GPU；先出 20–25 秒样片经用户拍板后再出全片，用户确认后方可正式归档；每次改版必过 `immutable_iron_rules.json` 回归锁。

### B. 空间融景、全宽对称、语义调库、自进化对标与真动态物理门禁（Gate 11 – Gate 21）
11. **【硬门禁 11 · 音画与章节边界硬锁死（0 窜章）】**：顶部常驻内置 `ChapterProgressBar.tsx`（`top: 136, left: 48, width: 984, height: 38`，避开 `top < 135` 抖音顶栏）；所有舞台严格满足 `stage.f0 >= chapter.f0 && stage.f1 <= chapter.f1`。
12. **【硬门禁 12 · 全画幅 `x=540` 正中对称铺满 + 原生 Swift 像素自查】**：顶部章节条、工具实操/录屏、信息卡片全部按 **`x=540` 正中对称铺满（`left: 48, width: 984`）**，通过 `inspect_stills --check-center` 校验水平重心偏移 `<= ±45px`、无底黑块与侧黑缝。
13. **【硬门禁 13 · 相邻舞台无缝实心交接（0 漏底闪屏）】**：紧邻舞台同时开启 `seamNext / seamPrev` 实心承接，严禁留 `< 12 帧` 微缝。
14. **【硬门禁 14 · 永久废除 `split-half` + 柱子哥两态空间呼吸 + 抖音安全区】**：**永久废除 `split-half` 上下半屏**；默认采用内置 `TzSpatialStage.tsx` 的**实景三层空间夹层**（`TzSpatialSandwichWord` + `1:1` 30fps 真人前景遮挡，0 双头重影）与**两拍垂向补偿空间抽离**（`CinematicCutout` 退入 `TzDarkWatermarkSpace`，`0.44× ~ 0.78×` 无框陪伴或退场全幅展示细节，讲完呼吸回切 `1:1` 实景）；所有人物露脸层 `pip_bbox` 严守 `x + w <= 870`（当 `y + h > 520`）且 `y + h <= 1115`。
15. **【硬门禁 15 · 彻底去 PPT 化 + 真机脱敏实拍/跨镜原位演变优先】**：点名软件必出真实脱敏界面；借 FredTalk（新窗露边/多窗收拢/对比表变开关）与一页枝鸥（先露结果再拆过程）跨镜承接；全片自然 `1:1` 实景真人口播占比正片 `>= 28%`（样片 `>= 10%`）。
16. **【硬门禁 16 · 动效结构细节红线】**：SVG 分支/节点连线强制 `pathLength={1}` 粘牢并点亮发光四芒星 `SparkleStar`；**永久废除丑陋黄闪电 `CatColorizeReveal`**。
17. **【硬门禁 17 · 开场 `1.5s` 锚点 + 轻巧触感/高燃双档音效 + 每日对标巡检自进化】**：开场 `<= 45` 帧必有首波视觉锚点；默认 `energy: "tactile"` 采用内置 `sfx/custom/` 轻巧触感音（不强塞轰炸重低音），显式指定 `energy: "high"` 时启用 `riser + impact + whoosh_glitch` 三层高燃校验；配套内置 `daily_douyin_benchmark_sync.py` 每天定时巡检抖音对标最新视频，好动效经 `absorb_benchmark_effect.py` 提炼为 100% 零真人纯代码 TSX 留作己用并即刻焚毁临时原片。
18. **【硬门禁 18 · 废除盲盒随机摇号，回归 4 步语义调库】**：先定主画面，用于强调或解释时再按口播语义从 `remotion/src/lib/` 调用 **柱子哥 `tzfilm-pure`**、**浙大猫学长 `zjucat-pure`**（`CatFisheyeFocusZoom`、`CatEditorialProofCut`、`CatSpotlightHeadline`）、**3D 白模 `whitemodels`**（`WmFiveCardCascade`、`WmThreeMagneticCollect`）、**一页枝鸥 `yiyizhiou-overlay`** 与 **自进化吸收库 `absorbed-custom`**（`ddde-styles` 留作按需可选）。
19. **【硬门禁 19 · 52+ 款白名单防造假 + TSX 双向真值核验 + 经典驻场曲豁免】**：Manifest 声明的组件必须 100% 在 `remotion_ready_index.json` 白名单并在 TSX 中真实渲染；非录屏组件严禁相邻连续复读；多段真机录屏相邻轮换 `capture_style`；自备的 `The-King-Paperman.m4a` 和内置的 `crisp_studio_108bpm.m4a` 允许跨期常驻。
20. **【硬门禁 20 · 纯正 Remotion 4.0 + 本机浏览器 GPU 渲染锁 + 连续帧防死卡硬检】**：**严禁用任何 2D 静态画框脚本替跑渲染**；`verify_hard_gates.py --video <成片.mp4>` 逐帧扫描上半主视觉区，连续静止 `> 1.35s`（40 帧）直接判卡顿失败。
21. **【硬门禁 21 · EDL 气口跳剪点 100% 视觉消切硬检】**：`verify_hard_gates.py --manifest storyboard_manifest.json --edl edl.json` 自动扫描全片所有语音精剪切口帧，每处剪口用空间抽离到真实 B-roll 或确实遮住跳头的转场覆盖，0 裸切跳头。

## 三、全流程闭环标准命令（任意 AGY 机器零修改直接运行）

```bash
SKILL_DIR="${SKILL_DIR:-$HOME/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit}"

# 1. 唯一共享混音引擎（自动调用内置配乐与 sfx/，执行人声100%/BGM-40%/SFX-50% + 0/+2/+4半音升调）
python3 "$SKILL_DIR/scripts/mix_episode_audio.py" \
  --voice audio/voice.wav \
  --manifest storyboard_manifest.json \
  --out audio/mix_final.wav \
  --tracks-dir audio/tracks \
  --metrics-out audio/audio_metrics.json

# 2. 本机真浏览器 GPU 渲染 Remotion 4.0 画面 + Apple Silicon / H.264 音画封装
(cd remotion && node scripts/render_episode.mjs chapters EpisodeMain)
ffmpeg -hide_banner -y -i output/EpisodeMain_video_only.mp4 -i audio/mix_final.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest output/final.mp4

# 3. 21 道零冲突硬门禁全链路实测（Manifest + TSX真值 + EDL消切 + 连续帧防死卡 + 4轨分贝 + x=540居中像素自查）
python3 "$SKILL_DIR/scripts/verify_hard_gates.py" \
  --manifest storyboard_manifest.json \
  --tsx remotion/src/scenes/EpisodeMain.tsx \
  --edl edl.json --check-docs \
  --matting-dir assets/matting \
  --video output/final.mp4 \
  --audio-metrics audio/audio_metrics.json \
  --audio-tracks audio/tracks/voice_norm.wav audio/tracks/bgm_ducked.wav audio/tracks/sfx_mix.wav audio/mix_final.wav
```

## 四、每日对标账号自动抓取与动效库自进化闭环（越剪越强）

真正让这套 Skill **越用越强**的核心机制：**每天定时去对标账号巡检最新视频 -> 拆解镜头节奏与新动效 -> 觉得好的地方提炼成零外人纯代码 Remotion TSX 留下来给自己永久复用 -> 临时对标原片用完即焚**。

```bash
MOTION_LIB="${SKILL_DIR:-$HOME/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit}/assets/motion-library"

# 1. 一键开启每日 21:30 自动巡检抖音对标账号更新（注册到 ~/.gemini 非 Documents 目录，彻底避开 macOS TCC 权限拦截）
# 可在 $MOTION_LIB/scripts/daily_douyin_creators.json 中自由增改你关注的抖音对标博主主页链接
python3 "$MOTION_LIB/scripts/daily_douyin_benchmark_sync.py" --install-timer

# 2. 立即手动巡检对标新片，或拆解任意单条对标分享链接 / 本地视频（自动输出 <=3s 快节奏占比与 4x4 关键帧联系表）
python3 "$MOTION_LIB/scripts/daily_douyin_benchmark_sync.py"
python3 "$MOTION_LIB/scripts/absorb_benchmark_effect.py" --analyze "<抖音分享口令或本地对标视频.mp4>" --name "对标新招拆解"

# 3. 觉得哪个动效好，让 AGY 提炼为 100% 零外人纯代码参数化 TSX 后一键吸收留用（自动进 Gate 19 白名单 + 用完即焚删原片）
python3 "$MOTION_LIB/scripts/absorb_benchmark_effect.py" \
  --register-tsx "<提炼出的新组件.tsx>" \
  --title "<动效中文名>" \
  --relation "聚焦" \
  --burn-temp "$MOTION_LIB/_待入库对标/对标新招拆解"

# 4. 每周按各自许可检查上游动效更新（Overlay Studio / FredTalk / 阿杜Next / Vibe Motion / Motion Primitives）
python3 "$MOTION_LIB/scripts/weekly_sync_benchmarks.py"
```
