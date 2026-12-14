#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
通用 AGY 零硬编码动效总库与白名单构建器（v4.3 · 支持自进化吸收组件 absorbed-custom 自动注册）
- 零外部个人路径依赖：100% 基于相对总库目录 LIB 自动扫描 components/、sfx/、bgm/；
- 自动将 `components/absorbed-custom/*.tsx` 新提炼留用的对标好动效编入 `catalog.json` 与 `remotion_ready_index.json`（过 Gate 19 白名单）；
- 兼容自包含精简包（按实际索引计数）与全量扩展灵感包（含 fredtalk-open / adunext-open / zjucat-open / oss-motion-primitives）。
"""
from __future__ import annotations

import datetime
import json
import re
from pathlib import Path
from typing import Any, Dict, List, Tuple

LIB = Path(__file__).resolve().parent.parent


def read_src(p: Path) -> str:
    return p.read_text(encoding="utf-8", errors="replace") if p.is_file() else ""


def build_whitemodels() -> List[Dict[str, Any]]:
    defs = [
        ("WmFiveCardCascade", "wm-05-five-card-3d-cascade.mp4", "累积", "列举", ["动画转场", "布局皮肤"], "5 层 3D 卡片错峰阶梯叠落与上补", "多卡按 Z/Y 轴俯仰角错峰叠落，顶卡淡出后其余层平滑上补", "items, tag, tone"),
        ("WmThreeMagneticCollect", "wm-06-three-step-magnetic-collect.mp4", "聚合", "步骤", ["动画转场", "音效节奏"], "多步卡弹入与磁吸收拢成整叠", "步骤卡错峰弹入后磁吸聚拢倾角压缩，配 0/+2/+4 升调或清脆卡音", "steps, tag, tone"),
        ("WmTaskCubeSplit", "wm-09-task-cube-4split.mp4", "拆分", "步骤", ["镜头变化", "动画转场"], "任务魔方 4 块十字裂解 + 动态连线", "整块向 2×2 四象限裂解展开并用闭环线条依次点亮", "blocks, tag, tone"),
        ("WmVerifyScanner", "wm-10-ai-verify-scanner.mp4", "传递", "证据", ["文字花字", "动画转场"], "AI 交付扫光验真面板", "扫描光梁扫过各行触发 ✓ 确认与 ✕ 纠偏标记", "rows, tag, tone"),
        ("WmScatteredToFolder", "wm-11-scattered-cards-to-folder.mp4", "聚合", "步骤", ["动画转场", "音效节奏"], "多张散乱卡片弧线吸入顺手卡夹", "斜浮零散卡依弧线磁吸飞入卡夹并触发微弹回稳", "labels, folderTitle, doneTitle, tag, tone"),
        ("WmWordToppleGround", "wm-13-word-topple-ground.mp4", "强调", "术语", ["文字花字", "镜头变化"], "大词立弹→绕 X 轴倒地成透视底座", "吸收一页枝鸥：大字绕 X 轴压成 3D 地面底座并生长后续结构柱", "baseWord, leftPillarLabel, rightPillarLabel, tag, tone"),
        ("WmTzTiltedPages", "wm-14-tz-3d-tilted-pages.mp4", "聚焦", "证据", ["镜头变化", "布局皮肤"], "3D 斜角多层真页面纵深轮播（吸收柱子哥）", "4 张倾斜透视页面纵向排开并推动焦点切换", "pages, tag, tone"),
        ("WmFredMultiwinConverge", "wm-15-fred-multiwin-converge.mp4", "聚合", "步骤", ["动画转场", "布局皮肤"], "5 散窗挤拢收敛成 1 条核心指令（吸收 FredTalk）", "多扇错位软件窗向中心坍缩收敛为编号「1」极简执行栏", "winLabels, badgeNum, finalRule, tag, tone"),
        ("WmWordOrbitRing", "wm-16-yiyizhiou-word-orbit.mp4", "强调", "术语", ["文字花字", "镜头变化"], "关键词 3D 椭圆轨道前后穿梭（一页枝鸥同款）", "关键词沿椭圆轨道绕中心主体公转，利用动态 zIndex 前实后虚", "centerTitle, chips, tag, tone"),
        ("WmFillCollapseObject", "wm-17-yiyizhiou-fill-collapse.mp4", "拆分", "过渡", ["动画转场", "布局皮肤"], "满屏矩阵色块急剧坍缩凝结为结论卡（一页枝鸥同款）", "3×4 色块阵列快速弹满后极速向心坍缩出一张结论卡", "finalTitle, finalBadge, tag, tone"),
    ]
    out = []
    for sym, prev, rel, ctype, dims, title, desc, props_sig in defs:
        fpath = LIB / "components" / "whitemodels" / f"{sym}.tsx"
        if not fpath.is_file():
            continue
        code = read_src(fpath)
        out.append({
            "id": f"wm-{sym}",
            "name": sym,
            "title": title,
            "source_group": "Remotion 3D 参数化白模",
            "relation": rel,
            "content_type": ctype,
            "dimensions": dims,
            "aspect": "3:4 (1080×1440 / 540×720)",
            "has_human": False,
            "description": desc,
            "props_signature": props_sig,
            "code_rel_path": f"components/whitemodels/{sym}.tsx",
            "preview_rel_path": f"previews/whitemodels/{prev}",
            "line_count": len(code.splitlines()),
            "source_code": code,
        })
    return out


def build_tz_pure() -> List[Dict[str, Any]]:
    defs = [
        ("TzDepthHeroWord", "tz-01-depth-hero-word.mp4", "强调", "金句", ["文字花字", "镜头变化"], "柱子哥纯粹 · 空间大字前后景深槽", "斜纹水印深空 + 居中扫光立体巨字 + 透明前景抠像预留槽（100% 零外人真人）", "heroWord, subLine, badge, accent, bgTone, foregroundSlot"),
        ("TzBranchNodeTree", "tz-02-branch-node-tree.mp4", "拆分", "列举", ["动画转场", "布局皮肤"], "柱子哥纯粹 · 树状流光分支动态展开", "根卡片连动 SVG 贝塞尔路径逐个弹出子分支节点，锁进 3:4 安全区", "rootTitle, rootSub, nodes, accent"),
        ("TzCommentBarrageWall", "tz-03-comment-barrage-wall.mp4", "累积", "证据", ["文字花字", "动画转场"], "柱子哥纯粹 · 命令行触发评论/信号弹幕聚合墙", "顶部终端命令触发 + 大号滚动 KPI 计数器 + 错峰气泡依次跃出", "command, kpiNumber, kpiLabel, bubbles"),
        ("TzPlatformCompareMatrix", "tz-04-platform-compare-matrix.mp4", "对比", "对照", ["布局皮肤", "动画转场"], "柱子哥纯粹 · 多平台/多工具横纵矩阵对照", "宫格卡片对比各路线差距，选中项带呼吸脉冲与亮绿状态标签", "title, items"),
        ("TzIsometricWorkflowDeck", "tz-05-isometric-workflow-deck.mp4", "聚合", "步骤", ["镜头变化", "布局皮肤"], "柱子哥纯粹 · 3D 等轴测浮空工作流立体平台", "斜向等轴测浮空立体底座，四大核心模块沿 Z 轴依次落入点亮", "centerLabel, modules, accent"),
        ("TzDualTimelineSplit", "tz-06-dual-timeline-split.mp4", "对照", "对比", ["动画转场", "文字花字"], "柱子哥纯粹 · 新旧路线双轨对撞与耗时锐减", "上方旧路线耗时红线动态划除，下方新路线亮绿实体卡弹升承接", "oldTitle, oldSub, newTitle, newSub, kpiOld, kpiNew"),
        ("FlexibleCoverLayouts", "tz-07-flexible-cover-layouts.mp4", "对比", "封面", ["文字花字", "布局皮肤"], "自适应零真人多版式封面排版（可选参考）", "仅作排版起手参考（非固定死壳）：支持 1~3 行自由文案自适应字号间距", "layout, lines, accentLineIndex, kicker, watermarkText, primaryColor, secondaryColor, bgSrc, backgroundSlot, foregroundSlot"),
    ]
    out = []
    for sym, prev, rel, ctype, dims, title, desc, props_sig in defs:
        fpath = LIB / "components" / "tzfilm-pure" / f"{sym}.tsx"
        if not fpath.is_file():
            continue
        code = read_src(fpath)
        out.append({
            "id": f"tz-{sym}",
            "name": sym,
            "title": title,
            "source_group": "柱子哥纯粹无真人组件",
            "relation": rel,
            "content_type": ctype,
            "dimensions": dims,
            "aspect": "3:4 (1080×1440 / 540×720)",
            "has_human": False,
            "description": desc,
            "props_signature": props_sig,
            "code_rel_path": f"components/tzfilm-pure/{sym}.tsx",
            "preview_rel_path": f"previews/tzfilm-pure/{prev}",
            "line_count": len(code.splitlines()),
            "source_code": code,
        })
    return out


def build_zjucat_pure() -> List[Dict[str, Any]]:
    defs = [
        ("CatFisheyeFocusZoom", "聚焦", "实证", ["镜头变化", "文字花字"], "猫学长纯粹 · 3D屏摄透视聚焦推镜与荧光标注", "3D斜角屏摄推镜 + 细密摩尔网纹与聚焦暗角 + 荧光黄标注框滑入（100% 零真人 + 全画幅对称）", "title, subtitle, callout, src, focusX, focusY, zoomScale, tiltXDeg, tiltYDeg, accent, theme, children"),
        ("CatColorizeReveal", "对比", "过渡", ["动画转场", "布局皮肤"], "猫学长纯粹 · 黑白单色向高饱和彩色扫光爆发（封禁）", "已永久封禁黄闪电组件", "headline, subline"),
        ("CatRulerTimeline", "步骤", "时间轴", ["动画转场", "镜头变化"], "猫学长纯粹 · 全画幅对称游标刻度与圆周表盘轮", "支持 1000px 对称居中刻度尺游标滑移与上下交替事件卡，或圆周表盘放射排版（radial-orbit）", "title, items, variant, activeIndex, theme, accent"),
        ("CatCommandDispatchFlow", "聚合", "工作流", ["动画转场", "开源真源码"], "猫学长纯粹 · CLI命令输入 + 彩色节点连线调度流", "打字机终端触发 + SVG彩色贝塞尔连线分发节点 + 公式低对比底纹与结论卡收敛", "promptText, lanes, resultTitle, resultDetail, showFormulaBg, accent"),
        ("CatSpotlightHeadline", "强调", "金句", ["文字花字", "布局皮肤"], "猫学长纯粹 · 暗场摆动聚光灯 & 纸面景深虚化大字", "双模式切换：暗场平滑圆锥聚光灯扫过居中金句 / 浅灰纸面暗角配超大景深虚化背景大字", "headline, watermarkWord, kicker, subline, mode, accent"),
        ("CatEditorialProofCut", "实证", "对比", ["文字花字", "布局皮肤"], "猫学长纯粹 · 编辑部实证原文高亮 + 中文译注压条 + 双卡对比", "长文荧光划重点 / 极简推文+深褐红中文译注压条 / 错落双卡对比胶囊（100% 零外人照片）", "variant, themeSkin, docBefore, docHighlight, docAfter, highlightColor, redBoxOutline, zoomFocus, authorName, authorHandle, postBody, postFocusQuote, zhNoteBanner, leftCard, rightCard"),
    ]
    out = []
    for sym, rel, ctype, dims, title, desc, props_sig in defs:
        fpath = LIB / "components" / "zjucat-pure" / f"{sym}.tsx"
        if not fpath.is_file():
            continue
        code = read_src(fpath)
        out.append({
            "id": f"cat-{sym}",
            "name": sym,
            "title": title,
            "source_group": "浙大猫学长纯粹无真人组件",
            "relation": rel,
            "content_type": ctype,
            "dimensions": dims,
            "aspect": "3:4 (1080×1440 Symmetrical Full-Width)",
            "has_human": False,
            "description": desc,
            "props_signature": props_sig,
            "code_rel_path": f"components/zjucat-pure/{sym}.tsx",
            "preview_rel_path": "",
            "line_count": len(code.splitlines()),
            "source_code": code,
        })
    return out


def build_ddde_styles() -> List[Dict[str, Any]]:
    defs = [
        ("DddeGoogleOrbStage", "google-orb", "谷歌光团", "开场", "总览", ["布局皮肤", "动画转场"], "六大高级风格 · 谷歌光团流体聚光", "4枚有机流动极光光团融合 + 液态磨砂玻璃主卡 + 3枚流光点亮徽章（100% 零真人）", "kicker, headline, subline, badges", ["开场引子", "核心总览", "概念拆解"]),
        ("DddeCyberHologramStage", "cyber-hologram", "赛博全息", "实证", "数据", ["布局皮肤", "镜头变化"], "六大高级风格 · 赛博全息 HUD 实拍透视", "透视3D青色全息网格 + 光学扫描线 + 对称双遥测HUD + 固定overflow:hidden实拍嵌窗", "hudTag, title, metrics, accent, children", ["真机实拍", "参数核验", "指标监控"]),
        ("DddeMacro3DStage", "macro-3d", "3D微距", "对比", "刻度", ["镜头变化", "动画转场"], "六大高级风格 · 3D 微距散景芯片刻度台", "远景散景Bokeh虚化 + 3D俯仰物理芯片底座 + 游标推升拉焦与镜面扫光", "kicker, title, nodes, heroMetric, accent", ["容量翻倍", "指标对比", "技术核验"]),
        ("DddeAnimeImpactStage", "anime-impact", "日系动漫", "冲击", "痛点", ["动画转场", "文字花字"], "六大高级风格 · 日系动漫漫格速度线", "粗墨线赛璐璐漫格 + 半调网点 + SVG放射速度线 + 冲击拟声贴片与荧光锁框", "badge, headline, sfxSticker, accent, children", ["痛点反转", "高能实拍", "核心功能触发"]),
        ("DddeOneTakeFlowStage", "one-take", "一镜到底", "工作流", "步骤", ["镜头变化", "动画转场"], "六大高级风格 · 一镜到底连续三维运镜流", "连续横推3D世界画布（0硬切）+ pathLength=1严丝合缝连线 + 发光四芒小星星SparkleStar", "kicker, rootTitle, nodes, accent", ["工作流串联", "分支调度", "步骤闭环"]),
        ("DddeAiRealityBridgeStage", "ai-reality", "AI接现实", "实拍", "聚合", ["动画转场", "布局皮肤"], "六大高级风格 · AI 接现实虚实 AR 桥接", "支持 snow-ar 与 magnet-ar 双模式", "mode, kicker, title, callout, cards, accent, children", ["实拍破框", "多特征收拢", "AR虚实融合"]),
    ]
    out = []
    for sym, style_key, style_name, rel, ctype, dims, title, desc, props_sig, slots in defs:
        fpath = LIB / "components" / "ddde-styles" / f"{sym}.tsx"
        if not fpath.is_file():
            continue
        code = read_src(fpath)
        out.append({
            "id": f"ddde-{sym}",
            "name": sym,
            "style_key": style_key,
            "style_name": style_name,
            "title": title,
            "source_group": "六大高级视觉风格（零真人纯代码）",
            "relation": rel,
            "content_type": ctype,
            "dimensions": dims,
            "aspect": "3:4 (1080×1440 Full-Width)",
            "has_human": False,
            "description": desc,
            "props_signature": props_sig,
            "suggested_slots": slots,
            "code_rel_path": f"components/ddde-styles/{sym}.tsx",
            "preview_rel_path": "",
            "line_count": len(code.splitlines()),
            "source_code": code,
        })
    return out


def build_yiyizhiou() -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    yy_dir = LIB / "components" / "yiyizhiou-overlay"
    meta_file = yy_dir / "manifest-meta.json"
    meta = json.loads(meta_file.read_text(encoding="utf-8")) if meta_file.is_file() else {"components": [], "groups": []}
    comps = []
    seen_paths = set()
    for c in meta.get("components") or []:
        rel = c.get("rel_source_path", "")
        fpath = LIB / rel
        if not fpath.is_file():
            continue
        code = read_src(fpath)
        item = dict(c)
        item["rel_source_path"] = rel
        item["code_rel_path"] = rel
        item["line_count"] = len(code.splitlines())
        item["source_code"] = code
        comps.append(item)
        seen_paths.add(rel)

    groups = [dict(g) for g in (meta.get("groups") or [])]
    extra_count = 0
    for sub_dir in (yy_dir / "hud", yy_dir / "hud" / "narrative"):
        if not sub_dir.is_dir():
            continue
        for p in sorted(sub_dir.glob("*.tsx")):
            rel = p.relative_to(LIB).as_posix()
            if rel in seen_paths or p.name.endswith("Plate.tsx") or p.name in ("MediaImg.tsx", "kit.tsx"):
                continue
            code = read_src(p)
            comps.append({
                "id": p.stem.lower(),
                "symbol": p.stem,
                "name": p.stem,
                "group": "周巡检新增",
                "group_idx": len(groups),
                "description": f"周巡检自动同步组件 {p.name}",
                "usage": "从 overlay-studio 自动增量同步",
                "trigger": "",
                "defaults_ts": "{}",
                "rel_source_path": rel,
                "code_rel_path": rel,
                "line_count": len(code.splitlines()),
                "source_code": code,
            })
            seen_paths.add(rel)
            extra_count += 1
    if extra_count:
        groups.append({"title": "周巡检新增", "count": extra_count})
    return comps, groups


def build_absorbed_custom() -> List[Dict[str, Any]]:
    """扫描对标好视频拆解吸收后留给自己用的纯代码 TSX 组件（components/absorbed-custom/*.tsx）。"""
    ab_dir = LIB / "components" / "absorbed-custom"
    if not ab_dir.is_dir():
        return []
    meta_by_name: Dict[str, Dict[str, Any]] = {}
    meta_file = ab_dir / "manifest-absorbed.json"
    if meta_file.is_file():
        try:
            for it in json.loads(meta_file.read_text(encoding="utf-8")).get("items") or []:
                if it.get("name"):
                    meta_by_name[it["name"]] = it
        except Exception:
            pass

    out: List[Dict[str, Any]] = []
    for p in sorted(ab_dir.glob("*.tsx")):
        code = read_src(p)
        meta = meta_by_name.get(p.stem, {})
        out.append({
            "id": f"absorbed-{p.stem}",
            "name": p.stem,
            "title": meta.get("title") or f"自进化吸收动效 · {p.stem}",
            "source_group": "每日对标自进化吸收动效（零真人纯代码）",
            "relation": meta.get("relation", "强调"),
            "content_type": meta.get("content_type", "金句"),
            "dimensions": ["动画转场", "布局皮肤"],
            "aspect": "3:4 (1080×1440 Full-Width)",
            "has_human": False,
            "description": meta.get("description") or f"从对标新视频提炼留用的无真人纯代码 TSX ({p.stem})",
            "code_rel_path": f"components/absorbed-custom/{p.name}",
            "line_count": len(code.splitlines()),
            "source_code": code,
        })
    return out


def build_sfx() -> List[Dict[str, Any]]:
    sfx_dir = LIB / "sfx"
    out = []
    kit_labels = {
        "custom": ("轻巧克制触感（6 WAV）", "CC0 / 零授权限制"),
        "yiyizhiou": ("一页枝鸥 Overlay 默认包", "Kenney CC0 / 粉噪声合成"),
        "soft": ("插件库 · 轻量拟音 (soft)", "Procedural WAV CC0"),
        "studio": ("插件库 · 演播室感 (studio)", "Procedural WAV CC0"),
        "procedural": ("插件库 · 程序合成 UI 音", "Procedural WAV CC0"),
    }
    sfx_meta_map = {
        "card_flip_crisp.wav": ("卡片清脆翻页", "ui", ["卡片", "翻页", "翻卡", "切换", "card", "flip", "crisp"]),
        "card_stack_collect.wav": ("多卡磁吸收拢合拢", "pop", ["卡片", "收拢", "磁吸", "归夹", "聚合", "叠卡", "stack", "collect"]),
        "soft_air_brush.wav": ("丝滑气拂过渡", "whoosh", ["气拂", "转场", "切换", "微缩", "过渡", "whoosh", "air", "swipe"]),
        "subtle_pencil_cross.wav": ("轻铅笔划除红线", "impact", ["划除", "否定", "纠错", "错误", "批注", "pencil", "cross"]),
        "warm_glass_tick.wav": ("温润玻璃刻度轻响", "click", ["刻度", "轻点", "确认", "打勾", "tick", "glass"]),
        "wood_marimba_tap.wav": ("木琴克制轻点", "click", ["轻点", "开场", "标题", "木琴", "节拍", "tap", "wood"]),
        "ambient-ping.mp3": ("环境清脆提示音", "chime", ["提示", "环境", "亮点", "ping", "ambient"]),
        "chime.mp3": ("清亮双音铃提示", "chime", ["铃音", "金句", "结论", "完成", "chime"]),
        "click.mp3": ("清脆鼠标按键点击", "click", ["点击", "按钮", "开关", "鼠标", "click"]),
        "close.mp3": ("轻柔收起关闭声", "ui", ["关闭", "收起", "退场", "close"]),
        "confirm.mp3": ("确认达成正反馈音", "chime", ["确认", "通过", "完成", "成功", "confirm"]),
        "ding.mp3": ("高音轻叮提醒", "chime", ["叮", "重点", "数字", "提醒", "ding"]),
        "open.mp3": ("轻快窗口展开声", "ui", ["打开", "展开", "窗口", "弹窗", "open"]),
        "ping.mp3": ("短促聚焦定位声", "chime", ["聚焦", "定位", "标点", "ping"]),
        "pop-cluster.mp3": ("连续气泡成串弹出", "pop", ["成串", "多卡", "叠出", "气泡", "pop", "cluster"]),
        "pop-light.mp3": ("极轻单点气泡音", "pop", ["轻点", "气泡", "标签", "pop", "light"]),
        "pop.mp3": ("标准圆润弹出音", "pop", ["弹出", "卡片", "弹窗", "pop"]),
        "rise.mp3": ("平滑上升推进音", "whoosh", ["上升", "增长", "曲线", "推进", "rise"]),
        "shutter.mp3": ("相机快门定格声", "impact", ["快门", "定帧", "截图", "实录", "shutter"]),
        "sparkle.mp3": ("星光点亮高亮音", "chime", ["点亮", "高光", "扫光", "高亮", "sparkle"]),
        "type.mp3": ("打字机逐字敲击", "click", ["打字", "终端", "代码", "输入", "命令行", "type"]),
        "whoosh-soft.mp3": ("柔和扫过转场声", "whoosh", ["柔和", "转场", "滑入", "扫过", "whoosh", "soft"]),
        "whoosh.mp3": ("标准切镜气浪转场", "whoosh", ["转场", "切换", "章节", "飞入", "whoosh"]),
        "book_slam.wav": ("厚重落定重击声", "impact", ["落定", "倒地", "重击", "大字", "slam", "impact"]),
        "bookmark_chime.wav": ("收藏书签双音铃", "chime", ["收藏", "书签", "重点", "chime", "bookmark"]),
        "bubble_pop.wav": ("弹润气泡入场声", "pop", ["气泡", "入场", "弹出", "bubble", "pop"]),
        "focus_pulse.wav": ("聚焦脉冲双音提示", "chime", ["聚焦", "脉冲", "对比", "focus", "pulse"]),
        "gather_snap.wav": ("多窗聚拢磁吸锁扣", "pop", ["聚拢", "磁吸", "收拢", "锁定", "gather", "snap"]),
        "morph_soft.wav": ("形态渐变顺滑过渡", "whoosh", ["变形", "渐变", "过渡", "morph", "soft"]),
        "mouse_click.wav": ("清脆真实鼠标单击", "click", ["鼠标", "点击", "控件", "click", "mouse"]),
        "pop_bounce.wav": ("回弹式卡片弹出音", "pop", ["卡片", "弹入", "回弹", "步骤", "pop", "bounce"]),
        "stamp_thud.wav": ("印章盖章重音", "impact", ["印章", "定案", "盖章", "结果", "stamp", "thud"]),
        "switch_clack.wav": ("开关切换机械清响", "click", ["开关", "切换", "对照", "矩阵", "switch", "clack"]),
        "tile_pop.wav": ("矩阵小块波浪弹出", "pop", ["矩阵", "方块", "列举", "弹满", "tile", "pop"]),
        "whoosh_chapter.wav": ("大章节切换宽广扫风", "whoosh", ["章节", "转场", "换章", "whoosh", "chapter"]),
        "whoosh_in.wav": ("窗口露边快速滑入", "whoosh", ["滑入", "露边", "窗口", "whoosh", "in"]),
    }
    if sfx_dir.is_dir():
        for kit in ("custom", "yiyizhiou", "soft", "studio", "procedural"):
            kd = sfx_dir / kit
            if not kd.is_dir():
                continue
            grp, lic = kit_labels[kit]
            for p in sorted(kd.iterdir()):
                if p.suffix.lower() in (".wav", ".mp3"):
                    title, cat, tags = sfx_meta_map.get(
                        p.name,
                        (p.stem.replace("-", " ").replace("_", " "), "ui", [p.stem, kit]),
                    )
                    out.append({
                        "name": p.name,
                        "title": f"{title} ({kit})",
                        "title_en": p.stem.replace("_", " ").replace("-", " "),
                        "category": cat,
                        "tags": tags + [kit],
                        "description": f"{grp} · {title}",
                        "kit": kit,
                        "group": grp,
                        "license": lic,
                        "rel_path": f"sfx/{kit}/{p.name}",
                        "size_bytes": p.stat().st_size,
                    })
        energy_dir = sfx_dir / "energy"
        energy_labels = {
            "riser": ("高燃三层音效 · 蓄力拉升 (riser)", "whoosh"),
            "impact": ("高燃三层音效 · 重低音砸点 (impact)", "impact"),
            "whoosh_glitch": ("高燃三层音效 · 甩镜故障/快门 (whoosh_glitch)", "whoosh"),
        }
        if energy_dir.is_dir():
            for layer, (grp, cat) in energy_labels.items():
                ld = energy_dir / layer
                if not ld.is_dir():
                    continue
                for p in sorted(ld.iterdir()):
                    if p.suffix.lower() in (".wav", ".mp3"):
                        out.append({
                            "name": p.name,
                            "title": f"{p.stem} (energy/{layer})",
                            "title_en": p.stem.replace("_", " "),
                            "category": cat,
                            "tags": [layer, "energy", "high", p.stem],
                            "description": f"{grp} · {p.stem}",
                            "kit": f"energy/{layer}",
                            "group": grp,
                            "license": "Procedural CC0",
                            "rel_path": f"sfx/energy/{layer}/{p.name}",
                            "size_bytes": p.stat().st_size,
                        })
    return out


def build_bgm_tracks() -> List[Dict[str, Any]]:
    bgm_dir = LIB / "bgm"
    tracks: List[Dict[str, Any]] = []
    if bgm_dir.is_dir():
        for p in sorted(bgm_dir.iterdir()):
            if p.is_file() and p.suffix.lower() in (".m4a", ".mp3", ".wav"):
                tracks.append({
                    "name": p.name,
                    "rel_path": f"bgm/{p.name}",
                    "size_bytes": p.stat().st_size,
                })
    return tracks


def build_remotion_ready_index(
    ddde: List[Dict[str, Any]],
    tz: List[Dict[str, Any]],
    zc_pure: List[Dict[str, Any]],
    wm: List[Dict[str, Any]],
    yy_comps: List[Dict[str, Any]],
    absorbed: List[Dict[str, Any]],
    sfx: List[Dict[str, Any]],
    bgm_tracks: List[Dict[str, Any]],
) -> Dict[str, Any]:
    def_re = re.compile(r"export\s+const\s+(\w+Def)\b")
    capture_shells = {"CatFisheyeFocusZoom"}

    ready_components = []
    for item in ddde:
        ready_components.append({
            "name": item["name"],
            "family": "ddde_styles",
            "render_mode": "jsx",
            "title": item["title"],
            "style_key": item["style_key"],
            "style_name": item["style_name"],
            "suggested_slots": item.get("suggested_slots", []),
            "code_rel_path": item["code_rel_path"],
            "is_capture_shell": False,
        })
    for item in tz:
        if item["name"] == "FlexibleCoverLayouts":
            continue
        ready_components.append({
            "name": item["name"],
            "family": "tzfilm_pure",
            "render_mode": "jsx",
            "title": item["title"],
            "code_rel_path": item["code_rel_path"],
            "is_capture_shell": False,
        })
    for item in zc_pure:
        if item["name"] == "CatColorizeReveal":
            continue
        ready_components.append({
            "name": item["name"],
            "family": "zjucat_pure",
            "render_mode": "jsx",
            "title": item["title"],
            "code_rel_path": item["code_rel_path"],
            "is_capture_shell": item["name"] in capture_shells,
        })
    for item in wm:
        ready_components.append({
            "name": item["name"],
            "family": "whitemodels",
            "render_mode": "jsx",
            "title": item["title"],
            "code_rel_path": item["code_rel_path"],
            "is_capture_shell": False,
        })
    for item in yy_comps:
        rel_p = item.get("code_rel_path", item.get("rel_source_path", ""))
        canonical_name = Path(rel_p).stem if rel_p else (item.get("name") or item.get("symbol"))
        m = def_re.search(item.get("source_code", ""))
        def_symbol = m.group(1) if m else (item.get("symbol") or f"{canonical_name[0].lower()}{canonical_name[1:]}Def")
        ready_components.append({
            "name": canonical_name,
            "family": "yiyizhiou_overlay",
            "render_mode": "yiyizhiou_slot",
            "def_symbol": def_symbol,
            "aliases": [def_symbol],
            "title": item.get("description") or canonical_name,
            "code_rel_path": rel_p,
            "is_capture_shell": canonical_name in ("UICallout", "FocusCard", "MediaImg"),
        })
    for item in absorbed:
        ready_components.append({
            "name": item["name"],
            "family": "absorbed_custom",
            "render_mode": "jsx",
            "title": item["title"],
            "code_rel_path": item["code_rel_path"],
            "is_capture_shell": False,
        })

    sfx_layers: Dict[str, List[str]] = {"tactile_custom": [], "riser": [], "impact": [], "whoosh_glitch": [], "uisfx_modern": []}
    for it in sfx:
        rel = it["rel_path"]
        low = rel.lower()
        if rel.startswith("sfx/custom/"):
            sfx_layers["tactile_custom"].append(rel)
        if rel.startswith("sfx/energy/riser/") or "rise" in low:
            sfx_layers["riser"].append(rel)
        elif rel.startswith("sfx/energy/impact/") or any(k in low for k in ("impact", "slam", "thud", "hit-soft", "boom")):
            sfx_layers["impact"].append(rel)
        elif rel.startswith("sfx/energy/whoosh_glitch/") or any(k in low for k in ("whoosh", "glitch", "shutter", "pop-cluster")):
            sfx_layers["whoosh_glitch"].append(rel)

    uisfx_dir = LIB / "sfx" / "uisfx"
    if uisfx_dir.is_dir():
        for kit_dir in sorted(uisfx_dir.iterdir()):
            if kit_dir.is_dir():
                for p in sorted(kit_dir.glob("*.mp3")):
                    sfx_layers["uisfx_modern"].append(f"sfx/uisfx/{kit_dir.name}/{p.name}")

    return {
        "schema": 1,
        "version": "5.0",
        "updated_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "counts": {
            "total_ready": len(ready_components),
            "ddde_styles": sum(1 for c in ready_components if c["family"] == "ddde_styles"),
            "tzfilm_pure": sum(1 for c in ready_components if c["family"] == "tzfilm_pure"),
            "zjucat_pure": sum(1 for c in ready_components if c["family"] == "zjucat_pure"),
            "whitemodels": sum(1 for c in ready_components if c["family"] == "whitemodels"),
            "yiyizhiou_overlay": sum(1 for c in ready_components if c["family"] == "yiyizhiou_overlay"),
            "absorbed_custom": sum(1 for c in ready_components if c["family"] == "absorbed_custom"),
            "bgm_tracks": len(bgm_tracks),
            "sfx_tactile_custom": len(sfx_layers["tactile_custom"]),
            "sfx_riser": len(sfx_layers["riser"]),
            "sfx_impact": len(sfx_layers["impact"]),
            "sfx_whoosh_glitch": len(sfx_layers["whoosh_glitch"]),
            "sfx_uisfx_modern": len(sfx_layers["uisfx_modern"]),
        },
        "banned_components": ["CatColorizeReveal", "split-half", "FlexibleCoverLayouts"],
        "inspiration_only_families": ["oss_motion_primitives", "adunext_open", "fredtalk_open", "zjucat_open"],
        "ready_components": ready_components,
        "bgm_pool": bgm_tracks,
        "sfx_layers": sfx_layers,
    }


def merge_shot_library(root, catalog, ready):
    """Retain individually render-tested local shots across routine catalog rebuilds."""
    manifest = root / "source-library/oren-shot/inventory.json"
    if not manifest.exists():
        return
    collection = json.loads(manifest.read_text(encoding='utf-8'))
    rows = collection['items']
    families = ('video_shotcraft', 'orencut')
    names = {c['name'] for c in ready['ready_components']}
    for c in rows:
        if c["name"] in names or not (root / c['code_rel_path']).is_file():
            raise ValueError("Missing or duplicate local shot: " + c['name'])
        names.add(c["name"])
    for key in families:
        group = [c for c in rows if c['family'] == key]
        catalog[key] = group
        catalog["counts"][key] = ready["counts"][key] = len(group)
    catalog["source_scenes"] = collection["source_scenes"]
    catalog["media_templates"] = collection["templates"]
    ready['ready_components'].extend(rows)
    ready["counts"]["total_ready"] = len(ready['ready_components'])
    for data in (catalog, ready):
        data["shot_library"] = {"manifest": "source-library/oren-shot/inventory.json", **collection["versions"]}


def main() -> int:
    wm = build_whitemodels()
    tz = build_tz_pure()
    yy_comps, yy_groups = build_yiyizhiou()
    zc_pure = build_zjucat_pure()
    ddde = build_ddde_styles()
    absorbed = build_absorbed_custom()
    sfx = build_sfx()
    bgm_tracks = build_bgm_tracks()

    catalog = {
        "title": "零真人纯代码自进化动效总库（通用 AGY 自包含版）",
        "version": "5.0",
        "updated_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "rule": "100% 零外人头像/视频；支持每日对标巡检拆解新招并提炼为 absorbed-custom 纯代码 TSX 留作己用。",
        "counts": {
            "tzfilm_pure": len(tz),
            "whitemodels": len(wm),
            "zjucat_pure": len(zc_pure),
            "yiyizhiou_overlay": len(yy_comps),
            "ddde_styles": len(ddde),
            "absorbed_custom": len(absorbed),
            "sfx": len(sfx),
            "bgm": len(bgm_tracks),
        },
        "tzfilm_pure": tz,
        "whitemodels": wm,
        "zjucat_pure": zc_pure,
        "yiyizhiou_overlay": yy_comps,
        "yiyizhiou_groups": yy_groups,
        "ddde_styles": ddde,
        "absorbed_custom": absorbed,
        "sfx": sfx,
        "bgm": bgm_tracks,
    }
    ready_idx = build_remotion_ready_index(ddde, tz, zc_pure, wm, yy_comps, absorbed, sfx, bgm_tracks)
    merge_shot_library(LIB, catalog, ready_idx)
    out_p = LIB / "catalog.json"
    out_p.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    ready_p = LIB / "remotion_ready_index.json"
    ready_p.write_text(json.dumps(ready_idx, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Built catalog.json & remotion_ready_index.json:", ready_idx["counts"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
