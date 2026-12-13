# 交付前 9 关硬验收门禁（v3.3）

> 每次出样片或成片前，按以下 9 关逐条过检；`verify_animation_events.py`、`verify_burned_captions.py` 与 `finishing_loudness.py` 必须实跑返回 0 错误且拿到独立红队亲耳实听 `GO` 后才可交片。

1. **防退化 & 全画幅对称比例 & 人物讲话保护核验**
   - 无「角落固定框 + 静态图卡轮播 + 倾斜印章」PPT 退化结构；
   - 全片严禁人脸放大成压抑大头贴（半身居中 `0.80×–1.0×` 或退角避让 `0.45×–0.75×`）；
   - **`1080×1440` 全画幅对称放开**：顶部章节进度条、工具实操/录屏、评论与信息卡片全部按 `x=540` 正中对称铺满（不再偏左挤出右侧大空白）；**仅真人口播讲话露脸主体（`role: presenter`）须避开抖音顶栏（`y < 135`）、底标题区（`y > 1195`）与右侧点赞评论区（`x > 900 且 y+h > 520`）**；通过 `scripts/verify_animation_events.py` 自动校验坐标。

2. **手机 360px 可读性与静音 3 秒检**
   - 模拟手机 360px 竖屏观感：关键数字、报错文本、对比卡片与大字不糊不挤，信息停稳帧数足够读完；
   - 静音状态下连续看前 30 秒与各核心转场，能靠画面动作直接读懂核心意思。

3. **2–3 秒动态节奏与零卡顿巡查**
   - **严禁黑屏开场**：封面前 `0.20s`（6 帧）后第 7 帧直接入画；
   - **原生 `Frame 0–5` 嵌封切入**：封面直接编入 Remotion `Frame 0–5`（0.20s），第 7 帧（`0.200s`）无缝直入正文、音轨与字幕（`scripts/swap_cover.sh` 仅留作临时事后换封应急用），确保无黑边、跳帧错位或前 0.20s 抢话切首字；
   - 全片 `1×` 播放无超 `3s` 静态死帧、无闪白跳帧或口型跳剪硬伤。

4. **实物界面 & 语义零伪造核验**
   - 严禁错用无关界面或杜撰未口播数字；保留有效实物道具梗；
   - 动效总库组件及成片预览中 **0 外人博主出镜头像/真人片段残留**。

5. **全帧二维码与隐私 0 检出**
   - 实操录屏、报错截图、终端命令行、入场/停稳/离场全帧扫描二维码、手机号、API Key、账号隐私 **0 检出**（源素材实打码遮挡）。

6. **抖音风控 & 尾音零切字检查**
   - 扫杀高危违禁词、拟点赞手势/诱导关注角标与站外导流链接，正常合规语义加「举例」即可（禁止无脑加拼音拆字）；
   - 核验原片最末 3 秒 RMS 波形，确保**尾音零切字 + 至少 `0.40s` 冷静停顿留白**。

7. **三轨混音与硬件解码规范核验**
   - 默认配乐 `~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/bgm/crisp_studio_108bpm.m4a`；
   - 出厂基准 **人声 `100%` / BGM `-40%` / SFX `-50%`**；运行 `~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/components/adunext-open/adudir-open/finishing_loudness.py`（或 FFmpeg `loudnorm`/`ebur128`）核验响度 `-18 ~ -20 LUFS`、True Peak `<= -1.0 dBTP`、音画等长误差 `< 0.08s`；
   - 强制 Apple Silicon **`h264_videotoolbox`（或 `hevc_videotoolbox`）+ `aac`** 输出。

8. **「0 空响」单数据源帧对齐核验**
   - 全片音效完全由 `animation_events.json` 单数据源驱动，无对应视觉动作绝不出声；
   - 运行 `python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/scripts/verify_animation_events.py <animation_events.json>` 返回 `ok: true` 后，方可进入终审。

9. **成片烧录字幕 OCR（Gate 15）+ 实听红队交叉终审 `GO`**
   - 运行 `python3 ~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/scripts/verify_burned_captions.py`（全宽底栏 `x=20..1060, y=1020..1240` OCR）核验说话中点命中 + 停顿清屏；
   - 导出成片分段 WAV + 同秒截帧交独立红队亲耳 `read_file` 实听比对，同时确认底栏字幕零漂移、零长句粘连且上方花字/卡片不提前剧透结论，拿到明确 `GO` 后才可交付。
