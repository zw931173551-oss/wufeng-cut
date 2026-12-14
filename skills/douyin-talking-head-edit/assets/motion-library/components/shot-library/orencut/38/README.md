# OrenCut #38 · 环形卡片画廊

`carousel-3d` · `carousel-3d` · `168f @ 30fps` · 1920×1080 · 无音轨

- 浏览：解压后打开包的 `index.html`，可离线播放默认画面；这里只支持 OrenCut 的附加标题。
- 改源：进入 `Remotion/`，运行 `npm ci` 与 `npm run studio`，在 Props 面板编辑，或 `npm run render -- Motion38 out/edit.mp4 --props=src/scenes/38/example-props.json`。
- 运行环境：Node.js、npm 和适用于 Remotion 的 Chromium。首装需能获取锁定依赖（或已有 npm 缓存）。`npm run typecheck` 编译检查。
- `cards` 按顺序最多 8 项：`name`、`stat`、`unit`、`meta`、`image`；留空保留各卡默认，换图作用于卡片双面而不改变环与字幕时钟。`look` 改调色方案，`brandLabel` / `frameLabel` 改画框文字。
- 换图路径为 `public/` 目录的相对路径，或 `data:` / HTTP(S) 图片地址；本地路径最适合离线和可重现渲染。`transparent` / `Motion38Alpha` 移除可分离的舞台底（原预设仍不透明），PNG still 或支持 alpha 的视频编码可用；卡面 / UI 板和已完成的墨渗新景保留其不透明度。
- 透明合成还可用 `npm run still -- Motion38Alpha out/alpha.png --image-format=png --frame=42`。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/carousel-3d.mp4?v=1790980736784) · `demos/ui-entrance/carousel-3d/Carousel3D.tsx`。原作版权及 Apache-2.0 见 `SHOTCRAFT-LICENSE.txt`；各原文件路径及校验见 `upstream.json`，原配方见 `SHOTCRAFT-RECIPE.md`。此版仅改 OrenCut 封装、可编辑输入及透明输出，不改变默认编排。
