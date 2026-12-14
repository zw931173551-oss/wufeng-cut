# 无锋口播 5.0 · 反重力 AGY 全局入口

- 剪辑、续剪、返工、试剪、验收真人口播、知识讲解或带真人演示的工具视频，及其封面、标题、分镜、字幕、动效、声音，先用本插件的 douyin-talking-head-edit。仅问答或仅审片按所问范围处理。仅收到附件、单纯转写和数据库 SQL 不触发剪辑。
- 新窗口、恢复任务或规则变化后，动工程前先用本插件实际安装目录下的 `python3 "$SKILL/scripts/wufeng.py" read`，读全 SKILL.md、六份参考和技术底线，输出截断时分段补齐。核实原片、工程、原始截图、已确认决定和冲突。遵循用户当前授权范围，保留已定事项。不得覆盖现有工程，禁止跨安装混用脚本和素材。
- 听原片核对数量 → 五套封面、标题、发布文案和话题 → 每镜六问与七列分镜 → 试剪并自审 → 样片确认后剪全片。已确认和明确免审的部分按原范围沿用。每镜先排主展示，再定同步真人让位方式。真实证据保留脱敏原貌，动效标明来源与改动。进度条背景透明。
- 每阶段按主文执行 read、plan、source、inspect、finish。实片按导演、观众和技术三遍自审，独立实听。自动检查不能代替审片。原件删除、归档、写交接或知识卡、定时巡检和发布均需明确授权。

## 一、自包含工具链（macOS，依赖见安装说明）

- **插件内置 Skill 根目录**：`~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit`
- **一键新建剪辑工程脚手架**：`scripts/init_episode.py`（自动部署 Remotion 4.0 工程、内置 索引中的 `remotion_ready_index.json` 可编译真 TSX 组件及自进化 `absorbed-custom/`、`x=540` 全宽对称 `ChapterProgressBar` / `CleanCaptions` / 柱子哥融景 `TzSpatialStage`，并编译 30fps 真人抠像工具 `fill_matting_30fps`）
- **每日对标自动巡检与好动效吸收自进化套件**：`assets/motion-library/scripts/daily_douyin_benchmark_sync.py`（按需开启后每日 `21:30` 巡检抖音对标最新视频）、`absorb_benchmark_effect.py`（拆解好动效 -> 提炼无真人纯代码 TSX 永久收入 `components/absorbed-custom/` 并自动写入白名单 -> 只按授权处理临时参考素材）、`weekly_sync_benchmarks.py`（每周增量同步公开动效库）、`build_pure_catalog.py` 与 `match_sfx.py`
- **唯一共享混音引擎**：`scripts/mix_episode_audio.py`（内置 `sfx/custom/` 触感短音、`sfx/uisfx/` 与驻场配乐 `crisp_studio_108bpm.m4a` / CC0 免版权曲库）
- **21 项技术检查**：`scripts/verify_hard_gates.py`（未 100% 全绿通过严禁交片）

## 二、原有 21 项技术检查摘要

1. **纯正 Remotion 4.0 + 本机浏览器 GPU 渲染（Gate 7 / Gate 20）**：统一运行 `node scripts/render_episode.mjs`（禁用 `npx`），**永久严禁用任何 2D 静态画框脚本替跑渲染**；成片经 `verify_hard_gates.py --video` 扫描上半主视觉区连续静止不得超 `1.35s`（40 帧）。
2. **满屏 `1080×1440 @ 30fps` + 全画幅 `x=540` 正中对称 + 零大头贴（Gate 5 / 6 / 12）**：
   - 永久废除 `height: 1008` 腰斩；真人口播保持 `0.85× ~ 1.0×` 自然半身原肤色（零美颜），**严禁 `超过 1.06×` 大头贴怼脸**；
   - **顶部章节条、工具实操/录屏、信息卡片全部按 `x=540` 正中对称铺满（`left: 48, width: 984`）**，经 `inspect_stills --check-center` 核验水平重心偏移 `<= ±45px`、上半屏前景占比 `>= 5.5%`；仅真人露脸浮层 `pip_bbox` 避开抖音右侧点赞评论区（`x + w <= 870` 当 `y + h > 520`）与底栏区（`y + h <= 1115`）。
