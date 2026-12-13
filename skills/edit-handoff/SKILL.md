---
name: edit-handoff
description: >-
  抖音口播剪辑项目的跨窗口零口令交接、经验刷新与中途换窗接续技能（v3.3）。
  当每期视频交付/归档完成时自动刷新 EDIT_MEMORY_LATEST.md，或在剪辑中途用户说“换窗口”“保存剪辑进度”“继续上一期”时生成或读取交接快照。
---

# 剪辑工程跨窗口交接（Edit Handoff · v3.3）

与本插件 `hooks/session-start.mjs` 联动，实现「新开窗口一句话不说也能直接沿用全部标准 + 本周新特效 + 上期亮点」。

## 一、开窗自动接力（SessionStart 机制）

- 在 `<你的剪辑工作区>` 新开任意对话时，`hooks/session-start.mjs` 会自动触发：
  1. 实时读取 `~/.gemini/config/plugins/douyin-talking-head-edit/skills/douyin-talking-head-edit/assets/motion-library/catalog.json` 与 `sync-reports/latest.json`（每周新增动效与音色自动出现在可用清单中，绝不写死）；
  2. 实时读取 `<你的剪辑工作区>/00-交接记忆/EDIT_MEMORY_LATEST.md`；
  3. 自动扫描是否存在中途未完成的 `<你的剪辑工作区>/00-交接记忆/HANDOFF_ACTIVE.md` 或 `02-粗剪素材/<工程>/HANDOFF.md`。

## 二、两类手动/完结触发场景

| 触发时机 | 动作 | 更新目标文件 |
| :--- | :--- | :--- |
| **每期交付归档完结（必做）** | 总结本期实测有效的排版/动效亮点、新发现的坑与工程当前是否已清场，严格精简控制在 **100 行以内**（淘汰重复废话） | `<你的剪辑工作区>/00-交接记忆/EDIT_MEMORY_LATEST.md` |
| **中途切换新窗口（用户说“准备换窗口/保存进度”）** | 核查真实进度、已渲染/未渲染路径、封面与标题是否已拍板、已验与未验指标、下一步 1–3 条明确动作 | 同时写入 `<工程>/HANDOFF.md` 与 `00-交接记忆/HANDOFF_ACTIVE.md` |
| **新窗口续剪完结** | 接续任务全部完结后立即清除过时的 `HANDOFF_ACTIVE.md` 与工程内 `HANDOFF.md`，并刷新 `EDIT_MEMORY_LATEST.md` | 删除临时交接文件，更新 `EDIT_MEMORY_LATEST.md` |

## 三、写交接硬纪律

1. 绝不记录密钥、隐私数据或未实测通过的虚假结论；
2. 禁止在 `EDIT_MEMORY_LATEST.md` 里堆砌流水账——只留可复用的动作标准与硬坑禁令，确保新窗口 1 秒轻装读完即刻开工。
