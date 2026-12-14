#!/usr/bin/env python3
"""
抖音口播剪辑全局硬门禁自动校验器（v5.0 · 21 道零冲突死命令 + 柱子哥融景/跨库双模兼容 + 真动态防死帧 + EDL剪口消切版）
只要剪视频，渲染前与成片后必须跑通本脚本；任一红线违规直接非零退出拦截。

内置 21 道零冲突拦截清单：
1~6. 先审分镜清单、<=3.5s防干晾、30fps抠像1帧不缺、防焊死带框PIP与0碰撞挡字、3:4重心上提(上半屏前景>=5.5%)、满屏1080x1440(0大头贴/0 height:1008腰斩)。
7. 100% 动效总库真 Remotion 代码动画（兼容默认 zhuzige_fusion 柱子哥统一融景模式与 hybrid 跨库混搭模式，0静态PPT）。
8. 不可变混音宪法（人声100% / BGM-40% / SFX-50% 经唯一共享引擎 mix_episode_audio.py 实测分轨 + 原生 0/+2/+4 半音无损升调 + 0空响）。
9. 前置三件套（美式前刺400%锁脸小人物大字封面 + Frame 0-5原生嵌封Frame 6零黑屏 + 默认原厂 CleanCaptions 纯白磨砂字幕 / 可选单色高亮 + 脱敏0二维码）。
10. 禁用 npx + 显式归档 SHA-256 + immutable_iron_rules.json 只增不删回归锁。
11~13. 音画章节边界0窜章、全画幅 x=540 正中对称 + 原生 Swift inspect_stills 像素自查、相邻舞台 seamNext/seamPrev 无缝交接0微缝。
14. 永久废除 split-half + 抖音安全区红线（人物 pip_bbox 右沿<=870、底沿<=1115；兼容柱子哥1:1实景↔无框抽离两态呼吸，不强迫凑5种人物框，不误杀全宽卡片右徽章）。
15~16. 去PPT化真机脱敏实拍优先（自然实景口播占比正片>=28%、样片>=10%）、SVG pathLength=1 粘牢 + SparkleStar 四芒星 + 永久废除黄闪电 CatColorizeReveal。
17. 开场 <=45帧(1.5s) 首波视觉锚点 + 双档音效模式（默认 energy="tactile" 轻巧触感短音+半音升调不强绑轰炸重低音；可选 energy="high" 校验三层能量音效）。
18. 六大 ddde_styles 高级风格改为按需语义可选（彻底废除强制盲盒抽签死锁；若选用则仍严卡相邻0重复）。
19. TSX <-> Manifest 双向真值核验 + 多段真机录屏相邻 capture_style 变焦轮换 + 严禁非录屏动效相邻连续复读（允许跨章结构复用<=3次）+ 豁免经典驻场曲 crisp_studio_108bpm.m4a 连用。
20. 【新增物理门禁】纯正 Remotion 4.0 + Chrome GPU 渲染锁 + MP4 连续帧上半主视觉区运动扫描（连续静止 > 1.35s / 40帧 直接判卡顿失败）。
21. 【新增物理门禁】EDL 气口跳剪点 100% 视觉消切覆盖核验（任何 edl.json 拼接切口裸露在 1:1 同机位真人上直接判跳头失败）。
"""
import argparse
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

SCRIPT_DIR = Path(__file__).resolve().parent
SWIFT_BIN = SCRIPT_DIR / "inspect_stills"
SWIFT_SRC = SCRIPT_DIR / "inspect_stills.swift"
import os
import platform
import shutil

try:
    import pwd
    _REAL_HOME = Path(pwd.getpwuid(os.getuid()).pw_dir)
except Exception:
    _REAL_HOME = Path.home()

for _extra_bin in (str(Path.home() / ".local" / "bin"), str(_REAL_HOME / ".local" / "bin"), "/opt/homebrew/bin", "/usr/local/bin"):
    if _extra_bin not in os.environ.get("PATH", ""):
        os.environ["PATH"] = f"{_extra_bin}:{os.environ.get('PATH', '')}"

def _resolve_default_ready_index() -> Path:
    env_lib = os.environ.get("WUFENG_MOTION_LIB")
    if env_lib and (Path(env_lib) / "remotion_ready_index.json").is_file():
        return Path(env_lib) / "remotion_ready_index.json"
    bundled = SCRIPT_DIR.parent / "assets" / "motion-library" / "remotion_ready_index.json"
    if bundled.is_file():
        return bundled
    return Path.home() / "Documents" / "GitHub" / "wufeng-motion-library" / "remotion_ready_index.json"

def _resolve_edit_root(start: Optional[Path] = None) -> Optional[Path]:
    env_r = os.environ.get("WUFENG_EDIT_ROOT")
    if env_r and Path(env_r).is_dir():
        return Path(env_r)
    # A separate project must never inherit rules or episode history from an unrelated desktop.
    cwd = (start or Path.cwd()).resolve()
    for p in (cwd, *cwd.parents):
        if p == Path.home() / "Desktop" / "剪辑工程":
            return p
        if (p / "AGENTS.md").is_file() and (p / "00-交接记忆").is_dir():
            return p
    return None


def _history_for(start: Path) -> Path:
    root = _resolve_edit_root(start)
    return (root / "00-交接记忆" if root else start) / "EPISODE_USAGE_HISTORY.json"


DEFAULT_READY_INDEX = _resolve_default_ready_index()
IRON_RULES_PATH = SCRIPT_DIR.parent / "immutable_iron_rules.json"
PLUGIN_AGENTS_PATH = SCRIPT_DIR.parent.parent.parent / "rules" / "AGENTS.md"
SKILL_MD_PATH = SCRIPT_DIR.parent / "SKILL.md"

ADVANCED_STYLE_COMPONENTS = {
    "DddeGoogleOrbStage",
    "DddeCyberHologramStage",
    "DddeMacro3DStage",
    "DddeAnimeImpactStage",
    "DddeOneTakeFlowStage",
    "DddeAiRealityBridgeStage",
}

DEFAULT_CAPTURE_SHELLS = {"CatFisheyeFocusZoom", "UICallout", "FocusCard"}
BANNED_COMPONENTS = {"CatColorizeReveal", "split-half", "FlexibleCoverLayouts"}
BORDERLESS_BREATHING_MODES = {"borderless-cutout", "spatial-cutout", "hero-cutout", "fullbleed-none"}
RESIDENT_CLASSIC_BGMS = {"crisp_studio_108bpm.m4a"}

JSX_TAG_RE = re.compile(r"<([A-Z][A-Za-z0-9_]*)\b")
DEF_PROP_RE = re.compile(r"\bdef\s*=\s*\{\s*([A-Za-z0-9_]+Def)\s*\}")
KEYWORD_HIGHLIGHT_RE = re.compile(
    r"(highlight|keywords?|emphasis|highlightWord|accentColor|split\([^)]*\)|高亮|撞色)",
    re.IGNORECASE,
)


def load_iron_rules() -> Dict[str, Any]:
    if IRON_RULES_PATH.is_file():
        return json.loads(IRON_RULES_PATH.read_text(encoding="utf-8"))
    return {
        "audio_baseline": {
            "sfx_baseline_scale": 0.50,
            "sfx_single_event_max_gain_db": -1.5,
            "sfx_peak_below_voice_min_db": 3.0,
            "sfx_peak_below_voice_max_db": 13.0,
            "bgm_below_voice_min_db": 8.5,
            "bgm_below_voice_max_db": 13.5,
            "final_lufs_min": -20.0,
            "final_lufs_max": -18.0,
            "final_tp_max_dbtp": -1.0,
        },
        "visual_and_safety_baseline": {
            "max_upper_freeze_sec": 1.35,
            "edl_jump_cut_must_mask": True,
        },
        "required_doc_tokens": ["人声 100%", "BGM -40%", "SFX -50%", "mix_episode_audio.py", "immutable_iron_rules.json"],
    }


def measure_ffmpeg_volumedetect(path: Path) -> Dict[str, float]:
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-v", "info", "-i", str(path), "-af", "volumedetect", "-f", "null", "-"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        check=True,
    )
    m_mean = re.search(r"mean_volume:\s*([-\d.]+)\s*dB", proc.stdout)
    m_max = re.search(r"max_volume:\s*([-\d.]+)\s*dB", proc.stdout)
    if not m_mean or not m_max:
        raise RuntimeError(f"无法读取 volumedetect: {path}")
    return {"mean_db": float(m_mean.group(1)), "max_db": float(m_max.group(1))}


def measure_ffmpeg_loudnorm(path: Path) -> Dict[str, float]:
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-v", "info", "-i", str(path), "-af", "loudnorm=I=-18.5:TP=-1.0:LRA=9:print_format=json", "-f", "null", "-"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        check=True,
    )
    matches = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", proc.stdout, flags=re.S)
    if not matches:
        raise RuntimeError(f"无法读取 loudnorm: {path}")
    d = json.loads(matches[-1])
    return {"lufs": float(d["input_i"]), "tp_dbtp": float(d["input_tp"])}


