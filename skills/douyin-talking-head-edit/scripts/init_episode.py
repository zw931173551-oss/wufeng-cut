#!/usr/bin/env python3
"""
通用 AGY 一键新建口播剪辑工程脚手架（v5.0 · 零硬编码路径、自包含索引中的真 TSX 组件与 30fps 抠像器）
功能：
1. 在任意目录创建标准剪辑工程（raw/, assets/matting/, audio/tracks/, qa/stills/, output/, remotion/, scripts/）；
2. 将本 Skill 内置的 Remotion 4.0 模板（含 x=540 全宽对称 ChapterProgressBar / CleanCaptions / 柱子哥融景 TzSpatialStage）与索引中的真 TSX 组件（含自进化 absorbed-custom/）一键部署至 remotion/src/lib/；
3. 自动为当前 Mac 芯片编译 Apple Vision 30fps 真人抠像工具 fill_matting_30fps（跨平台优雅回退）；
4. 若传入 --video <原视频.mov/.mp4>，自动探测时长/帧率，导出 16kHz 单声道 ASR 校轴音频 audio/voice_16k.wav、44.1kHz 立体声混音母带 audio/voice.wav、3:4 恒定 30fps 底片 remotion/public/talking_head.mp4（含前 6 帧 0.20s 封面占位对齐）与初始 edl.json；
5. 自动复用本机已有 node_modules 缓存或按 --install-deps 自动执行 npm install。
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Optional

SCRIPT_DIR = Path(__file__).resolve().parent
SKILL_DIR = SCRIPT_DIR.parent
TEMPLATE_DIR = SKILL_DIR / "assets" / "remotion-template"
BUNDLED_MOTION_LIB = SKILL_DIR / "assets" / "motion-library"


def resolve_motion_lib() -> Path:
    env_p = os.environ.get("WUFENG_MOTION_LIB")
    if env_p and Path(env_p).is_dir():
        return Path(env_p)
    if (BUNDLED_MOTION_LIB / "components").is_dir():
        return BUNDLED_MOTION_LIB
    home_lib = Path.home() / "Documents" / "GitHub" / "wufeng-motion-library"
    if (home_lib / "components").is_dir():
        return home_lib
    raise FileNotFoundError(f"未找到内置或本地动效组件库: {BUNDLED_MOTION_LIB}")


def find_cached_node_modules(project_dir: Path) -> Optional[Path]:
    """扫描相邻已安装工程复用 node_modules，实现离线秒级初始化；无缓存则由 npm install 安装。"""
    candidates = [
        project_dir.parent,
        Path.home() / "Desktop" / "剪辑工程" / "02-粗剪素材",
        Path.home() / "Desktop" / "剪辑工程" / "03-成片素材",
    ]
    for base in candidates:
        if not base.is_dir():
            continue
        for sub in sorted(base.iterdir(), reverse=True):
            nm = sub / "remotion" / "node_modules"
            if (nm / "remotion").is_dir() and (nm / "@remotion" / "bundler").is_dir():
                return nm
    return None


def probe_video_duration(video_path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(video_path)
    ], text=True)
    return float(json.loads(out)["format"]["duration"])


def scaffold_episode(
    project_dir: Path,
    video_path: Optional[Path] = None,
    install_deps: bool = True,
) -> dict:
    project_dir = project_dir.resolve()
    active = ("remotion/src", "raw", "edl.json", "audio/voice.wav", "storyboard_manifest.json")
    if any((project_dir / name).exists() for name in active):
        raise FileExistsError("已有剪辑工程或素材。续剪请直接沿用，禁止用初始化覆盖原素材、分镜或已改组件。")
    motion_lib = resolve_motion_lib()

    for sub in ("raw", "assets/matting", "audio/tracks", "qa/stills", "output", "scripts", "remotion"):
        (project_dir / sub).mkdir(parents=True, exist_ok=True)

    # 1. 部署 Remotion 4.0 标准工程模板
    rem_dir = project_dir / "remotion"
    for item in TEMPLATE_DIR.iterdir():
        dst = rem_dir / item.name
        if item.is_dir():
            shutil.copytree(item, dst, dirs_exist_ok=True)
        else:
            if not dst.exists():
                shutil.copy2(item, dst)

    # 本地实拍原件与可上屏的脱敏副本分开，避免打包未经处理的原图。
    (project_dir / "raw" / "broll").mkdir(exist_ok=True)
    (rem_dir / "public" / "broll").mkdir(parents=True, exist_ok=True)

    # 2. 部署索引中的纯代码真 TSX 组件（含 absorbed-custom 自进化目录）至 remotion/src/lib/
    lib_dst = rem_dir / "src" / "lib"
    lib_dst.mkdir(parents=True, exist_ok=True)
    copied_families = []
    for fam_dir in sorted((motion_lib / "components").iterdir()):
        if fam_dir.is_dir():
            shutil.copytree(fam_dir, lib_dst / fam_dir.name, dirs_exist_ok=True)
            copied_families.append(fam_dir.name)

    # Overlay Studio 原文件按上游目录层级引用 stage。
    stage = motion_lib / "components" / "stage.ts"
    if stage.is_file():
        shutil.copy2(stage, lib_dst / "stage.ts")

    # 3. 建立 remotion/public/matting -> ../../assets/matting 软链接
    (rem_dir / "public" / "captures").mkdir(parents=True, exist_ok=True)
    mat_link = rem_dir / "public" / "matting"
    if not mat_link.exists() and not mat_link.is_symlink():
        mat_link.symlink_to(Path("../../assets/matting"))

    # 4. 部署并按本机芯片编译 30fps Apple Vision 真人抠像工具
    mat_swift_src = SCRIPT_DIR / "fill_matting_30fps.swift"
    mat_swift_dst = project_dir / "scripts" / "fill_matting_30fps.swift"
    mat_bin_dst = project_dir / "scripts" / "fill_matting_30fps"
    if mat_swift_src.is_file():
        shutil.copy2(mat_swift_src, mat_swift_dst)
        if platform.system() == "Darwin" and shutil.which("swiftc") and not mat_bin_dst.exists():
            subprocess.run(["swiftc", "-O", str(mat_swift_dst), "-o", str(mat_bin_dst)], check=False)

    # 5. 安装或秒级软链 Remotion 依赖
    nm_dst = rem_dir / "node_modules"
    deps_mode = "existing"
    if not (nm_dst / "remotion").is_dir():
        cached_nm = find_cached_node_modules(project_dir)
        if cached_nm is not None:
            if nm_dst.exists() or nm_dst.is_symlink():
                nm_dst.unlink()
            nm_dst.symlink_to(cached_nm)
            deps_mode = f"linked_cache:{cached_nm}"
        elif install_deps and shutil.which("npm"):
            subprocess.run(["npm", "install", "--no-audit", "--no-fund"], cwd=str(rem_dir), check=True)
            deps_mode = "npm_installed"
        else:
            deps_mode = "pending_npm_install"

    # 6. 若提供原视频，自动转码对齐前 6 帧封面位 + 提取 16kHz/44.1kHz 音频与初始 edl.json
    media_info = {}
    if video_path is not None:
        video_path = video_path.resolve()
        if not video_path.is_file():
            raise FileNotFoundError(f"输入视频不存在: {video_path}")
        raw_copy = project_dir / "raw" / f"source{video_path.suffix.lower() or '.mp4'}"
        if not raw_copy.exists():
            shutil.copy2(video_path, raw_copy)

        src_dur = probe_video_duration(raw_copy)
        src_frames = max(1, int(round(src_dur * 30)))
        out_frames = src_frames + 6  # Frame 0..5 为 0.20s 原生封面位，Frame 6 进入正文

        subprocess.run([
            "ffmpeg", "-hide_banner", "-v", "error", "-y", "-i", str(raw_copy),
            "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(project_dir / "audio" / "voice_16k.wav")
        ], check=True)
        subprocess.run([
            "ffmpeg", "-hide_banner", "-v", "error", "-y", "-i", str(raw_copy),
            "-af", "adelay=200|200",
            "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(project_dir / "audio" / "voice.wav")
        ], check=True)

        cfr_out = rem_dir / "public" / "talking_head.mp4"
        subprocess.run([
            "ffmpeg", "-hide_banner", "-v", "error", "-y", "-i", str(raw_copy),
            "-vf", "scale=1080:1440:force_original_aspect_ratio=increase,crop=1080:1440,fps=30,tpad=start_duration=0.20:start_mode=clone",
            "-an", "-c:v", "h264_videotoolbox" if platform.system() == "Darwin" else "libx264",
            "-b:v", "12M", "-pix_fmt", "yuv420p", str(cfr_out)
        ], check=True)

        cover_jpg = rem_dir / "public" / "cover_selected.jpg"
        if not cover_jpg.exists():
            subprocess.run([
                "ffmpeg", "-hide_banner", "-v", "error", "-y", "-ss", "0.5", "-i", str(raw_copy),
                "-vf", "scale=1080:1440:force_original_aspect_ratio=increase,crop=1080:1440",
                "-frames:v", "1", "-q:v", "2", str(cover_jpg)
            ], check=True)

        edl_doc = {
            "fps": 30,
            "cover_frames": 6,
            "total_src_frames": src_frames,
            "total_out_frames": out_frames,
            "duration_s": round(out_frames / 30.0, 3),
            "chapters": [
                {"id": "ch0", "title": "开篇", "f0": 6, "f1": out_frames}
            ],
            "segments": [
                {"srcStart": 0, "srcEnd": src_frames, "outStart": 6, "outEnd": out_frames, "len": src_frames}
            ],
        }
        (project_dir / "edl.json").write_text(json.dumps(edl_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        media_info = {"src_duration_s": round(src_dur, 3), "total_out_frames": out_frames}

    default_bgm_path = motion_lib / "bgm" / "crisp_studio_108bpm.m4a"
    if not default_bgm_path.is_file():
        for cand_name in ("silicon_flow_118bpm.m4a", "neon_pulse_128bpm.m4a"):
            if (motion_lib / "bgm" / cand_name).is_file():
                default_bgm_path = motion_lib / "bgm" / cand_name
                break

    return {
        "ok": True,
        "project_dir": str(project_dir),
        "skill_dir": str(SKILL_DIR),
        "motion_lib": str(motion_lib),
        "copied_families": copied_families,
        "storyboard": {"roles": ["A-roll", "B-roll", "motion"],
                       "originals": "raw/broll", "screen_ready": "remotion/public/broll",
                       "guide": str(SKILL_DIR / "references" / "editing-example.md")},
        "deps_mode": deps_mode,
        "default_bgm": str(default_bgm_path),
        "media": media_info,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="通用 AGY 一键新建 Remotion 4.0 口播剪辑工程脚手架 (v5.0)")
    ap.add_argument("--project-dir", type=Path, required=True, help="新建或初始化的剪辑工程目录")
    ap.add_argument("--video", type=Path, default=None, help="可选：原始口播视频路径 (.mov/.mp4)")
    ap.add_argument("--no-install-deps", action="store_true", help="跳过自动 npm install（仅拷贝骨架与组件库）")
    args = ap.parse_args()

    res = scaffold_episode(
        project_dir=args.project_dir,
        video_path=args.video,
        install_deps=not args.no_install_deps,
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
