# OrenCut #46 · 碎片聚合与飞散

`fracture` · `156f @ 30fps` · 1920×1080 · 无音轨

- 独立入口：`src/scenes/46/index.tsx` 注册 `Motion46` 和 `Motion46Alpha`。在独立工程根运行 `npm ci` 和 `npm run studio:46`，修改 Props 面板；`npm run typecheck` 做类型检查。CLI 使用输入文件时，可传 `--props=src/scenes/46/example-props.json`。
- 省略字段时用原片默认值；示例 props 可不带任何外部图片使用。alpha 输出应选支持透明的格式（例如 PNG 序列）。
- `posterImage` 可选；例如将图片放进 `public/shotcraft-46/cover.jpg` 并传 `"shotcraft-46/cover.jpg"`。也接受 HTTP(S) 与图片 data URL；默认海报为 CSS 渐层，无静态素材。图片以同一张海报的裁切（380:230）呈现在所有 25 个瓦片，眉题和字标仍随瓦片运动。用透明图片时，渐层会从图片透明区露出。
- `accentHue` 改海报、环境光和眉题色相；`eyebrow`、`title`、`wordmarkSize`、`showMark` 改印在海报上的字标。替换文案时检查拼缝是否切到标志；必要时关掉标志或微调字号。
- `entrySpread` 只改入场位移，`waveDelay` 则改逐圈的时间差；两者默认保留原 5×5 排列、种子和落槽/飞散曲线。`motionBlur` 默认启用原版 `CameraMotionBlur`（仅飞行段）；依赖 `@remotion/motion-blur@4.0.545`。
- `transparent: true` / `Motion46Alpha` 移除不透明舞台及铺满全幅的颗粒，保留拼合背光、海报切片和缝隙、字标、朝向阴影及飞行模糊。
- 建议检查 f26（碎片聚合）、f100（清晰停留，海报帧）、f136（飞散），均为零基帧。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/fracture.mp4?v=1790980736804) · `demos/opening/fracture/Fracture.tsx`。原作版权及 Apache-2.0 见 `SHOTCRAFT-LICENSE.txt`；原文件路径及哈希见 `upstream.json`，原配方见 `SHOTCRAFT-RECIPE.md`。