def check_audio_metrics(
    metrics: Dict[str, Any],
    iron_rules: Dict[str, Any],
    has_sfx_events: bool = True,
    enforce_scale_field: bool = True,
) -> List[str]:
    errs: List[str] = []
    ab = iron_rules["audio_baseline"]
    if enforce_scale_field:
        scale_val = float(metrics.get("sfx_baseline_scale", 0.0))
        if abs(scale_val - float(ab["sfx_baseline_scale"])) > 0.01:
            errs.append(f"[GATE-8 丢失SFX减半基线] sfx_baseline_scale={scale_val} != {ab['sfx_baseline_scale']}（必须先减 50%）")

    v_max = float(metrics["voice_max_db"])
    v_mean = float(metrics["voice_mean_db"])
    s_max = float(metrics["sfx_max_db"])
    b_mean = float(metrics["bgm_mean_db"])
    sfx_gap = v_max - s_max
    bgm_gap = v_mean - b_mean

    if sfx_gap < float(ab["sfx_peak_below_voice_min_db"]):
        errs.append(f"[GATE-8 音效过爆盖过人声] SFX峰值({s_max:.1f}dB) 与人声峰值({v_max:.1f}dB) 差值仅 {sfx_gap:.1f}dB < 3.0dB")
    elif has_sfx_events and s_max > -80.0 and sfx_gap > float(ab["sfx_peak_below_voice_max_db"]):
        errs.append(f"[GATE-8 音效过轻几乎静音] SFX峰值({s_max:.1f}dB) 低于人声峰值 {sfx_gap:.1f}dB > 13.0dB")

    if bgm_gap < float(ab["bgm_below_voice_min_db"]):
        errs.append(f"[GATE-8 BGM过吵抢人声] BGM均值({b_mean:.1f}dB) 仅低于人声均值({v_mean:.1f}dB) {bgm_gap:.1f}dB < 8.5dB")
    elif bgm_gap > float(ab["bgm_below_voice_max_db"]):
        errs.append(f"[GATE-8 BGM被压没拦截] BGM均值({b_mean:.1f}dB) 低于人声均值({v_mean:.1f}dB) {bgm_gap:.1f}dB > 13.5dB（几乎听不见BGM）")

    lufs = float(metrics["final_lufs"])
    tp = float(metrics["final_tp_dbtp"])
    if not (float(ab["final_lufs_min"]) <= lufs <= float(ab["final_lufs_max"])):
        errs.append(f"[GATE-8 成片响度超标] final_lufs={lufs:.2f} 不在 [{ab['final_lufs_min']}, {ab['final_lufs_max']}]")
    if tp > float(ab["final_tp_max_dbtp"]):
        errs.append(f"[GATE-8 成片真峰爆音] final_tp_dbtp={tp:.2f} > {ab['final_tp_max_dbtp']}")
    return errs


def check_audio_tracks(
    voice_wav: Path,
    bgm_wav: Path,
    sfx_wav: Path,
    mix_wav: Path,
    iron_rules: Dict[str, Any],
    has_sfx_events: bool = True,
) -> Tuple[List[str], Dict[str, Any]]:
    v = measure_ffmpeg_volumedetect(voice_wav)
    b = measure_ffmpeg_volumedetect(bgm_wav)
    s = measure_ffmpeg_volumedetect(sfx_wav)
    m = measure_ffmpeg_loudnorm(mix_wav)
    measured = {
        "voice_mean_db": v["mean_db"],
        "voice_max_db": v["max_db"],
        "bgm_mean_db": b["mean_db"],
        "bgm_max_db": b["max_db"],
        "sfx_mean_db": s["mean_db"],
        "sfx_max_db": s["max_db"],
        "sfx_peak_below_voice_db": round(v["max_db"] - s["max_db"], 2),
        "bgm_below_voice_db": round(v["mean_db"] - b["mean_db"], 2),
        "final_lufs": m["lufs"],
        "final_tp_dbtp": m["tp_dbtp"],
    }
    errs = check_audio_metrics(measured, iron_rules, has_sfx_events=has_sfx_events, enforce_scale_field=False)
    return errs, measured


def check_immutable_docs(start: Optional[Path] = None) -> List[str]:
    """不可变底层文本回归锁：在任意 AGY 机器上强制校验 Skill 自身与插件 AGENTS.md；若存在工作区镜像则同步核验一致性。"""
    errs: List[str] = []
    if not IRON_RULES_PATH.is_file():
        return [f"[GATE-10 宪法表缺失] 未找到不可变底线配置: {IRON_RULES_PATH}"]
    iron = load_iron_rules()
    tokens = iron.get("required_doc_tokens") or []
    targets: List[Tuple[str, Path]] = [("SKILL.md", SKILL_MD_PATH)]
    if PLUGIN_AGENTS_PATH.is_file():
        targets.append(("plugin_AGENTS.md", PLUGIN_AGENTS_PATH))
    root = _resolve_edit_root(start)
    if root:
        mirror = root / "AGENTS.md"
        memory = root / "00-交接记忆" / "EDIT_MEMORY_LATEST.md"
        if mirror.is_file():
            targets.append(("workspace_AGENTS.md", mirror))
        if memory.is_file():
            targets.append(("EDIT_MEMORY_LATEST.md", memory))

    contents: Dict[str, str] = {}
    for label, p in targets:
        if not p.is_file():
            errs.append(f"[GATE-10 底层文档缺失] {label} 不存在: {p}")
            continue
        txt = p.read_text(encoding="utf-8")
        contents[label] = txt
        missing = [tk for tk in tokens if tk not in txt]
        if missing:
            errs.append(f"[GATE-10 不可变铁律写丢拦截] {label} 缺失核心底线词条: {missing}")

    if "plugin_AGENTS.md" in contents and "workspace_AGENTS.md" in contents:
        if contents["plugin_AGENTS.md"].strip() != contents["workspace_AGENTS.md"].strip():
            errs.append("[GATE-10 规则文本漂移] 插件 rules/AGENTS.md 与 工作区 AGENTS.md 内容不一致")
    return errs


def rect_overlap_area(a: List[float], b: List[float]) -> float:
    ax1, ay1, aw, ah = a
    bx1, by1, bw, bh = b
    ax2, ay2 = ax1 + aw, ay1 + ah
    bx2, by2 = bx1 + bw, by1 + bh
    ix = max(0.0, min(ax2, bx2) - max(ax1, bx1))
    iy = max(0.0, min(ay2, by2) - max(ay1, by1))
    return ix * iy


def out_to_src_range(edl: Dict[str, Any], out_f0: int, out_f1: int) -> Tuple[int, int]:
    segs = edl.get("segments", [])
    src_frames: List[int] = []
    for f in range(out_f0, out_f1):
        for sg in segs:
            os_k = "outStart" if "outStart" in sg else "out_start"
            ss_k = "srcStart" if "srcStart" in sg else "src_start"
            oe = int(sg["outEnd"]) if "outEnd" in sg else (int(sg[os_k]) + int(sg["len"]))
            if int(sg[os_k]) <= f < oe:
                src_frames.append(int(sg[ss_k]) + (f - int(sg[os_k])))
                break
    if not src_frames:
        return (0, -1)
    return (min(src_frames), max(src_frames))


def load_ready_index(path: Optional[Path]) -> Dict[str, Any]:
    if path and path.is_file():
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def load_last_episode(history_path: Optional[Path], current_episode: str) -> Dict[str, Any]:
    if not history_path or not history_path.is_file():
        return {}
    try:
        raw = json.loads(history_path.read_text(encoding="utf-8"))
        eps = [ep for ep in (raw.get("episodes") or []) if ep.get("episode") and ep.get("episode") != current_episode]
        return eps[-1] if eps else {}
    except Exception:
        return {}


def extract_tsx_components(tsx_path: Path, ready_idx: Dict[str, Any]) -> Tuple[Set[str], str]:
    txt = tsx_path.read_text(encoding="utf-8")
    def_to_name = {
        c["def_symbol"]: c["name"]
        for c in (ready_idx.get("ready_components") or [])
        if c.get("def_symbol")
    }
    found = set(JSX_TAG_RE.findall(txt))
    for ds in DEF_PROP_RE.findall(txt):
        if ds in def_to_name:
            found.add(def_to_name[ds])
        else:
            base = ds[:-3] if ds.endswith("Def") else ds
            if base:
                found.add(base[0].upper() + base[1:])
        found.add(ds)
    return found, txt


def classify_sfx_layer(ev: Dict[str, Any]) -> Optional[str]:
    explicit = str(ev.get("layer", "")).lower()
    if explicit in ("riser", "impact", "whoosh_glitch", "tactile"):
        return explicit
    sfx_low = f"{ev.get('sfx', '')} {ev.get('sfx_group', '')}".lower()
    if "custom/" in sfx_low or "uisfx/" in sfx_low or "marimba" in sfx_low or "card_flip" in sfx_low:
        return "tactile"
    if "energy/riser/" in sfx_low or "rise" in sfx_low or "riser" in sfx_low:
        return "riser"
    if "energy/impact/" in sfx_low or any(
        k in sfx_low for k in ("impact", "slam", "thud", "boom", "hit", "crack", "drop", "clang")
    ):
        return "impact"
    if "energy/whoosh_glitch/" in sfx_low or any(
        k in sfx_low for k in ("whoosh", "glitch", "shutter", "zip", "pop-cluster")
    ):
        return "whoosh_glitch"
    return None


