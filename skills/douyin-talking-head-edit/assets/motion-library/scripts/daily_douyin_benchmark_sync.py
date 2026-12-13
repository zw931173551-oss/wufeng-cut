#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
每日纯抖音对标账号自动抓取巡检 + 待拆解入库联动脚本（通用 AGY 自包含零硬编码版）
核心能力：
1. 每日定时（默认 21:30）巡检 daily_douyin_creators.json 中配置的对标账号最新公开作品（纯抖音平台，0 外网，严禁绕过登录墙或验证码）；
2. 同时自动扫描本地投喂箱 `<MOTION_LIB>/_待入库对标/` 中的新分享链接（.txt/.url）或新下载视频（.mp4/.mov），自动调用 `ref_fetch_and_analyze.py` 完成镜头切点、<=3s 快节奏占比与 4×4 联系表拆解；
3. 支持 `--install-timer` 一键注册 macOS launchd 每日定时任务（直接指向 `~/.gemini/config/plugins/...` 非 Documents 目录，彻底根治 macOS TCC `Operation not permitted` 权限拦截）。
"""
from __future__ import annotations

import argparse
import datetime
import json
import platform
import plistlib
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List

SCRIPT_DIR = Path(__file__).resolve().parent
LIB_DIR = SCRIPT_DIR.parent
SKILL_DIR = LIB_DIR.parent.parent
REF_ANALYZER = SKILL_DIR / "scripts" / "ref_fetch_and_analyze.py"

CFG_PATH = SCRIPT_DIR / "daily_douyin_creators.json"
INBOX_DIR = LIB_DIR / "_待入库对标"
REPORTS_DIR = LIB_DIR / "sync-reports"
STATE_PATH = REPORTS_DIR / "daily-douyin-state.json"
LATEST_JSON = REPORTS_DIR / "daily-douyin-latest.json"
LATEST_MD = REPORTS_DIR / "daily-douyin-latest.md"
LAUNCHD_LABEL = "com.douyin-talking-head-edit.daily-benchmark"


def load_json(path: Path, default: Any) -> Any:
    if path.is_file():
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            return default
    return default


def resolve_profile_from_sample(sample_url: str) -> str:
    """尝试通过公开重定向解析单条分享短链的主页地址，绝不绕过验证码。"""
    if not sample_url or "douyin.com" not in sample_url:
        return ""
    try:
        r = subprocess.run(
            ["curl", "-fsSLI", "--max-time", "12", "-A", "Mozilla/5.0", sample_url],
            capture_output=True,
            text=True,
        )
        m = re.findall(r"(?i)^location:\s*(\S+)", r.stdout, re.M)
        for loc in reversed(m):
            if "douyin.com/user/" in loc:
                return loc.split("?")[0]
    except Exception:
        pass
    return ""


def fetch_douyin_public_items(profile_url: str) -> Dict[str, Any]:
    """仅调用标准公开元数据读取（yt-dlp --flat-playlist），严禁绕过任何验证码或登录墙。"""
    if not profile_url or "douyin.com" not in profile_url:
        return {
            "ok": False,
            "status": "needs_profile_url",
            "note": "尚未填入该博主抖音主页链接（可填入 daily_douyin_creators.json 或将单条视频放进 _待入库对标/）",
            "items": [],
        }
    if not shutil.which("yt-dlp"):
        return {
            "ok": False,
            "status": "yt_dlp_missing",
            "note": "本机未安装 yt-dlp（可通过 brew install yt-dlp 安装，或直接用 _待入库对标/ 拆解单条链接/视频）",
            "items": [],
        }
    try:
        res = subprocess.run(
            ["yt-dlp", "--flat-playlist", "--dump-single-json", "--playlist-end", "6", profile_url],
            capture_output=True,
            text=True,
            timeout=25,
        )
        err_l = (res.stderr or "").lower()
        if res.returncode != 0 or not res.stdout.strip():
            if any(k in err_l for k in ("captcha", "verify", "cookie", "fresh cookies", "login", "unsupported url")):
                return {
                    "ok": False,
                    "status": "needs_manual_drop_or_login",
                    "note": "抖音网页端当前要求登录/验证态（严禁绕过反爬；看到好视频直接丢链接或MP4进 _待入库对标/ 自动拆解）",
                    "items": [],
                }
            return {
                "ok": False,
                "status": "fetch_unavailable",
                "note": (res.stderr or "抖音公开列表暂不可读").strip()[:160],
                "items": [],
            }
        data = json.loads(res.stdout)
        entries = data.get("entries") or []
        items = []
        for e in entries:
            vid = str(e.get("id") or "").strip()
            if not vid:
                continue
            items.append({
                "id": vid,
                "title": (e.get("title") or "").strip()[:80],
                "url": e.get("url") or f"https://www.douyin.com/video/{vid}",
                "upload_date": e.get("upload_date") or "",
            })
        return {"ok": True, "status": "ok", "note": f"读取到最近 {len(items)} 条抖音作品", "items": items}
    except subprocess.TimeoutExpired:
        return {"ok": False, "status": "timeout", "note": "抖音接口读取超时（25s）", "items": []}
    except Exception as ex:
        return {"ok": False, "status": "error", "note": str(ex)[:160], "items": []}


def scan_and_analyze_inbox(known_inbox: List[str], dry_run: bool = False) -> List[Dict[str, Any]]:
    """自动扫描 _待入库对标/ 中的新视频 (.mp4/.mov) 或分享口令 (.txt)，自动拆解节奏与关键帧供提炼 TSX。"""
    INBOX_DIR.mkdir(parents=True, exist_ok=True)
    analyzed: List[Dict[str, Any]] = []
    if not REF_ANALYZER.is_file():
        return analyzed

    candidates = sorted(
        p for p in INBOX_DIR.rglob("*")
        if p.is_file()
        and not p.name.startswith(".")
        and "frames" not in p.parts
        and p.suffix.lower() in (".mp4", ".mov", ".txt")
        and p.name not in ("拆解报告.md",)
    )
    for item in candidates:
        rel_key = item.relative_to(INBOX_DIR).as_posix()
        if rel_key in known_inbox:
            continue
        out_dir = INBOX_DIR / f"_analysis_{item.stem}"
        if dry_run:
            analyzed.append({"source": rel_key, "status": "dry_run_queued", "analysis_dir": str(out_dir)})
            continue
        cmd = [sys.executable, str(REF_ANALYZER), "--out", str(out_dir), "--json"]
        if item.suffix.lower() == ".txt":
            share_txt = item.read_text(encoding="utf-8", errors="ignore").strip()
            if not share_txt:
                continue
            cmd.extend(["--url", share_txt])
        else:
            cmd.extend(["--file", str(item)])
        res = subprocess.run(cmd, capture_output=True, text=True)
        ok = res.returncode == 0 and (out_dir / "analysis.json").is_file()
        pacing = {}
        if ok:
            try:
                pacing = json.loads((out_dir / "analysis.json").read_text(encoding="utf-8")).get("pacing", {})
            except Exception:
                pass
            known_inbox.append(rel_key)
        analyzed.append({
            "source": rel_key,
            "ok": ok,
            "analysis_dir": str(out_dir),
            "pacing": pacing,
            "next_step": f"觉得好的动效提炼成无真人 TSX 后运行: python3 {SCRIPT_DIR / 'absorb_benchmark_effect.py'} --register-tsx <NewComp.tsx> --title '<动效名>' --burn-temp '{out_dir}'",
        })
    return analyzed


def install_launchd_timer(hour: int = 21, minute: int = 30) -> Dict[str, Any]:
    """在 macOS 注册每日定时巡检任务（自动优先指向 ~/.gemini/config/plugins/... 避开 ~/Documents TCC 权限拦截）。"""
    if platform.system() != "Darwin":
        return {"ok": False, "error": "launchd 仅适用于 macOS，Linux/Windows 请使用 crontab 或任务计划程序"}
    plugin_script = (
        Path.home()
        / ".gemini"
        / "config"
        / "plugins"
        / "douyin-talking-head-edit"
        / "skills"
        / "douyin-talking-head-edit"
        / "assets"
        / "motion-library"
        / "scripts"
        / "daily_douyin_benchmark_sync.py"
    )
    target_script = plugin_script if plugin_script.is_file() else Path(__file__).resolve()
    py_bin = shutil.which("python3") or sys.executable
    plist_dir = Path.home() / "Library" / "LaunchAgents"
    plist_dir.mkdir(parents=True, exist_ok=True)
    plist_path = plist_dir / f"{LAUNCHD_LABEL}.plist"
    log_dir = target_script.parent.parent / "sync-reports"
    log_dir.mkdir(parents=True, exist_ok=True)

    payload = {
        "Label": LAUNCHD_LABEL,
        "ProgramArguments": [str(py_bin), str(target_script)],
        "StartCalendarInterval": {"Hour": int(hour), "Minute": int(minute)},
        "StandardOutPath": str(log_dir / "daily-douyin-launchd.log"),
        "StandardErrorPath": str(log_dir / "daily-douyin-launchd.log"),
        "EnvironmentVariables": {
            "PATH": "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin",
        },
        "RunAtLoad": False,
    }
    plist_path.write_bytes(plistlib.dumps(payload))
    subprocess.run(["launchctl", "unload", str(plist_path)], capture_output=True)
    load_res = subprocess.run(["launchctl", "load", str(plist_path)], capture_output=True, text=True)
    return {
        "ok": load_res.returncode == 0,
        "plist": str(plist_path),
        "target_script": str(target_script),
        "schedule": f"daily {hour:02d}:{minute:02d}",
        "tcc_safe": "/Documents/" not in str(target_script),
    }


def uninstall_launchd_timer() -> Dict[str, Any]:
    plist_path = Path.home() / "Library" / "LaunchAgents" / f"{LAUNCHD_LABEL}.plist"
    if plist_path.is_file():
        subprocess.run(["launchctl", "unload", str(plist_path)], capture_output=True)
        plist_path.unlink(missing_ok=True)
    return {"ok": True, "removed": str(plist_path)}


def main() -> int:
    ap = argparse.ArgumentParser(description="每日对标抖音账号自动抓取巡检与待拆解动效扫描器")
    ap.add_argument("--dry-run", action="store_true", help="仅做本地配置与投喂箱自检，不发起网络请求")
    ap.add_argument("--install-timer", action="store_true", help="一键注册 macOS 每日 21:30 自动巡检定时任务（无 Documents TCC 报错）")
    ap.add_argument("--uninstall-timer", action="store_true", help="卸载 macOS 每日自动巡检定时任务")
    ap.add_argument("--hour", type=int, default=21, help="定时巡检小时（默认 21）")
    ap.add_argument("--minute", type=int, default=30, help="定时巡检分钟（默认 30）")
    args = ap.parse_args()

    if args.install_timer:
        print(json.dumps(install_launchd_timer(args.hour, args.minute), ensure_ascii=False, indent=2))
        return 0
    if args.uninstall_timer:
        print(json.dumps(uninstall_launchd_timer(), ensure_ascii=False, indent=2))
        return 0

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    INBOX_DIR.mkdir(parents=True, exist_ok=True)
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    today = datetime.datetime.now().strftime("%Y-%m-%d")

    cfg = load_json(CFG_PATH, {"creators": []})
    state = load_json(STATE_PATH, {"known_ids": {}, "known_inbox": []})
    known_ids: Dict[str, List[str]] = state.get("known_ids", {})
    known_inbox: List[str] = state.get("known_inbox", [])

    results = []
    total_new = 0
    needs_attention = []

    for c in cfg.get("creators", []):
        name = c["name"]
        cid = c["id"]
        purl = (c.get("douyin_profile_url") or "").strip()
        if args.dry_run:
            r = {"ok": True, "status": "dry_run", "note": "本地离线自检通过", "items": []}
        else:
            if not purl and c.get("sample_url"):
                purl = resolve_profile_from_sample(c["sample_url"])
            r = fetch_douyin_public_items(purl)

        prev = set(known_ids.get(cid, []))
        new_items = []
        if r["ok"]:
            for it in r["items"]:
                if it["id"] not in prev:
                    new_items.append(it)
                    # 自动对公开新作品调用 ref_fetch_and_analyze 拆解镜头与动效节奏
                    if not args.dry_run and REF_ANALYZER.is_file() and it.get("url"):
                        out_sub = INBOX_DIR / f"_auto_{cid}_{it['id']}"
                        subprocess.run(
                            [sys.executable, str(REF_ANALYZER), "--url", it["url"], "--out", str(out_sub), "--json"],
                            capture_output=True,
                            text=True,
                        )
            known_ids[cid] = list(dict.fromkeys([it["id"] for it in r["items"]] + list(prev)))[:60]
            total_new += len(new_items)
        else:
            needs_attention.append(f"{name}（{r['status']}）")

        results.append({
            "id": cid,
            "name": name,
            "profile_url": purl,
            "ok": r["ok"],
            "status": r["status"],
            "note": r["note"],
            "new_count": len(new_items),
            "new_items": new_items,
        })

    inbox_analyzed = scan_and_analyze_inbox(known_inbox, dry_run=args.dry_run)

    if not args.dry_run:
        state["known_ids"] = known_ids
        state["known_inbox"] = known_inbox[-200:]
        state["last_checked_at"] = now_str
        STATE_PATH.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")

    summary_line = (
        f"今日（{today}）抖音对标巡检发现 {total_new} 条新作品，本地投喂箱自动拆解 {len(inbox_analyzed)} 条。"
        if (total_new > 0 or inbox_analyzed)
        else f"今日（{today}）对标博主暂无新公开更新（可将看中的新视频或分享口令放入 _待入库对标/ 自动拆解吸收）。"
    )
    if needs_attention:
        summary_line += f" 提示：{'、'.join(needs_attention)}。"

    report_obj = {
        "checked_at": now_str,
        "date": today,
        "platform": "douyin_only",
        "dry_run": args.dry_run,
        "total_new": total_new,
        "inbox_analyzed": inbox_analyzed,
        "summary": summary_line,
        "creators": results,
    }
    if not args.dry_run:
        LATEST_JSON.write_text(json.dumps(report_obj, ensure_ascii=False, indent=2), encoding="utf-8")
        md_lines = [
            f"# 每日抖音对标巡检与动效拆解汇报（{today}）",
            "",
            f"- 巡检时间：`{now_str}`（纯抖音平台，0 外网访问，0 绕过验证码）",
            f"- 结论摘要：**{summary_line}**",
            "",
            "| 对标博主 | 状态 | 今日新增 | 说明 |",
            "| :--- | :--- | :---: | :--- |",
        ]
        for r in results:
            st_txt = "正常" if r["ok"] else r["status"]
            md_lines.append(f"| {r['name']} | {st_txt} | {r['new_count']} | {r['note']} |")
            for it in r["new_items"]:
                md_lines.append(f"  - 新作品：`{it['title']}` ({it['url']})")
        if inbox_analyzed:
            md_lines.extend(["", "## 本地 `_待入库对标/` 自动拆解清单", ""])
            for ia in inbox_analyzed:
                md_lines.append(f"- `{ia['source']}` -> `{ia['analysis_dir']}` (ok={ia.get('ok', True)})")
        LATEST_MD.write_text("\n".join(md_lines) + "\n", encoding="utf-8")

        if platform.system() == "Darwin" and shutil.which("osascript"):
            try:
                subprocess.run(
                    ["osascript", "-e", f'display notification "{summary_line}" with title "抖音对标每日巡检"'],
                    capture_output=True,
                    timeout=5,
                )
            except Exception:
                pass

    print(json.dumps(report_obj, ensure_ascii=False, indent=2) if args.dry_run else summary_line)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
