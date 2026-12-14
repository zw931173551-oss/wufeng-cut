# OrenCut 35 · 金色卡片计时翻牌

202 帧 / 30 fps / 1920 × 1080，无声音。金卡弹入、计时环、20 张图表排成墙，再收成四摞。示例图表的数据可换。

把 `ChartCards.tsx`、`ChartArt.tsx` 和 `motion.ts` 放在已有 React / Remotion 工程的同一目录。在 Remotion 4 中用：

```tsx
import {Sequence, useVideoConfig} from 'remotion';
import {ChartCards} from './ChartCards';

export function MyOverlay() {
  const {fps} = useVideoConfig();
  return <Sequence durationInFrames={Math.ceil(202 * fps / 30)}>
    <ChartCards cardTitles={['营收趋势']} timerLabel="几分钟" />
  </Sequence>;
}
```

在 OrenCut 直接用 `<MotionClip id="35" />`（黑网格预览），或 `<MotionClip id="35" chartCards={{showGrid:false}} />`（透明叠加）。也可以从 OrenCut 的 `src/library.tsx` 直接导入 `ChartCards`。

参数：`cardTitles`、`cardArt`（每项为 205 × 150 viewBox 的 SVG 子节点）、`timerLabel`、`countSuffix`、`groupLabels`、`groupColors`、`accent`、`showGrid`。Web Studio 只能叠加标题，编辑内部图表请用源码。无 OpenFilm 依赖。

单独预览：在组件包的 `Remotion/` 里运行 `npm ci` 和 `npm run studio`，或在 OrenCut 源码根目录运行 `npm run studio:35`。选择 `Motion35`（网格背景）或 `Motion35Alpha`（透明）。单独打开 35 号不需要旧组件的素材与字体。
