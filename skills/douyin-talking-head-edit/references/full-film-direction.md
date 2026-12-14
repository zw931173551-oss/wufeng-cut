# 全片导演调度与 4 步语义调库标准（v3.3）

## 一、禁止定死单一样板，按语义灵活导演
- **彻底告别固定套路**：不得每期都把人物缩到角落、套固定暗黑星空背景、硬配固定气泡或固定收拢动作。
- **开场多元方案**（第 7 帧直接入画，0 黑屏）：
  1. 自然半身直接出镜 + 空间大字前后景呼应；
  2. 真实报错截图/实操成果大屏直给（人声先入，视觉先震撼）；
  3. 手持实物道具/实体界面互动切入；
  4. 浅色纸本/暖调白模/实景微压暗切入，由题材决定视觉皮肤。
- **景别与构图比例规则**：半身主体 `0.80×–1.0×` 或退角 `0.45×–0.75×` 呼吸切换，**全片严禁放大推成大头贴**；`1080×1440` 全画幅采用居中对称放开构图，顶部进度条与工具实操/卡片展示左右等距铺满，仅确保真人口播讲话露脸主体避开抖音顶栏（`y < 135`）、底标题区（`y > 1195`）与右侧点赞评论区（`x > 900 且 y+h > 520`）。

## 二、4 步语义调库协议（对照 `wufeng-motion-library/taxonomy.json`）
1. **拆口播逐句语义动词**：将逐字稿按「对比反转 / 因果分支 / 步骤递进 / 数据量化 / 代码实证 / 总结收拢」贴语义标签，标出原声精确起止时间。
2. **先选主画面，再调库**。按 [七列分镜](editing-example.md) 逐镜决定真人表达、真实补充画面或解释性动效。聊天保表情，实证找原图或录屏，抽象关系再用动效。需要辅助强调或解释时查 `~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/catalog.json`：
   - 柱子哥 `Tz*`（7 套 3:4 矢量缩放 TSX：空间大字、分支、对比、斜角展示、数据柱与可选封面排版 `FlexibleCoverLayouts`）；
   - 自研白模 `Wm*`（10 套 3:4 矢量缩放 TSX，传 `showWatermark={false}`）；
   - 一页枝鸥 `yiyizhiou-overlay/`（25 套真实 TSX 叠层条、进度板、FocusCard 等）；
   - 阿杜Next `adunext-open/`（12 套 MIT 代码包含横屏参考 `MT-385712` + 50 套 MotionGit 目录）；
   - 浙大猫学长 `zjucat-pure/`（6 套 3:4 全画幅对称 TSX：屏摄聚焦推镜、黑白彩色爆发、游标刻度/圆周表盘、CLI+彩色节点调度、聚光灯/纸面虚化大字、编辑部实证高亮/中文译注/双卡对比）+ `zjucat-open/`（`remotion-starter` 等 4 套 MIT 开源纯代码与 17 项 `vibe-motion` 技能目录）；
   - Motion Primitives（33 套开源微交互 TSX，复用时按需补充 `motion/react` / `lucide-react`）。
3. **按选题灵活配皮肤与 SFX**：运行 `~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/scripts/match_sfx.py "<口播语义关键词>"` 从 `sfx/` 42+ 实听池匹配音色，绑定进 `animation_events.json`，多卡叠出按需使用 `0/+2/+4` 升调。
4. **四项硬裁判把关**：静音可读性、2–3 秒动态节奏线、实景界面零伪造、手机 `360px` 字号停稳可辨。

## 三、对标 5 博主混搭原则（见 `benchmark-creators.json`）
- **仅对标固定 5 家**：柱子哥TzFilm、FredTalk、一页枝鸥、阿杜Next（`@adunext`）、浙大猫学长（`@zjucat7`），严禁引入列表外账号；
- **每周同步**：已挂载本机 `launchd`（`com.wufeng.weekly-benchmark-sync`）于每周日 `21:00` 自动运行 `weekly_sync_benchmarks.py` 增量抓新并重建 `catalog.json`（不绕过任何登录/人机墙；本地拆完无真人组件后立即删掉临时截帧或参考 MP4）。
