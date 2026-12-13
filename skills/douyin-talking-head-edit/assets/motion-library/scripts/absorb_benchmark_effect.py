#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
对标视频好动效一键拆解、吸收留用与用完即焚入库器（通用 AGY 自进化动效库核心闭环）
把「抓取最新对标视频 -> 拆解镜头与动效 -> 觉得好的地方提炼成无真人纯代码 TSX 留下来给自己用 -> 用完即焚删原片」固化为标准命令：

1. 拆解单条对标分享链接或本地视频：
   python3 absorb_benchmark_effect.py --analyze "<抖音分享链接或本地MP4>" --name "某对标新招"

2. 将提炼好的纯代码零真人 Remotion TSX 永久收入自己的动效总库（自动进 remotion_ready_index.json 白名单，后续剪片直接调用）：
   python3 absorb_benchmark_effect.py --register-tsx /path/to/MyNewStage.tsx --title "立体翻页高亮卡" --relation "聚焦" --burn-temp "<拆解临时目录>"
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Dict, Optional

SCRIPT_DIR = Path(__file__).resolve().parent
LIB_DIR = SCRIPT_DIR.parent
SKILL_DIR = LIB_DIR.parent.parent
REF_ANALYZER = SKILL_DIR / "scripts" / "ref_fetch_and_analyze.py"
ABSORBED_DIR = LIB_DIR / "components" / "absorbed-custom"
ABSORBED_META = ABSORBED_DIR / "manifest-absorbed.json"

FORBIDDEN_HUMAN_ASSET_RE = re.compile(
    r"(\.(?:mp4|mov|avi|mkv)\b|speakers/|avatar|portrait_photo|douyin_\d+\.mp4)",
    re.IGNORECASE,
)
EXPORT_COMP_RE = re.compile(r"export\s+(?:const|function)\s+([A-Z][A-Za-z0-9_]*)\b")


def analyze_target(target: str, name: str) -> Dict[str, Any]:
    if not REF_ANALYZER.is_file():
        raise FileNotFoundError(f"未找到拆解器: {REF_ANALYZER}")
    safe_name = re.sub(r"[^\w\u4e00-\u9fff-]+", "_", name).strip("_") or "benchmark_clip"
    out_dir = LIB_DIR / "_待入库对标" / safe_name
    out_dir.mkdir(parents=True, exist_ok=True)
    p = Path(target).expanduser()
    cmd = [sys.executable, str(REF_ANALYZER), "--out", str(out_dir), "--json"]
    if p.is_file():
        cmd.extend(["--file", str(p.resolve())])
    else:
        cmd.extend(["--url", target])
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"拆解失败: {res.stderr or res.stdout}")
    return json.loads(res.stdout)


