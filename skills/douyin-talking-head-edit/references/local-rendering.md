# 本地渲染与 Apple Silicon FFmpeg 出片规范（v3.2）

## 一、核心工程参数与编码红线
- **成片画幅与帧率**：`1080×1440`（3:4 竖屏）、`30 fps` CFR 恒定帧率。
- **编码器铁律**：本机 Mac 统一强制使用 Apple Silicon 硬件编码 **`h264_videotoolbox`**（或 `hevc_videotoolbox`）+ **`aac`**，基于本机 Remotion / Three.js + FFmpeg 直接渲染出片，不依赖外部三维渲染软件或云端扣费。
- **顶部章节进度条**：首尾固定「开篇」「结尾」，第 7 帧正文开始按全章名连续推进细线，无底层冗余时间数字。

## 二、标准合成与质检流水线命令
1. **嵌入「五分钟同款」封面至前 6 帧（`0.20s`）**
   ```bash
   bash ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/scripts/swap_cover.sh \
     "<cover_1080x1440.jpg>" "<body_1080x1440.mp4>" "<final_output.mp4>" 6
   ```
   - `swap_cover.sh` 会自动探测正文音频采样率/声道，为前 `0.20s` 对齐静音前缀以防吞音或音画错位，并使用 `h264_videotoolbox -b:v 10M + aac -b:a 192k +faststart` 封装。

2. **校验「0 空响」单数据源与安全区**
   ```bash
   python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/scripts/verify_animation_events.py \
     "<project>/animation_events.json" --fps 30
   ```
   - 自测回归：`python3 .../verify_animation_events.py --self-test`

3. **中文口播语义检索 SFX 音效**
   ```bash
   python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/scripts/match_sfx.py \
     "卡片 翻页 磁吸" --top 5
   ```

4. **响度与音频质检（阿杜Next `adudir-open/` 可运行 4 件套边界说明）**
   - 本机 Python 3.9+ **可直接运行**：`finishing_loudness.py`（`-18 ~ -20 LUFS` / `<= -1.0 dBTP` 核验）、`sfx_recommender.py`（关键词评分，已被 `match_sfx.py` 封装）、`bgm_format.py`、`finishing_neardup.py`；
   - **仅作算法参考（依赖外部视频分析/音轨特征模块）**：`quality_detector.py`、`audio_feature_extractor.py`。
   - 混音电平基准：**人声 `100%` / BGM `-40%` / SFX `-50%`**，尾音 RMS 零切字 + `0.40s` 停顿留白。
