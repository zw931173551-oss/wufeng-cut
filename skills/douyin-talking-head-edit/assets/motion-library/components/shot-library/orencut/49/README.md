# OrenCut #49 · 百叶窗翻页

`wipe-transitions` · `blinds-slice` · 132f / 30fps · 1920×1080 · 静音

- 原版保留 12 张叶片、物理弹簧错峰、暗槽、叶边高光；最后一叶收敛才卸载 3D，刊头线重新画出，再停留。
- 解压后打开 `index.html` 可以离线播放预览。真正可编辑的工程在 `Remotion/`：`npm ci`、`npm run studio`，编辑 Props 面板；也可 `npm run render -- Motion49 out/edit.mp4 --props=src/scenes/49/example-props.json`。
- `beforeImage` / `afterImage` 各自覆盖页面 A/B：可用 `public/` 相对文件路径（建议 16:9，cover 裁切）、`data:` 或 URL；清空即原版。只想换原版纸面大字时改 `beforeWord`/`afterWord`。
- `Motion49Alpha` 让暗槽为透明，并关闭全画幅底色、暗角与颗粒；叶片本身仍按输入显示。检查单帧：`npm run still -- Motion49Alpha out/alpha.png --frame=48 --image-format=png`。
- 原版 [画廊](https://vincentwei1021.github.io/video-shotcraft/) · [样片](https://vincentwei1021.github.io/video-shotcraft/media/blinds-slice.mp4?v=1790980736911)。源文件和素材哈希见 `upstream.json`；保留原 Apache-2.0 许可与配方。
