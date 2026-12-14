import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { fileURLToPath } from 'node:url';

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_DIR = path.join(PLUGIN_ROOT, 'skills', 'douyin-talking-head-edit');
const BUNDLED_LIB = path.join(SKILL_DIR, 'assets', 'motion-library');
function activeRoot(dir) {
  const explicit = process.env.WUFENG_EDIT_ROOT;
  if (explicit && fs.existsSync(explicit)) return path.resolve(explicit);
  const desktop = path.join(os.homedir(), 'Desktop', '剪辑工程');
  for (let p = path.resolve(dir); ; p = path.dirname(p)) {
    if (p === desktop || (fs.existsSync(path.join(p, 'AGENTS.md')) &&
        fs.existsSync(path.join(p, '00-交接记忆')))) return p;
    if (path.dirname(p) === p) return path.resolve(dir);
  }
}

function safeReadText(filePath) {
  try { return fs.readFileSync(filePath, 'utf8'); } catch { return ''; }
}
function safeReadJson(filePath) {
  try { return JSON.parse(fs.readFileSync(filePath, 'utf8')); } catch { return null; }
}

function detectActiveEditingDir(input) {
  const candidates = [];
  if (typeof input?.cwd === 'string' && input.cwd) candidates.push(input.cwd);
  if (Array.isArray(input?.workspacePaths)) {
    for (const p of input.workspacePaths) if (typeof p === 'string' && p) candidates.push(p);
  }
  for (const c of candidates) {
    if (
      c.includes('剪辑') ||
      fs.existsSync(path.join(c, 'edl.json')) ||
      fs.existsSync(path.join(c, 'storyboard_manifest.json')) ||
      fs.existsSync(path.join(c, 'remotion', 'scripts', 'render_episode.mjs'))
    ) {
      return c;
    }
  }
  return null;
}

async function main() {
  let rawInput = '';
  for await (const chunk of process.stdin) rawInput += chunk;
  let input = {};
  try { input = rawInput.trim() ? JSON.parse(rawInput) : {}; } catch { input = {}; }

  const activeDir = detectActiveEditingDir(input);
  if (!activeDir) {
    process.stdout.write('{}');
    return;
  }

  const readyIdx = safeReadJson(path.join(BUNDLED_LIB, 'remotion_ready_index.json'));
  const cnt = readyIdx?.counts || {};
  const memFile = path.join(activeRoot(activeDir), '00-交接记忆', 'EDIT_MEMORY_LATEST.md');
  const memText = safeReadText(memFile).split(/\r?\n/).slice(0, 24).join('\n').trim();

  const msg = [
    `[douyin-talking-head-edit · v4.3 通用 AGY 自包含 21 道零冲突硬门禁实时上下文]`,
    `- 分镜先读 ${path.join(SKILL_DIR, 'references', 'editing-example.md')}。聊天和判断留 A-roll，评论、操作和结果用真实脱敏 B-roll，motion 只解释。按原声标明切入和回人点，缺素材先列缺口，不仿造实录。`,
    `- 🎬 一键初始化新视频工程: python3 "${path.join(SKILL_DIR, 'scripts', 'init_episode.py')}" --project-dir "<新工程目录>" --video "<原口播视频.mp4>"`,
    `- 🔒 唯一共享混音引擎(人声100%/BGM-40%/SFX-50% + 0/+2/+4半音升调): python3 "${path.join(SKILL_DIR, 'scripts', 'mix_episode_audio.py')}" --voice audio/voice.wav --manifest storyboard_manifest.json --out audio/mix_final.wav --tracks-dir audio/tracks --metrics-out audio/audio_metrics.json`,
    `- 🛡️ 21 道零冲突硬门禁裁判器: python3 "${path.join(SKILL_DIR, 'scripts', 'verify_hard_gates.py')}" --manifest storyboard_manifest.json --check-docs --tsx remotion/src/scenes/EpisodeMain.tsx --edl edl.json --video output/final.mp4`,
    `- 📦 自包含内置武器库: ${cnt.total_ready ?? 52} 款可编译真 Remotion 组件(柱子哥tz=${cnt.tzfilm_pure ?? 6} · 猫学长zjucat=${cnt.zjucat_pure ?? 5} · 3D白模wm=${cnt.whitemodels ?? 10} · 一页枝鸥yiyizhiou=${cnt.yiyizhiou_overlay ?? 25} · 可选ddde=${cnt.ddde_styles ?? 6}) + ${cnt.sfx_tactile_custom ?? 6} 款定制触感短音 + 内置经典驻场曲 crisp_studio_108bpm.m4a`,
    memText ? `\n## 当前工程交接记忆\n${memText}` : '',
  ].filter(Boolean).join('\n');

  process.stdout.write(JSON.stringify({ injectSteps: [{ systemMessage: { systemMessage: msg } }] }));
}

main().catch(() => process.stdout.write('{}'));
