# OrenCut #47 · 3D 空间化运镜 · 爆炸分解

`space-camera-moves` · `exploded-view` · `170f @ 30fps` · 1920×1080 · 无音轨

- 独立入口：`src/scenes/47/index.tsx`。在包含该目录和 `public/` 的项目根目录安装 Remotion/CLI 4.0.545、React/React DOM 18.3.1 与 Zod 4.6.7 后，运行 `npx remotion studio src/scenes/47/index.tsx`，在 Props 面板改参。`example-props.json` 可用于 CLI `--props`。
- `panels` 以 `side`（288×1000）、`chart`（860×558）、`ai`（364×558）、`kpi`（1248×250）、`top`（1312×100）为键。每块可单独设置 `image`（按目标比例切片，替换后仍参与抬升、阴影与合体）及标注 `number` / `title` / `detail`。空图保留原有程序化 UI。`depthScale` 同时调五层分离深度与投影锚点（0.75–1）；`accentColor`、`title`、`subtitle`、`brandLabel` 可改。`brandLabel` 用自定义文字时不带原标，空字符串隐藏字标。默认无外部图像。
- 图片值支持 `public/` 下的相对路径或 `data:` / HTTP(S) URL；离线项目建议使用本地文件。
- `Motion47` 默认保留原舞台；`Motion47Alpha` 默认启用 `transparent`，可用 PNG 或支持 alpha 的视频格式导出。移除全屏舞台；保留底板、五个运动图层、厚度、投影、引线与标题。
- 检查帧（0 起算）：f0 已合体；f96 分解与完整标注（选作封面）；f134 落座；f169 收尾海报。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/exploded-view.mp4?v=1790980736870) · `demos/camera/space-camera-moves/ExplodedView.tsx`。原配方、Apache-2.0 许可和原始文件 SHA-256 见 `SHOTCRAFT-RECIPE.md`、`SHOTCRAFT-LICENSE.txt`、`upstream.json`。此版增加可编辑参数、独立入口和透明输出，保留默认镜头节奏与编排。
