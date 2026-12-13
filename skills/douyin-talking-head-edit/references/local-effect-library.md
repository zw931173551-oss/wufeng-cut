# 本地纯代码自进化动效总库与音画资产映射（v4.3 · 通用 AGY 自包含版）

> 永久单一事实源位于 `~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/`；**严禁在任何目录留存对标博主人脸切片或原视频（拆解提炼纯代码 TSX 后立即用完即焚）**。

## 一、核心索引与自进化命令入口
- **总库完整索引**：`assets/motion-library/catalog.json`
- **Gate 19 可编译白名单**：`assets/motion-library/remotion_ready_index.json`
- **4 步调库与维度分类法**：`assets/motion-library/taxonomy.json`
- **每日对标抖音账号自动抓取巡检（含一键开启 macOS 每日 21:30 定时任务）**：
  - 开启定时巡检：`python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/scripts/daily_douyin_benchmark_sync.py --install-timer`
  - 立即巡检/扫描投喂箱：`python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/scripts/daily_douyin_benchmark_sync.py`
- **拆解对标好视频 + 提炼无真人纯代码 TSX 永久留作己用 + 用完即焚**：
  - 拆解新视频节奏与关键帧：`python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/scripts/absorb_benchmark_effect.py --analyze "<抖音分享链接或本地MP4>" --name "新招拆解"`
  - 吸收纯代码 TSX 进白名单并焚毁原片：`python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/scripts/absorb_benchmark_effect.py --register-tsx "<NewComp.tsx>" --title "<动效名>" --burn-temp "<临时拆解目录>"`
- **每周 5 大开源动效仓库增量同步**：`python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/scripts/weekly_sync_benchmarks.py`
- **重建总库与白名单索引**：`python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/scripts/build_pure_catalog.py`

## 二、纯代码组件构成（100% 零外人人脸）
| 来源模块 | 本地相对路径 | 实盘状态与画幅特性 |
| :--- | :--- | :--- |
| **柱子哥 TzFilm 纯代码版** | `components/tzfilm-pure/Tz*.tsx` (6 款) | 全矢量适配 `1080×1440` `3:4` 满屏对称舞台 |
| **浙大猫学长纯代码版** | `components/zjucat-pure/Cat*.tsx` (5 款可用) | 3D 屏摄推镜、实证荧光标注、聚光灯金句、游标时间轴、CLI 调度流 |
| **自研 3D/HUD 白模骨架** | `components/whitemodels/Wm*.tsx` (10 款) | 3D 阶梯叠卡、磁吸收拢、斜角多页轮播、扫光验真、多窗收敛 |
| **一页枝鸥 Overlay Studio** | `components/yiyizhiou-overlay/` (25 款) | HUD 叙事叠层与数据高亮控件，0 断链相对路径 |
| **六大高级视觉风格（可选）** | `components/ddde-styles/Ddde*.tsx` (6 款) | 谷歌光团、赛博全息、3D 微距、日系动漫、一镜到底、AI 接现实 |
| **每日对标自进化吸收仓** | `components/absorbed-custom/*.tsx` | 吸收对标好动效后留给自己永久复用的纯代码 TSX（自动入白名单） |

## 三、实听 SFX 与 BGM 资源池
- **永久 SFX 池**：`assets/motion-library/sfx/`（`custom/` 轻巧触感短音 + `uisfx/` 312 款现代音色）
  - 语义检索命令：`python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/scripts/match_sfx.py "卡片 翻页 磁吸" --top 5`
- **内置配乐池**：`assets/motion-library/bgm/`（内置 CC0 免版权律动曲库，同时支持本地放入个人授权驻场曲 `The-King-Paperman.m4a`）
