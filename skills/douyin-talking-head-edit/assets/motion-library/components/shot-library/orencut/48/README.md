# OrenCut #48 · 剧场聚光 · 主角卡片

`spotlight-hero-card` · `spotlight-hero-card` · `172f @ 30fps` · 1920×1080 · 无音轨

- 独立入口：`src/scenes/48/index.tsx`。在包含该目录和 `public/` 的项目根目录安装 Remotion/CLI 4.0.545、React/React DOM 18.3.1 与 Zod 4.6.7 后，运行 `npx remotion studio src/scenes/48/index.tsx`，在 Props 面板改参。`example-props.json` 可用于 CLI `--props`。
- `pageImage` 建议用 3840×3492 的不透明整页截图（工作坐标 1920×1746），主卡放在 x=781.328125、y=616、w=357.328125、h=312。`cardImage` 用同位置的卡片切图（原片 716×624），`cardImageHiRes` 可另给 1432×1248 高分版；只换主卡底图时，高分层沿用自定义底图，避免推进时跳回演示素材。`slotColor` 匹配主卡腾空时的页面留底。`lampColor` 改灯光暖色；`accentColor` 改描光、落地描边和注记马克条（两色用六位 HEX）。`annotationLine1` / `annotationLine2` 编辑两行注记，短句为宜；`showAnnotation:false` 隐藏该独立图层。默认镜头、卡形软孔及注记用同一锁定构图。
- 图片值支持 `public/` 下的相对路径或 `data:` / HTTP(S) URL；离线项目建议使用本地文件。
- `Motion48` 默认保留原舞台；`Motion48Alpha` 默认启用 `transparent`，可用 PNG 或支持 alpha 的视频格式导出。移除剧场底色；关灯、暖光和颗粒裁在透视页轮廓内，保留卡形软孔、体积光柱及浮尘、浮卡、描光和 3D 注记。局部光效可延伸到透明背景；整页会随镜头推近覆盖画面。
- 检查帧（0 起算）：f34 锁定；f76 第一圈描光；f96 浮卡、第二圈描光与完整注记（选作封面）；f142 触地；f171 结尾海报。

来源：[video-shotcraft Gallery](https://vincentwei1021.github.io/video-shotcraft/) · [原样片](https://vincentwei1021.github.io/video-shotcraft/media/spotlight-hero-card.mp4?v=1790980736873) · `demos/opening/spotlight-hero-card/SpotlightHeroCard.tsx`。原配方、Apache-2.0 许可和原始文件 SHA-256 见 `SHOTCRAFT-RECIPE.md`、`SHOTCRAFT-LICENSE.txt`、`upstream.json`。此版增加可编辑参数、独立入口和透明输出，保留默认镜头节奏与编排。
