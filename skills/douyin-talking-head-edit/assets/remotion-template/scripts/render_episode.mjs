import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';

import {fileURLToPath} from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entryPoint = path.join(rootDir, 'src', 'index.ts');

function detectLocalBrowser() {
  if (process.env.REMOTION_BROWSER_EXECUTABLE && fs.existsSync(process.env.REMOTION_BROWSER_EXECUTABLE)) {
    return process.env.REMOTION_BROWSER_EXECUTABLE;
  }
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined; // Let Remotion auto-download/use managed headless shell if no local browser found
}

const browserExecutable = detectLocalBrowser();
const mode = process.argv[2] || 'chapters';
const bundleLocation = await bundle({entryPoint});

if (mode === 'still') {
  const [, , , compId, frameStr, outRel] = process.argv;
  const comp = await selectComposition({serveUrl: bundleLocation, id: compId, browserExecutable});
  const outPath = path.resolve(rootDir, outRel);
  fs.mkdirSync(path.dirname(outPath), {recursive: true});
  await renderStill({
    composition: comp,
    serveUrl: bundleLocation,
    output: outPath,
    frame: Number(frameStr),
    imageFormat: 'jpeg',
    jpegQuality: 92,
    browserExecutable,
  });
  console.log(`Rendered still ${compId}:${frameStr} -> ${outPath}`);
} else if (mode === 'stills-batch') {
  const spec = process.argv[3] || '';
  for (const entry of spec.split(',').filter(Boolean)) {
    const [compId, frameStr, outRel] = entry.split(':');
    const comp = await selectComposition({serveUrl: bundleLocation, id: compId, browserExecutable});
    const outPath = path.resolve(rootDir, outRel);
    fs.mkdirSync(path.dirname(outPath), {recursive: true});
    await renderStill({
      composition: comp,
      serveUrl: bundleLocation,
      output: outPath,
      frame: Number(frameStr),
      imageFormat: 'jpeg',
      jpegQuality: 92,
      browserExecutable,
    });
    console.log(`Rendered still ${compId}:${frameStr} -> ${outPath}`);
  }
} else {
  const ids = process.argv.slice(3);
  const outDir = path.resolve(rootDir, '../output');
  fs.mkdirSync(outDir, {recursive: true});
  for (const id of ids) {
    const comp = await selectComposition({serveUrl: bundleLocation, id, browserExecutable});
    const outMp4 = path.join(outDir, `${id}_video_only.mp4`);
    console.log(`Rendering ${id} (${comp.durationInFrames} frames) via ${browserExecutable || 'Remotion Managed Browser'}...`);
    await renderMedia({
      composition: comp,
      serveUrl: bundleLocation,
      codec: 'h264',
      outputLocation: outMp4,
      browserExecutable,
      concurrency: 4,
      overwrite: true,
      muted: true,
    });
    console.log(`Done -> ${outMp4}`);
  }
}
