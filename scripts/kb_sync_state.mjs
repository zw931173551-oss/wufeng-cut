import os from 'node:os';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PLUGIN_ROOT = path.resolve(__dirname, '..');
export const KB_ROOT = os.homedir() + '/Documents/GitHub/knowledge-base';
export const KB_INBOX = path.join(KB_ROOT, '00-收件箱（暂存）');
export const KB_CARDS = path.join(KB_ROOT, '05-原子库（卡片）');
export const DEFAULT_STATE_FILE = path.join(PLUGIN_ROOT, '.kb-sync-state.json');

export const TRACKED_FILES = {
  'SKILL.md': path.join(PLUGIN_ROOT, 'skills/douyin-talking-head-edit/SKILL.md'),
  'AGENTS.md': path.join(PLUGIN_ROOT, 'rules/AGENTS.md'),
  'edit-handoff/SKILL.md': path.join(PLUGIN_ROOT, 'skills/edit-handoff/SKILL.md'),
  'local-preferences.md': path.join(
    PLUGIN_ROOT,
    'skills/douyin-talking-head-edit/references/local-preferences.md',
  ),
  'video-publish-cleanup.md': os.homedir() + '/.gemini/config/rules/video-publish-cleanup.md',
};

export function getStateFilePath() {
  const override = process.env.KB_SYNC_STATE_PATH;
  return override && override.trim() ? path.resolve(override.trim()) : DEFAULT_STATE_FILE;
}

function sha256Short(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
}

function extractSkillVersion(skillFilePath) {
  try {
    const content = fs.readFileSync(skillFilePath, 'utf8');
    const match = content.match(/v\d+\.\d+(?:\.\d+)?/);
    return match ? match[0] : 'unknown';
  } catch {
    return 'unknown';
  }
}

function safeReadJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

export function computeSkillState() {
  const files = {};
  const chunks = [];

  for (const key of Object.keys(TRACKED_FILES)) {
    const filePath = TRACKED_FILES[key];
    let hash = 'MISSING';
    try {
      const buf = fs.readFileSync(filePath);
      hash = sha256Short(buf);
    } catch {
      hash = 'MISSING';
    }
    files[key] = hash;
    chunks.push(`${key}:${hash}\n`);
  }

  const fingerprint = sha256Short(Buffer.from(chunks.join(''), 'utf8'));
  const version = extractSkillVersion(TRACKED_FILES['SKILL.md']);

  return {
    version,
    fingerprint,
    files,
  };
}

function resolveCardPath(state) {
  if (!state) return null;
  if (typeof state.card_path === 'string' && state.card_path && fs.existsSync(state.card_path)) {
    return state.card_path;
  }
  if (typeof state.card_filename === 'string' && state.card_filename) {
    const inboxCandidate = path.join(KB_INBOX, state.card_filename);
    if (fs.existsSync(inboxCandidate)) return inboxCandidate;
    const cardsCandidate = path.join(KB_CARDS, state.card_filename);
    if (fs.existsSync(cardsCandidate)) return cardsCandidate;
  }
  return null;
}

export function checkKbSync() {
  const stateFile = getStateFilePath();
  const state = safeReadJson(stateFile);
  const current = computeSkillState();
  const resolvedCardPath = resolveCardPath(state);
  const cardExists = Boolean(resolvedCardPath);

  const changedFiles = [];
  if (!state || typeof state.files !== 'object' || !state.files) {
    changedFiles.push(...Object.keys(TRACKED_FILES));
  } else {
    for (const key of Object.keys(TRACKED_FILES)) {
      if (state.files[key] !== current.files[key]) {
        changedFiles.push(key);
      }
    }
  }

  const inSync = Boolean(state && state.fingerprint === current.fingerprint && cardExists);

  return {
    inSync,
    current,
    state,
    cardExists,
    resolvedCardPath,
    changedFiles,
  };
}

export function recordKbSync(cardPathInput) {
  if (!cardPathInput || typeof cardPathInput !== 'string') {
    throw new Error('请提供已写入的知识库卡片路径');
  }
  const absCardPath = path.resolve(cardPathInput);
  if (!absCardPath.startsWith(KB_ROOT + path.sep)) {
    throw new Error(`卡片路径必须位于知识库目录内 (${KB_ROOT}): ${absCardPath}`);
  }
  if (!fs.existsSync(absCardPath)) {
    throw new Error(`知识库卡片文件不存在: ${absCardPath}`);
  }

  const current = computeSkillState();
  const payload = {
    version: current.version,
    fingerprint: current.fingerprint,
    files: current.files,
    card_path: absCardPath,
    card_filename: path.basename(absCardPath),
    synced_at: new Date().toISOString(),
  };

  const stateFile = getStateFilePath();
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  return payload;
}

function runCli() {
  const args = process.argv.slice(2);
  if (args.includes('--check')) {
    const asJson = args.includes('--json');
    const res = checkKbSync();
    if (asJson) {
      process.stdout.write(JSON.stringify(res, null, 2) + '\n');
    } else if (res.inSync) {
      process.stdout.write(
        `OK: 已同步知识库 (${res.current.version} · fingerprint=${res.current.fingerprint} · card=${res.state.card_filename})\n`,
      );
    } else {
      process.stdout.write(
        `OUT_OF_SYNC: ${res.current.version} fingerprint=${res.current.fingerprint} changed=[${res.changedFiles.join(', ')}] cardExists=${res.cardExists}\n`,
      );
    }
    process.exitCode = res.inSync ? 0 : 2;
    return;
  }

  const recordIdx = args.indexOf('--record');
  if (recordIdx !== -1) {
    const cardArg = args[recordIdx + 1];
    try {
      const payload = recordKbSync(cardArg);
      process.stdout.write(JSON.stringify(payload, null, 2) + '\n');
      process.exitCode = 0;
    } catch (err) {
      process.stderr.write(`ERROR: ${err?.message || String(err)}\n`);
      process.exitCode = 1;
    }
    return;
  }

  process.stderr.write(
    'Usage:\n  node kb_sync_state.mjs --check [--json]\n  node kb_sync_state.mjs --record <kb-card-path>\n',
  );
  process.exitCode = 1;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  runCli();
}
