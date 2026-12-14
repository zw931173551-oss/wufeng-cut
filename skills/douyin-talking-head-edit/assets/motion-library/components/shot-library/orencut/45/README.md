# OrenCut #45 · 玻璃胶囊听写

`glass-pill-dictation-typing` · `100f @ 30fps` · 1920×1080 · 无音轨

- 独立入口：`src/scenes/45/index.tsx` 注册 `Motion45` 和 `Motion45Alpha`。在独立工程根运行 `npm ci` 和 `npm run studio:45`，修改 Props 面板；`npm run typecheck` 做类型检查。CLI 使用输入文件时，可传 `--props=src/scenes/45/example-props.json`。
- 省略字段时用原片默认值；示例 props 可不带任何外部图片使用。alpha 输出应选支持透明的格式（例如 PNG 序列）。
- `text` 是单行听写内容，按 Unicode 字素匀速揭示；`typingDurationFrames` 从第 8 帧起计，联动光退与光标撤除。默认 f8–64 打字、f10–72 光退、f66–74 撤光标。
- `pillWidth` 是固定宽度；`textSize` 控字号。长句先加宽或减字号，超过可用宽度时会省略，不会挤掉声波按钮。`warmColor` / `apricotColor` 使用六位 HEX；`brandLabel`、`promptLabel`、`showMark` 自定义底部署名。
- `transparent: true` / `Motion45Alpha` 移除不透明舞台、舞台静态灯光、暗角与铺满背景的颗粒，保留背光、局部柔光、地面反光、磨砂胶囊、光标、声波和署名。导出 alpha 后，磨砂不能再实时采样后来叠到下方的素材。
- 建议检查 f8（亮态与光标）、f42（打字和退光并存，海报帧）、f80（中性磨砂），均为零基帧。默认图片与标志由 CSS / 内联 SVG 生成，无静态素材。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/glass-pill-dictation-typing.mp4?v=1790980736808) · `demos/interaction/glass-pill-dictation-typing/GlassPillDictationTyping.tsx`。原作版权及 Apache-2.0 见 `SHOTCRAFT-LICENSE.txt`；原文件路径及哈希见 `upstream.json`，原配方见 `SHOTCRAFT-RECIPE.md`。
