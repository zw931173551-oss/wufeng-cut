# 无锋口播 Skill 5.0 公开版使用指南

先按[首页说明](./README.md)安装。以下命令适用于 macOS。

## 一、包内自包含完整清单
1. **`skills/douyin-talking-head-edit/SKILL.md` & `rules/AGENTS.md`**：**21 项剪辑检查**（柱子哥 `1:1` 实景夹层 + 两拍空间抽离 + 全画幅 `x=540` 正中对称 + 干净纯白字幕 + 每日对标自进化闭环）。
2. **`assets/motion-library/`（全内置随包提供 + 自进化动效仓）**：
   - **205 个 Remotion 组件**，含新加入的 Video Shotcraft、OrenCut 和原有的组件系列：柱子哥 `tzfilm-pure`、浙大猫学长 `zjucat-pure`、3D 白模 `whitemodels`、一页枝鸥 `yiyizhiou-overlay`、可选 `ddde-styles`，以及专属自进化留用仓 `absorbed-custom/`；
   - **可选的对标巡检与动效吸收脚本（`assets/motion-library/scripts/`）**：
     - `daily_douyin_benchmark_sync.py` + `daily_douyin_creators.json`：每天定时巡检关注的抖音对标账号最新视频（支持 `--install-timer` 一键开启每日 `21:30` 自动巡检，需要本机授予必要权限）；
     - `absorb_benchmark_effect.py`：拆解看中的对标新视频节奏与关键帧，将提炼出的无真人纯代码 TSX 一键收入 `absorbed-custom/` 并自动注册进 `remotion_ready_index.json` 白名单留作己用，随后按需清理临时分析目录；
     - `weekly_sync_benchmarks.py`、`build_pure_catalog.py`、`match_sfx.py`：按各自许可检查上游动效更新、重建总库索引与音效语义检索；
   - **触感音效与合成配乐**：`sfx/custom/` 定制轻巧触感短音、`sfx/uisfx/` 312 款现代音色与 `bgm/` 3 首合成配乐。
3. **`assets/remotion-template/` + `scripts/init_episode.py`**：在已配置环境的 Mac 上选择一条带人声的口播视频（`.mov/.mp4`），一行命令自动搭好完整 Remotion 4.0 工程、挂载全部内置及自进化 TSX 组件、抽好音频并编译 30fps Apple Vision 真人抠像工具。
4. **`scripts/mix_episode_audio.py` & `scripts/verify_hard_gates.py`**：唯一共享混音引擎（锁死 **人声 100% / BGM -40% / SFX -50%** + 原生 **`0 / +2 / +4`** 半音升调）与 **21 道硬门禁自动裁判器**（含连续帧防死卡 Gate 20 与 EDL 剪口消切防跳头 Gate 21）。

## 二、安装和新建工程

在解压后的文件夹里打开终端，执行以下命令。脚本会在本机用 Swift 编译原生工具，重建动效索引并运行自检。

```bash
bash ./一键安装到反重力AGY.command
```

同时需要 Codex 的用户可在安装命令末尾加上 `--with-codex`。这会备份并更新 Codex 中同名的 `douyin-talking-head-edit` 和 `edit-handoff` 技能。只想手动安装单个 Skill 时，可复制整个 `skills/douyin-talking-head-edit` 目录，单独复制时不含 AGY 的启动钩子。

默认安装到 AGY。Codex 安装后按当前客户端提供的 Skill 路径执行下列命令，常见路径为 `$HOME/.codex/skills/douyin-talking-head-edit`。安装程序不会覆盖个人全局规则。

如需从终端创建工程，请把下方视频路径改成自己的文件，并为每条视频使用新的工程目录。

```bash
SKILL="$HOME/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit"
python3 "$SKILL/scripts/wufeng.py" read
python3 "$SKILL/scripts/init_episode.py" --project-dir "$HOME/Movies/口播第一期" --video "$HOME/Movies/口播.mp4"
```

新工程里的 `edl.json` 记录时间线，`audio/voice.wav` 是人声轨，`remotion/src/scenes/EpisodeMain.tsx` 提供示例场景。让 AGY 对照真实口播和分镜修改示例场景和时长后，再试剪、混音、验收。

### 试剪前核对主画面

1. 听原声并确认封面、标题、发布文案和话题。把本人讲述标成 `A-roll`，截图、实拍或录屏标成 `B-roll`，解释关系的动效标成 `motion`。在真人背后加大字，主画面仍是本人。
2. 新工程把原件与可上屏的副本分开。原件可放 `raw/broll/`，去掉头像、昵称、账号和二维码后的副本放 `remotion/public/broll/`。旧工程沿用已有工程目录。让 AGY 对照 [每镜六问与分镜示例](./skills/douyin-talking-head-edit/references/editing-example.md) 补全 `storyboard_manifest.json` 里的 `workflow`、`shots`、`stages` 和时间线，保留原时间线。
3. 分镜确认后，在工程目录运行分镜预检。通过后再写画面代码，试剪确认后再出全片。

```bash
SKILL="$HOME/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit"
python3 "$SKILL/scripts/wufeng.py" plan --episode "$PWD"
```

预检核对分镜时段、画面用途、文件路径和媒体类型。素材是否与原话对应、是否脱敏、在手机上看不看得清，仍需对照原件和实际画面检查。样片与全片均按[制作顺序](./skills/douyin-talking-head-edit/references/local-rendering.md)执行 `source`，渲染后用 `inspect` 查看实际视频，再按[实片验收要求](./skills/douyin-talking-head-edit/references/talking-head-acceptance.md)执行 `finish`。旧视频可单独诊断，交片仍需核对完整材料和实际听审。

有多个剪辑工程时，默认只读取当前工程及其上级剪辑工作区。可以用 `WUFENG_EDIT_ROOT` 指定工作区。若第 10 项提示规则不一致，先对照当前工作区与插件各自的 `AGENTS.md`，保留自己的改动，经确认再同步。

## 三、按需启用参考片巡检

默认关闭。可手动把有权分析的视频交给 AGY。若希望定时检查公开作品，先安装 `yt-dlp`，再填写配置里每位作者的 `douyin_profile_url`。在同一终端运行以下命令。

```bash
SKILL="$HOME/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit"
LIB="$SKILL/assets/motion-library"
open -e "$LIB/scripts/daily_douyin_creators.json"
python3 "$LIB/scripts/daily_douyin_benchmark_sync.py" --dry-run
```

离线检查不访问抖音。要开启本机每天 21:30 的巡检，运行 `python3 "$LIB/scripts/daily_douyin_benchmark_sync.py" --install-timer`。要关闭，使用 `--uninstall-timer`。账号可见性和平台限制会影响巡检结果，实际情况请看 `sync-reports/daily-douyin-latest.md`。遇到访问限制，可以改用自己的本地参考视频。

用 `absorb_benchmark_effect.py --analyze` 分析镜头。选好要借鉴的动作后，让 AGY 按自己的内容生成可复用的 TSX，并用 `--register-tsx` 入库。仅当确认目录只含可丢弃的分析副本时，再加 `--burn-temp`。

## 四、自选配乐

在工程目录中，准备分镜清单和人声轨后，用下方命令混音。省略 `--bgm` 和它的路径即可使用默认合成曲。

```bash
python3 "$SKILL/scripts/mix_episode_audio.py" --voice audio/voice.wav --manifest storyboard_manifest.json --bgm "$HOME/Music/我的配乐.m4a" --out audio/mix.wav --tracks-dir audio/tracks --metrics-out audio/audio_metrics.json
```
