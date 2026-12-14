# OrenCut #37 · 视觉素材图鉴｜开场（原片素材版）

本地组件。保留原片 4.633–11 秒的图墙入场及后续动效，1920×1080，30 fps，191 帧。浏览器 Studio 和独立网页默认静音。Remotion 的 `audioMode: 'original'` 可启用与这段画面对齐的混音。参考 [抖音作品 7708581319843794191](https://www.douyin.com/video/7708581319843794191)。

```bash
npm ci
npm run typecheck
npm run studio
npm run render -- Motion37 out/motion37.mp4
```

`Motion37` 从图墙入场开始。`Original-Materials` 一共六段，可以分别选取。`src/scenes/37/VisualReference.tsx` 导出 `VisualReference`、`OriginalMaterial` 和 props 类型。`sourceFidelity.mjs` 定义原时间偏移和交接遮罩。`Motion37Alpha` 展示尾部相框素材的遮罩透明区。

- `materials`: 按 `id` 替换 `src`、改 `x`/`y`/`zoom`/`opacity`、以 `visible:false` 隐藏。更换片段放到 `public/`，填写相对路径，时长不能短于对应的源段。
- `captionMode`: `original` 保留原口播字幕，`editable` 用 `captions` 改文案/节奏，`off` 关闭。OrenCut 网页的标题框只添加一层标题，不会覆盖原片章节字卡。
- 图片、单个文件卡、章节字卡及段内运镜已经合成于原素材，不是独立关键帧。原画与原混音仅供本机参考；发布前需取得相关授权。
