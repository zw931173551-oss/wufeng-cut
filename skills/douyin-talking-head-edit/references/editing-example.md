# 七列分镜与主画面标注

第四列先写主画面类别，再写文件、视频用到的片段或实际组件。第五列交代从哪句切入、何时切回或接下一镜。第七列在实看之前写待核项目。下表和文件名只示范标注方法，不能当作实际素材或通过记录。

| 原话与词点 | 观众要看懂什么 | 上一镜留下什么 | 主画面与来源 | 镜头衔接 | 声音与停稳 | 手机 360px 核对 |
|---|---|---|---|---|---|---|
| F6–65「我答应过大家」 | 认出说话的人 | 封面姿态 | A-roll，口播原片，重点字可放在身后 | 真人看镜头，听到“留言”再切 | 原声，保留气口 | 待看眼睛和字幕 |
| F66–140「这条留言问我」 | 看清他具体问了什么 | 同一段原声 | B-roll，已匿名的 comment.png | 原图局部高亮，读完再退 | 入场轻点，文字停稳 | 待看原话、隐私和裁边 |
| F141–230「这两个步骤怎么连」 | 理解先后关系 | 留言中的问题 | motion，TzBranchNodeTree 示意 | 沿原词展开两个节点，收回真人 | 声音跟节点，不盖人声 | 待看是否能分清示意和实录 |
| F231–299「我的建议是」 | 看本人回应 | 同一话题 | A-roll，回原机位 | 表情先回来，再讲判断 | 原声收尾 | 待看口型及尾字 |

## 写入 storyboard_manifest.json

复用原有 `shots`，不要另建一套时间轴。`say` 填原话，纯动作写动作词，`goal` 写清楚要看到什么。`intent` 按语义先定，`role` 再标实际主画面。`talk` 表达、反应需 A-roll，`evidence` 展示事实需 B-roll，`explain` 按需要选真人、真实例子或 motion。说“欢迎留言”不需要贴评论，引用“这条留言说……”才需要原图。不要为通过检查把实证改报成讲解。

以下片段可直接合进清单，正式工程另保留 `stages`、`visual_beats`、`sfx_events` 等。时间用输出帧，`f0` 包含、`f1` 不含，每段与下段首尾相接。第一段从封面后第 6 帧开始。无封面的试片可声明 `cover_frames: 0`。末段覆盖到 `total_frames`，若末尾另留 0.40 秒静音，可声明 `tail_frames: 12` 并在尾停前结束。

```json
{
  "fps": 30, "total_frames": 300, "cover_frames": 6,
  "shots": [
    {"f0": 6, "f1": 66, "say": "我答应过大家", "goal": "认出说话的人", "intent": "talk", "role": "A-roll"},
    {"f0": 66, "f1": 141, "say": "这条留言问我", "goal": "看清评论原文", "intent": "evidence", "role": "B-roll", "sources": [{"kind": "screenshot", "path": "remotion/public/broll/comment.png"}]},
    {"f0": 141, "f1": 231, "say": "这两个步骤怎么连", "goal": "解释先后关系", "intent": "explain", "role": "motion"},
    {"f0": 231, "f1": 300, "say": "我的建议是", "goal": "看本人回应", "intent": "talk", "role": "A-roll"}
  ]
}
```

- B-roll 逐项列 `sources`。截图用 `screenshot`，照片用 `photo`，录屏用 `recording`，实拍或本人旧片用 `footage`。图片支持 PNG、JPG、JPEG、WebP，视频支持 MOV、MP4、M4V、WebM、MKV。文件路径相对清单，原件留在工程外或 `raw/broll/`，画面引用经脱敏的工程内副本。录屏注明源时间和操作结果，已有 `is_real_capture` 舞台的整个区间须有对应的 B-roll 覆盖，可以由多镜连续组成。
- 保留在真人身后的大字不会遮掉跳头。用真实补充画面或确实覆盖切口的转场。只在逐帧确认后登记 `masked_cuts`。
- `--shots-only` 只核对分镜结构、用途对应和文件可读性。复看成片的每段 B-roll 入场、停稳和离场，逐一比对原件与人声，核对是否真正上屏、脱敏和可读。动效只解释，不能把模拟内容说成实测。未取得素材或未看过成片时明确标为待补或待验。

## 无锋口播 5.0 填写规则

上方 JSON 只展示基础字段，不能单独过检。正式剪辑在原清单上补齐下列信息，由剪辑者根据原话和实际素材填写，用户不用维护文件。分镜交给用户看时保留七列，不再另做一套问卷。写本期画面代码前运行 plan，检查失败补齐真实缺项。

