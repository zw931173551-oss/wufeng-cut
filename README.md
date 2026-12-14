# wufeng-cut · 无锋口播剪辑 Skill

[**下载完整 ZIP**](https://github.com/zw931173551-oss/wufeng-cut/archive/refs/heads/main.zip) · [安装与使用](./README-通用AGY安装与使用说明.md) · [Skill 规则](./skills/douyin-talking-head-edit/SKILL.md)

给反重力（Antigravity / AGY）用的竖屏口播剪辑工具包。输入一条带人声的 MOV 或 MP4，从分镜、封面、试剪到成片逐步确认。v4.3 公开版含 Remotion 工程模板、52 个动效、3 首合成配乐、触感音效及 21 项剪辑检查。

## v4.3 分镜更新

聊天时保留你的表情和停顿（A-roll）。说到“这条评论问我”就切到打过码的原图（B-roll），口播继续。要解释两个步骤之间的关系，再用动效（motion）。讲完回到真人。

可以把口播和相关截图、录屏一起交给 AGY，也可以只给口播。缺少要展示的原始依据时，AGY 会先列出该补的镜头。已有工程只补 [分镜字段](./skills/douyin-talking-head-edit/references/editing-example.md)，不用重建工程。更新时重新下载 ZIP 并运行安装脚本即可。

## 第一次使用

1. 准备一台 Mac，安装反重力、Python 3.9 或更高版本、Node.js 22 或更高版本、npm、FFmpeg（含 ffprobe）和 Chrome、Chromium 或 Edge。Apple Vision 抠像和像素检查还需 Xcode 命令行工具。首次创建工程时，若没有可复用的依赖，需要联网安装 Remotion。
2. 点上方的「下载完整 ZIP」，解压后打开 `wufeng-cut-main` 文件夹。双击 `一键安装到反重力AGY.command`，或在此文件夹打开终端，运行 `bash ./一键安装到反重力AGY.command`。
3. 重新打开反重力，拖入一条口播视频，告诉它你想保留什么、改哪些地方。可以直接用下面这句话。

> 用 douyin-talking-head-edit 处理这条口播。保留我剪好的语速和停顿。先给我看封面和分镜，确认后试剪 20 秒，等我确认再剪全片。

## 能做什么

- **搭建工程**。提取校轴音频，生成 1080 × 1440、30 fps 的底片和剪辑时间线，再按实际口播设计章节、字幕和动效。模板里有演示文案，交片前需要替换。
- **选配乐和音效**。默认用 108 BPM 的 `crisp_studio`。还可选 `silicon_flow`、`neon_pulse`，或用 `--bgm` 指定自己的授权音频。
- **积累动效**。可以按需开启每日巡检，也可以提供本地参考片。工具拆出镜头与节奏，你选定动作，AGY 把它写成 TSX 组件，注册后供后续工程调用。
- **检查样片**。核对画面、字幕位置、音画同步、音量、连续静帧和剪口等。安装时的自检只验证工具能运行，具体成片还要单独验收。

## 安装范围和素材使用

默认安装到 `~/.gemini/config/plugins/douyin-talking-head-edit`。更新前会在 `~/.wufeng-cut-backups/` 备份现有目录，保留自定义动效和对标账号配置。默认不改 Codex，也不开启定时任务。

本仓库免费提供下载。第三方文件保留各自许可。请阅读 [Overlay Studio 使用协议](./skills/douyin-talking-head-edit/assets/motion-library/components/yiyizhiou-overlay/LICENSE)、[UI SFX 许可](./skills/douyin-talking-head-edit/assets/motion-library/sfx/uisfx/LICENSE-AUDIO.txt) 和 [其他音效来源](./skills/douyin-talking-head-edit/assets/motion-library/sfx/yiyizhiou/来源与授权.txt)。其中 [Overlay Studio](https://github.com/jeszhou/overlay-studio) 的原版组件由 Jessie Zhou 提供，有单独的转发、转售及服务限制。请仅使用有权处理和分发的素材。
