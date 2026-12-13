#!/usr/bin/env bash
set -euo pipefail

# 嵌入「五分钟同款」真人封面至成片前 0.20s（默认 30fps 前 6 帧），第 7 帧起无缝接续正文与原声。
# 强制使用本机 Apple Silicon 硬件编码器 h264_videotoolbox（或通过 COVER_VIDEO_CODEC=hevc_videotoolbox 指定）+ aac。

if [[ $# -lt 3 || $# -gt 4 ]]; then
  echo "用法: $0 <封面图路径> <正文视频MP4> <输出视频MP4> [封面帧数,默认6]" >&2
  exit 2
fi

COVER_IMG="$1"
BODY_MP4="$2"
OUT_MP4="$3"
COVER_FRAMES="${4:-6}"
FPS=30
VIDEO_CODEC="${COVER_VIDEO_CODEC:-h264_videotoolbox}"

if [[ ! -f "$COVER_IMG" ]]; then
  echo "错误: 封面图不存在: $COVER_IMG" >&2
  exit 1
fi
if [[ ! -f "$BODY_MP4" ]]; then
  echo "错误: 正文视频不存在: $BODY_MP4" >&2
  exit 1
fi
if ! [[ "$COVER_FRAMES" =~ ^[0-9]+$ ]] || [[ "$COVER_FRAMES" -lt 1 ]]; then
  echo "错误: 封面帧数必须为正整数，当前为: $COVER_FRAMES" >&2
  exit 1
fi
if [[ "$VIDEO_CODEC" != "h264_videotoolbox" && "$VIDEO_CODEC" != "hevc_videotoolbox" ]]; then
  echo "错误: 仅允许硬件编码 h264_videotoolbox 或 hevc_videotoolbox，当前为: $VIDEO_CODEC" >&2
  exit 1
fi

command -v ffmpeg >/dev/null 2>&1 || { echo "错误: 未找到 ffmpeg" >&2; exit 1; }
command -v ffprobe >/dev/null 2>&1 || { echo "错误: 未找到 ffprobe" >&2; exit 1; }

COVER_DUR=$(awk -v f="$COVER_FRAMES" -v fps="$FPS" 'BEGIN { printf "%.6f", f / fps }')
mkdir -p "$(dirname "$OUT_MP4")"

# 探测正文是否有音轨及采样率/声道数
AUDIO_INFO=$(ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate,channels -of default=noprint_wrappers=1:nokey=1 "$BODY_MP4" || true)
HAS_AUDIO=0
SR=48000
CH=2
if [[ -n "${AUDIO_INFO//[$'\t\r\n ']/}" ]]; then
  HAS_AUDIO=1
  SR=$(echo "$AUDIO_INFO" | sed -n '1p')
  CH=$(echo "$AUDIO_INFO" | sed -n '2p')
  [[ -z "$SR" || "$SR" == "N/A" ]] && SR=48000
  [[ -z "$CH" || "$CH" == "N/A" ]] && CH=2
fi

if [[ "$CH" -eq 1 ]]; then
  CH_LAYOUT="mono"
else
  CH_LAYOUT="stereo"
fi

if [[ "$HAS_AUDIO" -eq 1 ]]; then
  ffmpeg -hide_banner -loglevel error -y \
    -loop 1 -framerate "$FPS" -t "$COVER_DUR" -i "$COVER_IMG" \
    -i "$BODY_MP4" \
    -f lavfi -t "$COVER_DUR" -i "anullsrc=channel_layout=${CH_LAYOUT}:sample_rate=${SR}" \
    -filter_complex "\
[0:v]scale=1080:1440:force_original_aspect_ratio=increase,crop=1080:1440,setsar=1,fps=${FPS},format=yuv420p[cv];\
[1:v]scale=1080:1440:force_original_aspect_ratio=decrease,pad=1080:1440:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=${FPS},format=yuv420p[bv];\
[2:a]aformat=sample_fmts=fltp:sample_rates=${SR}:channel_layouts=${CH_LAYOUT}[ca];\
[1:a]aformat=sample_fmts=fltp:sample_rates=${SR}:channel_layouts=${CH_LAYOUT}[ba];\
[cv][ca][bv][ba]concat=n=2:v=1:a=1[v][a]" \
    -map "[v]" -map "[a]" \
    -c:v "$VIDEO_CODEC" -b:v 10M -pix_fmt yuv420p \
    -c:a aac -b:a 192k \
    -movflags +faststart \
    "$OUT_MP4"
else
  ffmpeg -hide_banner -loglevel error -y \
    -loop 1 -framerate "$FPS" -t "$COVER_DUR" -i "$COVER_IMG" \
    -i "$BODY_MP4" \
    -filter_complex "\
[0:v]scale=1080:1440:force_original_aspect_ratio=increase,crop=1080:1440,setsar=1,fps=${FPS},format=yuv420p[cv];\
[1:v]scale=1080:1440:force_original_aspect_ratio=decrease,pad=1080:1440:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=${FPS},format=yuv420p[bv];\
[cv][bv]concat=n=2:v=1:a=0[v]" \
    -map "[v]" \
    -c:v "$VIDEO_CODEC" -b:v 10M -pix_fmt yuv420p \
    -movflags +faststart \
    "$OUT_MP4"
fi

echo "✅ swap_cover.sh 完成（封面 ${COVER_FRAMES} 帧 / ${COVER_DUR}s，编码 ${VIDEO_CODEC}）-> $OUT_MP4"
ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate -of json "$OUT_MP4"
