# OrenCut #41 · 贴面巡游与文字落位

`graze-face-tour` · `graze-face-tour` · `150f @ 30fps` · 1920×1080 · 无音轨

- 浏览：解压后打开包的 `index.html`，可离线播放默认画面；这里只支持 OrenCut 的附加标题。
- 改源：进入 `Remotion/`，运行 `npm ci` 与 `npm run studio`，在 Props 面板编辑，或 `npm run render -- Motion41 out/edit.mp4 --props=src/scenes/41/example-props.json`。
- 运行环境：Node.js、npm 和适用于 Remotion 的 Chromium。首装需能获取锁定依赖（或已有 npm 缓存）。`npm run typecheck` 编译检查。
- `treeLabels`（最多 14 行）、`tabLabels`（4）、`navLabels`（5）、`tasks`（4；`n` 文字 / `who` 颜色 / `due` 日期 / `p` 0–1 进度）逐项改界面。`brandLabel` 改字标旁的品牌字，`homeLabel` / `searchLabel` 改页面文案，`accent` 用六位 HEX。
- 换图路径为 `public/` 目录的相对路径，或 `data:` / HTTP(S) 图片地址；本地路径最适合离线和可重现渲染。`transparent` / `Motion41Alpha` 移除可分离的舞台底（原预设仍不透明），PNG still 或支持 alpha 的视频编码可用；卡面 / UI 板和已完成的墨渗新景保留其不透明度。
- 透明合成还可用 `npm run still -- Motion41Alpha out/alpha.png --image-format=png --frame=72`。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/graze-face-tour.mp4?v=1790980736816) · `demos/camera/graze-face-tour/GrazeFaceTour.tsx`。原作版权及 Apache-2.0 见 `SHOTCRAFT-LICENSE.txt`；各原文件路径及校验见 `upstream.json`，原配方见 `SHOTCRAFT-RECIPE.md`。此版仅改 OrenCut 封装、可编辑输入及透明输出，不改变默认编排。
