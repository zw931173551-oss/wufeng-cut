#!/usr/bin/env python3
"""
抖音口播插件级唯一共享混音引擎（v4.2 · 不可变底层宪法 + 0/+2/+4 半音无损升调执行器）
铁律写死（从同目录 immutable_iron_rules.json 读取，禁止任何期工程手搓混音参数绕过）：
1. 人声 100% (-18.5 LUFS, highpass 85Hz + 轻压缩)
2. SFX -50% 硬基线（先乘 0.50 = -6.0206 dB 再叠事件增益，原生支持 semitone 无损半音阶变调，且自动锁死 SFX 峰值必须低于人声峰值 3.0~13.0 dB）
3. BGM -40% 听感基准（柔和侧链闪避 + 实测防压没双校准，锁定 BGM 均值低于人声 8.5~13.5 dB，既有明确音乐又不抢人声）
4. 终混锁定 -18.0 ~ -20.0 LUFS 且 True Peak <= -1.0 dBTP，并生成完整实测 audio_metrics.json。
"""
import argparse
import json
import math
import os
import re
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional

try:
    import pwd
    _REAL_HOME = Path(pwd.getpwuid(os.getuid()).pw_dir)
except Exception:
    _REAL_HOME = Path.home()

for _extra_bin in (str(Path.home() / ".local" / "bin"), str(_REAL_HOME / ".local" / "bin"), "/opt/homebrew/bin", "/usr/local/bin"):
    if _extra_bin not in os.environ.get("PATH", ""):
        os.environ["PATH"] = f"{_extra_bin}:{os.environ.get('PATH', '')}"

SKILL_DIR = Path(__file__).resolve().parent.parent
IRON_RULES_PATH = SKILL_DIR / "immutable_iron_rules.json"


def _default_sfx_base() -> Path:
    bundled = SKILL_DIR / "assets" / "motion-library" / "sfx"
    if bundled.is_dir():
        return bundled
    home_lib = Path.home() / "Documents" / "GitHub" / "wufeng-motion-library" / "sfx"
    return home_lib if home_lib.is_dir() else bundled


def resolve_bgm_file(raw_bgm: Optional[Path]) -> Path:
    bundled_bgm_dir = SKILL_DIR / "assets" / "motion-library" / "bgm"
    local_king = Path.home() / "Desktop" / "剪辑工程" / "01-剪辑素材" / "04-音乐音效" / "The-King-Paperman.m4a"
    if raw_bgm is None or str(raw_bgm).strip() == "":
        for cand in (
            bundled_bgm_dir / "crisp_studio_108bpm.m4a",
            bundled_bgm_dir / "The-King-Paperman.m4a",
            local_king,
            bundled_bgm_dir / "silicon_flow_118bpm.m4a",
        ):
            if cand.is_file():
                return cand
    else:
        p = Path(raw_bgm).expanduser()
        if p.is_file():
            return p
        for c in (
            bundled_bgm_dir / p.name,
            Path.home() / "Desktop" / "剪辑工程" / "01-剪辑素材" / "04-音乐音效" / p.name,
        ):
            if c.is_file():
                return c
    raise FileNotFoundError(f"未找到 BGM 文件: {raw_bgm}")


DEFAULT_SFX_BASE = _default_sfx_base()
FPS_DEFAULT = 30.0


def run_ffmpeg(args: List[str]) -> str:
    proc = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, check=True)
    return proc.stdout


def measure_volumedetect(path: Path, duration_limit: Optional[float] = None) -> Dict[str, float]:
    cmd = ["ffmpeg", "-hide_banner", "-v", "info"]
    if duration_limit is not None:
        cmd += ["-t", f"{duration_limit:.3f}"]
    cmd += ["-i", str(path), "-af", "volumedetect", "-f", "null", "-"]
    out = run_ffmpeg(cmd)
    m_mean = re.search(r"mean_volume:\s*([-\d.]+)\s*dB", out)
    m_max = re.search(r"max_volume:\s*([-\d.]+)\s*dB", out)
    if not m_mean or not m_max:
        raise RuntimeError(f"无法读取 volumedetect 输出: {path}\n{out[-500:]}")
    return {"mean_db": float(m_mean.group(1)), "max_db": float(m_max.group(1))}


