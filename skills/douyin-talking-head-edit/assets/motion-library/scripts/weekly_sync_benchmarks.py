#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
每周全维度对标开源动效库增量吸收同步脚本（通用 AGY 自包含零硬编码版）
自动巡检并拉取公开纯代码组件与音效（一页枝鸥 Overlay Studio / FredTalk / 阿杜Next / 浙大猫学长 Vibe Motion / Motion Primitives），
同步完成后自动调用 `build_pure_catalog.py` 重建 `catalog.json` 与 `remotion_ready_index.json` 白名单。
严格遵循合规边界：仅访问公开开源仓库与免登录列表，0 外人照片/视频留存，绝不绕过任何登录墙或验证码。
"""
from __future__ import annotations

import datetime
import html as htmllib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

LIB_DIR = Path(__file__).resolve().parent.parent
REPORTS_DIR = LIB_DIR / "sync-reports"
FT_DIR = LIB_DIR / "components" / "fredtalk-open"
FT_CATALOG = FT_DIR / "catalog-index.json"
YY_EFFECTS_DIR = LIB_DIR / "components" / "yiyizhiou-overlay" / "hud"
YY_NARRATIVE_DIR = YY_EFFECTS_DIR / "narrative"
YY_SFX_DIR = LIB_DIR / "sfx" / "yiyizhiou"
OSS_MP_DIR = LIB_DIR / "components" / "oss-motion-primitives"
AD_DIR = LIB_DIR / "components" / "adunext-open"
ZC_OPEN_DIR = LIB_DIR / "components" / "zjucat-open"


def run_curl(url: str, timeout: int = 25):
    return subprocess.run(
        ["curl", "-fsSL", "--http1.1", "--retry", "2", "--max-time", str(timeout), url],
        capture_output=True,
        text=True,
    )


def check_fredtalk():
    FT_DIR.mkdir(parents=True, exist_ok=True)
    local_data = {"items": []}
    known_ids = set()
    if FT_CATALOG.is_file():
        try:
            local_data = json.loads(FT_CATALOG.read_text(encoding="utf-8"))
            known_ids = {it["id"] for it in local_data.get("items") or [] if it.get("id")}
        except Exception:
            pass

    res = run_curl("https://raw.githubusercontent.com/njrhts2kvv-star/FredTalk/main/library/catalog.json", timeout=60)
    if res.returncode != 0:
        return {"ok": False, "error": f"curl rc={res.returncode}", "total_remote": len(known_ids), "known_local": len(known_ids), "new_items": []}
    try:
        remote = json.loads(res.stdout)
    except Exception as e:
        return {"ok": False, "error": f"json decode error: {e}", "total_remote": len(known_ids), "known_local": len(known_ids), "new_items": []}
    remote_items = remote.get("items") or []
    new_raw = [it for it in remote_items if it.get("id") and it.get("id") not in known_ids]
    if new_raw:
        merged_items = list(local_data.get("items") or [])
        for it in new_raw:
            merged_items.append({
                "id": it.get("id"),
                "label": it.get("label", ""),
                "title": it.get("title", ""),
                "category": it.get("category", ""),
                "origin": it.get("origin", ""),
                "description": it.get("description", ""),
                "tags": it.get("tags") or [],
                "width": it.get("width", 1920),
                "height": it.get("height", 1080),
                "durationSec": it.get("durationSec", 4),
                "githubUrl": it.get("githubUrl", ""),
            })
        local_data["items"] = merged_items
        local_data["total"] = len(merged_items)
        FT_CATALOG.write_text(json.dumps(local_data, ensure_ascii=False, indent=2), encoding="utf-8")

    new_items = [
        {"id": it.get("id"), "label": it.get("label"), "title": it.get("title"), "category": it.get("category")}
        for it in new_raw
    ]
    return {"ok": True, "total_remote": len(remote_items), "known_local": len(known_ids) + len(new_raw), "new_items": new_items[:20]}


def check_yiyizhiou():
    YY_NARRATIVE_DIR.mkdir(parents=True, exist_ok=True)
    YY_SFX_DIR.mkdir(parents=True, exist_ok=True)
    yy_root = LIB_DIR / "components" / "yiyizhiou-overlay"
    local_tsx = {p.name for p in yy_root.rglob("*.tsx")} if yy_root.is_dir() else set()
    local_sfx = {p.name for p in YY_SFX_DIR.iterdir() if p.suffix.lower() in (".mp3", ".wav")}

    new_tsx, new_sfx = [], []
    eff_ok = False
    for sub_api, dest_dir in [("hud", YY_EFFECTS_DIR), ("hud/narrative", YY_NARRATIVE_DIR)]:
        r_eff = run_curl(f"https://api.github.com/repos/jeszhou/overlay-studio/contents/motion-playground/src/effects/{sub_api}")
        if r_eff.returncode == 0:
            eff_ok = True
            try:
                for item in json.loads(r_eff.stdout):
                    fn = item.get("name", "")
                    if fn.endswith(".tsx") and fn not in local_tsx and item.get("download_url"):
                        r_dl = run_curl(item["download_url"])
                        if r_dl.returncode == 0:
                            (dest_dir / fn).write_text(r_dl.stdout, encoding="utf-8")
                            local_tsx.add(fn)
                            new_tsx.append(fn)
            except Exception:
                pass

    r_sfx = run_curl("https://api.github.com/repos/jeszhou/overlay-studio/contents/motion-playground/public/sfx-default")
    try:
        if r_sfx.returncode == 0:
            for item in json.loads(r_sfx.stdout):
                fn = item.get("name", "")
                if fn.lower().endswith((".mp3", ".wav")) and fn not in local_sfx and item.get("download_url"):
                    subprocess.run(["curl", "-fsSL", "--http1.1", "-o", str(YY_SFX_DIR / fn), item["download_url"]])
                    new_sfx.append(fn)
    except Exception:
        pass
    return {
        "ok": eff_ok or r_sfx.returncode == 0,
        "local_tsx_count": len(local_tsx),
        "local_sfx_count": len(local_sfx) + len(new_sfx),
        "auto_synced_tsx": new_tsx,
        "auto_synced_sfx": new_sfx,
    }


def check_oss_motion_primitives():
    OSS_MP_DIR.mkdir(parents=True, exist_ok=True)
    local_mp = {p.name for p in OSS_MP_DIR.glob("*.tsx")}
    r = run_curl("https://api.github.com/repos/ibelick/motion-primitives/contents/components/core")
    new_oss = []
    try:
        if r.returncode == 0:
            for item in json.loads(r.stdout):
                fn = item.get("name", "")
                if fn.endswith(".tsx") and fn not in local_mp and item.get("download_url"):
                    r_dl = run_curl(item["download_url"])
                    if r_dl.returncode == 0:
                        (OSS_MP_DIR / fn).write_text(r_dl.stdout, encoding="utf-8")
                        new_oss.append(fn)
    except Exception:
        pass
    return {"ok": r.returncode == 0, "local_count": len(local_mp) + len(new_oss), "auto_synced": new_oss}


def check_adunext_and_zjucat():
    AD_DIR.mkdir(parents=True, exist_ok=True)
    ZC_OPEN_DIR.mkdir(parents=True, exist_ok=True)
    r_skills = run_curl("https://api.github.com/repos/vibe-motion/skills/contents", timeout=25)
    vibe_count = 0
    if r_skills.returncode == 0 and r_skills.stdout:
        try:
            dirs = [x["name"] for x in json.loads(r_skills.stdout) if x.get("type") == "dir"]
            vibe_count = len(dirs)
            (ZC_OPEN_DIR / "vibe-motion-catalog.json").write_text(
                json.dumps({"updated_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "vibe_motion_skills": dirs}, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
        except Exception:
            pass
    return {"ok": r_skills.returncode == 0, "vibe_skills_total": vibe_count}


def main() -> int:
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    date_tag = datetime.datetime.now().strftime("%Y-%m-%d")

    ft = check_fredtalk()
    yy = check_yiyizhiou()
    oss = check_oss_motion_primitives()
    az = check_adunext_and_zjucat()

    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import build_pure_catalog  # type: ignore
    build_pure_catalog.main()

    report = {
        "checked_at": now_str,
        "fredtalk": ft,
        "yiyizhiou": yy,
        "oss_motion_primitives": oss,
        "vibe_motion": az,
    }
    (REPORTS_DIR / "latest-weekly.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (REPORTS_DIR / f"{date_tag}-weekly-report.md").write_text(
        "\n".join([
            f"# 对标开源动效周增量同步报告（{date_tag}）",
            "",
            f"- 同步时间：`{now_str}`",
            f"- 一页枝鸥 Overlay Studio：本地 TSX `{yy['local_tsx_count']}` 款，新增 `{yy['auto_synced_tsx']}`；音效 `{yy['local_sfx_count']}` 款",
            f"- FredTalk MIT 目录：累计 `{ft['known_local']}` 项，新增 `{len(ft['new_items'])}` 项",
            f"- Motion Primitives：累计 `{oss['local_count']}` 款，新增 `{oss['auto_synced']}`",
            f"- Vibe Motion 开源技能：跟踪 `{az['vibe_skills_total']}` 项",
        ]) + "\n",
        encoding="utf-8",
    )
    print(json.dumps({"ok": True, "checked_at": now_str, "yiyizhiou_tsx": yy["local_tsx_count"], "fredtalk": ft["known_local"]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