- 顶层 workflow.kind 用 sample 或 full 明确任务，长度不能充当批准。listened 记录实际听过的原片范围和重点，reference 写实际看过的旧片和布局判断，无旧片写查找结果。cover 与 storyboard 写本期选定的三件套、已确认镜头范围及用户依据。全片增加 sample 写样片的批准依据，publication 写定稿发布文案与话题的依据。按用户明示跳过或已有明确批复时填原话及范围，不能由空值、时间流逝、“继续”或旧工程文件推断。用户特批时按需填 duration_reason、cover_exception、tail_exception、top_reason。top 默认为 136。制作前锁定 cover_sha256 为封面 JPEG 的 SHA-256。默认人物组件 Speaker，可通过 speaker_tag 指定主场景中实际使用的真人组件。
- 每镜六问背后对应 say、goal、evidence、effect、presenter、bridge。七列第 1 列写原话与词点，第 2 列写 goal，第 3 与第 5 列拆写 bridge 的前镜承接、切入和下一镜，第 4 列组合 role、evidence、effect、presenter 与 mode，第 6 列 sound 写动作/音效帧、音高与停稳，第 7 列 mobile 写待核的具体区域和可读标准。不能只填“通过”。无音效、无补充材料或无动画时写原因。
- mode 选 room 实景主讲、half 合成半身、cutout 无框、outline 描边、circle 小圆窗、bubble 小气泡、rect 方框、off。人物形态改变优先拆镜，短过渡可用 transitions 的左闭右开帧区间列表。off 必填用户原话 off_quote。大人物与展示同屏或偏离参考尺寸写 space_reason。多场景全用抠像仅在有明确内容理由时填 workflow.single_reason。无台词的纯动作写 silent_reason。
- 只在 B-roll 标 sources。每项除 path 和 kind 外，填工程内脱敏文件的 sha256，录屏写源时间段。保留原图上下文和口播对应关系。在 stages 中沿用标准字段，每个主组件增加 origin（direct 或 adapted）、why，改编增加 changes。辅助自写层在 effect 明示 custom 与用途，不计入主组件数。按章节交界和源帧校验，避免把放大抠像写为 is_real_room_sandwich。
- 小窗在 stages 预填 pip_bbox、content_bboxes。制作后给 remotion/src/layout.json 一个从正文第一帧开始到尾停前的逐帧数组，长度为 total_frames 减 cover_frames 减 tail_frames。实际组件与检查必须复用同一画面布局数据。每项 person 为最终像素外框 [x,y,w,h]，小窗连尾巴、描边和变换一起计算，半身用关键脸部和手势包围框。avoid 是该帧不可遮挡的矩形列表，包含所有重点字、控件、操作路径、关键结果。caption 表示当帧是否有字幕。转场帧额外标 transition 为 true 并在镜头内声明对应区间，不得用长转场豁免出镜。纯展示特批段保持数组对齐。变化由动画同源计算，禁止事后手填一套假位置。

以下是一镜追加字段的格式示例，说明哪些内容需要具体化。

```json
{
  "say":"每次让 AI 改一个点，重音落在一个",
  "goal":"观众看到只有音乐被选中",
  "evidence":"行为原则示意，不冒充实际软件界面",
  "effect":"改编 ChipGridSingleSelectBlackout，单选后其他项退暗，人物气泡为 custom",
  "presenter":"左下小气泡，给中间选项、右下进入的光标和波形留空",
  "mode":"bubble",
  "bridge":"沿用上镜的工作流，点击音乐，保留选中项进入下一镜",
  "sound":"点击同帧轻响，选中项停稳到下句",
  "mobile":"核对音乐字样、指针与尾巴无重叠，嘴部清楚"
}
```

示例仅演示补充字段。实际填写须连同 f0、f1、intent、role 及适用的来源一起交验。


### 先检查才做动画

- 在 plan 前同步安排 stages、chapters、visual_beats、sfx_events 与已有七列。默认普通样片至少 2 个家族、2 个主要动效、4 种音色，普通全片至少 2 个家族、4 个主要动效、5 种音色。hybrid 样片至少 2 家族 3 组件，全片至少 3 家族 6 组件。原结构检查对不足 10 秒的样片不套用这些数量要求。极简、短句、一次连续操作不可用虚假音效或强行切镜凑数。只使用合适的驱动动作，若用户明确要求与默认数量冲突，列出例外和原检查结果，按要求做限定范围，不能报原标准全过。
- 以连续操作为一场，一个舞台可包含多个镜头。保持同一操作过程的小窗稳定，不能把同一场拆成三场或每句换位置。需要跨场时按功能切换，连续三场同一带框形态或同一位置会被原检查拦下。只有确实能放回原机位才写 room。自然主讲只计真实原机位的 A-roll 时长，排除尾停、封面、纯抠像、缩小窗口和转场。