def measure_loudnorm(path: Path) -> Dict[str, float]:
    cmd = [
        "ffmpeg", "-hide_banner", "-v", "info",
        "-i", str(path), "-af", "loudnorm=I=-18.5:TP=-1.0:LRA=9:print_format=json", "-f", "null", "-",
    ]
    out = run_ffmpeg(cmd)
    matches = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", out, flags=re.S)
    if not matches:
        raise RuntimeError(f"无法读取 loudnorm 输出: {path}\n{out[-500:]}")
    d = json.loads(matches[-1])
    return {
        "lufs": float(d["input_i"]),
        "tp_dbtp": float(d["input_tp"]),
        "lra": float(d["input_lra"]),
    }


def apply_gain_rewrite(wav_path: Path, gain_db: float) -> None:
    if abs(gain_db) < 0.1:
        return
    tmp_p = wav_path.with_suffix(".tmp_adj.wav")
    run_ffmpeg([
        "ffmpeg", "-hide_banner", "-v", "error", "-y",
        "-i", str(wav_path),
        "-af", f"volume={gain_db:+.3f}dB",
        "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(tmp_p),
    ])
    tmp_p.replace(wav_path)


def resolve_sfx_file(raw_sfx: str, sfx_base: Path) -> Path:
    p = Path(raw_sfx)
    if p.is_absolute() and p.is_file():
        return p
    stripped = raw_sfx[4:] if raw_sfx.startswith("sfx/") else raw_sfx
    for cand in (
        sfx_base / stripped,
        sfx_base / raw_sfx,
        sfx_base.parent / raw_sfx,
        SKILL_DIR / "assets" / "sfx" / stripped,
    ):
        if cand.is_file():
            return cand
    raise FileNotFoundError(f"缺失音效文件: {raw_sfx} (searched under {sfx_base})")


