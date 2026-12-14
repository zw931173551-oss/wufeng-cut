#!/bin/bash
set -euo pipefail

PKG_DIR="$(cd "$(dirname "$0")" && pwd -P)"
AGY_PLUGIN_DIR="$HOME/.gemini/config/plugins/douyin-talking-head-edit"
CODEX_SKILLS_DIR="$HOME/.codex/skills"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export PYTHONDONTWRITEBYTECODE=1

case "${1:-}" in
  ""|--with-codex) ;;
  *) echo "用法：bash 一键安装到反重力AGY.command [--with-codex]" >&2; exit 2 ;;
esac
for tool in python3 ffmpeg ffprobe rsync; do
  if ! command -v "$tool" >/dev/null; then
    echo "请先安装 $tool，再运行此脚本。" >&2; exit 1
  fi
done
if [ ! -f "$PKG_DIR/skills/douyin-talking-head-edit/SKILL.md" ]; then
  echo "请先解压完整的 wufeng-cut 文件夹。" >&2; exit 1
fi
BACKUP_ROOT=""
install_tree() {
  local src="$1" dst="$2" label="$3"
  local opts=(-a --exclude=.git --exclude=.DS_Store --exclude=__pycache__ --exclude=一键安装到反重力AGY.command)
  if [ -L "$dst" ]; then
    echo "目标目录是符号链接，请手动安装到目标位置：$dst" >&2; exit 1
  fi
  mkdir -p "$dst"
  if [ "$(cd "$dst" && pwd -P)" = "$(cd "$src" && pwd -P)" ]; then return; fi
  if [ -n "$(ls -A "$dst")" ]; then
    if [ -z "$BACKUP_ROOT" ]; then
      mkdir -p "$HOME/.wufeng-cut-backups"
      BACKUP_ROOT="$(mktemp -d "$HOME/.wufeng-cut-backups/install.XXXXXXXX")"
      echo "原文件备份目录 $BACKUP_ROOT"
    fi
    mkdir -p "$BACKUP_ROOT/$label"
    rsync -a "$dst/" "$BACKUP_ROOT/$label/"
    if [ -f "$dst/${4:-}assets/motion-library/scripts/daily_douyin_creators.json" ]; then
      opts+=(--exclude=daily_douyin_creators.json)
    fi
    if [ -f "$dst/${4:-}assets/motion-library/components/absorbed-custom/manifest-absorbed.json" ]; then
      opts+=(--exclude=manifest-absorbed.json)
    fi
  fi
  rsync "${opts[@]}" "$src/" "$dst/"
}

echo "[1/4] 安装无锋口播 v5.0 到 $AGY_PLUGIN_DIR"
install_tree "$PKG_DIR" "$AGY_PLUGIN_DIR" agy "skills/douyin-talking-head-edit/"
SKILL_SCRIPTS="$AGY_PLUGIN_DIR/skills/douyin-talking-head-edit/scripts"
MOTION_SCRIPTS="$AGY_PLUGIN_DIR/skills/douyin-talking-head-edit/assets/motion-library/scripts"
chmod +x "$SKILL_SCRIPTS/"*.py "$SKILL_SCRIPTS/"*.sh "$MOTION_SCRIPTS/"*.py

echo ""
echo "========================================================"
echo " [2/4] 按当前电脑芯片自动编译原生像素质检与 30fps 抠像加速工具"
echo "========================================================"
if command -v swiftc >/dev/null 2>&1; then
  for tool in inspect_stills fill_matting_30fps face_zoom_crop ocr_caption_strip; do
    if [ -f "$SKILL_SCRIPTS/${tool}.swift" ]; then
      swiftc -O "$SKILL_SCRIPTS/${tool}.swift" -o "$SKILL_SCRIPTS/${tool}"
      echo "  ✔ 已编译原生加速工具: $tool"
    fi
  done
else
  echo "未检测到 swiftc，Apple Vision 和原生像素检查需要先安装 Xcode 命令行工具。"
fi

echo ""
echo "========================================================"
echo " [3/4] 构建本地零真人动效总库索引 + 自进化对标吸收闭环自检"
echo "========================================================"
python3 "$MOTION_SCRIPTS/build_pure_catalog.py"
python3 "$MOTION_SCRIPTS/absorb_benchmark_effect.py" --self-test
python3 "$SKILL_SCRIPTS/wufeng.py" read >/dev/null
echo "无锋口播主文、六份参考、技术底线和组件索引可读取。"

echo ""
echo "========================================================"
echo " [4/4] 实跑 21 项剪辑检查 + 0/+2/+4 半音共享混音自检"
echo "========================================================"
python3 "$SKILL_SCRIPTS/verify_hard_gates.py" --self-test
python3 "$SKILL_SCRIPTS/verify_animation_events.py" --self-test

echo ""

if [ "${1:-}" = "--with-codex" ]; then
  install_tree "$PKG_DIR/skills/douyin-talking-head-edit" "$CODEX_SKILLS_DIR/douyin-talking-head-edit" codex
  install_tree "$PKG_DIR/skills/edit-handoff" "$CODEX_SKILLS_DIR/edit-handoff" handoff
  python3 "$CODEX_SKILLS_DIR/douyin-talking-head-edit/assets/motion-library/scripts/build_pure_catalog.py"
fi
echo "AGY 插件安装和本机自检完成。每日巡检需单独启用。"
echo "👉 如需开启每天 21:30 自动巡检对标抖音账号新视频，可随时运行："
echo "   python3 \"$MOTION_SCRIPTS/daily_douyin_benchmark_sync.py\" --install-timer"
echo "👉 现在直接打开反重力 (AGY)，把任意口播视频丢进对话说："
echo "   “用无锋口播先听原片，给我看封面、标题和文案” 即可开始！"
