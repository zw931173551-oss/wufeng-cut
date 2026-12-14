# 无锋口播 5.0 · wufeng-cut

[**下载完整 ZIP**](https://github.com/zw931173551-oss/wufeng-cut/archive/refs/heads/main.zip) · [安装与使用](./README-通用AGY安装与使用说明.md) · [Skill 规则](./skills/douyin-talking-head-edit/SKILL.md)

给反重力（Antigravity / AGY）和 Codex 使用的竖屏口播剪辑 Skill。把带原声的 MOV 或 MP4、截图和录屏交给剪辑助手。助手先听完原片，核实知识点数量，给你看封面、标题和发布文案。选定后再做分镜、试剪和全片。

## 5.0 更新

- **每个镜头先回答六个问题**。哪句话触发动作，观众该看什么，用哪份真实材料，选哪个动效，人物站在哪里，前后镜头怎么接。助手把判断写进同一份[分镜清单](./skills/douyin-talking-head-edit/references/editing-example.md)。
- **演示居中，人物让位**。观点和表情用自然半身，讲软件时退到角落，提醒时用小气泡。引用真实评论用脱敏原图。讲解时保留同步说话的人物。顶部章节条只留字和进度线。
- **205 个可选组件**。在原有 52 个组件的基础上加入 139 个 Video Shotcraft 和 14 个 OrenCut 条目。按内容选用，注明原样、改编或自写。套用前替换示例素材、适配画幅和时序。另有 3 首合成配乐和触感音效。
- **检查实际导出**。保留 21 项技术检查，补充分镜、来源和实片核验。先从导演、观众、技术三个角度复核，再独立听审。人脸位置、章节条明暗等检测只提供检查线索。

已有工程保留原时间线和素材，按 [5.0 填写规则](./skills/douyin-talking-head-edit/references/editing-example.md) 补充字段，核对旧版进度条和布局。请勿重复初始化。升级插件不会自动改写旧工程。

## 第一次使用

1. 准备一台 Mac，安装反重力、Python 3.9 或更高版本、Node.js 22 或更高版本、npm、FFmpeg（含 ffprobe）和 Chrome、Chromium 或 Edge。Apple Vision 抠像和像素检查还需 Xcode 命令行工具。首次创建工程时，若没有可复用的依赖，需要联网安装 Remotion。
2. 点上方的「下载完整 ZIP」，解压后打开 `wufeng-cut-main` 文件夹。双击 `一键安装到反重力AGY.command`，或在此文件夹打开终端，运行 `bash ./一键安装到反重力AGY.command`。
3. 重新打开反重力，拖入一条口播视频，告诉它你想保留什么、改哪些地方。可以直接用下面这句话。

> 用 douyin-talking-head-edit 处理这条口播。保留我剪好的语速和停顿。先定封面、标题和文案，再给我看分镜。确认后试剪 20 秒，等我看过样片再剪全片。

## 能做什么

- **搭建工程**。提取校轴音频，生成 1080 × 1440、30 fps 的底片和剪辑时间线，再按实际口播设计章节、字幕和动效。模板里有演示文案，交片前需要替换。
- **选配乐和音效**。默认用 108 BPM 的 `crisp_studio`。还可选 `silicon_flow`、`neon_pulse`，或用 `--bgm` 指定自己的授权音频。
- **积累动效**。可以按需开启每日巡检，也可以提供本地参考片。工具拆出镜头与节奏，你选定动作，AGY 把它写成 TSX 组件，注册后供后续工程调用。
- **检查样片**。核对画面、字幕位置、音画同步、音量、连续静帧和剪口等。安装时的自检只验证工具能运行，具体成片还要单独验收。

## 安装范围和素材使用

默认安装到 `~/.gemini/config/plugins/douyin-talking-head-edit`。更新前会在 `~/.wufeng-cut-backups/` 备份现有目录，保留自定义动效和对标账号配置。默认不改 Codex，也不开启定时任务。

本仓库免费提供下载。第三方文件保留各自许可。请阅读 [Overlay Studio 使用协议](./skills/douyin-talking-head-edit/assets/motion-library/components/yiyizhiou-overlay/LICENSE)、[UI SFX 许可](./skills/douyin-talking-head-edit/assets/motion-library/sfx/uisfx/LICENSE-AUDIO.txt) 和 [其他音效来源](./skills/douyin-talking-head-edit/assets/motion-library/sfx/yiyizhiou/来源与授权.txt)。其中 [Overlay Studio](https://github.com/jeszhou/overlay-studio) 的原版组件由 Jessie Zhou 提供，有单独的转发、转售及服务限制。请仅使用有权处理和分发的素材。


### 新增动效的来源

本包使用 [OrenCut](https://github.com/OrenFang/orencut/tree/1d0a2912da295430bc11c15149a12fd4b5c5f742) 和 [Video Shotcraft](https://github.com/Vincentwei1021/video-shotcraft/tree/16e66b021d9d33096c06a45afcfe5615e581dc72) 的部分代码、说明和生成预览。见[来源与适配说明](./skills/douyin-talking-head-edit/assets/motion-library/components/shot-library/README.md)。完整素材工程、需自行提供媒体的模板、单独标注排除的场景均不计入 205 个组件。
