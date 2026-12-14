# OrenCut #39 · 加速发牌飞入

`deck-deal-flyin` · `deck-deal-flyin` · `150f @ 30fps` · 1920×1080 · 无音轨

- 浏览：解压后打开包的 `index.html`，可离线播放默认画面；这里只支持 OrenCut 的附加标题。
- 改源：进入 `Remotion/`，运行 `npm ci` 与 `npm run studio`，在 Props 面板编辑，或 `npm run render -- Motion39 out/edit.mp4 --props=src/scenes/39/example-props.json`。
- 运行环境：Node.js、npm 和适用于 Remotion 的 Chromium。首装需能获取锁定依赖（或已有 npm 缓存）。`npm run typecheck` 编译检查。
- `boardImage` 替换板面空网格（原片尺寸见 `live-layout.json`，按原坐标铺贴）；`cardImages` 依 26 个发牌顺序逐格替换（空字符串保留原图，建议接近原卡切片比例），`paperColor` 是下延纸色，`firstLine` / `secondLine` / `countLabel` 改收尾字层。`look` 调舞台与字层。
- 换图路径为 `public/` 目录的相对路径，或 `data:` / HTTP(S) 图片地址；本地路径最适合离线和可重现渲染。`transparent` / `Motion39Alpha` 移除可分离的舞台底（原预设仍不透明），PNG still 或支持 alpha 的视频编码可用；卡面 / UI 板和已完成的墨渗新景保留其不透明度。
- 为兼容 Chromium 的 3D 层合成，把落定卡面放在板面上方 0.4px，防止同平面重叠时遮丢卡片；飞行路径、节拍和样片布局不变。
- 透明合成还可用 `npm run still -- Motion39Alpha out/alpha.png --image-format=png --frame=145`。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/deck-deal-flyin.mp4?v=1790980736797) · `demos/ui-entrance/deck-deal-flyin/DeckDealFlyin.tsx`。原作版权及 Apache-2.0 见 `SHOTCRAFT-LICENSE.txt`；各原文件路径及校验见 `upstream.json`，原配方见 `SHOTCRAFT-RECIPE.md`。此版仅改 OrenCut 封装、可编辑输入及透明输出，不改变默认编排。
