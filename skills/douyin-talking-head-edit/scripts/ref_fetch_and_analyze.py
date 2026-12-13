#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
对标视频自动解析下载 + 逐帧节奏拆解脚本（Mac CLI 版）
- 解析与安全边界移植自自研「新媒体助手（VideoScribe）」NativePlatformDownloader.swift：
  - 严格域名白名单（抖音 / 小红书 / 快手公开页与对应 CDN）
  - 公开页状态 JSON（__INITIAL_STATE__ / _ROUTER_DATA 等）提取无水印/原画候选地址
  - 遇到安全验证/登录拦截立即停止并如实报错，绝不绕过验证码
  - 校验 MIME、<= 500MB、ftyp MP4/MOV 头及 ffprobe 视频轨有效性
- 拆帧与节奏分析：
  - 基于 ffprobe + ffmpeg scene 检测镜头切点，计算平均/中位切镜间隔与 <=3s 高节奏占比
  - 抽取代表性切点帧及 4×4 概览联系表，输出 analysis.json 与 拆解报告.md
"""

import argparse
import json
import math
import os
import re
import statistics
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from collections import deque
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


MAX_SHARE_BYTES = 8192
MAX_PAGE_BYTES = 8 * 1024 * 1024
MAX_STATE_BYTES = 3 * 1024 * 1024
MAX_VIDEO_BYTES = 500 * 1024 * 1024

UA_MOBILE = (
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
    "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
)
UA_DESKTOP = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)


class DownloadError(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code
        self.message = message


class VerificationRequiredError(DownloadError):
    pass


@dataclass(frozen=True)
class PlatformSpec:
    name: str
    page_domains: Tuple[str, ...]
    media_domains: Tuple[str, ...]
    id_pattern: str


PLATFORMS: Dict[str, PlatformSpec] = {
    "douyin": PlatformSpec(
        name="douyin",
        page_domains=("douyin.com", "iesdouyin.com", "amemv.com"),
        media_domains=(
            "douyin.com",
            "iesdouyin.com",
            "amemv.com",
            "douyinvod.com",
            "byteimg.com",
            "zjcdn.com",
            "snssdk.com",
            "pstatp.com",
            "bytecdn.cn",
            "bytecdntp.com",
            "ibytedtos.com",
            "ixigua.com",
            "bytedance.com",
        ),
        id_pattern=r"/(?:video|share/video|note|share/note)/(\d{10,30})(?:/|$)",
    ),
    "xiaohongshu": PlatformSpec(
        name="xiaohongshu",
        page_domains=("xiaohongshu.com", "xhslink.com", "xhslink.cn"),
        media_domains=("xiaohongshu.com", "xhslink.com", "xhslink.cn", "xhscdn.com", "xhscdn.net"),
        id_pattern=r"/(?:explore|discovery/item)/([a-fA-F0-9]{16,32})(?:/|$)",
    ),
    "kuaishou": PlatformSpec(
        name="kuaishou",
        page_domains=("kuaishou.com", "gifshow.com", "chenzhongtech.com"),
        media_domains=(
            "kuaishou.com",
            "gifshow.com",
            "chenzhongtech.com",
            "kwaicdn.com",
            "kwimgs.com",
            "kwai.net",
            "ksapisrv.com",
        ),
        id_pattern=r"/(?:short-video|fw/photo|f)/([a-zA-Z0-9_-]{6,64})(?:/|$)",
    ),
}


def is_allowed_url(url_str: str, domains: Tuple[str, ...]) -> bool:
    try:
        parts = urllib.parse.urlsplit(url_str)
    except Exception:
        return False
    if parts.scheme.lower() != "https":
        return False
    if parts.username is not None or parts.password is not None:
        return False
    try:
        port = parts.port
    except ValueError:
        return False
    if port is not None and port != 443:
        return False
    host = (parts.hostname or "").lower()
    if not host or host.endswith("."):
        return False
    return any(host == d or host.endswith("." + d) for d in domains)


def normalize_media_url(platform: str, raw: str) -> Optional[str]:
    try:
        parts = urllib.parse.urlsplit(raw.strip())
    except Exception:
        return None
    if parts.scheme.lower() == "http":
        if platform != "xiaohongshu":
            return None
        host = (parts.hostname or "").lower()
        try:
            port = parts.port
        except ValueError:
            return None
        if (
            not host
            or host.endswith(".")
            or parts.username is not None
            or parts.password is not None
            or (port is not None and port != 80)
            or not any(host == d or host.endswith("." + d) for d in ("xhscdn.com", "xhscdn.net"))
        ):
            return None
        parts = parts._replace(scheme="https", netloc=host)
    candidate = urllib.parse.urlunsplit(parts)
    if is_allowed_url(candidate, PLATFORMS[platform].media_domains):
        return candidate
    return None


def parse_public_share(text: str) -> Tuple[str, str]:
    if not text or len(text.encode("utf-8", errors="ignore")) > MAX_SHARE_BYTES:
        raise DownloadError("invalidShare", "分享口令为空或超出长度限制")
    matches = re.findall(r"https?://[^\s<>\"'，。！？、）)]+", text, flags=re.IGNORECASE)
    if not matches:
        raise DownloadError("invalidShare", "未从输入文本中识别出 HTTP/HTTPS 分享链接")
    allowed: List[Tuple[str, str]] = []
    for raw in matches:
        try:
            parts = urllib.parse.urlsplit(raw)
        except Exception:
            continue
        url_candidate = raw
        if parts.scheme.lower() == "http":
            host = (parts.hostname or "").lower()
            try:
                port = parts.port
            except ValueError:
                port = -1
            if (
                host in ("xhslink.com", "xhslink.cn")
                and parts.username is None
                and parts.password is None
                and port in (None, 80)
            ):
                url_candidate = urllib.parse.urlunsplit(parts._replace(scheme="https", netloc=host))
            else:
                continue
        for pname, spec in PLATFORMS.items():
            if is_allowed_url(url_candidate, spec.page_domains):
                allowed.append((pname, url_candidate))
                break
    if len(allowed) != 1:
        raise DownloadError("unsupportedPlatform", "仅支持单条抖音、小红书或快手公开视频分享链接")
    return allowed[0]


def extract_video_id(platform: str, url_str: str) -> Optional[str]:
    parts = urllib.parse.urlsplit(url_str)
    m = re.search(PLATFORMS[platform].id_pattern, parts.path)
    if m:
        return m.group(1)
    if platform == "douyin":
        qs = urllib.parse.parse_qs(parts.query)
        for key in ("modal_id", "aweme_id"):
            vals = qs.get(key) or []
            if vals and re.fullmatch(r"\d{10,30}", vals[0]):
                return vals[0]
    return None


class _AllowlistRedirectHandler(urllib.request.HTTPRedirectHandler):
    def __init__(self, allowed_domains: Tuple[str, ...]):
        super().__init__()
        self.allowed_domains = allowed_domains

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        abs_url = urllib.parse.urljoin(req.full_url, newurl)
        if not is_allowed_url(abs_url, self.allowed_domains):
            raise DownloadError("unsafeRedirect", f"重定向至未授权域名，已停止: {abs_url}")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def _normalize_js_nulls(source: str) -> str:
    out: List[str] = []
    i = 0
    n = len(source)
    in_string = False
    escaped = False
    while i < n:
        ch = source[i]
        if in_string:
            out.append(ch)
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_string = False
            i += 1
            continue
        if ch == '"':
            in_string = True
            out.append(ch)
            i += 1
            continue
        if source.startswith("undefined", i):
            j = i + 9
            while j < n and source[j].isspace():
                j += 1
            if j < n and source[j] in (",", "]", "}"):
                out.append("null")
                i += 9
                continue
        out.append(ch)
        i += 1
    return "".join(out)


def _balanced_json(page: str, start: int) -> Optional[Any]:
    n = len(page)
    i = start
    while i < n and page[i].isspace():
        i += 1
    if i >= n or page[i] not in ("{", "["):
        return None
    begin = i
    stack: List[str] = []
    in_string = False
    escaped = False
    while i < n:
        ch = page[i]
        if in_string:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_string = False
        elif ch == '"':
            in_string = True
        elif ch in ("{", "["):
            stack.append(ch)
        elif ch in ("}", "]"):
            if not stack:
                return None
            last = stack.pop()
            if not ((last == "{" and ch == "}") or (last == "[" and ch == "]")):
                return None
            if not stack:
                snippet = page[begin : i + 1]
                if len(snippet.encode("utf-8", errors="ignore")) > MAX_STATE_BYTES:
                    return None
                try:
                    return json.loads(_normalize_js_nulls(snippet))
                except Exception:
                    return None
        i += 1
    return None


def _collect_media(root: Dict[str, Any], video_id: str, platform: str, result: List[str]) -> None:
    queue: deque = deque([(root, 0)])
    visited = 0
    while queue and visited < 3000:
        node, depth = queue.popleft()
        visited += 1
        if isinstance(node, dict):
            if depth > 0:
                is_other = False
                for id_key in ("aweme_id", "noteId", "note_id", "photoId", "photo_id"):
                    val = node.get(id_key)
                    if isinstance(val, str) and val and val != video_id:
                        is_other = True
                        break
                if is_other:
                    continue
            if platform == "kuaishou" and isinstance(node.get("mainMvUrls"), list):
                for item in node["mainMvUrls"]:
                    if isinstance(item, dict) and isinstance(item.get("url"), str):
                        u = normalize_media_url(platform, item["url"])
                        if u:
                            result.append(u)
            url_keys = ["playUrl", "play_url", "masterUrl", "srcNoMark"]
            if platform == "kuaishou":
                url_keys.extend(["photoUrl", "mp4Url"])
            for k in url_keys:
                val = node.get(k)
                if isinstance(val, str):
                    u = normalize_media_url(platform, val)
                    if u:
                        result.append(u)
            if node.get("masterUrl") is not None and isinstance(node.get("backupUrls"), list):
                for val in node["backupUrls"]:
                    if isinstance(val, str):
                        u = normalize_media_url(platform, val)
                        if u:
                            result.append(u)
            for k in ("play_addr", "download_addr", "playAddr"):
                addr = node.get(k)
                if isinstance(addr, dict):
                    urls = addr.get("url_list") or addr.get("urlList") or []
                    if isinstance(urls, list):
                        for val in urls:
                            if isinstance(val, str):
                                u = normalize_media_url(platform, val)
                                if u:
                                    result.append(u)
            if platform == "kuaishou":
                if isinstance(node.get("representation"), list):
                    for item in node["representation"]:
                        if isinstance(item, dict) and isinstance(item.get("url"), str):
                            u = normalize_media_url(platform, item["url"])
                            if u:
                                result.append(u)
                for k in ("manifest", "videoResource"):
                    raw_s = node.get(k)
                    if isinstance(raw_s, str):
                        try:
                            queue.append((json.loads(raw_s), depth + 1))
                        except Exception:
                            pass
            if depth < 16:
                for v in node.values():
                    queue.append((v, depth + 1))
        elif isinstance(node, list) and depth < 16:
            for item in node:
                queue.append((item, depth + 1))


def extract_media_candidates(page: str, video_id: str, platform: str) -> List[str]:
    pattern = re.compile(
        r"(?:window\.)?(?:INIT_STATE|__INITIAL_STATE__|__APOLLO_STATE__|__INITIAL_DATA__|__NEXT_DATA__|_ROUTER_DATA|__ROUTER_DATA__)\s*=\s*",
        flags=re.IGNORECASE,
    )
    results: List[str] = []
    for idx, m in enumerate(pattern.finditer(page)):
        if idx >= 12:
            break
        obj = _balanced_json(page, m.end())
        if obj is None:
            continue
        queue: deque = deque([(obj, 0)])
        visited = 0
        while queue and visited < 15000:
            node, depth = queue.popleft()
            visited += 1
            if isinstance(node, dict):
                exact_field = any(
                    node.get(k) == video_id
                    for k in ("id", "photoId", "photo_id", "aweme_id", "noteId", "note_id")
                )
                share_info = node.get("share_info") if isinstance(node.get("share_info"), str) else ""
                exact_share = False
                if platform == "kuaishou" and share_info:
                    qs = urllib.parse.parse_qs(share_info.lstrip("?"))
                    exact_share = video_id in (qs.get("photoId") or [])
                if exact_field or exact_share:
                    _collect_media(node, video_id, platform, results)
                if isinstance(node.get(video_id), dict):
                    _collect_media(node[video_id], video_id, platform, results)
                if platform == "kuaishou" and isinstance(node.get("VisionVideoDetailPhoto:" + video_id), dict):
                    _collect_media(node["VisionVideoDetailPhoto:" + video_id], video_id, platform, results)
                if depth < 20:
                    for v in node.values():
                        queue.append((v, depth + 1))
            elif isinstance(node, list) and depth < 20:
                for item in node:
                    queue.append((item, depth + 1))
    seen = set()
    deduped: List[str] = []
    for u in results:
        if u not in seen:
            seen.add(u)
            deduped.append(u)
            if len(deduped) >= 3:
                break
    return deduped


def download_from_share_text(share_text: str, dest_dir: Path) -> Tuple[Path, Dict[str, Any]]:
    platform, share_url = parse_public_share(share_text)
    spec = PLATFORMS[platform]
    opener = urllib.request.build_opener(_AllowlistRedirectHandler(spec.page_domains))
    req = urllib.request.Request(
        share_url,
        headers={
            "User-Agent": UA_MOBILE,
            "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.5",
        },
    )
    try:
        with opener.open(req, timeout=35) as resp:
            status = getattr(resp, "status", 200)
            final_url = resp.geturl()
            if not is_allowed_url(final_url, spec.page_domains):
                raise DownloadError("unsafeRedirect", f"跳转至不支持的地址: {final_url}")
            if status == 401:
                raise DownloadError("requiresLogin", "平台要求登录后才能访问该内容")
            if status == 429:
                raise DownloadError("rateLimited", "平台请求限流，请稍后再试")
            if not (200 <= status < 300):
                raise DownloadError("httpError", f"平台返回 HTTP {status}")
            chunks: List[bytes] = []
            total = 0
            while True:
                buf = resp.read(65536)
                if not buf:
                    break
                total += len(buf)
                if total > MAX_PAGE_BYTES:
                    raise DownloadError("pageTooLarge", "平台页面体积超出 8MB 上限")
                chunks.append(buf)
            page = b"".join(chunks).decode("utf-8", errors="replace")
    except DownloadError:
        raise
    except urllib.error.HTTPError as e:
        if e.code == 401:
            raise DownloadError("requiresLogin", "平台要求登录")
        if e.code == 429:
            raise DownloadError("rateLimited", "平台请求限流")
        raise DownloadError("httpError", f"公开页 HTTP {e.code}")
    except Exception as e:
        raise DownloadError("network", f"请求分享页失败: {e}")

    lower = page.lower()
    title_match = re.search(r"<title>(.*?)</title>", page, flags=re.IGNORECASE | re.DOTALL)
    title_text = title_match.group(1) if title_match else ""
    if (
        "<title>安全验证" in lower
        or "<title>访问验证" in lower
        or "验证码" in title_text
        or ("byted_acrawler" in lower and "__ac_nonce" in lower)
    ):
        raise VerificationRequiredError(
            "requiresVerification",
            "平台触发安全验证，已按合规原则自动停止（绝不绕过验证码）；请在 Chrome 手动过一下验证，或直接把对标视频放入工作台/下载目录。",
        )

    video_id = extract_video_id(platform, final_url) or extract_video_id(platform, share_url)
    if not video_id:
        raise DownloadError("noVideoID", f"未能从地址中解析出单条视频 ID: {final_url}")

    candidates = extract_media_candidates(page, video_id, platform)
    if not candidates:
        raise DownloadError(
            "noMedia",
            "未在公开静态页面中直接提取到视频流（平台当前页面需登录后端渲染）；可在 Chrome 打开后下载，或用手机版新媒体助手保存至 Mac。",
        )

    dest_dir.mkdir(parents=True, exist_ok=True)
    media_opener = urllib.request.build_opener(_AllowlistRedirectHandler(spec.media_domains))
    for media_url in candidates[:3]:
        mreq = urllib.request.Request(
            media_url,
            headers={"User-Agent": UA_MOBILE, "Referer": final_url},
        )
        tmp_path = None
        try:
            with media_opener.open(mreq, timeout=120) as mresp:
                mstatus = getattr(mresp, "status", 200)
                if mstatus in (403, 404, 410):
                    continue
                if not (200 <= mstatus < 300):
                    continue
                mime = (mresp.headers.get("Content-Type") or "").lower()
                if any(bad in mime for bad in ("text", "json", "html")):
                    continue
                clen = mresp.headers.get("Content-Length")
                if clen and int(clen) > MAX_VIDEO_BYTES:
                    raise DownloadError("tooLarge", "视频超过 500MB 上限，已停止下载")
                with tempfile.NamedTemporaryFile(dir=str(dest_dir), suffix=".part", delete=False) as tf:
                    tmp_path = Path(tf.name)
                    written = 0
                    while True:
                        block = mresp.read(1024 * 1024)
                        if not block:
                            break
                        written += len(block)
                        if written > MAX_VIDEO_BYTES:
                            raise DownloadError("tooLarge", "视频流超出 500MB 上限，已中止")
                        tf.write(block)
                if clen and int(clen) != written:
                    continue
                with open(tmp_path, "rb") as fh:
                    header = fh.read(16)
                if len(header) < 12 or header[4:8] != b"ftyp":
                    continue
                final_mp4 = dest_dir / f"{platform}_{video_id}.mp4"
                tmp_path.replace(final_mp4)
                tmp_path = None
                probe = probe_video(final_mp4)
                if not probe["has_video"] or probe["duration_sec"] <= 0:
                    final_mp4.unlink(missing_ok=True)
                    continue
                meta = {
                    "platform": platform,
                    "video_id": video_id,
                    "share_url": share_url,
                    "resolved_url": final_url,
                    "downloaded_file": str(final_mp4),
                    "probe": probe,
                }
                return final_mp4, meta
        except DownloadError:
            raise
        except Exception:
            continue
        finally:
            if tmp_path and tmp_path.exists():
                tmp_path.unlink(missing_ok=True)

    raise DownloadError("mediaUnavailable", "候选视频流校验均未通过（403/非有效 MP4），请改用本地视频拆解。")


def _parse_fps(rate_str: str) -> float:
    if not rate_str or rate_str == "0/0":
        return 0.0
    if "/" in rate_str:
        num, den = rate_str.split("/", 1)
        d = float(den)
        return float(num) / d if d else 0.0
    return float(rate_str)


def probe_video(video_path: Path) -> Dict[str, Any]:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_format",
        "-show_streams",
        "-of",
        "json",
        str(video_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    data = json.loads(res.stdout)
    fmt = data.get("format") or {}
    streams = data.get("streams") or []
    vstream = next((s for s in streams if s.get("codec_type") == "video"), None)
    astream = next((s for s in streams if s.get("codec_type") == "audio"), None)
    fps = 0.0
    if vstream:
        fps = _parse_fps(vstream.get("r_frame_rate") or vstream.get("avg_frame_rate") or "0/1")
    return {
        "duration_sec": round(float(fmt.get("duration") or 0.0), 3),
        "size_bytes": int(fmt.get("size") or video_path.stat().st_size),
        "bit_rate": int(fmt.get("bit_rate") or 0),
        "has_video": vstream is not None,
        "width": int(vstream.get("width") or 0) if vstream else 0,
        "height": int(vstream.get("height") or 0) if vstream else 0,
        "fps": round(fps, 3),
        "video_codec": (vstream.get("codec_name") or "") if vstream else "",
        "color_transfer": (vstream.get("color_transfer") or "") if vstream else "",
        "color_primaries": (vstream.get("color_primaries") or "") if vstream else "",
        "has_audio": astream is not None,
        "audio_codec": (astream.get("codec_name") or "") if astream else "",
        "sample_rate": int(astream.get("sample_rate") or 0) if astream else 0,
    }


def _extract_single_frame(video_path: Path, ts: float, out_path: Path, width: int = 540) -> bool:
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-ss",
        f"{max(0.0, ts):.3f}",
        "-i",
        str(video_path),
        "-frames:v",
        "1",
        "-vf",
        f"scale={width}:-2",
        "-q:v",
        "3",
        str(out_path),
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    return r.returncode == 0 and out_path.exists() and out_path.stat().st_size > 0


def analyze_video_frames(
    video_path: Path,
    out_dir: Path,
    scene_thresh: float = 0.28,
    max_cuts: int = 40,
) -> Dict[str, Any]:
    if not video_path.exists():
        raise FileNotFoundError(f"视频文件不存在: {video_path}")
    out_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = out_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    probe = probe_video(video_path)
    duration = probe["duration_sec"]
    fps = probe["fps"] or 30.0

    scene_cmd = [
        "ffmpeg",
        "-hide_banner",
        "-i",
        str(video_path),
        "-vf",
        f"select='gt(scene,{scene_thresh})',showinfo",
        "-an",
        "-f",
        "null",
        "-",
    ]
    scene_res = subprocess.run(scene_cmd, capture_output=True, text=True)
    raw_pts = [float(x) for x in re.findall(r"pts_time:([0-9]+(?:\.[0-9]+)?)", scene_res.stderr)]

    # 去重合并 0.35s 内的同一次转场抖动
    cut_times: List[float] = []
    for t in raw_pts:
        if t < 0.15 or (duration > 0 and t >= duration - 0.05):
            continue
        if not cut_times or (t - cut_times[-1]) >= 0.35:
            cut_times.append(round(t, 2))

    # 计算相邻镜长区间
    boundaries = [0.0] + cut_times + ([duration] if duration > 0 else [])
    intervals = [round(boundaries[i + 1] - boundaries[i], 2) for i in range(len(boundaries) - 1) if boundaries[i + 1] > boundaries[i]]
    if not intervals and duration > 0:
        intervals = [round(duration, 2)]

    avg_shot = round(sum(intervals) / len(intervals), 2) if intervals else 0.0
    med_shot = round(statistics.median(intervals), 2) if intervals else 0.0
    le_3s_count = sum(1 for d in intervals if d <= 3.05)
    le_4s_count = sum(1 for d in intervals if d <= 4.05)
    pct_le_3s = round(100.0 * le_3s_count / len(intervals), 1) if intervals else 0.0
    pct_le_4s = round(100.0 * le_4s_count / len(intervals), 1) if intervals else 0.0
    cuts_per_min = round(len(cut_times) / (duration / 60.0), 1) if duration > 0 else 0.0

    # 选择代表切点抽帧（含开头 0.0s + 均匀抽样最多 max_cuts 帧）
    sample_times: List[float] = [0.0]
    if cut_times:
        if len(cut_times) <= max_cuts:
            sample_times.extend(cut_times)
        else:
            step = (len(cut_times) - 1) / max(1, max_cuts - 1)
            picked = [cut_times[round(i * step)] for i in range(max_cuts)]
            sample_times.extend(picked)
    elif duration > 2.0:
        # 录屏口播场景变化较小时按均匀间隔补足关键参考帧
        count = min(16, max(4, int(duration // 10)))
        for i in range(1, count):
            sample_times.append(round(duration * i / count, 2))

    cuts_detail: List[Dict[str, Any]] = []
    for idx, ts in enumerate(sample_times):
        fname = f"cut_{idx:03d}_{ts:06.2f}s.jpg"
        fpath = frames_dir / fname
        ok = _extract_single_frame(video_path, ts, fpath, width=540)
        if not ok:
            continue
        prev_interval = 0.0
        if idx > 0:
            prev_interval = round(ts - sample_times[idx - 1], 2)
        cuts_detail.append(
            {
                "index": idx,
                "time_sec": ts,
                "frame_num": int(round(ts * fps)),
                "interval_from_prev_sample_sec": prev_interval,
                "image": f"frames/{fname}",
            }
        )

    # 生成 4x4 联系表（保证即使无场景切点也能产出清晰 4x4 缩略概览）
    contact_sheet = frames_dir / "contact_sheet.jpg"
    tile_fps = 16.0 / max(duration, 1.0)
    tile_cmd = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        str(video_path),
        "-vf",
        f"fps={tile_fps:.6f},scale=480:-2,tile=4x4",
        "-frames:v",
        "1",
        "-q:v",
        "3",
        str(contact_sheet),
    ]
    subprocess.run(tile_cmd, capture_output=True, text=True)

    observations: List[str] = []
    if pct_le_3s >= 60.0:
        observations.append(f"高频切换节奏：{pct_le_3s}% 镜头 ≤3 秒（中位镜长 {med_shot}s），符合高留存短间隔结构。")
    elif cut_times:
        observations.append(f"中速口播节奏：共检出 {len(cut_times)} 处明显切镜，平均每镜 {avg_shot}s（≤3 秒镜头占 {pct_le_3s}%）。")
    else:
        observations.append("检测到画面主基调平稳（如连续录屏/主镜稳拍），借鉴其微推拉与内部控件高亮来满足 2–3 秒视觉变化线。")
    if probe["width"] > probe["height"]:
        observations.append("原参考片为横屏构图，借鉴进我方 `1080×1440` 3:4 竖屏时需拆成上下或前后景结构：依口播语义自由选用半身退角（0.45×–0.95×）或实录前景+背后空间大字，配合全画幅对称构图铺排真实操作（仅确保真人口播讲话主体避开抖音点赞评论与底部标题区）或 `wufeng-motion-library` 纯代码组件。")
    else:
        observations.append("原参考片同为竖屏比例，可直接对照联系表构图与镜头节奏映射我方安全区，并拆解成无真人纯代码 TSX 沉淀入总库。")
    observations.append("v3.2 用完即焚清场提醒：当把无真人动效写法抽成纯代码 TSX/参数模板并入 wufeng-motion-library 后，请立即删除本地临时下载的参考原片与带人脸联系表以保护硬盘空间。")

    analysis = {
        "source_video": str(video_path),
        "output_dir": str(out_dir),
        "probe": probe,
        "pacing": {
            "scene_thresh": scene_thresh,
            "cut_count": len(cut_times),
            "cuts_per_minute": cuts_per_min,
            "avg_shot_sec": avg_shot,
            "median_shot_sec": med_shot,
            "pct_shots_le_3s": pct_le_3s,
            "pct_shots_le_4s": pct_le_4s,
            "cut_timestamps_sec": cut_times,
        },
        "contact_sheet": "frames/contact_sheet.jpg" if contact_sheet.exists() else "",
        "sampled_frames_count": len(cuts_detail),
        "cuts": cuts_detail,
        "observations": observations,
    }

    (out_dir / "analysis.json").write_text(
        json.dumps(analysis, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    md_lines = [
        f"# 对标视频逐帧节奏拆解报告",
        "",
        f"- **来源视频**：`{video_path}`",
        f"- **画幅与帧率**：`{probe['width']}×{probe['height']}` · `{probe['fps']} fps` · 时长 `{duration}s` · `{round(probe['size_bytes']/1024/1024, 1)} MB`",
        f"- **编解码与色彩**：`{probe['video_codec']}` / `{probe['audio_codec']}` · `{probe['color_primaries'] or 'unknown'}`",
        f"- **场景切点统计（阈值 `{scene_thresh}`）**：共 `{len(cut_times)}` 处切换（平均 `{cuts_per_min}` 次/分钟），平均镜长 `{avg_shot}s`，中位镜长 `{med_shot}s`",
        f"- **节奏分布**：`≤3s` 镜头占比 **`{pct_le_3s}%`** · `≤4s` 镜头占比 **`{pct_le_4s}%`**",
        f"- **4×4 全片概览联系表**：`{analysis['contact_sheet']}`",
        "",
        "## 自动化观察要点",
    ]
    for obs in observations:
        md_lines.append(f"- {obs}")
    md_lines.extend(
        [
            "",
            "## 关键帧采样索引",
            "",
            "| 序号 | 时间点 (s) | 对应帧号 | 相对上一采样间隔 (s) | 抽帧文件 |",
            "| :---: | :---: | :---: | :---: | :--- |",
        ]
    )
    for item in cuts_detail:
        md_lines.append(
            f"| {item['index']} | {item['time_sec']:.2f} | {item['frame_num']} | {item['interval_from_prev_sample_sec']:.2f} | `{item['image']}` |"
        )
    (out_dir / "拆解报告.md").write_text("\n".join(md_lines) + "\n", encoding="utf-8")
    return analysis


def main() -> int:
    parser = argparse.ArgumentParser(description="对标视频公开链接解析下载 + 逐帧节奏拆解工具")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--url", help="抖音/小红书/快手公开视频分享文本或链接")
    group.add_argument("--file", help="本地已下载好的对标视频路径")
    parser.add_argument("--out", required=True, help="输出分析结果目录")
    parser.add_argument("--scene-thresh", type=float, default=0.28, help="场景切点敏感度阈值（默认 0.28）")
    parser.add_argument("--max-cuts", type=int, default=40, help="最多抽取保存的关键帧数（默认 40）")
    parser.add_argument("--json", action="store_true", help="将结构化 JSON 结果输出至 stdout")
    args = parser.parse_args()

    out_dir = Path(args.out).expanduser().resolve()
    download_meta: Optional[Dict[str, Any]] = None

    try:
        if args.url:
            video_path, download_meta = download_from_share_text(args.url, out_dir)
        else:
            video_path = Path(args.file).expanduser().resolve()
        analysis = analyze_video_frames(
            video_path, out_dir, scene_thresh=args.scene_thresh, max_cuts=args.max_cuts
        )
        if download_meta:
            analysis["download"] = download_meta
            (out_dir / "analysis.json").write_text(
                json.dumps(analysis, ensure_ascii=False, indent=2), encoding="utf-8"
            )
        if args.json:
            print(json.dumps({"ok": True, "analysis": analysis}, ensure_ascii=False))
        else:
            print(f"OK: analyzed {video_path} -> {out_dir}")
        return 0
    except DownloadError as e:
        payload = {"ok": False, "code": e.code, "error": e.message}
        if args.json:
            print(json.dumps(payload, ensure_ascii=False))
        else:
            print(f"ERROR [{e.code}]: {e.message}", file=sys.stderr)
        return 2
    except Exception as e:
        payload = {"ok": False, "code": "internalError", "error": str(e)}
        if args.json:
            print(json.dumps(payload, ensure_ascii=False))
        else:
            print(f"ERROR: {e}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
