#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
通用 AGY 100% 自包含音效语义匹配 CLI（零外部目录依赖，内置 MIT token 重合度算法）
用法示例：
  python3 match_sfx.py "卡片 翻页 磁吸" --top 5
"""
from __future__ import annotations

import argparse
import json
import re
from dataclasses import dataclass
from pathlib import Path
from types import SimpleNamespace
from typing import Any, List, Optional, Tuple

SCRIPT_DIR = Path(__file__).resolve().parent
if (SCRIPT_DIR.parent / "sfx").is_dir():
    LIB = SCRIPT_DIR.parent
else:
    LIB = SCRIPT_DIR.parent / "assets" / "motion-library"

_STOPWORDS_EN = frozenset({
    "the", "a", "an", "of", "to", "and", "or", "in", "on", "at", "for",
    "with", "from", "is", "are", "was", "were", "be", "been", "by", "as",
    "it", "this", "that",
})
_STOPWORDS_ZH = frozenset({
    "的", "了", "在", "是", "和", "也", "都", "不", "就", "着", "把", "被",
    "让", "向", "从", "到", "这", "那", "这个", "那个",
})
_TOKEN_RE = re.compile(r"[a-zA-Z]+|[\u4e00-\u9fff]+")


@dataclass
class SfxRecommendation:
    entry: Any
    score: float
    matched_tokens: List[str]


def _is_chinese(s: str) -> bool:
    return any("\u4e00" <= c <= "\u9fff" for c in s)


def _tokenize(text: str) -> List[str]:
    out: List[str] = []
    for match in _TOKEN_RE.finditer(text):
        tok = match.group(0).lower()
        if len(tok) < 2 and not _is_chinese(tok):
            continue
        if tok in _STOPWORDS_EN or tok in _STOPWORDS_ZH:
            continue
        out.append(tok)
    return out


def _entry_match_score(entry: Any, query_tokens: List[str]) -> Tuple[float, List[str]]:
    title_lower = ((getattr(entry, "title", "") or "") + " " + (getattr(entry, "title_en", "") or "")).lower()
    tags_lower = [t.lower() for t in (getattr(entry, "tags", []) or [])]
    category = (getattr(entry, "category", "") or "").lower()
    subcategory = (getattr(entry, "subcategory", "") or "").lower()
    usage_lower = (getattr(entry, "description", "") or "").lower()

    hits = 0.0
    matched: List[str] = []
    for tok in query_tokens:
        if tok in tags_lower:
            hits += 2.0
            matched.append(tok)
            continue
        if _is_chinese(tok):
            hit_zh = False
            for tag in tags_lower:
                if _is_chinese(tag) and (tag in tok or tok in tag):
                    hits += 2.0
                    matched.append(tag)
                    hit_zh = True
                    break
            if hit_zh:
                continue
        if tok == category or (subcategory and tok in subcategory):
            hits += 1.0
            matched.append(tok)
            continue
        if tok in title_lower:
            hits += 1.0
            matched.append(tok)
            continue
        if usage_lower and tok in usage_lower:
            hits += 0.75
            matched.append(tok)
            continue
    return hits / max(1.0, len(query_tokens) * 2.0), matched


def recommend_sfx_by_query(
    query: str,
    entries: List[Any],
    top_k: int = 5,
    category_filter: Optional[str] = None,
) -> List[SfxRecommendation]:
    tokens = _tokenize(query)
    if not tokens:
        return []
    cands = [e for e in entries if not category_filter or getattr(e, "category", "") == category_filter]
    scored: List[SfxRecommendation] = []
    for e in cands:
        sc, m = _entry_match_score(e, tokens)
        if sc > 0:
            scored.append(SfxRecommendation(entry=e, score=sc, matched_tokens=m))
    scored.sort(key=lambda r: (-r.score, -(getattr(r.entry, "quality", 0) or 0)))
    return scored[:top_k]


def load_sfx_entries() -> List[Any]:
    cat_path = LIB / "catalog.json"
    items = []
    if cat_path.is_file():
        items = json.loads(cat_path.read_text(encoding="utf-8")).get("sfx") or []
    else:
        sfx_dir = LIB / "sfx"
        if sfx_dir.is_dir():
            for p in sorted(sfx_dir.rglob("*")):
                if p.is_file() and p.suffix.lower() in (".wav", ".mp3"):
                    rel = p.relative_to(LIB).as_posix()
                    kit = p.parent.name
                    items.append({
                        "name": p.name,
                        "title": p.stem.replace("_", " ").replace("-", " "),
                        "title_en": p.stem,
                        "category": "ui",
                        "kit": kit,
                        "tags": re.split(r"[_-]+", p.stem) + [kit],
                        "description": rel,
                        "rel_path": rel,
                    })
    return [
        SimpleNamespace(
            name=it.get("name", ""),
            title=it.get("title", it.get("name", "")),
            title_en=it.get("title_en", it.get("name", "")),
            category=it.get("category", "ui"),
            subcategory=it.get("kit", ""),
            tags=it.get("tags") or [],
            description=it.get("description", ""),
            family=it.get("kit", ""),
            rel_path=it.get("rel_path", ""),
            quality=1 if it.get("kit") == "custom" else 0,
        )
        for it in items
    ]


def main() -> int:
    ap = argparse.ArgumentParser(description="按语义关键词匹配内置动效库实听音效")
    ap.add_argument("query", help="动作或视觉语义描述，如 '卡片 翻页 磁吸' 或 'whoosh swipe'")
    ap.add_argument("--top", type=int, default=5, help="返回前几条候选 (默认 5)")
    ap.add_argument("--category", default=None, help="可选分类过滤: ui / whoosh / pop / impact / chime")
    ap.add_argument("--json", action="store_true", help="输出纯 JSON")
    args = ap.parse_args()

    recs = recommend_sfx_by_query(args.query, load_sfx_entries(), top_k=args.top, category_filter=args.category)
    out = [
        {
            "score": round(r.score, 3),
            "name": r.entry.name,
            "title": r.entry.title,
            "kit": r.entry.subcategory,
            "category": r.entry.category,
            "rel_path": r.entry.rel_path,
            "matched_tokens": r.matched_tokens,
        }
        for r in recs
    ]
    if args.json:
        print(json.dumps(out, ensure_ascii=False, indent=2))
        return 0
    if not out:
        print(f"未匹配到相关音效: {args.query}")
        return 0
    for idx, row in enumerate(out, 1):
        print(f"{idx}. [{row['kit']}] {row['rel_path']} | {row['title']} | 分数={row['score']} | 命中={row['matched_tokens']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
