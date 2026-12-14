# 34 · 数据墙扫入 · 章卡放大回口播

1920×1080 · 30 fps · 完整往返 102 帧。无音轨，默认不显示参考片导航和对白字幕。数据墙为可编辑示意图；自带的真人样片仅供本机预览和验证，创作或发布前请选择自己的口播。

## 独立 Remotion 工程

在本目录执行 `npm ci`、`npm run typecheck`、`npm run studio`。`Motion34` 是完整往返；`Motion34Return` 是 28 帧的回口播单段。

```tsx
import {staticFile, Sequence} from 'remotion';
import {ChartWallTransition} from './src/scenes/34/ChartWall';

<Sequence durationInFrames={102}>
  <ChartWallTransition title="我的章标题" partNumber="02" partTotal="04"
    takeaway="副标题说明" presenterSrc={staticFile('my-presenter.mp4')} />
</Sequence>
```

将至少 3.4 秒的 16:9 人物片段放在 `public/`。字幕和音频请在主时间线处理。`motion.mjs` 定义逐帧章卡和回口播时序；`wall-poses.json` 存储图表墙透视矩阵，`ChartArt.tsx` 定义 SVG 图表。

OrenCut Studio 的标题输入是通用额外叠字；要改动效内的章标题、图表或口播素材，使用 Remotion 源码。
