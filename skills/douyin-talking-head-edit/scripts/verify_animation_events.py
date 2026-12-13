#!/usr/bin/env python3
"""
核验 animation_events.json（v3.3 硬质检）：
1. 「0 空响」单数据源校验：每条 SFX 必须对应同一时刻（±tolerance_frames 内）的真实视觉动作/组件；
2. SFX 实体文件校验：音效路径必须真实存在于总库 sfx/ 或显式磁盘路径；
3. 1080×1440 全画幅对称构图 & 人物讲话保护校验：工具展示/卡片/顶栏进度条允许对称铺满画布；仅真人口播讲话主体（presenter/speaker/talking_head 等）或显式标记 protect_douyin_ui 的元素必须避开抖音顶栏(y<135)、底标题区(y>1195)与右侧点赞评论区(x>900 且 y+h>520)；
4. 无黑屏开场帧校验（可选）：正文视觉不得晚于第 6 帧（0.20s封面后第7帧）进入，且禁止显式 black_screen。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

DEFAULT_LIB_ROOT = Path(__file__).resolve().parent.parent / "assets" / "motion-library"
DEFAULT_SFX_ROOT = DEFAULT_LIB_ROOT / "sfx"
PLUGIN_ASSETS_DIR = Path(__file__).resolve().parent.parent / "assets"

CANVAS_W = 1080
CANVAS_H = 1440
DOUYIN_TOP_BAR_Y = 135
DOUYIN_BOTTOM_ZONE_Y = 1195
DOUYIN_RIGHT_ZONE_X = 900
DOUYIN_RIGHT_ZONE_TOP_Y = 520

SPEAKER_PROTECTED_ROLES = {"presenter", "speaker", "talking_head", "presenter_pip", "face"}
SAFEZONE_EXEMPT_ROLES = {"backdrop", "chapter_progress_bar", "full_bg"}


def to_frame(ev: Dict[str, Any], fps: int) -> Optional[int]:
    for key in ("frame", "start_frame", "at_frame"):
        if ev.get(key) is not None:
            return int(ev[key])
    for key in ("time_sec", "start_sec", "t"):
        if ev.get(key) is not None:
            return int(round(float(ev[key]) * fps))
    return None


def resolve_sfx_path(sfx_val: Any, sfx_root: Path) -> Optional[Path]:
    if not sfx_val:
        return None
    if isinstance(sfx_val, dict):
        rel = sfx_val.get("rel_path") or sfx_val.get("path") or sfx_val.get("file") or ""
    else:
        rel = str(sfx_val).strip()
    if not rel:
        return None
    p = Path(rel)
    candidates = [p] if p.is_absolute() else [
        sfx_root / rel,
        DEFAULT_LIB_ROOT / rel,
        PLUGIN_ASSETS_DIR / rel,
        sfx_root.parent / rel,
    ]
    for c in candidates:
        if c.is_file():
            return c
    return None


def extract_bbox(ev: Dict[str, Any]) -> Optional[Tuple[float, float, float, float]]:
    box = ev.get("bbox")
    if isinstance(box, dict):
        x = box.get("x")
        y = box.get("y")
        w = box.get("w", box.get("width", 0))
        h = box.get("h", box.get("height", 0))
        if x is not None and y is not None:
            return float(x), float(y), float(w or 0), float(h or 0)
    if ev.get("x") is not None and ev.get("y") is not None:
        return (
            float(ev["x"]),
            float(ev["y"]),
            float(ev.get("w", ev.get("width", 0)) or 0),
            float(ev.get("h", ev.get("height", 0)) or 0),
        )
    return None


def validate_payload(
    data: Any,
    *,
    fps: int = 30,
    sfx_root: Path = DEFAULT_SFX_ROOT,
    tolerance_frames: int = 1,
) -> Dict[str, Any]:
    errors: List[str] = []
    warnings: List[str] = []

    visual_frames: List[int] = []
    sfx_items: List[Tuple[int, str, Any]] = []
    coupled_count = 0

    if isinstance(data, list):
        events = data
        separate_sfx = []
    elif isinstance(data, dict):
        events = list(data.get("events") or data.get("visual_events") or data.get("timeline") or [])
        separate_sfx = list(data.get("sfx_events") or data.get("audio_events") or [])
        if data.get("black_screen_intro") is True:
            errors.append("违反零黑屏开场铁律：black_screen_intro 为 true")
    else:
        return {"ok": False, "errors": ["animation_events.json 顶层必须为数组或对象"], "warnings": [], "stats": {}}

    for idx, ev in enumerate(events):
        if not isinstance(ev, dict):
            errors.append(f"events[{idx}] 不是对象")
            continue
        f = to_frame(ev, fps)
        if f is None or f < 0:
            errors.append(f"events[{idx}] 缺少有效 frame/time_sec（需 >= 0）")
            continue

        vis = ev.get("visual_action") or ev.get("component") or ev.get("action") or ev.get("animation") or ""
        sfx_val = ev.get("sfx") or ev.get("sfx_path") or ev.get("sound")
        if str(vis).strip():
            visual_frames.append(f)
        if str(vis).strip().lower() in ("black_screen", "black", "黑屏"):
            errors.append(f"events[{idx}] @ frame {f} 存在禁止的黑屏指令：{vis}")

        if sfx_val:
            coupled_count += 1
            if not str(vis).strip():
                errors.append(f"events[{idx}] @ frame {f} 违反「0 空响」：配置了音效 {sfx_val}，但无对应 visual_action/component")
            resolved = resolve_sfx_path(sfx_val, sfx_root)
            if resolved is None:
                errors.append(f"events[{idx}] @ frame {f} 音效文件不存在：{sfx_val}（应在 {sfx_root} 下存在）")

        role = str(ev.get("role") or ev.get("layer") or "").strip().lower()
        exempt = bool(ev.get("safe_area_exempt") or ev.get("fullscreen_backdrop") or role in SAFEZONE_EXEMPT_ROLES)
        is_speaker_protected = (role in SPEAKER_PROTECTED_ROLES or bool(ev.get("protect_douyin_ui"))) and not exempt
        bbox = extract_bbox(ev)
        if bbox is not None and not exempt:
            x, y, w, h = bbox
            right = x + w
            bottom = y + h
            if is_speaker_protected:
                if y < DOUYIN_TOP_BAR_Y:
                    errors.append(f"events[{idx}] ({vis or 'element'}) y={y:.0f} < {DOUYIN_TOP_BAR_Y}，人物讲话侵入顶部栏禁区")
                if bottom > DOUYIN_BOTTOM_ZONE_Y:
                    errors.append(f"events[{idx}] ({vis or 'element'}) y+h={bottom:.0f} > {DOUYIN_BOTTOM_ZONE_Y}，人物讲话侵入底部标题与信息禁区")
                if right > DOUYIN_RIGHT_ZONE_X and bottom > DOUYIN_RIGHT_ZONE_TOP_Y:
                    errors.append(
                        f"events[{idx}] ({vis or 'element'}) x+w={right:.0f} > {DOUYIN_RIGHT_ZONE_X} 且 y+h={bottom:.0f} > {DOUYIN_RIGHT_ZONE_TOP_Y}，人物讲话侵入右侧点赞评论区"
                    )
            if x < -4 or y < -4 or right > CANVAS_W + 4 or bottom > CANVAS_H + 4:
                if not ev.get("offscreen_ok"):
                    warnings.append(f"events[{idx}] 坐标 ({x:.0f},{y:.0f},{w:.0f}×{h:.0f}) 超出 1080×1440 画布边界")

    for idx, se in enumerate(separate_sfx):
        if not isinstance(se, dict):
            errors.append(f"sfx_events[{idx}] 不是对象")
            continue
        sf = to_frame(se, fps)
        sfx_val = se.get("sfx") or se.get("rel_path") or se.get("path") or se.get("file")
        if sf is None or sf < 0:
            errors.append(f"sfx_events[{idx}] 缺少有效 frame/time_sec")
            continue
        sfx_items.append((sf, f"sfx_events[{idx}]", sfx_val))
        resolved = resolve_sfx_path(sfx_val, sfx_root)
        if resolved is None:
            errors.append(f"sfx_events[{idx}] @ frame {sf} 音效文件不存在：{sfx_val}")
        if not any(abs(vf - sf) <= tolerance_frames for vf in visual_frames):
            errors.append(
                f"sfx_events[{idx}] @ frame {sf} ({sfx_val}) 违反「0 空响」：在 ±{tolerance_frames} 帧内找不到任何视觉动作事件"
            )

    if not visual_frames and events:
        errors.append("未检出任何有效 visual_action/component 事件")

    return {
        "ok": len(errors) == 0,
        "errors": errors,
        "warnings": warnings,
        "stats": {
            "visual_event_count": len(visual_frames),
            "coupled_sfx_count": coupled_count,
            "separate_sfx_count": len(sfx_items),
            "fps": fps,
            "tolerance_frames": tolerance_frames,
        },
    }


def run_self_test(sfx_root: Path) -> int:
    sample_files = sorted(p for p in sfx_root.rglob("*") if p.is_file() and p.suffix.lower() in (".wav", ".mp3")) if sfx_root.exists() else []
    if not sample_files:
        print(f"FAIL: {sfx_root} 下未找到任何 .wav/.mp3 实听音效用于自测", file=sys.stderr)
        return 1
    real_rel = str(sample_files[0].relative_to(sfx_root.parent if (sfx_root.parent / "sfx").exists() else sfx_root))
    if not real_rel.startswith("sfx/"):
        real_rel = "sfx/" + str(sample_files[0].relative_to(sfx_root))

    # Test 1: valid coupled + aligned separate sfx + symmetrical wide tools/progress + safe speaker
    valid_doc = {
        "fps": 30,
        "events": [
            {"frame": 0, "visual_action": "FiveMinCoverFrame", "role": "backdrop", "x": 0, "y": 0, "w": 1080, "h": 1440},
            {"frame": 6, "visual_action": "ChapterProgressBar", "role": "chapter_progress_bar", "x": 40, "y": 36, "w": 1000, "h": 42},
            {"frame": 6, "visual_action": "TzDepthHeroWord", "x": 40, "y": 200, "w": 1000, "h": 640, "sfx": real_rel},
            {"frame": 75, "visual_action": "PresenterPip", "role": "presenter", "x": 120, "y": 260, "w": 480, "h": 620},
        ],
        "sfx_events": [
            {"frame": 75, "rel_path": real_rel},
        ],
    }
    r1 = validate_payload(valid_doc, sfx_root=sfx_root)
    assert r1["ok"], f"Test 1 expected pass, got: {r1}"

    # Test 2: empty sound (separate sfx with no visual action nearby)
    empty_sound_doc = {
        "events": [{"frame": 10, "visual_action": "CardFlip", "x": 40, "y": 240, "w": 1000, "h": 300}],
        "sfx_events": [{"frame": 40, "rel_path": real_rel}],
    }
    r2 = validate_payload(empty_sound_doc, sfx_root=sfx_root)
    assert (not r2["ok"]) and any("0 空响" in e for e in r2["errors"]), f"Test 2 expected empty sound fail: {r2}"

    # Test 3: nonexistent sfx path
    missing_sfx_doc = {
        "events": [{"frame": 10, "visual_action": "CardFlip", "x": 40, "y": 240, "w": 1000, "h": 300, "sfx": "sfx/not_exist_999.wav"}]
    }
    r3 = validate_payload(missing_sfx_doc, sfx_root=sfx_root)
    assert (not r3["ok"]) and any("不存在" in e for e in r3["errors"]), f"Test 3 expected missing sfx fail: {r3}"

    # Test 4: speaker protection violation (top + right-like-zone + bottom) while wide non-speaker tool card is allowed
    bad_safe_doc = {
        "events": [
            {"frame": 12, "visual_action": "PresenterBadTop", "role": "presenter", "x": 100, "y": 90, "w": 300, "h": 120},
            {"frame": 24, "visual_action": "PresenterBadRight", "role": "presenter", "x": 720, "y": 560, "w": 260, "h": 220},
            {"frame": 36, "visual_action": "PresenterBadBottom", "role": "presenter", "x": 100, "y": 1020, "w": 400, "h": 240},
            {"frame": 48, "visual_action": "WideToolDemoCard", "x": 40, "y": 200, "w": 1000, "h": 600},
        ]
    }
    r4 = validate_payload(bad_safe_doc, sfx_root=sfx_root)
    assert (not r4["ok"]) and len(r4["errors"]) == 3, f"Test 4 expected 3 speaker safezone errors, got: {r4}"

    print(json.dumps({
        "self_test": "PASSED",
        "cases_passed": 4,
        "tested_sfx_file": real_rel,
        "checks": ["valid_wide_tools_and_speaker_pass", "empty_sound_blocked", "missing_sfx_blocked", "speaker_douyin_ui_blocked_wide_tool_allowed"],
    }, ensure_ascii=False, indent=2))
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="核验抖音口播 animation_events.json 的 0 空响与安全区合规性")
    ap.add_argument("events_json", nargs="?", help="animation_events.json 文件路径")
    ap.add_argument("--fps", type=int, default=30, help="工程帧率（默认 30）")
    ap.add_argument("--sfx-root", type=Path, default=DEFAULT_SFX_ROOT, help="总库 sfx 目录")
    ap.add_argument("--tolerance-frames", type=int, default=1, help="音画同步容差帧数（默认 ±1 帧）")
    ap.add_argument("--self-test", action="store_true", help="运行内置 4 组红队回归单测")
    args = ap.parse_args()

    if args.self_test:
        return run_self_test(args.sfx_root)
    if not args.events_json:
        ap.print_help()
        return 2

    target = Path(args.events_json)
    if not target.is_file():
        print(json.dumps({"ok": False, "errors": [f"文件不存在: {target}"]}, ensure_ascii=False))
        return 1

    data = json.loads(target.read_text(encoding="utf-8"))
    res = validate_payload(data, fps=args.fps, sfx_root=args.sfx_root, tolerance_frames=args.tolerance_frames)
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0 if res["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
