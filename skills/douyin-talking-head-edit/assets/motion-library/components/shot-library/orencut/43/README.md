# OrenCut #43 · 同心波纹手机与浮动标签

`radial-ripple-phone-chips` · `168f @ 30fps` · 1920×1080 · 无音轨

- 浏览：解压后打开包的 `index.html`，离线播放默认画面；网页面板只编辑 OrenCut 的附加标题。
- 改源：进入包的 `Remotion/`，运行 `npm ci` 与 `npm run studio`，在 Props 面板修改；`npm run typecheck` 检查 TypeScript。
- 使用输入样例：`npm run render -- Motion43 out/edit.mp4 --props=src/scenes/43/example-props.json`。Node.js、npm 和 Remotion 兼容的 Chromium 是运行前提；首装需可获取锁定依赖。
- `accent` 为屏内插画、进度和 chip 图标的强调色，`ringColors` 从外到内覆盖四层，`rippleStrength` 为呼吸幅度（0–0.06），`showRipples` 可隐藏波纹和中心光。`feedItems` 按序覆盖至多 8 项（`title`、`show`、`len`、`prog` 0–1、`art` 0–3）；标题、精选卡、时钟、迷你播放条及左右 chip 文案和图标均可编辑。`brandLabel` / `tagline` 改片尾文案，`brandMarkImage` 换标，`showBrandMark` 可隐藏标志。
- `feedImage` 可用长屏图片替换自带 feed（固定顶部状态栏、底部迷你播放条和玻璃层仍保留），按约 388px CSS 宽铺图，`feedImageHeight` 为铺图后的 CSS 高度。要避免底部露空，图高应至少覆盖可见屏高约 858px + `scrollDistance`（默认 560px）；保持适当的画面比例。默认画面完全由 CSS/SVG 绘制；随包的 `shotcraft-43/logo-mark.svg` 用于演示换标。 图片路径使用 `public/` 下的相对路径，可用 HTTP(S) 或 `data:` URL；离线建议用本地文件。
- `transparent:true` 或 `Motion43Alpha`：移除不透明砂色舞台和圆盘底色，保留同相位的半透明涟漪、高光、手机、影子、标签和品牌文案；`showRipples:false` 可只留前景。 用 PNG 静帧或支持 alpha 的视频编码保留透明度。
- 建议静帧（从 0 编号）：20f 手机入场；49f 左侧标签已弹入；75f 右侧标签弹入；137f 两侧标签、滚屏与完整品牌落版。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/radial-ripple-phone-chips.mp4?v=1790980736852) · `demos/effects/radial-ripple-phone-chips/RadialRipplePhoneChips.tsx`。原作 Apache-2.0 许可证见 `SHOTCRAFT-LICENSE.txt`；原始路径与 SHA-256 见 `upstream.json`，原配方见 `SHOTCRAFT-RECIPE.md`。此版保留默认镜头编排，新增编辑输入及透明合成模式。