def register_absorbed_tsx(
    tsx_src: Path,
    title: str,
    relation: str = "强调",
    content_type: str = "金句",
    description: str = "",
    burn_temp: Optional[Path] = None,
) -> Dict[str, Any]:
    tsx_src = tsx_src.expanduser().resolve()
    if not tsx_src.is_file() or tsx_src.suffix.lower() != ".tsx":
        raise ValueError(f"仅支持纯代码 .tsx Remotion 组件入库: {tsx_src}")

    code = tsx_src.read_text(encoding="utf-8")
    if "remotion" not in code and "React" not in code:
        raise ValueError("组件源码必须为标准 React / Remotion TSX 组件")
    bad_m = FORBIDDEN_HUMAN_ASSET_RE.search(code)
    if bad_m:
        raise ValueError(
            f"检测到疑似对标原片或外人素材硬编码引用 ({bad_m.group(0)})！入库组件必须 100% 零外人纯代码参数化。"
        )

    m_exp = EXPORT_COMP_RE.search(code)
    comp_name = m_exp.group(1) if m_exp else tsx_src.stem
    if not comp_name[0].isupper():
        raise ValueError(f"导出的 React 组件名必须大写开头: {comp_name}")

    ABSORBED_DIR.mkdir(parents=True, exist_ok=True)
    dst_tsx = ABSORBED_DIR / f"{comp_name}.tsx"
    if tsx_src != dst_tsx:
        shutil.copy2(tsx_src, dst_tsx)

    meta_doc = {"items": []}
    if ABSORBED_META.is_file():
        try:
            meta_doc = json.loads(ABSORBED_META.read_text(encoding="utf-8"))
        except Exception:
            meta_doc = {"items": []}

    items = [x for x in (meta_doc.get("items") or []) if x.get("name") != comp_name]
    items.append({
        "name": comp_name,
        "title": title or f"自进化吸收动效 · {comp_name}",
        "relation": relation,
        "content_type": content_type,
        "description": description or f"从对标好片提炼留用的零真人纯代码 3:4 组件 ({comp_name})",
        "code_rel_path": f"components/absorbed-custom/{comp_name}.tsx",
        "has_human": False,
    })
    meta_doc["items"] = items
    ABSORBED_META.write_text(json.dumps(meta_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 立即重建 catalog.json 与 remotion_ready_index.json，使 Gate-19 白名单与新工程脚手架即刻生效
    sys.path.insert(0, str(SCRIPT_DIR))
    import build_pure_catalog  # type: ignore
    build_pure_catalog.main()

    burned = False
    if burn_temp is not None:
        bt = burn_temp.expanduser().resolve()
        inbox_root = (LIB_DIR / "_待入库对标").resolve()
        tmp_root = Path(tempfile.gettempdir()).resolve()
        if bt.exists() and (inbox_root in bt.parents or tmp_root in bt.parents):
            shutil.rmtree(bt, ignore_errors=True)
            burned = True

    return {
        "ok": True,
        "component": comp_name,
        "family": "absorbed_custom",
        "saved_to": str(dst_tsx),
        "whitelisted_in_ready_index": True,
        "burned_temp_benchmark": burned,
    }


def run_self_test() -> int:
    with tempfile.TemporaryDirectory(prefix="absorb_self_test_") as td:
        tmp = Path(td)
        sample_tsx = tmp / "AbsorbedTestPulseCard.tsx"
        sample_tsx.write_text(
            """import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export const AbsorbedTestPulseCard: React.FC<{title?: string}> = ({title = '自进化测试卡'}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: op}}>
      <div style={{width: 984, padding: 36, borderRadius: 24, background: '#111827', color: '#fff'}}>{title}</div>
    </AbsoluteFill>
  );
};
""",
            encoding="utf-8",
        )
        fake_temp = tmp / "temp_benchmark_frames"
        fake_temp.mkdir()
        (fake_temp / "contact_sheet.jpg").write_bytes(b"temp")

        res = register_absorbed_tsx(
            tsx_src=sample_tsx,
            title="自进化单测脉冲卡",
            relation="强调",
            content_type="金句",
            burn_temp=fake_temp,
        )
        assert res["ok"] and res["burned_temp_benchmark"], f"入库单测异常: {res}"

        # 验证已写入 remotion_ready_index.json，随后清理单测临时组件并恢复干净索引
        ready_p = LIB_DIR / "remotion_ready_index.json"
        ready_doc = json.loads(ready_p.read_text(encoding="utf-8"))
        names = {c["name"] for c in ready_doc.get("ready_components", [])}
        assert "AbsorbedTestPulseCard" in names, "新吸收组件未自动进入 remotion_ready_index.json 白名单！"

        (ABSORBED_DIR / "AbsorbedTestPulseCard.tsx").unlink(missing_ok=True)
        if ABSORBED_META.is_file():
            md = json.loads(ABSORBED_META.read_text(encoding="utf-8"))
            md["items"] = [x for x in (md.get("items") or []) if x.get("name") != "AbsorbedTestPulseCard"]
            ABSORBED_META.write_text(json.dumps(md, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        sys.path.insert(0, str(SCRIPT_DIR))
        import build_pure_catalog  # type: ignore
        build_pure_catalog.main()

    print("SELF_TEST_OK: 对标动效吸收 -> 自动写入 remotion_ready_index 白名单 -> 用完即焚清场 100% 通过。")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="对标好视频动效拆解、纯代码 TSX 吸收留用与用完即焚工具")
    ap.add_argument("--analyze", help="传入抖音/小红书/快手公开分享链接或本地对标视频路径进行逐帧切点拆解")
    ap.add_argument("--name", default="benchmark_new", help="拆解输出子目录名")
    ap.add_argument("--register-tsx", type=Path, help="将提炼好的无真人纯代码 TSX 组件永久收入自己的动效库并注册白名单")
    ap.add_argument("--title", default="", help="新吸收动效的中文标题")
    ap.add_argument("--relation", default="强调", help="语义关系：强调 / 拆分 / 聚合 / 对比 / 聚焦 / 步骤")
    ap.add_argument("--content-type", default="金句", help="内容类型：金句 / 步骤 / 证据 / 对比 / 列举")
    ap.add_argument("--description", default="", help="动效说明与适用场景")
    ap.add_argument("--burn-temp", type=Path, default=None, help="入库成功后立即用完即焚删除的临时对标原片/抽帧目录")
    ap.add_argument("--self-test", action="store_true", help="运行吸收留用 + 白名单注册 + 用完即焚闭环自检")
    args = ap.parse_args()

    if args.self_test:
        return run_self_test()
    if args.analyze:
        out = analyze_target(args.analyze, args.name)
        print(json.dumps(out, ensure_ascii=False, indent=2))
        return 0
    if args.register_tsx:
        out = register_absorbed_tsx(
            tsx_src=args.register_tsx,
            title=args.title,
            relation=args.relation,
            content_type=args.content_type,
            description=args.description,
            burn_temp=args.burn_temp,
        )
        print(json.dumps(out, ensure_ascii=False, indent=2))
        return 0
    ap.print_help()
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
