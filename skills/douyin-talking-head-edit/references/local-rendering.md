# 制作与检查顺序

使用当前实际 Skill 路径 S、独立工程绝对路径 E、用户原片 RAW。示例中 OUT 为本次新文件，CHECKS 为依据口播逐句生成的字幕抽查 JSON。不同终端需重新设置变量。不要混用另一客户端同名脚本。

## 准备、确认和制作

1. 执行 read 并阅读全文，核对个人旧片、交接和本期决定。只做新工程备料时可运行下方初始化代码。此时生成的默认封面、样例场景、章节和时长只是占位。续剪绝不重复初始化，已安装依赖就复用，缺少依赖再按实际需要准备。禁止 npx。核对完整原片与 16kHz PCM 校轴音频，混音用原声母带，保留人声和气口。按主文核对本次范围所需的三件套和分镜批准后才开始本期画面制作。
2. 用同一个 EDL 串起帧与原声。原片不是恒定 30fps 时先建立真实时间映射，禁止将输出帧直接视为原片帧。用工程 scripts/fill_matting_30fps 逐源帧抠像。按七列参考生成布局、入场/停稳/离场和章节。总帧数、真实素材、封面、分镜、阶段、动画事件、EDL、组件范围、字幕和混音须相互一致。
3. plan 检查设计与确认依据，source 检查工程、时间轴、素材、动效来源与原有技术规则。主场景直接导入 ../layout.json，用它计算实际人物和不可挡区域。主场景使用相对路径从 ../lib/ 导入已登记组件，直接渲染真人层、ChapterProgressBar 和 CleanCaptions。入口应使用同一份 layout.json。旧工程换用新流程时只补缺失数据，不能为了通过重做已认可决定。若原本有等效渲染入口，接入并验证等效路径，不添加空组件。
4. 每次先做开头约 7 秒和转场静帧小检，再出有声样片或已批准的全片。封面直接嵌进主场景 Frame 0–5，第 6 帧进入正文，声音和字幕按原声落点对齐。例行禁止事后插封再平移。swap_cover.sh 仅作用户指定的应急换封，换后重验。1080×1440，3:4，30fps CFR。最后保留 12 帧自然尾停，不能吞字。
5. Remotion 使用本机浏览器生成画面，注意其 H.264 中间片可能是 x264。优先从高质量中间片一次封装为 VideoToolbox 硬件视频与 AAC，勿反复转码、裁切尾音或用 -shortest 掩盖时长不符。若已硬编且有证据可直接复制视频流。硬编不可用应说明真实状态，不能将软件编码标硬编。

```bash
# 反重力默认位置。单独安装到 Codex 时改用实际 Skill 所在目录。
S="$HOME/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit"
# 仅对全新目录执行。无已安装依赖时去掉 --no-install-deps
python3 "$S/scripts/init_episode.py" --project-dir "$E" --video "$RAW" --no-install-deps
# 先听原片，完成三件套、六问、分镜和批准
python3 "$S/scripts/wufeng.py" plan --episode "$E"
# 完成本期场景、布局和音效事件，随后执行
cd "$E"
python3 "$S/scripts/verify_animation_events.py" animation_events.json
python3 "$S/scripts/wufeng.py" source --episode "$E"
python3 "$S/scripts/mix_episode_audio.py" --voice audio/voice.wav --manifest storyboard_manifest.json --out audio/mix_final.wav --tracks-dir audio/tracks --metrics-out audio/audio_metrics.json
(cd remotion && node scripts/render_episode.mjs stills-batch 'EpisodeMain:6:../qa/stills/6.jpg,')
(cd remotion && node scripts/render_episode.mjs chapters EpisodeMain)
ffmpeg -nostdin -n -i output/EpisodeMain_video_only.mp4 -i audio/mix_final.wav -map 0:v:0 -map 1:a:0 -c:v h264_videotoolbox -allow_sw 0 -b:v 16M -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart "$OUT"
python3 "$S/scripts/wufeng.py" finish --episode "$E" --video "$OUT" --checks "$CHECKS"
```

以上为分阶段命令，每一项分别执行并看退出状态，不能连续越过确认。先按 EDL 生成与成片等长的 audio/voice.wav 再混音，初始化的全长原声先保护。硬件不支持 -allow_sw 时核对本机编码器并解释差异。4 轨包括 voice_norm.wav、bgm_ducked.wav、sfx_mix.wav 和 mix_final.wav。用 FFmpeg loudnorm 复核最终 AAC。最终文件与审核文件哈希相同才算同一版。
