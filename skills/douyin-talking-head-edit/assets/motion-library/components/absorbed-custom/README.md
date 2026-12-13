# 自进化吸收动效目录 (`absorbed-custom`)

当你或反重力（AGY）每天巡检对标账号最新视频、发现惊艳的新转场/排版/花字/3D卡片时：
1. 先用 `scripts/absorb_benchmark_effect.py --analyze "<分享链接或本地视频>"` 拆解镜头节奏与 4×4 关键帧；
2. 让 AGY 将看中的动效结构提炼成 **100% 零外人纯代码参数化 `1080×1440` Remotion `.tsx` 组件**；
3. 运行 `python3 scripts/absorb_benchmark_effect.py --register-tsx <NewComp.tsx> --title "<动效名>" --burn-temp "<临时拆解目录>"`：
   - 组件会自动存入本目录 `components/absorbed-custom/`；
   - 自动写入 `remotion_ready_index.json`（过 Gate 19 真组件白名单）与 `catalog.json`；
   - 后续 `init_episode.py` 新建任何口播工程都会自动挂载到 `remotion/src/lib/absorbed-custom/`，真正做到**吸取对标精华留给自己永久复用，原片用完即焚零侵权残留**。