def check_edl_jump_cuts_masked(edl: Dict[str, Any], doc: Dict[str, Any]) -> List[str]:
    """GATE-21：EDL 气口跳剪点 100% 视觉消切覆盖（严禁在 1:1 全屏真人上裸切跳头）"""
    errs: List[str] = []
    total_frames = int(doc.get("total_frames", 0))
    if total_frames <= 0:
        return errs
    segs = edl.get("segments") or []
    stages = doc.get("stages") or []
    masked_cuts = [int(x) for x in (doc.get("masked_cuts") or [])]

    cut_frames: List[int] = []
    for sg in segs[:-1]:
        os_k = "outStart" if "outStart" in sg else "out_start"
        oe = int(sg["outEnd"]) if "outEnd" in sg else (int(sg[os_k]) + int(sg["len"]))
        if 10 <= oe < total_frames - 12:
            cut_frames.append(oe)

    for cf in cut_frames:
        covered_by_stage = any((int(st["f0"]) - 3) <= cf <= (int(st["f1"]) + 3) for st in stages)
        # Check both sides of a cut, including boundaries between two presenter shots.
        roles = {sh.get("role") for sh in (doc["shots"] if isinstance(doc.get("shots"), list) else [])
                 if isinstance(sh, dict) and isinstance(sh.get("role"), str)
                 and type(sh.get("f0")) is int and type(sh.get("f1")) is int
                 and sh["f0"] <= cf and sh["f1"] >= cf}
        if roles == {"A-roll"}:
            covered_by_stage = False
        elif "B-roll" in roles:
            # A full primary cutaway can be plain footage without a motion component.
            covered_by_stage = True
        covered_by_mask = any(abs(mc - cf) <= 4 for mc in masked_cuts)
        if not (covered_by_stage or covered_by_mask):
            errs.append(
                f"[GATE-21 EDL剪口裸切跳头拦截] 输出帧 F{cf} 存在语音气口剪接，请用真实 B-roll 或确实遮住跳头的转场覆盖，真人背后的大字不能遮切口。"
            )
    return errs


