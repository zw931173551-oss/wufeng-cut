import {existsSync, linkSync, mkdirSync, mkdtempSync, rmSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const [entry, id, mode, output, ...numbers] = process.argv.slice(2);
if (!entry || !id || !output || !['preview', 'video'].includes(mode)) {
  throw Error('Usage: node render_remotion.mjs ENTRY ID preview DIRECTORY FRAME [FRAME ...] | video OUTPUT [START END]');
}
const frames = numbers.map(Number);
if (frames.some(frame => !Number.isInteger(frame) || frame < 0)) {
  throw Error('Use nonnegative integer frames on the composition timeline.');
}
if (mode === 'preview' && frames.length === 0) {
  throw Error('Provide at least one frame to preview.');
}
if (mode === 'video' && frames.length !== 0 && (frames.length !== 2 || frames[0] >= frames[1])) {
  throw Error('Provide either no bounds or a start and exclusive end frame.');
}

const destination = resolve(output);
if (existsSync(destination)) {
  throw Error(`Choose a fresh output path: ${destination}`);
}
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE;
const options = {
  ...(browserExecutable ? {browserExecutable} : {}),
  chromiumOptions: {gl: 'angle'}, timeoutInMilliseconds: 90000, logLevel: 'warn',
};
const serveUrl = await bundle({entryPoint: resolve(entry), logLevel: 'warn'});
const composition = await selectComposition({serveUrl, id, ...options});
const {durationInFrames} = composition;

if (mode === 'preview') {
  if (frames.some(frame => frame >= durationInFrames)) {
    throw Error('Preview frame is outside the composition.');
  }
  mkdirSync(dirname(destination), {recursive: true});
  mkdirSync(destination);
  for (const frame of new Set(frames)) {
    await renderStill({
      composition, serveUrl, frame, imageFormat: 'png',
      output: resolve(destination, `frame-${frame}.png`), ...options,
    });
  }
} else {
  const [start, end] = frames.length ? frames : [0, durationInFrames];
  if (end > durationInFrames) {
    throw Error('The requested range exceeds the composition.');
  }
  mkdirSync(dirname(destination), {recursive: true});
  const scratch = mkdtempSync(resolve(dirname(destination), '.remotion-'));
  try {
    const picture = resolve(scratch, 'picture.mp4');
    await renderMedia({
      composition, serveUrl, frameRange: [start, end - 1], muted: true, codec: 'h264',
      pixelFormat: 'yuv420p', crf: 17, colorSpace: 'bt709', outputLocation: picture,
      ...options,
    });
    linkSync(picture, destination);
  } finally {
    rmSync(scratch, {recursive: true});
  }
}
console.log(destination);
