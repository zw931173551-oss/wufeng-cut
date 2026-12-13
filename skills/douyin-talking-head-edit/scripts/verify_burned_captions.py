#!/usr/bin/env python3
"""v3.3 通用成片烧录字幕 OCR 核验脚本（Gate 15 复用入口）。

用法:
  python3 verify_burned_captions.py --video <final.mp4> --checks-json <checks.json> [--out <report.json>]

checks.json 格式示例:
[
  {"t_sec": 129.60, "expected": "深度"},
  {"t_sec": 144.60, "expected": "90%"},
  {"t_sec": 146.20, "expected": ""}
]
expected 为空字符串表示该停顿点底栏必须干净清屏（OCR 须为空）。
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
OCR_SWIFT = SCRIPTS_DIR / "ocr_caption_strip.swift"
DEFAULT_BIN = Path(os.environ.get("TMPDIR", "/tmp")) / "wufeng_ocr_caption_strip_bin"


def ensure_ocr_bin(bin_path: Path) -> Path:
    need_build = not bin_path.exists()
    if not need_build and OCR_SWIFT.stat().st_mtime > bin_path.stat().st_mtime:
        need_build = True
    if need_build:
        subprocess.run(["swiftc", "-O", str(OCR_SWIFT), "-o", str(bin_path)], check=True)
    return bin_path


def grab_jpg_exact(video: Path, t_sec: float, out_path: Path) -> None:
    pre = max(0.0, t_sec - 1.5)
    fine = t_sec - pre
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{pre:.3f}", "-i", str(video),
            "-ss", f"{fine:.3f}", "-frames:v", "1", "-q:v", "2", str(out_path),
        ],
        check=True,
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Verify burned-in bottom captions on rendered MP4 via Apple Vision OCR.")
    parser.add_argument("--video", required=True, help="Path to rendered MP4 file")
    parser.add_argument("--checks-json", required=True, help="Path to JSON list of {t_sec, expected}")
    parser.add_argument("--out", default="", help="Optional path to write JSON report")
    args = parser.parse_args()

    video = Path(args.video)
    checks_path = Path(args.checks_json)
    if not video.exists():
        print(json.dumps({"ok": False, "error": f"Video not found: {video}"}, ensure_ascii=False))
        sys.exit(2)
    if not checks_path.exists():
        print(json.dumps({"ok": False, "error": f"Checks JSON not found: {checks_path}"}, ensure_ascii=False))
        sys.exit(2)

    checks = json.loads(checks_path.read_text(encoding="utf-8"))
    ocr_bin = ensure_ocr_bin(DEFAULT_BIN)

    tmp_dir = Path(tempfile.mkdtemp(prefix="burned_ocr_"))
    try:
        img_paths: list[str] = []
        fnames: list[str] = []
        for idx, item in enumerate(checks):
            t_sec = float(item["t_sec"])
            fname = f"s_{idx:03d}_{t_sec:.3f}.jpg"
            out_jpg = tmp_dir / fname
            grab_jpg_exact(video, t_sec, out_jpg)
            img_paths.append(str(out_jpg))
            fnames.append(fname)

        ocr_raw = subprocess.check_output([str(ocr_bin)] + img_paths, text=True)
        ocr_map = json.loads(ocr_raw)

        results = []
        failed = []
        for idx, item in enumerate(checks):
            t_sec = float(item["t_sec"])
            expected = str(item.get("expected", ""))
            actual = ocr_map.get(fnames[idx], "").strip()
            if expected == "":
                matched = actual == ""
            else:
                matched = expected.replace(" ", "") in actual.replace(" ", "")
            row = {
                "t_sec": t_sec,
                "expected": expected if expected else "<EMPTY_PAUSE>",
                "burned_ocr": actual,
                "matched": matched,
            }
            results.append(row)
            if not matched:
                failed.append(row)

        report = {
            "ok": len(failed) == 0,
            "video": str(video),
            "total": len(results),
            "passed": len(results) - len(failed),
            "failed": len(failed),
            "results": results,
        }
        out_txt = json.dumps(report, ensure_ascii=False, indent=2)
        if args.out:
            Path(args.out).write_text(out_txt, encoding="utf-8")
        print(out_txt)
        if failed:
            sys.exit(1)
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
