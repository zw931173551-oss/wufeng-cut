# OrenCut #44 · 列表行坠落嵌入

`row-embed` · `68f @ 30fps` · 1920×1080 · 无音轨

- 浏览：解压后打开包的 `index.html`，离线播放默认画面；网页面板只编辑 OrenCut 的附加标题。
- 改源：进入包的 `Remotion/`，运行 `npm ci` 与 `npm run studio`，在 Props 面板修改；`npm run typecheck` 检查 TypeScript。
- 使用输入样例：`npm run render -- Motion44 out/edit.mp4 --props=src/scenes/44/example-props.json`。Node.js、npm 和 Remotion 兼容的 Chromium 是运行前提；首装需可获取锁定依赖。
- `rows` 按次序覆盖至多五个槽位的 `x` / `y` / `w` / `h`（CSS px，如例子中的空项表示保留上游位置）。`flightHeight` 与 `flightTilt` 调下落起点和倾角；保持原相机、错峰、回弹和触底时点。`seamColor` 为空时保留原琥珀 OKLCH 渐变，传 6 位 HEX 可换色。
- `pageImage` 需匹配相机的 1920×1172 CSS px 页面，默认附带 3840×2344 的 2× 截图；建议替换同宽高比的页面截图，并同步更新 `rows` 槽位坐标。飞行、落位与整页都使用同一张截图。`pageColor` 取截图槽位周围的底色以遮住原行，避免飞行出现重影。源截图中的字不可单独编辑，需换图。 图片路径使用 `public/` 下的相对路径，可用 HTTP(S) 或 `data:` URL；离线建议用本地文件。
- `transparent:true` 或 `Motion44Alpha`：移除整页背景、颗粒和暗角；保留占位补丁、接缝、飞行与已落地的截图裁片。透明版仍预加载同一张截图，但不会显示整页。 用 PNG 静帧或支持 alpha 的视频编码保留透明度。
- 建议静帧（从 0 编号）：0f 空槽与起始取景；25f 首行着陆亮缝；53f 第四行亮缝与末行下落；61f 末行亮缝；67f 全部归位。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/row-embed.mp4?v=1790980736857) · `demos/ui-entrance/row-embed/RowEmbed.tsx`。原作 Apache-2.0 许可证见 `SHOTCRAFT-LICENSE.txt`；原始路径与 SHA-256 见 `upstream.json`，原配方见 `SHOTCRAFT-RECIPE.md`。此版保留默认镜头编排，新增编辑输入及透明合成模式。
