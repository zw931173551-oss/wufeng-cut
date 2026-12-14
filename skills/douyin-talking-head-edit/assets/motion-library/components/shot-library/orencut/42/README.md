# OrenCut #42 · 印刷质感转场 · 墨渗揭示

`print-texture-transitions` · `ink-bleed-reveal` · `130f @ 30fps` · 1920×1080 · 无音轨

- 浏览：解压后打开包的 `index.html`，可离线播放默认画面；这里只支持 OrenCut 的附加标题。
- 改源：进入 `Remotion/`，运行 `npm ci` 与 `npm run studio`，在 Props 面板编辑，或 `npm run render -- Motion42 out/edit.mp4 --props=src/scenes/42/example-props.json`。
- 运行环境：Node.js、npm 和适用于 Remotion 的 Chromium。首装需能获取锁定依赖（或已有 npm 缓存）。`npm run typecheck` 编译检查。
- 将 `from.png` / `to.png` 放入 `public/`，运行 `npm run render -- Motion42 out/edit.mp4 --props=src/scenes/42/example-props.json`。`beforeImage` 与 `afterImage` 可分别替换，建议 16:9（默认 cover 裁切）；留空沿用扉页 / dashboard。`chapter` / `title` / `italicTitle` / `subtitle` 编辑默认扉页，`inkColor` 改落墨和墨边。20–98 帧扩张，第 100 帧摘罩进入 30 帧停留。
- 换图路径为 `public/` 目录的相对路径，或 `data:` / HTTP(S) 图片地址；本地路径最适合离线和可重现渲染。`transparent` / `Motion42Alpha` 移除可分离的舞台底（原预设仍不透明），PNG still 或支持 alpha 的视频编码可用；卡面 / UI 板和已完成的墨渗新景保留其不透明度。
- 透明合成还可用 `npm run still -- Motion42Alpha out/alpha.png --image-format=png --frame=55`。#42 透明版保留墨边与揭示过程；若传入旧景不透明图片，则在揭示前保留它。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/ink-bleed-reveal.mp4?v=1790980736849) · `demos/transition/print-texture-transitions/InkBleedReveal.tsx`。原作版权及 Apache-2.0 见 `SHOTCRAFT-LICENSE.txt`；各原文件路径及校验见 `upstream.json`，原配方见 `SHOTCRAFT-RECIPE.md`。此版仅改 OrenCut 封装、可编辑输入及透明输出，不改变默认编排。
