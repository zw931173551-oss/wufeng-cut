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
    `[无锋口播 · douyin-talking-head-edit 5.0]`,
    `- 仅在口播相关任务中生效。动工程前运行 python3 "${path.join(SKILL_DIR, 'scripts', 'wufeng.py')}" read，完整读取主文、六份参考与技术底线。输出截断须补读。`,
    `- 先核实授权与旧决定，听原片，定封面、标题和文案，每镜六问再出分镜。试剪确认后才剪全片。续剪不覆盖工程，单纯问答不剪辑。`,
    `- 看真实截图、操作和结果时，同步讲话的人物退角让位。无黑底进度条。按内容选用库组件，区分原样、改编、自写和无需动效。`,
    `- 按主文逐步执行 plan、source、inspect、finish。看实际导出，导演、观众、技术三遍自审并独立实听。禁止用自测通过代替验收。`,
    `- 当前索引共 ${cnt.total_ready ?? '待核'} 个组件，含 OrenCut ${cnt.orencut ?? '待核'} 个和 Video Shotcraft ${cnt.video_shotcraft ?? '待核'} 个。默认使用公开版合成曲 crisp_studio_108bpm.m4a。`,
    memText ? `\n## 当前工程交接记忆\n${memText}` : '',
  ].filter(Boolean).join('\n');

  process.stdout.write(JSON.stringify({ injectSteps: [{ systemMessage: { systemMessage: msg } }] }));
}

main().catch(() => process.stdout.write('{}'));
