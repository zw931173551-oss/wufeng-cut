# OrenCut 36 · 走势、目标、差距

参考：一页枝鸥《20张打工人年终汇报必用数据图｜如何讲故事才有说服力》约 1:07–1:20。视频画中画、烧录字幕和原声不在组件中。图表、侧栏、选中态、顶栏与转场均由代码绘制；示例折线点及未标注的小数来自视觉近似，不是原始统计数据。

```sh
npm ci
npm run typecheck
npm run studio
npm run render -- Motion36 preview.mp4
npm run render -- Motion36Bullet bullet.webm --codec=vp8 --image-format=png --pixel-format=yuva420p
```

- `Motion36`：完整 390 帧图表序列，1080p、30 fps。
- `Motion36Alpha`：同一时间线，保留面板，去掉底图、参照栏和顶栏。导出透明请使用支持 alpha 的编解码器。
- `Motion36Spark` / `Motion36Bullet` / `Motion36Dumbbell`：三个独立透明合成，直接按需取用；哑铃图独立版保留完整读数收尾。
- `ChartSuite` 的 `spark` / `bullet` / `dumbbell` 属性分别改标签、具体读数、目标、刻度和取样点；`accent`、`showGrid`、`showRail`、`showChapterBar`、`showFootnotes`、`motionSpeed` 可以单独换。请使用 2–3 行；走势图点值在 0–1，子弹图的百分比范围可通过 `maximum` 调整，哑铃图保持可比单位。
- 解压后一级目录的 `index.html` 是离线预览。网页的「标题」是叠字，不是图表数据编辑入口；数据编辑使用 `Remotion/` 下源工程。
