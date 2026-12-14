import {CAPTIONS, SOURCE_START_FRAME, SOURCE_END_FRAME} from './timeline.mjs';

export const SOURCE_W = 1920;
export const SOURCE_H = 1080;
export const SOURCE_CAPTION = {x:592,y:998,width:736,height:68};
export const MATERIALS = [
  {id:'wall', label:'原片风格库图墙', from:SOURCE_START_FRAME, to:185},
  {id:'atlas', label:'原片环形视觉图鉴', from:181, to:226},
  {id:'white', label:'原片白模近景', from:222, to:269},
  {id:'motion', label:'原片运镜与小动画', from:266, to:326},
  {id:'white-return', label:'原片白模回扫', from:322, to:SOURCE_END_FRAME},
  {id:'exit', label:'原片相框图鉴入场', from:328, to:SOURCE_END_FRAME},
];
// Measured in the dark gaps in the same 1920×1080 clock, not editorial cuts.
const SEAMS = {
  181:['wall','atlas',1418], 182:['wall','atlas',1334], 183:['wall','atlas',1120], 184:['wall','atlas',750],
  222:['atlas','white',1338], 223:['atlas','white',1278], 224:['atlas','white',950], 225:['atlas','white',702],
  266:['white','motion',1130], 267:['white','motion',860], 268:['white','motion',530],
  322:['white-return','motion',186], 323:['white-return','motion',474], 324:['white-return','motion',800], 325:['white-return','motion',1150],
  328:['exit','white-return',784], 329:['exit','white-return',1616],
};

export function apertures(frame) {
  if (frame < SOURCE_START_FRAME || frame >= SOURCE_END_FRAME) return [];
  const seam = SEAMS[frame];
  if (seam) return [{id:seam[0],left:0,right:seam[2]},{id:seam[1],left:seam[2],right:SOURCE_W}];
  const material = MATERIALS.find(({from,to})=>frame>=from&&frame<to);
  return material ? [{id:material.id,left:0,right:SOURCE_W}] : [];
}

export function sourceCaptionAt(f) {
  let skipped = 0;
  for (const {from, to} of CAPTIONS) {
    if (f >= from && f < to) return {frame: skipped + f - from};
    skipped += to - from;
  }
  return null;
}
