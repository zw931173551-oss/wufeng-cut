import {staticFile} from 'remotion';
import timeline from './timeline.json';
import rawPlates from './plates.json';

export type Rect = readonly [number, number, number, number];
export type Layer = 'backdrop' | 'portrait' | 'dataWall' | 'gauge' | 'navigation' | 'captions';
export type Plate = readonly [number, number, number, number, string];
export type FramePlates = Readonly<Partial<Record<Layer, Plate>>>;
export type ScoreKeyframe = readonly [number, number];

export const firstFrame = timeline.firstFrame;
export const durationInFrames = timeline.endFrame - firstFrame;
export const [width, height] = timeline.canvas;
export const fps = timeline.fps;
export const plateOrder: Layer[] = ['backdrop', 'portrait', 'dataWall', 'gauge', 'navigation', 'captions'];
export const plates = rawPlates as unknown as readonly FramePlates[];
export const defaultScore: ScoreKeyframe[] = timeline.score.map(([frame, value]) => [frame, value]);
export const captionCues = timeline.captions as [number, string][];
export const plateSrc = (file: string) => staticFile(`data-wall-50/${file}`);

export const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const sweep = (frame: number, start: number, span: number) => clamp((frame - start) / span);

export function rectAt(frame: number, key: 'portrait' | 'board' | 'gauge'): Rect {
  const keys = timeline[key] as [number, Rect][];
  for (let index = 1; index < keys.length; index++) {
    const [end, right] = keys[index];
    if (frame >= end) continue;
    const [start, left] = keys[index - 1];
    return left.map((position, axis) => lerp(position, right[axis], sweep(frame, start, end - start))) as unknown as Rect;
  }
  return keys.at(-1)![1];
}

export function scoreAt(frame: number, keys: readonly ScoreKeyframe[]): number {
  if (!keys.length) return 0;
  for (let index = 1; index < keys.length; index++) {
    const [end, right] = keys[index];
    if (frame >= end) continue;
    const [start, left] = keys[index - 1];
    return Math.round(lerp(left, right, sweep(frame, start, end - start)));
  }
  return keys.at(-1)![1];
}