def check_video_motion(video_path: Path, max_freeze_sec: float = 1.35, fps_hint: float = 30.0) -> Tuple[List[str], Dict[str, Any]]:
    """GATE-20：对渲染 MP4 上半主视觉区 (x=48..1032, y=150..760) 做逐帧灰度差分，拦截死卡静态帧"""
    errs: List[str] = []
    if not video_path.is_file():
        return [f"[GATE-20 视频文件不存在] {video_path}"], {}

    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate,nb_frames", "-of", "json", str(video_path)],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    fps = fps_hint
    width, height = 0, 0
    try:
        st = (json.loads(probe.stdout).get("streams") or [{}])[0]
        width = int(st.get("width", 0))
        height = int(st.get("height", 0))
        rfr = str(st.get("r_frame_rate", "30/1"))
        if "/" in rfr:
            num, den = rfr.split("/", 1)
            if float(den) > 0:
                fps = float(num) / float(den)
    except Exception:
        pass

    if (width, height) != (1080, 1440):
        errs.append(f"[GATE-6/20 画幅违规] 成片分辨率 {width}x{height} != 1080x1440")

    sw, sh = 164, 102
    frame_bytes = sw * sh
    proc = subprocess.Popen(
        [
            "ffmpeg", "-hide_banner", "-v", "error",
            "-i", str(video_path),
            "-vf", f"crop=984:610:48:150,scale={sw}:{sh},format=gray",
            "-f", "rawvideo", "-",
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    assert proc.stdout is not None

    prev_buf: Optional[bytes] = None
    frame_idx = 0
    cur_freeze = 0
    max_freeze_frames = 0
    worst_span = (0, 0)
    freeze_start = 6

    while True:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        if frame_idx >= 6 and prev_buf is not None:
            # 每隔 4 像素采样一次计算平均绝对帧差 (MAD)
            diff_sum = 0
            samples = 0
            for i in range(0, frame_bytes, 4):
                diff_sum += abs(buf[i] - prev_buf[i])
                samples += 1
            mad = diff_sum / float(max(1, samples))
            if mad < 0.28:
                if cur_freeze == 0:
                    freeze_start = frame_idx
                cur_freeze += 1
                if cur_freeze > max_freeze_frames:
                    max_freeze_frames = cur_freeze
                    worst_span = (freeze_start, frame_idx)
            else:
                cur_freeze = 0
        if frame_idx >= 6:
            prev_buf = buf
        frame_idx += 1

    proc.wait()
    max_freeze_measured_s = round(max_freeze_frames / max(1.0, fps), 3)
    if max_freeze_measured_s > max_freeze_sec:
        errs.append(
            f"[GATE-20 上半屏死帧卡顿拦截] 检出上半主视觉区连续静止 {max_freeze_measured_s:.2f}s ({max_freeze_frames}帧, F{worst_span[0]}..F{worst_span[1]}) > {max_freeze_sec:.2f}s"
        )
    return errs, {
        "video_frames": frame_idx,
        "resolution": f"{width}x{height}",
        "max_upper_freeze_frames": max_freeze_frames,
        "max_upper_freeze_sec": max_freeze_measured_s,
        "worst_freeze_span": list(worst_span),
    }


# Shot roles describe the primary picture. An overlay or capture shell is not a source.
def _probe_picture(path: Path) -> str:
    """Probe a local image/video once. Authenticity and relevance still need visual review."""
    if not path.is_file() or path.stat().st_size == 0:
        return "文件缺失或为空"
    try:
        raw = subprocess.check_output([
            "ffprobe", "-v", "error", "-protocol_whitelist", "file",
            "-select_streams", "v:0", "-show_entries", "stream=width,height,codec_name:format=format_name",
            "-of", "json", str(path),
        ], stderr=subprocess.DEVNULL, timeout=10)
        media = json.loads(raw)
        stream = (media.get("streams") or [{}])[0]
        fmt = media.get("format", {}).get("format_name", "").split(",")[0]
        if stream.get("width", 0) < 1 or stream.get("height", 0) < 1:
            # Some compact Mac FFmpeg builds detect PNG but lack a PNG decoder.
            if fmt == "png_pipe" and platform.system() == "Darwin":
                info = subprocess.check_output(
                    ["/usr/bin/sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)],
                    stderr=subprocess.DEVNULL, timeout=10, text=True)
                if len(re.findall(r"(?m)^\s*pixel(?:Width|Height):\s*[1-9]\d*\s*$", info)) == 2:
                    return "image"
            return "没有可读画面"
        return "image" if fmt.endswith("_pipe") or fmt in ("image2", "image2pipe", "gif") else "video"
    except (OSError, subprocess.SubprocessError, ValueError):
        return "ffprobe 未能读出画面"


def check_shot_plan(doc: Dict[str, Any], root: Path, ready_index_path: Optional[Path] = DEFAULT_READY_INDEX) -> Tuple[List[str], Dict[str, Any]]:
    """Gate 1/15. Frames are output frames, [f0, f1), excluding the cover and declared tail."""
    errors: List[str] = []
    if doc.get("fps", 30) != 30:
        errors.append("[GATE-1] 分镜须按成片 30fps 标帧，源视频可用原帧率")
    shots = doc.get("shots")
    if not isinstance(shots, list) or not shots:
        return ["[GATE-1] 缺少 shots。按 references/editing-example.md 标出每镜主画面和意图。"], {}
    cover, end, tail = doc.get("cover_frames", 6), doc.get("total_frames"), doc.get("tail_frames", 0)
    if (any(type(v) is not int for v in (cover, end, tail))
            or cover not in (0, 6) or tail < 0 or tail > 12 or end <= cover + tail):
        return ["[GATE-1] 请核对 total_frames、cover_frames（0 或 6）及 tail_frames（0–12）。"], {}
    cursor = cover
    frames = {"A-roll": 0, "B-roll": 0, "motion": 0}
    sources: Dict[Path, str] = {}
    b_ranges = []
    for idx, row in enumerate(shots, 1):
        label = f"第{idx}镜"
        if not isinstance(row, dict):
            errors.append(f"[GATE-1] {label} 应为对象")
            continue
        a, b = row.get("f0"), row.get("f1")
        if type(a) is not int or type(b) is not int or not cover <= a < b <= end - tail:
            errors.append(f"[GATE-1] {label} 帧范围无效，须在正文内且 f0 < f1")
            continue
        label += f" F{a}..{b-1}"
        if a != cursor:
            errors.append(f"[GATE-1] {label} 与上镜之间有空隙或重叠，应从 F{cursor} 开始")
        cursor = b
        role, intent = row.get("role"), row.get("intent")
        if not isinstance(role, str) or role not in frames or intent not in ("talk", "evidence", "explain"):
            errors.append(f"[GATE-1] {label} 请填写 role (A-roll/B-roll/motion) 和 intent (talk/evidence/explain)")
            continue
        frames[role] += b - a
        for key in ("say", "goal"):
            if not isinstance(row.get(key), str) or not row[key].strip():
                errors.append(f"[GATE-1] {label} 缺少 {key}，标明原话或动作和观众要看到的内容")
        if intent == "talk" and role != "A-roll":
            errors.append(f"[GATE-15] {label} 需要看真人表达，请保留 A-roll")
        if intent == "evidence" and role != "B-roll":
            errors.append(f"[GATE-15] {label} 要展示事实依据，须使用真实 B-roll，不能用动效或口述代替")
        refs = row.get("sources")
        if role != "B-roll":
            if refs or row.get("is_real_capture"):
                errors.append(f"[GATE-15] {label} 真实补充画面请单独标为 B-roll")
            continue
        b_ranges.append((a, b))
        if not isinstance(refs, list) or not refs:
            errors.append(f"[GATE-15] {label} B-roll 缺少 sources，列出需补的实拍、录屏或截图")
            continue
        for j, src in enumerate(refs, 1):
            name = src.get("path") if isinstance(src, dict) else None
            tag = f"[GATE-15] {label} 素材{j}"
            if not isinstance(name, str) or not name.strip() or "://" in name or "\x00" in name or Path(name).is_absolute():
                errors.append(f"{tag} 缺少相对分镜文件的本地媒体路径")
                continue
            path = Path(name)
            kind = src.get("kind")
            if kind in ("screenshot", "photo"):
                expected = "image"
                suffixes = (".png", ".jpg", ".jpeg", ".webp")
            elif kind in ("recording", "footage"):
                expected = "video"
                suffixes = (".mov", ".mp4", ".m4v", ".webm", ".mkv")
            else:
                errors.append(f"{tag} kind 须为 screenshot/photo/recording/footage，组件不能当作实拍")
                continue
            if path.suffix.lower() not in suffixes:
                errors.append(f"{tag} 请提供对应的图片或视频，不能只写组件名或网页")
                continue
            try:
                path = (root / path).resolve()
                path.relative_to(root)
                if path not in sources:
                    sources[path] = _probe_picture(path)
            except (ValueError, OSError, RuntimeError):
                errors.append(f"{tag} 请使用工程内可读的脱敏文件")
                continue
            if sources[path] != expected:
                detail = sources[path] if sources[path] not in ("image", "video") else "实际类型与声明不符"
                errors.append(f"{tag} {path.name} {detail}")
    if cursor != end - tail:
        errors.append(f"[GATE-1] 末镜 f1 应为 {end-tail}，请覆盖正文到最后一句")
    stages = doc.get("stages", [])
    if not isinstance(stages, list):
        return errors + ["[GATE-1] stages 应为列表"], {}
    # Gate 19 also treats registered capture components as real screen footage.
    capture_names = set(DEFAULT_CAPTURE_SHELLS)
    if stages:
        for rc in load_ready_index(ready_index_path).get("ready_components") or []:
            if rc.get("is_capture_shell") or rc.get("name") in DEFAULT_CAPTURE_SHELLS:
                capture_names.add(rc["name"])
                capture_names.update(rc.get("aliases") or [])
    for number, st in enumerate(stages, 1):
        if (not isinstance(st, dict) or any(type(st.get(k)) is not int for k in ("f0", "f1"))
                or not 0 <= st["f0"] < st["f1"] <= end):
            errors.append(f"[GATE-1] 第{number}个舞台缺少有效帧范围")
            continue
        if st.get("is_real_capture") or str(st.get("component", "")) in capture_names:
            covered = st["f0"]
            for a, b in b_ranges:
                if a <= covered < b:
                    covered = b
            if covered < st["f1"]:
                errors.append(f"[GATE-15] {st.get('id', number)} 在 F{covered} 缺少 B-roll，声明使用真实画面的整段都需要素材")
    return errors, {"frames": frames, "media_checked": len(sources), "shots": len(shots)}


def check_manifest(
    manifest_path: Path,
    edl_path: Optional[Path],
    matting_dir: Optional[Path],
    ready_index_path: Optional[Path] = DEFAULT_READY_INDEX,
    history_path: Optional[Path] = None,
    tsx_path: Optional[Path] = None,
) -> Tuple[List[str], List[str], Dict[str, Any]]:
    errors: List[str] = []
    warnings: List[str] = []
    doc = json.loads(manifest_path.read_text(encoding="utf-8"))
    if not isinstance(doc, dict):
        return ["[GATE-1] 分镜应为 JSON 对象"], warnings, {}
    shot_errors, shot_stats = check_shot_plan(doc, manifest_path.resolve().parent, ready_index_path)
    errors.extend(shot_errors)
    stages = doc.get("stages", [])
    if (doc.get("fps", 30) != 30 or type(doc.get("total_frames")) is not int
            or not isinstance(stages, list)
            or any(not isinstance(st, dict) or any(type(st.get(k)) is not int for k in ("f0", "f1"))
                   for st in stages)):
        return errors or ["[GATE-1] 请核对帧率、总帧数及舞台范围"], warnings, {"shot_plan": shot_stats}
    if any(not st.get("id") for st in stages):
        return errors + ["[GATE-1] 完整清单中每个舞台需有 id"], warnings, {"shot_plan": shot_stats}
    fps = float(doc.get("fps", 30))
    total_frames = doc["total_frames"]
    chapters = {c["id"]: c for c in doc.get("chapters", [])}
    sfx_events = doc.get("sfx_events", [])
    episode = str(doc.get("episode", ""))
    # 默认对齐柱子哥融景 + 轻巧触感升调标准；当显式指定 energy="high" 或 style_mode="hybrid" 时启用高燃规则
    energy = str(doc.get("energy", "tactile")).lower()
    style_mode = str(doc.get("style_mode", "zhuzige_fusion")).lower()
    caption_style = str(doc.get("caption_style", "clean_white")).lower()

    ready_idx = load_ready_index(ready_index_path)
    last_ep = load_last_episode(history_path or _history_for(manifest_path.resolve().parent), episode)

    ready_by_name: Dict[str, Dict[str, Any]] = {}
    alias_to_canonical: Dict[str, str] = {}
    capture_shells = set(DEFAULT_CAPTURE_SHELLS)
    for rc in ready_idx.get("ready_components") or []:
        nm = rc["name"]
        ready_by_name[nm] = rc
        alias_to_canonical[nm] = nm
        for al in rc.get("aliases") or []:
            alias_to_canonical[al] = nm
        if rc.get("is_capture_shell"):
            capture_shells.add(nm)

    is_short_preview = 300 <= total_frames < 1800
    kind = (doc.get("workflow") or {}).get("kind") if isinstance(doc.get("workflow"), dict) else None
    is_full_episode = kind == "full" or (kind != "sample" and total_frames >= 1800)
    enforce_structural = total_frames >= 300 or is_full_episode

    # 1. GATE-2 防干晾：任意视觉推进间隔 <= 3.5s
    beat_frames = sorted({int(e["frame"]) for e in doc.get("visual_beats", [])} | {int(s["f0"]) for s in stages})
    if len(beat_frames) >= 2:
        max_gap_s = 0.0
        worst_pair = (0, 0)
        for i in range(len(beat_frames) - 1):
            gap_s = (beat_frames[i + 1] - beat_frames[i]) / fps
            if gap_s > max_gap_s:
                max_gap_s = gap_s
                worst_pair = (beat_frames[i], beat_frames[i + 1])
        if max_gap_s > 3.5:
            errors.append(
                f"[GATE-2 防干晾失败] 最大视觉静止间隔 {max_gap_s:.2f}s > 3.50s (帧 {worst_pair[0]}..{worst_pair[1]})"
            )
    for st in stages:
        dur_s = (int(st["f1"]) - int(st["f0"])) / fps
        inner_beats = [b for b in beat_frames if int(st["f0"]) < b < int(st["f1"])]
        if dur_s > 3.8 and not inner_beats:
            errors.append(f"[GATE-2 单组件死停失败] 场景 {st['id']} 持续 {dur_s:.2f}s 且内部无新视觉推进拍点")

    # 2. GATE-6 禁止 1.14x+ 大头贴放大
    if float(doc.get("talking_head_scale", 1.0)) > 1.06:
        errors.append(f"[GATE-6 大头贴违规] talking_head_scale={doc.get('talking_head_scale')} > 1.06（严禁大头贴怼脸）")

    # 3. GATE-11 章节边界硬锁死（0 窜章）
    if chapters:
        for st in stages:
            cid = st.get("chapter")
            if not cid or cid not in chapters:
                errors.append(f"[GATE-11 章节边界缺失] 场景 {st['id']} 未绑定有效 chapter")
                continue
            ch = chapters[cid]
            if int(st["f0"]) < int(ch["f0"]) or int(st["f1"]) > int(ch["f1"]):
                errors.append(
                    f"[GATE-11 窜章拦截] 场景 {st['id']} ({st['f0']}..{st['f1']}) 超出章节 {cid} ({ch['f0']}..{ch['f1']})"
                )

    # 4. GATE-13 相邻舞台无缝实心交接（0 漏底闪真人）
    sorted_stages = sorted(stages, key=lambda x: int(x["f0"]))
    for i in range(len(sorted_stages) - 1):
        a, b = sorted_stages[i], sorted_stages[i + 1]
        gap = int(b["f0"]) - int(a["f1"])
        if gap == 0:
            if not a.get("seamNext") or not b.get("seamPrev"):
                errors.append(f"[GATE-13 接缝漏底闪屏] {a['id']} 与 {b['id']} 紧邻但未同时开启 seamNext/seamPrev")
        elif 0 < gap < 12:
            errors.append(f"[GATE-13 微缝闪屏拦截] {a['id']} 与 {b['id']} 之间仅有 {gap} 帧(<12帧)微缝")

    # 5. GATE-14 & GATE-4：永久废除 split-half、抖音红线、碰撞防挡字、带框PIP防焊死
    modes = set()
    consec_same_pip = 0
    last_pip_key = None
    consec_framed_mode = 0
    last_framed_mode = None
    for st in sorted_stages:
        mode = st.get("presenter_mode", "")
        if mode == "split-half":
            errors.append(f"[GATE-14 废除半屏分屏] 场景 {st['id']} 使用了已永久废除的 split-half")
        if mode:
            modes.add(mode)
            # 这里只按带框窗口检查重复。实际人物位置、透明度、连续出镜和审片见 wufeng.py。
            if mode not in BORDERLESS_BREATHING_MODES:
                if mode == last_framed_mode:
                    consec_framed_mode += 1
                    if consec_framed_mode > 2:
                        errors.append(f"[GATE-14 带框人物形态单一] 场景 {st['id']} 连续 {consec_framed_mode} 场重复带框形态 {mode}")
                else:
                    consec_framed_mode = 1
                    last_framed_mode = mode
            else:
                consec_framed_mode = 0
                last_framed_mode = None

        pip_box = st.get("pip_bbox")
        if pip_box:
            px, py, pw, ph = pip_box
            if px + pw > 870 and py + ph > 520:
                errors.append(f"[GATE-14 抖音点赞区红线] 场景 {st['id']} 人物浮层右沿 {px+pw:.0f} > 870，侵入右侧点赞评论区！")
            if py + ph > 1115:
                errors.append(f"[GATE-14 底字幕区红线] 场景 {st['id']} 人物浮层底沿 {py+ph:.0f} > 1115，压住底栏字幕！")
            if mode not in BORDERLESS_BREATHING_MODES:
                key = tuple(round(x / 10) for x in pip_box)
                consec_same_pip = consec_same_pip + 1 if key == last_pip_key else 1
                last_pip_key = key
                if consec_same_pip > 2:
                    errors.append(f"[GATE-4 禁止焊死PIP] 场景 {st['id']} 连续 {consec_same_pip} 场固定带框坐标 {pip_box}")
            else:
                consec_same_pip = 0
                last_pip_key = None
            for idx, cbox in enumerate(st.get("content_bboxes", [])):
                area = rect_overlap_area(pip_box, cbox)
                if area > 0:
                    errors.append(f"[GATE-4 碰撞挡字] 场景 {st['id']} 人物层与内容框 #{idx} 重叠 {area:.0f}px²")
        else:
            consec_same_pip = 0
            last_pip_key = None

    if style_mode == "hybrid":
        if is_full_episode and modes and len(modes) < 3:
            errors.append(f"[GATE-14 混搭模式人物形态不足] 仅用 {len(modes)} 种形态 {sorted(modes)}，hybrid 模式要求 >= 3 种")

    # 6. GATE-15 & GATE-7：自然实景口播呼吸占比 + 真代码组件多样性（按融景/混搭模式自适应）
    if enforce_structural and (stages or shot_stats):
        stage_frames = sum(int(s["f1"]) - int(s["f0"]) for s in stages if not s.get("is_real_room_sandwich"))
        fs_pct = (1.0 - stage_frames / float(total_frames)) * 100.0
        if not shot_errors and shot_stats:
            # A-roll is the upper bound, not every frame without a component is the presenter.
            counts = shot_stats["frames"]
            fs_pct = min(fs_pct, 100.0 * counts["A-roll"] / sum(counts.values()))
        if kind in ("sample", "full") and not shot_errors and shot_stats:
            # Per-shot estimate only. The delivery check measures actual candidate frames.
            natural=sum((q["f1"]-q["f0"]) for q in doc["shots"] if q.get("mode")=="room" and q["role"]=="A-roll")
            fs_pct=100.0*natural/max(1,sum(shot_stats["frames"].values()))
        min_fs_pct = 28.0 if is_full_episode else 10.0
        if fs_pct < min_fs_pct:
            errors.append(f"[GATE-15 去PPT化失败] 自然实景真人口播占比仅 {fs_pct:.1f}% (<{min_fs_pct:.0f}%)")

    families = {st.get("family", "") for st in stages if st.get("family")}
    components = {alias_to_canonical.get(st.get("component", ""), st.get("component", "")) for st in stages if st.get("component")}
    if enforce_structural:
        if style_mode == "hybrid":
            min_fams = 3 if is_full_episode else 2
            min_comps = 6 if is_full_episode else 3
        else:
            # zhuzige_fusion：保持舞台空间统一的同时至少调动 2 类总库家族（如柱子哥+猫学长/白模）
            min_fams = 2
            min_comps = 4 if is_full_episode else 2
        if len(families) < min_fams:
            errors.append(f"[GATE-7 跨库多样性失败] 仅使用 {len(families)} 类组件家族 {sorted(families)}，要求 >= {min_fams} 类")
        if len(components) < min_comps:
            errors.append(f"[GATE-7 组件单一失败] 仅使用 {len(components)} 款不同组件 {sorted(components)}，要求 >= {min_comps} 款")

    for st in stages:
        if st.get("is_static_image_ppt"):
            errors.append(f"[GATE-7 禁止静态PPT] 场景 {st['id']} 标记为静态图 PPT")
        comp = st.get("component", "")
        if comp in BANNED_COMPONENTS:
            errors.append(f"[GATE-16 禁用组件拦截] 场景 {st['id']} 使用了已永久封禁的 {comp}")

    # 7. GATE-3 & GATE-21：抠像 EDL 真实源帧完整性（1 帧不缺）+ EDL 剪口 100% 消切掩蔽
    if edl_path and not edl_path.is_file():
        errors.append("[GATE-21] 未找到指定的 EDL 文件，无法核对剪口")
    elif edl_path:
        edl = json.loads(edl_path.read_text(encoding="utf-8"))
        errors.extend(check_edl_jump_cuts_masked(edl, doc))
        if matting_dir:
            for st in stages:
                if not st.get("uses_matting"):
                    continue
                src_min, src_max = out_to_src_range(edl, int(st["f0"]), int(st["f1"]))
                missing = [sf for sf in range(src_min, src_max + 1) if not (matting_dir / f"fg_{sf:04d}.png").exists()]
                if missing:
                    errors.append(
                        f"[GATE-3 抠像缺帧失败] 场景 {st['id']} 源帧 {src_min}..{src_max} 缺失 {len(missing)} 帧 (首缺 {missing[0]})"
                    )

    # 8. GATE-8 & GATE-17：音效多样性 + 动作必有声 + 触感/高燃双档校验
    if enforce_structural and stages and not sfx_events:
        errors.append("[GATE-8 音效缺失] 正片/样片未配置任何 sfx_events")
    if sfx_events:
        if doc.get("separate_sfx_count", 0) != 0:
            errors.append("[GATE-8 0空响失败] separate_sfx_count 不为 0")
        sfx_types = Counter(e.get("sfx_group", Path(e.get("sfx", "")).stem) for e in sfx_events)
        min_sfx_types = 5 if is_full_episode else 4
        if enforce_structural and len(sfx_types) < min_sfx_types:
            errors.append(f"[GATE-8 音效单一失败] 仅用 {len(sfx_types)} 种音色，要求 >= {min_sfx_types} 种")
        if int(doc.get("rising_scale_sequence_count", 0)) > 8:
            errors.append("[GATE-8 升调滥用失败] 升调音阶全片复用 > 8 组")
        sfx_frames = [int(e["frame"]) for e in sfx_events]
        for st in stages:
            comp = st.get("component", "")
            if comp in ("WmScatteredToFolder", "TzBranchNodeTree", "CatCommandDispatchFlow", "WmThreeMagneticCollect", "WmFiveCardCascade"):
                hits = [fr for fr in sfx_frames if int(st["f0"]) <= fr < int(st["f1"])]
                if len(hits) < 3:
                    errors.append(f"[GATE-17 动作必有声失败] {st['id']}({comp}) 区间内仅 {len(hits)} 个音效，多卡/分支连线必须逐项配连续音效！")

        iron_ab = load_iron_rules().get("audio_baseline", {})
        max_single_ev = float(iron_ab.get("sfx_single_event_max_gain_db", -1.5))
        present_layers = set()
        for ev in sfx_events:
            layer = classify_sfx_layer(ev)
            if layer:
                present_layers.add(layer)
            ev_gain = float(ev.get("gain_db", -6.0))
            if ev_gain > max_single_ev:
                errors.append(f"[GATE-8 单条音效事件超限爆音] frame={ev.get('frame')} gain_db={ev_gain} > {max_single_ev} dB")

        if enforce_structural:
            first_stage_f0 = int(sorted_stages[0]["f0"]) if sorted_stages else 9999
            hook_f = int(doc.get("opening_hook_frame", 9999))
            first_sfx_f = min(sfx_frames) if sfx_frames else 9999
            if min(first_stage_f0, hook_f, first_sfx_f) > 45:
                errors.append(
                    f"[GATE-17 开场过平] 首个视觉锚点在帧 {min(first_stage_f0, hook_f)} (> 45 帧 / 1.5s)，开场禁止干讲超过 1.5 秒"
                )
            if energy == "high":
                missing_layers = [ly for ly in ("riser", "impact", "whoosh_glitch") if ly not in present_layers]
                if missing_layers:
                    errors.append(f"[GATE-17 高燃三层音效缺失] energy=high 缺少能量层: {missing_layers}")

    # 9. GATE-18：ddde_styles 六大高级风格改为按需语义可选（若选用则严卡相邻0重复；若显式提供抽签凭据则核验落地）
    adv_seq = [
        st.get("component", "")
        for st in sorted_stages
        if st.get("component", "") in ADVANCED_STYLE_COMPONENTS
    ]
    adv_used = set(adv_seq)
    consec_adv = 0
    last_adv = None
    for st in sorted_stages:
        comp = st.get("component", "")
        if comp in ADVANCED_STYLE_COMPONENTS:
            consec_adv = consec_adv + 1 if comp == last_adv else 1
            last_adv = comp
            if consec_adv > 1:
                errors.append(f"[GATE-18 高级风格相邻重复] 场景 {st['id']} 相邻连续重复高级风格 {comp}")
        else:
            consec_adv = 0
            last_adv = None

    adv_pick = doc.get("advanced_style_pick")
    if isinstance(adv_pick, dict) and adv_pick.get("picked_components"):
        missing_picked = [c for c in adv_pick["picked_components"] if c not in adv_used]
        if missing_picked:
            errors.append(f"[GATE-18 抽签未落地拦截] advanced_style_pick 声明的风格未落地到舞台: {missing_picked}")

    # 10. GATE-19：白名单防改名 + 非录屏相邻禁复读（跨章复用<=3次）+ 录屏形态轮换 + 豁免经典曲 + TSX 双向真值核验
    if enforce_structural:
        non_capture_counts: Counter = Counter()
        capture_styles_seq: List[Tuple[str, str]] = []
        prev_non_cap_comp: Optional[str] = None
        for st in sorted_stages:
            raw_comp = st.get("component", "")
            comp = alias_to_canonical.get(raw_comp, raw_comp)
            if not comp:
                continue
            if ready_by_name and comp not in ready_by_name and not st.get("custom_new"):
                errors.append(f"[GATE-19 未知/改名组件拦截] {st['id']} 的 {raw_comp} 不在 remotion_ready_index 白名单内（防复制改名作弊）")
            is_cap = bool(st.get("is_real_capture")) or (comp in capture_shells)
            if is_cap:
                prev_non_cap_comp = None
                cap_style = str(st.get("capture_style", "")).strip()
                if not cap_style:
                    errors.append(f"[GATE-19 录屏缺少呈现方式] 真机录屏舞台 {st['id']}({comp}) 必须声明 capture_style")
                else:
                    capture_styles_seq.append((st["id"], cap_style))
            else:
                if comp == prev_non_cap_comp:
                    errors.append(f"[GATE-19 相邻组件复读拦截] 非录屏组件 {comp} 在 {st['id']} 相邻连续重复使用")
                prev_non_cap_comp = comp
                non_capture_counts[comp] += 1
                max_reuse = 3 if style_mode == "zhuzige_fusion" else 2
                if non_capture_counts[comp] > max_reuse:
                    errors.append(f"[GATE-19 单片组件过度复读拦截] 非录屏动效 {comp} 在 {st['id']} 使用第 {non_capture_counts[comp]} 次 (> {max_reuse})")

        for idx in range(len(capture_styles_seq) - 1):
            sid1, cs1 = capture_styles_seq[idx]
            sid2, cs2 = capture_styles_seq[idx + 1]
            if cs1 == cs2:
                errors.append(f"[GATE-19 录屏呈现单调拦截] {sid1} 与 {sid2} 连续使用同一 capture_style={cs1}")

        # BGM 检查：允许经典驻场曲 crisp_studio_108bpm.m4a 跨期常驻；若选用其他电音曲则避免连续两期完全照搬
        bgm_pool = ready_idx.get("bgm_pool") or []
        last_bgm = Path(str(last_ep.get("bgm") or "")).name
        cur_bgm = Path(str(doc.get("bgm") or "")).name
        if len(bgm_pool) >= 4 and last_bgm:
            if not cur_bgm:
                errors.append("[GATE-19 缺少BGM声明] manifest 必须声明本期选用的 bgm 文件名")
            elif (
                cur_bgm == last_bgm
                and cur_bgm not in RESIDENT_CLASSIC_BGMS
                and not doc.get("bgm_user_override")
            ):
                errors.append(f"[GATE-19 BGM连播拦截] 非驻场 BGM ({cur_bgm}) 与上期相同，请换曲或改用经典曲 crisp_studio_108bpm.m4a")

        # TSX <-> Manifest 双向真值核验
        if tsx_path and tsx_path.is_file():
            tsx_comps, tsx_txt = extract_tsx_components(tsx_path, ready_idx)
            for st in sorted_stages:
                raw_comp = st.get("component", "")
                canon = alias_to_canonical.get(raw_comp, raw_comp)
                def_sym = ready_by_name.get(canon, {}).get("def_symbol", "")
                in_tsx = (raw_comp in tsx_comps) or (canon in tsx_comps) or (def_sym and def_sym in tsx_comps)
                if not in_tsx:
                    errors.append(
                        f"[GATE-19 TSX清单不符] manifest 声明 {st['id']} 使用 {raw_comp}，但 {tsx_path.name} 中未真实渲染该组件！"
                    )
            if caption_style == "keyword_accent" and not KEYWORD_HIGHLIGHT_RE.search(tsx_txt):
                errors.append(
                    f"[GATE-9 字幕缺少关键词高亮] caption_style=keyword_accent 时 {tsx_path.name} 须包含高亮着色逻辑"
                )

    stats = {
        "shot_plan": shot_stats,
        "stage_count": len(stages),
        "family_count": len(families),
        "component_count": len(components),
        "presenter_modes": sorted(modes),
        "advanced_styles_used": sorted(adv_used),
        "sfx_count": len(sfx_events),
        "style_mode": style_mode,
        "energy": energy,
        "caption_style": caption_style,
        "bgm": doc.get("bgm", ""),
    }
    return errors, warnings, stats


def check_tsx_source(tsx_path: Path) -> List[str]:
    """硬门禁 6/14/16/20：TSX 源码级静态红线扫描"""
    errs: List[str] = []
    txt = tsx_path.read_text(encoding="utf-8")
    if "from 'remotion'" not in txt and 'from "remotion"' not in txt:
        errs.append(f"[GATE-20 非原生Remotion源码拦截] {tsx_path.name} 未导入 remotion 核心引擎")
    if "split-half" in txt:
        errs.append(f"[GATE-14 TSX静态拦截] {tsx_path.name} 包含已永久废除的 split-half")
    if "CatColorizeReveal" in txt:
        errs.append(f"[GATE-16 TSX静态拦截] {tsx_path.name} 包含已永久废除的黄闪电 CatColorizeReveal")
    if "height: 1008" in txt:
        errs.append(f"[GATE-6 TSX静态拦截] {tsx_path.name} 包含禁止的 height: 1008 正方形腰斩")
    for m in re.finditer(r"liveScale\s*=\s*([0-9.]+)", txt):
        if float(m.group(1)) > 1.06:
            errs.append(f"[GATE-6 TSX大头贴拦截] {tsx_path.name} liveScale={m.group(1)} > 1.06")
    return errs


def check_stills_visual_balance(stills_dir: Path, check_center: bool = False) -> Tuple[List[str], List[str]]:
    """硬门禁 5/6/12：调用零依赖 macOS 原生 Swift inspect_stills 扫描每一张静帧"""
    errors: List[str] = []
    warnings: List[str] = []
    imgs = sorted(list(stills_dir.glob("*.jpg")) + list(stills_dir.glob("*.png")))
    if not imgs:
        errors.append(f"[GATE-12 抽帧缺失] 抽帧目录为空: {stills_dir}")
        return errors, warnings

    if not SWIFT_BIN.exists() and SWIFT_SRC.exists():
        subprocess.run(["swiftc", "-O", str(SWIFT_SRC), "-o", str(SWIFT_BIN)], check=False)

    if SWIFT_BIN.exists():
        cmd = [str(SWIFT_BIN)]
        if check_center:
            cmd.append("--check-center")
        cmd += [str(p) for p in imgs]
        res = subprocess.run(cmd, capture_output=True, text=True)
        try:
            data = json.loads(res.stdout)
            for item in data:
                if not item.get("passed"):
                    errors.append(f"[GATE-12 原生像素自查拦截] {item['file']}: {'; '.join(item.get('issues', []))}")
        except Exception as e:
            errors.append(f"[GATE-12 原生像素自查解析失败] {e}: {res.stdout[:200]} {res.stderr[:200]}")
        return errors, warnings

    warnings.append("未找到原生 inspect_stills 二进制，无法执行零依赖像素自查")
    return errors, warnings


def run_self_test() -> int:
    import math
    import struct
    import tempfile
    import wave

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        hist_p = tmp / "history.json"
        hist_p.write_text(json.dumps({
            "schema": 1,
            "episodes": [{
                "episode": "ep-prev",
                "bgm": "crisp_studio_108bpm.m4a",
                "ddde_used": [],
                "other_components": ["TzDepthHeroWord", "WmThreeMagneticCollect"],
            }],
        }, ensure_ascii=False), encoding="utf-8")

        edl_p = tmp / "edl.json"
        edl_p.write_text(json.dumps({
            "fps": 30,
            "total_out_frames": 749,
            "segments": [
                {"srcStart": 0, "srcEnd": 585, "outStart": 6, "outEnd": 591, "len": 585},
                {"srcStart": 597, "srcEnd": 755, "outStart": 591, "outEnd": 749, "len": 158},
            ],
        }), encoding="utf-8")

        # 1. 红测：全面拦截干晾、大头贴、窜章、微缝、split-half、点赞区越界、黄闪电、相邻复读、裸露剪口 F591
        bad_tsx = tmp / "Bad.tsx"
        bad_tsx.write_text(
            "import React from 'react'; const liveScale = 1.18; export const Bad = () => <div><CatSpotlightHeadline /><CatColorizeReveal /></div>;",
            encoding="utf-8",
        )
        bad_manifest = {
            "episode": "ep-bad",
            "fps": 30,
            "total_frames": 749,
            "style_mode": "hybrid",
            "energy": "high",
            "caption_style": "keyword_accent",
            "talking_head_scale": 1.18,
            "bgm": "neon_pulse_128bpm.m4a",
            "separate_sfx_count": 1,
            "chapters": [{"id": "ch0", "f0": 6, "f1": 300}],
            "stages": [
                {"id": "S1", "chapter": "ch0", "f0": 78, "f1": 270, "family": "zjucat_pure", "component": "CatSpotlightHeadline", "presenter_mode": "split-half", "pip_bbox": [850, 840, 196, 256], "content_bboxes": [[50, 820, 900, 140]]},
                {"id": "S2", "chapter": "ch0", "f0": 275, "f1": 360, "family": "zjucat_pure", "component": "CatSpotlightHeadline", "presenter_mode": "rect-pip", "pip_bbox": [850, 840, 196, 256], "content_bboxes": []},
                {"id": "S3", "chapter": "ch0", "f0": 360, "f1": 520, "family": "custom", "component": "FakeRenamedCompV2", "presenter_mode": "rect-pip"},
            ],
            "visual_beats": [{"frame": 78}, {"frame": 270}],
            "sfx_events": [
                {"frame": 80, "sfx": "uisfx/glass/click.mp3", "sfx_group": "g1", "gain_db": 0.5},
            ],
        }
        mp_bad = tmp / "bad_manifest.json"
        mp_bad.write_text(json.dumps(bad_manifest), encoding="utf-8")
        errs_bad, _, _ = check_manifest(mp_bad, edl_p, None, DEFAULT_READY_INDEX, hist_p, bad_tsx)
        errs_bad.extend(check_tsx_source(bad_tsx))
        expected_tags = [
            "GATE-2", "GATE-4", "GATE-6", "GATE-7", "GATE-8", "GATE-9",
            "GATE-11", "GATE-13", "GATE-14", "GATE-16", "GATE-17", "GATE-19", "GATE-20", "GATE-21",
        ]
        missing_tags = [t for t in expected_tags if not any(t in e for e in errs_bad)]
        assert not missing_tags, f"红测漏拦门禁: {missing_tags}; actual={errs_bad}"

        # 2. 绿测：v5.0 柱子哥融景 + 猫学长/白模真组件 + crisp_studio 常驻曲 + 纯白字幕 + F591 剪口完美掩蔽 -> 0 报错！
        good_tz_tsx = tmp / "GoodTz25.tsx"
        good_tz_tsx.write_text(
            """
            import {AbsoluteFill} from 'remotion';
            export const GoodTz25 = () => (
              <AbsoluteFill>
                <TzDepthHeroWord />
                <WmThreeMagneticCollect />
                <CatFisheyeFocusZoom />
              </AbsoluteFill>
            );
            """,
            encoding="utf-8",
        )
        good_tz_manifest = {
            "episode": "20261210-tz-sample",
            "fps": 30,
            "total_frames": 749,
            "style_mode": "zhuzige_fusion",
            "energy": "tactile",
            "caption_style": "clean_white",
            "talking_head_scale": 1.0,
            "opening_hook_frame": 10,
            "bgm": "crisp_studio_108bpm.m4a",
            "separate_sfx_count": 0,
            "rising_scale_sequence_count": 2,
            "chapters": [
                {"id": "ch0", "f0": 6, "f1": 406},
                {"id": "ch1", "f0": 406, "f1": 749},
            ],
            "stages": [
                {
                    "id": "ST1_Sandwich",
                    "chapter": "ch0",
                    "f0": 184,
                    "f1": 268,
                    "family": "tzfilm_pure",
                    "component": "TzDepthHeroWord",
                    "is_real_room_sandwich": True,
                    "presenter_mode": "borderless-cutout",
                    "seamPrev": False,
                    "seamNext": True,
                },
                {
                    "id": "ST2_ThreeCards",
                    "chapter": "ch0",
                    "f0": 268,
                    "f1": 406,
                    "family": "whitemodels",
                    "component": "WmThreeMagneticCollect",
                    "presenter_mode": "borderless-cutout",
                    "pip_bbox": [40, 740, 380, 360],
                    "content_bboxes": [[48, 194, 984, 520]],
                    "seamPrev": True,
                    "seamNext": False,
                },
                {
                    "id": "ST3_RealWorkspace3D",
                    "chapter": "ch1",
                    "f0": 495,
                    "f1": 680,
                    "family": "zjucat_pure",
                    "component": "CatFisheyeFocusZoom",
                    "is_real_capture": True,
                    "capture_style": "3d-curved-dual-focus",
                    "presenter_mode": "borderless-cutout",
                    "pip_bbox": [36, 750, 370, 350],
                    "content_bboxes": [[48, 194, 984, 528]],
                    "seamPrev": False,
                    "seamNext": False,
                },
            ],
            "visual_beats": [{"frame": f} for f in (10, 95, 184, 230, 268, 294, 356, 406, 450, 495, 554, 584, 660, 720)],
            "sfx_events": [
                {"frame": 10, "sfx": "custom/warm_glass_tick.wav", "sfx_group": "glass_tick", "semitone": 0, "gain_db": -6.5},
                {"frame": 184, "sfx": "custom/soft_air_brush.wav", "sfx_group": "air_brush", "semitone": 0, "gain_db": -6.0},
                {"frame": 282, "sfx": "custom/card_flip_crisp.wav", "sfx_group": "card_flip", "semitone": 0, "gain_db": -5.5},
                {"frame": 288, "sfx": "custom/card_flip_crisp.wav", "sfx_group": "card_flip", "semitone": 2, "gain_db": -5.2},
                {"frame": 294, "sfx": "custom/card_flip_crisp.wav", "sfx_group": "card_flip", "semitone": 4, "gain_db": -5.0},
                {"frame": 356, "sfx": "custom/card_stack_collect.wav", "sfx_group": "card_collect", "semitone": 0, "gain_db": -5.2},
                {"frame": 524, "sfx": "custom/subtle_pencil_cross.wav", "sfx_group": "pencil_cross", "semitone": 0, "gain_db": -5.8},
                {"frame": 556, "sfx": "custom/wood_marimba_tap.wav", "sfx_group": "marimba_tap", "semitone": 4, "gain_db": -5.5},
            ],
        }
        # 仅作本地解码测试的色块，不能作为真实案例素材。
        from base64 import b64decode
        (tmp / "probe.png").write_bytes(b64decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="))
        good_tz_manifest["shots"] = [
            {"f0": 6, "f1": 268, "role": "A-roll", "intent": "talk", "say": "开场", "goal": "看表情"},
            {"f0": 268, "f1": 406, "role": "motion", "intent": "explain", "say": "分三组", "goal": "看关系"},
            {"f0": 406, "f1": 495, "role": "A-roll", "intent": "talk", "say": "转场", "goal": "听观点"},
            {"f0": 495, "f1": 680, "role": "B-roll", "intent": "evidence", "say": "界面", "goal": "看操作",
             "sources": [{"kind": "screenshot", "path": "probe.png"}]},
            {"f0": 680, "f1": 749, "role": "A-roll", "intent": "talk", "say": "结尾", "goal": "回真人"},
        ]
        shown = good_tz_manifest["shots"][3]
        for wrong in ({"role": "motion", "sources": []}, {"sources": []},
                      {"sources": [{"kind": "screenshot", "path": "missing.png"}]}):
            invalid = dict(good_tz_manifest, shots=list(good_tz_manifest["shots"]))
            invalid["shots"][3] = {**shown, **wrong}
            blocked, _ = check_shot_plan(invalid, tmp)
            assert any("GATE-15" in message for message in blocked), "缺证据的画面未被拦截"
        for override, code in (({"fps": 60}, "GATE-1"), ({"stages": [None]}, "GATE-1"),
                               ({"stages": [{"f0": 30, "f1": 60, "component": "CatFisheyeFocusZoom"}]}, "GATE-15"),
                               ({"stages": [{"f0": 400, "f1": 496, "is_real_capture": True}]}, "GATE-15")):
            blocked, _ = check_shot_plan({**good_tz_manifest, **override}, tmp)
            assert any(code in msg for msg in blocked), "分镜帧率或实录覆盖错误未被拦截"
        mp_good = tmp / "good_tz_manifest.json"
        mp_good.write_text(json.dumps(good_tz_manifest), encoding="utf-8")
        errs_good, _, _ = check_manifest(mp_good, edl_p, None, DEFAULT_READY_INDEX, hist_p, good_tz_tsx)
        errs_good.extend(check_tsx_source(good_tz_tsx))
        assert not errs_good, f"柱子哥融景绿测不应报错: {errs_good}"

        if platform.system() == "Darwin" and shutil.which("swiftc") and not SWIFT_BIN.exists() and SWIFT_SRC.exists():
            subprocess.run(["swiftc", "-O", str(SWIFT_SRC), "-o", str(SWIFT_BIN)], check=True)
        if platform.system() == "Darwin" and shutil.which("swiftc"):
            assert SWIFT_BIN.exists(), f"Missing native Swift inspector binary: {SWIFT_BIN}"

        # 3. 共享混音引擎 + 0/+2/+4 半音升调真实绿测
        iron = load_iron_rules()
        t_voice = tmp / "t_voice.wav"
        t_bgm = tmp / "t_bgm.wav"
        t_mix = tmp / "t_mix.wav"
        t_tracks = tmp / "tracks"
        t_metrics = tmp / "t_metrics.json"
        sr = 44100
        dur_s = 4.0
        n_samp = int(sr * dur_s)
        with wave.open(str(t_voice), "wb") as wf:
            wf.setparams((2, 2, sr, n_samp, "NONE", "not compressed"))
            buf = bytearray()
            for i in range(n_samp):
                t = i / sr
                env = 0.35 if (t % 1.4) < 1.1 else 0.01
                val = int(max(-32767, min(32767, math.sin(2 * math.pi * 210 * t) * 32767 * env)))
                buf.extend(struct.pack("<hh", val, val))
            wf.writeframes(bytes(buf))
        with wave.open(str(t_bgm), "wb") as wf:
            wf.setparams((2, 2, sr, n_samp, "NONE", "not compressed"))
            buf = bytearray()
            for i in range(n_samp):
                t = i / sr
                val = int(max(-32767, min(32767, math.sin(2 * math.pi * 110 * t) * 32767 * 0.40)))
                buf.extend(struct.pack("<hh", val, val))
            wf.writeframes(bytes(buf))
        t_manifest = tmp / "t_audio_manifest.json"
        t_manifest.write_text(json.dumps({
            "fps": 30,
            "total_frames": 120,
            "sfx_events": [
                {"frame": 15, "sfx": "custom/card_flip_crisp.wav", "semitone": 0, "gain_db": -5.0},
                {"frame": 25, "sfx": "custom/card_flip_crisp.wav", "semitone": 2, "gain_db": -4.8},
                {"frame": 35, "sfx": "custom/card_flip_crisp.wav", "semitone": 4, "gain_db": -4.6},
            ],
        }), encoding="utf-8")
        mixer_py = SCRIPT_DIR / "mix_episode_audio.py"
        subprocess.run([
            sys.executable, str(mixer_py),
            "--voice", str(t_voice), "--bgm", str(t_bgm), "--manifest", str(t_manifest),
            "--out", str(t_mix), "--tracks-dir", str(t_tracks), "--metrics-out", str(t_metrics),
        ], check=True, stdout=subprocess.PIPE)
        errs_audio_good, meas = check_audio_tracks(
            t_tracks / "voice_norm.wav", t_tracks / "bgm_ducked.wav", t_tracks / "sfx_mix.wav", t_mix, iron, has_sfx_events=True
        )
        assert not errs_audio_good, f"共享混音引擎真实绿测失败: {errs_audio_good}; measured={meas}"
        m_doc = json.loads(t_metrics.read_text(encoding="utf-8"))
        assert m_doc.get("pitch_stepped_events_count") == 2, f"半音升调未生效: {m_doc}"

        doc_errs = check_immutable_docs()
        assert not doc_errs, f"不可变底层文本回归锁失败: {doc_errs}"

        print(
            f"SELF_TEST_OK (v5.0 · 21道门禁 · A-roll/B-roll/motion): 红测 {len(errs_bad)} 条 + 柱子哥融景绿测 + 0/+2/+4半音共享混音实测 + 不可变文档锁 + inspect_stills 全部 PASS "
            f"(bgm_gap={meas['bgm_below_voice_db']}dB, sfx_gap={meas['sfx_peak_below_voice_db']}dB)。"
        )
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="抖音口播剪辑全局硬门禁自动校验器 v5.0（21 道零冲突死命令 + 真实分轨分贝 + 连续帧防死卡 + EDL消切）")
    ap.add_argument("--manifest", type=Path, help="分镜与组件边界清单 JSON")
    ap.add_argument("--tsx", type=Path, help="主成片 TSX 源码（静态红线扫描与双向真值核验）")
    ap.add_argument("--edl", type=Path, help="edl.json 路径（反算抠像源帧 + Gate 21 剪口消切核验）")
    ap.add_argument("--matting-dir", type=Path, help="抠像 PNG 序列目录")
    ap.add_argument("--stills-dir", type=Path, help="stills-batch 样图目录（调用原生 Swift 像素自查）")
    ap.add_argument("--video", type=Path, help="渲染后的 MP4 路径（Gate 20 上半屏连续帧运动防死卡核验）")
    ap.add_argument("--audio-metrics", type=Path, help="mix_episode_audio.py 输出的 audio_metrics.json")
    ap.add_argument("--audio-tracks", nargs=4, metavar=("VOICE", "BGM", "SFX", "MIX"), type=Path, help="4 条实际音频轨路径，现场用 ffmpeg 实测分贝防造假")
    ap.add_argument("--check-docs", action="store_true", help="检查不可变底层文档宪法回归锁")
    ap.add_argument("--ready-index", type=Path, default=DEFAULT_READY_INDEX, help="remotion_ready_index.json 路径")
    ap.add_argument("--history", type=Path, default=None, help="跨期总账本 EPISODE_USAGE_HISTORY.json 路径")
    ap.add_argument("--check-center", action="store_true", help="对居中舞台开启严格 x=540 水平居中偏移拦截")
    ap.add_argument("--self-test", action="store_true", help="运行内置红绿单测验证 21 道硬门禁拦截能力")
    ap.add_argument("--shots-only", action="store_true", help="只做分镜阶段 Gate 1/15 素材预检，交片仍须运行全部检查")
    args = ap.parse_args()

    if args.shots_only:
        if not args.manifest or any((args.self_test, args.video, args.tsx, args.edl, args.matting_dir,
                                     args.stills_dir, args.audio_tracks, args.audio_metrics,
                                     args.check_docs, args.check_center)):
            ap.error("--shots-only 仅与 --manifest 配合使用，不能代替交片检查")
        try:
            doc = json.loads(args.manifest.read_text(encoding="utf-8"))
            if not isinstance(doc, dict):
                raise ValueError("分镜应为 JSON 对象")
            errors, shot_stats = check_shot_plan(doc, args.manifest.resolve().parent, args.ready_index)
            if not errors:
                for i,shot in enumerate(doc["shots"],1):
                    if not str(shot.get("presenter") or "").strip():
                        errors.append(f"[GATE-1] 第{i}镜未写人物形式与位置（纯展示须附用户依据）")
        except (OSError, ValueError) as exc:
            errors, shot_stats = [f"[GATE-1] 分镜无法读取 {exc}"], {}
        print(json.dumps({"scope": "shots-only", "delivery_approved": False, "ok": not errors, "errors": errors,
                          "stats": shot_stats}, ensure_ascii=False, indent=2))
        return 1 if errors else 0

    if args.edl and not args.manifest:
        ap.error("--edl 需要同时提供 --manifest 核对主画面和剪口")
    if args.self_test:
        return run_self_test()

    all_errors: List[str] = []
    all_warnings: List[str] = []
    stats: Dict[str, Any] = {}
    iron = load_iron_rules()
    has_sfx_events = True

    if args.manifest:
        e, w, stats = check_manifest(
            args.manifest,
            args.edl,
            args.matting_dir,
            ready_index_path=args.ready_index,
            history_path=args.history,
            tsx_path=args.tsx,
        )
        all_errors.extend(e)
        all_warnings.extend(w)
        try:
            has_sfx_events = bool(json.loads(args.manifest.read_text(encoding="utf-8")).get("sfx_events"))
        except Exception:
            pass
    if args.tsx and args.tsx.exists():
        all_errors.extend(check_tsx_source(args.tsx))
    # 对使用本期场景入口的常规命令也检查人物、进度条与字幕，不依赖文字声明。
    if args.manifest and args.tsx and args.tsx.name=="EpisodeMain.tsx":
        try:
            from wufeng import check_tree
            m=json.loads(args.manifest.read_text())
            bar=args.tsx.parent.parent/"components/ChapterProgressBar.tsx"
            required=any(not (s.get("mode")=="off" and s.get("off_quote")) for s in m.get("shots",[]))
            all_errors.extend(check_tree(args.tsx.read_text(),bar.read_text(),m.get("workflow",{}),required))
        except (ValueError,OSError,TypeError) as exc:
            all_errors.append("[GATE-14] 无法实查入口或章节条: "+str(exc))
    if args.stills_dir:
        e, w = check_stills_visual_balance(args.stills_dir, check_center=args.check_center)
        all_errors.extend(e)
        all_warnings.extend(w)
    if args.video:
        max_fz = float(iron.get("visual_and_safety_baseline", {}).get("max_upper_freeze_sec", 1.35))
        e_vid, v_stats = check_video_motion(args.video, max_freeze_sec=max_fz)
        all_errors.extend(e_vid)
        stats["video_motion"] = v_stats
    if args.audio_metrics and args.audio_metrics.exists():
        am = json.loads(args.audio_metrics.read_text(encoding="utf-8"))
        all_errors.extend(check_audio_metrics(am, iron, has_sfx_events=has_sfx_events, enforce_scale_field=True))
        stats["audio_metrics"] = {
            "bgm_below_voice_db": am.get("bgm_below_voice_db"),
            "sfx_peak_below_voice_db": am.get("sfx_peak_below_voice_db"),
            "final_lufs": am.get("final_lufs"),
            "pitch_stepped_events_count": am.get("pitch_stepped_events_count", 0),
        }
    if args.audio_tracks:
        e, meas = check_audio_tracks(args.audio_tracks[0], args.audio_tracks[1], args.audio_tracks[2], args.audio_tracks[3], iron, has_sfx_events=has_sfx_events)
        all_errors.extend(e)
        stats["audio_tracks_measured"] = meas
    if args.check_docs:
        all_errors.extend(check_immutable_docs(args.manifest.resolve().parent if args.manifest else None))

    out = {"scope": "technical-only", "delivery_approved": False, "ok": len(all_errors) == 0, "errors": all_errors, "warnings": all_warnings, "stats": stats}
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0 if out["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