def mix_episode(
    voice_in: Path,
    bgm_in: Path,
    manifest_path: Path,
    out_mix: Path,
    bgm_start: float = 0.0,
    sfx_base: Path = DEFAULT_SFX_BASE,
    tracks_dir: Optional[Path] = None,
    metrics_out: Optional[Path] = None,
) -> Dict[str, Any]:
    rules = json.loads(IRON_RULES_PATH.read_text(encoding="utf-8"))
    ab = rules["audio_baseline"]
    sfx_scale = float(ab["sfx_baseline_scale"])
    sfx_base_db = 20.0 * math.log10(sfx_scale)  # -6.0206 dB
    max_single_gain = float(ab.get("sfx_single_event_max_gain_db", -1.5))

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    fps = float(manifest.get("fps", FPS_DEFAULT))
    total_frames = int(manifest.get("total_frames", 0))
    sfx_events = manifest.get("sfx_events") or manifest.get("tactile_events") or []

    dur_info = json.loads(
        run_ffmpeg(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(voice_in)])
    )
    voice_dur = float(dur_info["format"]["duration"])
    dur = round(total_frames / fps, 3) if total_frames > 0 else round(voice_dur, 3)

    out_mix.parent.mkdir(parents=True, exist_ok=True)
    pitch_stepped_count = 0

    with tempfile.TemporaryDirectory(prefix="wf_shared_mix_") as td:
        tdir = tracks_dir if tracks_dir is not None else Path(td)
        tdir.mkdir(parents=True, exist_ok=True)

        voice_norm = tdir / "voice_norm.wav"
        bgm_raw = tdir / "bgm_raw.wav"
        bgm_ducked = tdir / "bgm_ducked.wav"
        sfx_mix = tdir / "sfx_mix.wav"

        # 1. 人声 100% (-18.5 LUFS 清晰人声底座)
        run_ffmpeg([
            "ffmpeg", "-hide_banner", "-v", "error", "-y",
            "-i", str(voice_in),
            "-af", "highpass=f=85,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120,loudnorm=I=-18.5:TP=-1.5:LRA=7",
            "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(voice_norm),
        ])
        v_stats = measure_volumedetect(voice_norm)

        # 2. SFX -50% 硬基线 + 原生无损半音阶变调 (0 / +2 / +4) + 安全峰值钳位
        if sfx_events:
            sfx_inputs = ["-f", "lavfi", "-t", str(dur), "-i", "anullsrc=r=44100:cl=stereo"]
            filter_lines = ["[0:a]aresample=44100[sbase]"]
            mix_labels = ["[sbase]"]
            for idx, ev in enumerate(sfx_events, start=1):
                sp = resolve_sfx_file(str(ev["sfx"]), sfx_base)
                sfx_inputs.extend(["-i", str(sp)])
                delay_ms = int(round((float(ev["frame"]) / fps) * 1000.0))
                raw_ev_db = min(float(ev.get("gain_db", -5.0)), max_single_gain)
                applied_db = sfx_base_db + raw_ev_db
                semitone = float(ev.get("semitone", ev.get("pitch_semitones", 0.0)) or 0.0)
                if abs(semitone) > 0.01:
                    pitch_stepped_count += 1
                    ratio = 2.0 ** (semitone / 12.0)
                    pitch_chain = f"aresample=44100,asetrate=44100*{ratio:.5f},aresample=44100"
                else:
                    pitch_chain = "aresample=44100"
                lbl = f"[sx{idx}]"
                filter_lines.append(
                    f"[{idx}:a]{pitch_chain},aformat=sample_fmts=fltp:channel_layouts=stereo,volume={applied_db:+.3f}dB,adelay={delay_ms}|{delay_ms}{lbl}"
                )
                mix_labels.append(lbl)
            fc_sfx = ";\n".join(filter_lines) + f";\n{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0[sfxout]"
            run_ffmpeg([
                "ffmpeg", "-hide_banner", "-v", "error", "-y", *sfx_inputs,
                "-filter_complex", fc_sfx, "-map", "[sfxout]",
                "-t", str(dur), "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(sfx_mix),
            ])
            s_stats = measure_volumedetect(sfx_mix)
            # 峰值硬钳位：确保 voice_max - sfx_max 稳落 [4.0, 11.5] dB（安全容差于 [3.0, 13.0] 内）
            gap_peak = v_stats["max_db"] - s_stats["max_db"]
            if gap_peak < float(ab["sfx_peak_below_voice_min_db"]) + 1.0:
                delta = (v_stats["max_db"] - 4.5) - s_stats["max_db"]
                apply_gain_rewrite(sfx_mix, delta)
                s_stats = measure_volumedetect(sfx_mix)
            elif gap_peak > float(ab["sfx_peak_below_voice_max_db"]) - 1.5 and s_stats["max_db"] > -80.0:
                delta = (v_stats["max_db"] - 8.0) - s_stats["max_db"]
                apply_gain_rewrite(sfx_mix, delta)
                s_stats = measure_volumedetect(sfx_mix)
        else:
            run_ffmpeg([
                "ffmpeg", "-hide_banner", "-v", "error", "-y",
                "-f", "lavfi", "-t", str(dur), "-i", "anullsrc=r=44100:cl=stereo",
                "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(sfx_mix),
            ])
            s_stats = {"mean_db": -91.0, "max_db": -91.0}

        # 3. BGM -40% 听感基准 + 柔和侧链闪避 + 实测防压没双校准
        src_bgm_stats = measure_volumedetect(bgm_in, duration_limit=min(30.0, dur))
        init_bgm_gain = (v_stats["mean_db"] - 8.0) - src_bgm_stats["mean_db"]
        fade_out_st = max(0.0, dur - 0.55)
        run_ffmpeg([
            "ffmpeg", "-hide_banner", "-v", "error", "-y",
            "-stream_loop", "-1", "-ss", f"{bgm_start:.2f}", "-i", str(bgm_in), "-t", str(dur),
            "-af", f"volume={init_bgm_gain:+.3f}dB,afade=t=in:st=0:d=0.22,afade=t=out:st={fade_out_st:.3f}:d=0.55",
            "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(bgm_raw),
        ])
        run_ffmpeg([
            "ffmpeg", "-hide_banner", "-v", "error", "-y",
            "-i", str(bgm_raw), "-i", str(voice_norm),
            "-filter_complex", "[0:a][1:a]sidechaincompress=threshold=0.025:ratio=2.5:attack=25:release=260:makeup=1[bgd]",
            "-map", "[bgd]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(bgm_ducked),
        ])
        b_stats = measure_volumedetect(bgm_ducked)
        gap_bgm = v_stats["mean_db"] - b_stats["mean_db"]
        min_bgm_gap = float(ab["bgm_below_voice_min_db"])
        max_bgm_gap = float(ab["bgm_below_voice_max_db"])
        if gap_bgm < min_bgm_gap + 0.8 or gap_bgm > max_bgm_gap - 0.8:
            target_bgm_mean = v_stats["mean_db"] - 10.8
            apply_gain_rewrite(bgm_ducked, target_bgm_mean - b_stats["mean_db"])
            b_stats = measure_volumedetect(bgm_ducked)

        # 4. 终混与响度锁定 (-18.5 LUFS, TP <= -1.5 dBTP)
        pre_mix = Path(td) / "pre_mix.wav"
        run_ffmpeg([
            "ffmpeg", "-hide_banner", "-v", "error", "-y",
            "-i", str(voice_norm), "-i", str(bgm_ducked), "-i", str(sfx_mix),
            "-filter_complex", "[0:a][1:a][2:a]amix=inputs=3:duration=first:normalize=0[m]",
            "-map", "[m]", "-t", str(dur), "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(pre_mix),
        ])
        pre_loud = measure_loudnorm(pre_mix)
        trim_db = -18.5 - pre_loud["lufs"]
        run_ffmpeg([
            "ffmpeg", "-hide_banner", "-v", "error", "-y",
            "-i", str(pre_mix),
            "-af", f"volume={trim_db:+.3f}dB,alimiter=limit=0.84:attack=2:release=40:level=false",
            "-t", str(dur), "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(out_mix),
        ])

        final_loud = measure_loudnorm(out_mix)
        metrics = {
            "engine": "scripts/mix_episode_audio.py",
            "iron_rules_version": rules.get("version", "4.2.0"),
            "duration_sec": dur,
            "voice_pct": ab["voice_pct"],
            "bgm_reduction_pct": ab["bgm_reduction_pct"],
            "sfx_baseline_scale": sfx_scale,
            "sfx_events_count": len(sfx_events),
            "pitch_stepped_events_count": pitch_stepped_count,
            "tracks": {
                "voice_norm": str(voice_norm),
                "bgm_ducked": str(bgm_ducked),
                "sfx_mix": str(sfx_mix),
                "final_mix": str(out_mix),
            },
            "voice_mean_db": v_stats["mean_db"],
            "voice_max_db": v_stats["max_db"],
            "bgm_mean_db": b_stats["mean_db"],
            "bgm_max_db": b_stats["max_db"],
            "sfx_mean_db": s_stats["mean_db"],
            "sfx_max_db": s_stats["max_db"],
            "sfx_peak_below_voice_db": round(v_stats["max_db"] - s_stats["max_db"], 2),
            "bgm_below_voice_db": round(v_stats["mean_db"] - b_stats["mean_db"], 2),
            "final_lufs": final_loud["lufs"],
            "final_tp_dbtp": final_loud["tp_dbtp"],
            "final_lra": final_loud["lra"],
        }

        if metrics_out:
            metrics_out.parent.mkdir(parents=True, exist_ok=True)
            metrics_out.write_text(json.dumps(metrics, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return metrics


def main() -> int:
    ap = argparse.ArgumentParser(description="抖音口播共享混音引擎 v4.2（人声100%/BGM-40%/SFX-50% + 无损半音升调）")
    ap.add_argument("--voice", type=Path, required=True, help="纯人声 WAV")
    ap.add_argument("--bgm", type=Path, default=None, help="BGM 音频路径（默认使用内置 crisp_studio_108bpm.m4a）")
    ap.add_argument("--manifest", type=Path, required=True, help="分镜清单 JSON（读取 fps/total_frames/sfx_events）")
    ap.add_argument("--out", type=Path, required=True, help="输出终混 WAV 路径")
    ap.add_argument("--bgm-start", type=float, default=0.0, help="BGM 起始截取秒数")
    ap.add_argument("--sfx-base", type=Path, default=DEFAULT_SFX_BASE, help="音效库根目录")
    ap.add_argument("--tracks-dir", type=Path, default=None, help="保留 4 轨中间 WAV 的目录（供 verify_hard_gates --audio-tracks 实测）")
    ap.add_argument("--metrics-out", type=Path, default=None, help="输出 audio_metrics.json 路径")
    args = ap.parse_args()

    metrics = mix_episode(
        voice_in=args.voice,
        bgm_in=resolve_bgm_file(args.bgm),
        manifest_path=args.manifest,
        out_mix=args.out,
        bgm_start=args.bgm_start,
        sfx_base=args.sfx_base,
        tracks_dir=args.tracks_dir,
        metrics_out=args.metrics_out,
    )
    print(json.dumps({"ok": True, "metrics": metrics}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
