# 同一套动效库贯穿本期

- 默认使用本 Skill 的 assets/motion-library。显式指定库时保持初始化、调库、混音和验收同源。read 会检查 catalog.json、remotion_ready_index.json、taxonomy.json、组件文件和两套新仓库。若另有 wufeng-motion-library，对照它的索引、版本和选用源码。索引时间不能单独证明新旧，比较实际差异，不能把扫描到的目录当作已实渲。缺少的组件优先找用户已有的本机版本，不擅自联网、覆盖用户库或下载。
- 选库四步。按逐字稿找动作词和因果。先找真实素材并标主画面。用语义查目录，比较相近组件的可读性、节奏、遮挡和适配成本。试渲关键帧、选择音色并复看动态。组件数量查当前索引，不使用旧文档静态数字。
- OrenCut 适合截图碎裂、图层分解。Video Shotcraft 适合单选、光标引导、手绘标注。柱子哥 TzFilm 可用空间字与时间轴，浙大猫学长可用实证标记与聚焦，3D 白模适合收纳和结构关系，一页枝鸥适合轻量覆盖。按语义选用 absorbed-custom、ddde-styles。FredTalk、阿杜Next 和 Motion Primitives 的创意与源码须分清，未进入可用索引的不冒充可直接渲染组件。基准博主范围按 benchmark-creators.json，仅在用户要求对标时按授权使用。
- 主舞台查白名单，保留来源与许可。每个舞台写组件、家族、实际相对路径、采用理由和 direct 或 adapted。direct 需本地原文件与库同哈希，改过布局、逻辑、时序或素材结构均如实标 adapted，写改了什么。保留同名外壳、内部另写不能标原样。小窗、描边、波形和辅助包装可自写，单独标 custom，不能计入库组件数量。没有合适的组件就注明不用。不能强塞新库，也不能把截图动画冒充真实操作。
- 混音统一走本 Skill 的 scripts/mix_episode_audio.py。按语义用 scripts/match_sfx.py 选用 sfx/custom、uisfx 等。真实原声为首，关键触感与动作绑定。主时间轴的 animation_events.json 生成清单的 sfx_events，不维护两套独立时间点。经典驻场 crisp_studio_108bpm.m4a 可以跨片，其他曲按现行规则和授权选用。
- 维护命令在 assets/motion-library/scripts，含 daily_douyin_benchmark_sync.py、weekly_sync_benchmarks.py、absorb_benchmark_effect.py、build_pure_catalog.py。只在用户明确要求维护时使用，不将巡检、定时安装、入库、清理或发布当成剪辑步骤。参考库不留对标博主原视频或脸部素材，勿把用户母带与截图当作临时参考销毁。
