# 50 · 说服力仪表与数据墙

原片 00:29.733–00:34.600，1920×1080，30 fps，146 帧。30.000 秒对应合成第 8 帧。输出为静音组件。

```sh
npm ci
npm run studio
```

`Motion50` 保留人物窗运动、背景、数据面板、仪表、顶部导航和字幕，146 帧全程使用同一张静态虚拟人物插画。相交的转场图层从新合成中重新切出，ZIP 不包含原博主的人物画面。人物窗外沿用原画面；已压平的透明图层重叠处为重新合成。

`Motion50Editable` 由可编辑的布局和动画代码绘制仪表、数字墙、导航和字幕。人物默认使用同一张 AI 静图。在 Remotion Studio 的 `presenterSrc` 字段输入 `public/` 下的相对路径可替换为自有图片或 MP4；留空恢复默认。导入的静图保持完整比例，视频填充人物窗且静音。原片过渡画面已有合成和运动模糊，编辑合成中的转场残影和字体按原片重绘。

`public/data-wall-50/native-ai-host.png` 是原始 1024×1536 生图；`host-stage.png` 仅为同图裁切及左右背景延展，用于开场宽画幅与缩窗；`host-provenance.json` 留存生图记录。

```sh
npm run render -- Motion50 out/50.mp4
npm run render -- Motion50Editable out/50-editable.mp4
```

在其他 Remotion 工程里引入 `src/scenes/50/Dashboard.tsx` 的 `Dashboard`，使用 1920×1080、30 fps、146 帧。`data` 可传每行的数字或文字。`scores` 和 `captions` 的时间键用原片帧号，例如 892 是组件入点。

```tsx
<Dashboard
  dataTitle="年度指标"
  gaugeTitle="表现指数"
  data={[["0001", 32.6, 73], ["0002", 18.4, 55]]}
  scores={[[892, 86], [960, 70], [1020, -24]]}
  showCaptions={false}
/>
```