3. **柱子哥空间融景两态呼吸 + EDL 剪口 100% 消切（Gate 3 / 4 / 13 / 14 / 21）**：
   - **永久废除 `split-half` 上下半屏** 与丑陋黄闪电 **`CatColorizeReveal`**；
   - 实景重音采用三层空间夹层（`[实景微压暗] → [肩颈左右留白夹层大字，右侧右沿 <= 890] → [同源 30fps 无描边柔和投影真人前景实遮挡，0 双头重影]`）；结构与实操拆解采用底部锚点**两拍丝滑空间抽离**（退入暗纹深空或暖纸浅底，`0.44× ~ 0.78×` 仅供无框过渡参考，讲解时本人退至边角同步陪讲，除非用户明确指定纯展示，讲完呼吸回切 `1:1` 实景，自然实景占比正片 `>= 28%`、样片 `>= 10%`）；
   - `edl.json` 每一处气口剪接点必须 100% 被空间抽离或 3D 二次推焦覆盖掩蔽（Gate 21 严禁 `1:1` 同机位真人裸切跳头），抠像 30fps 1 帧不缺（Gate 3），相邻舞台 `seamNext / seamPrev` 零微缝（Gate 13）。
4. **4 步语义调库与 7 列镜头契约（Gate 1 / 2 / 15 / 16 / 18 / 19）**：写代码前先审 7 列镜头契约与 `storyboard_manifest.json`（Gate 1），视觉推进间隔 `<= 3.5s`（Gate 2）；按口播语义从内置 索引中的真 TSX 调用柱子哥 `tzfilm-pure`、浙大猫学长 `zjucat-pure`、3D 白模 `whitemodels`、一页枝鸥 `yiyizhiou-overlay` 及自进化吸收库 `absorbed-custom`（废除盲盒抽签 Gate 18）；SVG 连线 `pathLength={1}` 粘牢并点亮 `SparkleStar`（Gate 16），TSX 与 Manifest 100% 双向真值对齐（Gate 19）。
5. **前置三件套、原厂 UI 与不可变混音升调宪法（Gate 8 / 9 / 10 / 11 / 17）**：
   - 前置封面采用创作者本人头像/高光帧（推荐 **美式前刺**干练质感 + `face_zoom_crop` `400%` 五官锁脸 + 小人物 `0.85×` + 大字占宽 `>= 75%`），原生编入 `Frame 0–5`、`Frame 6` 零黑屏直入，全帧脱敏 **0 二维码**；
   - 顶部 `ChapterProgressBar`（`top: 136, left: 48, width: 984, height: 38`）与底部 `CleanCaptions`（`left: 48, width: 984, bottom: 268`，`35–38px` 纯白字幕）；
   - 唯一共享混音引擎 `scripts/mix_episode_audio.py` 执行 `immutable_iron_rules.json`（锁死 **人声 100% / BGM -40% / SFX -50%**，分轨实测 `-18 ~ -20 LUFS` / `<= -1.0 dBTP`），默认内置经典曲 `crisp_studio_108bpm.m4a`（或 CC0 配乐）配 `sfx/custom/` 轻巧触感短音与 **`0 / +2 / +4`** 半音无损升调（0 空响，尾音留 `0.40s` 停顿）；默认先过 20–25 秒样片再出全片，用户指定时长优先。
6. **每日对标自动抓取与好动效吸收自进化纪律（Gate 17 延伸）**：经用户明确授权后，定时仅在合规公开边界内巡检对标账号最新视频（绝不绕过验证码），看中的好转场/好排版经 `absorb_benchmark_effect.py` 提炼为 100% 零外人纯代码参数化 Remotion `.tsx` 存入 `components/absorbed-custom/` 留给自己永久使用，只在用户明确指定的范围内清理临时副本，保留原件。
