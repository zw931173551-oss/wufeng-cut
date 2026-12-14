export const FPS = 30;
export const SOURCE_START_FRAME = 139;
export const SOURCE_END_FRAME = 330;
export const DURATION = SOURCE_END_FRAME - SOURCE_START_FRAME;
export const SCENES = [
  {id: 'library', from: SOURCE_START_FRAME, to: 185},
  {id: 'atlas', from: 181, to: 226},
  {id: 'white', from: 222, to: 269},
  {id: 'motion', from: 266, to: 326},
  {id: 'white-return', from: 322, to: SOURCE_END_FRAME},
  {id: 'exit', from: 328, to: SOURCE_END_FRAME},
];

// Approximate screen-space poses in 960×540 units between the observed overlap frames.
// Outgoing and incoming poses are separate: the artwork has different projected widths.
export const PANS = [
  {out: [[177,0],[179,-130],[181,-285],[183,-498],[185,-985]], in: [[180,1090],[181,925],[183,595],[185,271],[189,0]]},
  {out: [[218,0],[220,-137],[222,-372],[224,-641],[226,-990]], in: [[221,1100],[222,999],[224,720],[226,322],[231,0]]},
  {out: [[261,0],[263,-209],[266,-715],[269,-1020]], in: [[265,1150],[266,830],[268,582],[270,292],[274,0]]},
  {out: [[319,0],[321,118],[323,468],[325,797],[326,978]], in: [[321,-1100],[322,-935],[324,-803],[325,-710],[326,-424],[327,-32]]},
  {out: [[327,0],[328,483],[329,710],[330,960]], in: [[327,-1100],[328,-745],[329,-115],[330,-55],[332,0]]},
];
const WALL_ENTRANCE = [[138,1100],[139,875],[141,380],[143,28],[145,0]];

export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const progress = (f, from, to) => clamp01((f - from) / (to - from));
export const ease = (t) => t * t * (3 - 2 * t);

const interpolatePoses = (f, poses) => {
  const next = poses.findIndex(([at]) => f < at);
  if (next === -1) return poses.at(-1)[1];
  if (next === 0) return poses[0][1];
  const [a,x] = poses[next - 1], [b,y] = poses[next];
  return x + (y - x) * progress(f, a, b);
};

export function sceneLayersAt(f) {
  return SCENES.flatMap(({id, from, to}, i) => {
    if (f < from || f >= to) return [];
    const enter = i === 0 ? WALL_ENTRANCE : PANS[i - 1].in;
    const leave = PANS[i];
    const offset = (frame) => {
      const a = interpolatePoses(frame, enter);
      const b = leave ? interpolatePoses(frame, leave.out) : 0;
      return a + b;
    };
    const x = offset(f);
    const velocity = (offset(f + 0.5) - offset(f - 0.5));
    return [{id, x, velocity, trail: Math.min(id === 'white-return' ? 104 : 95, Math.abs(velocity) * 0.5)}];
  });
}

export const CAPTIONS = [
  {from: SOURCE_START_FRAME, to: 149, text: '而是这些东西'},
  {from: 328, to: 330, text: '为了做出百万博主的视频动效'},
];
export const captionAt = (f, cues = CAPTIONS) => cues.find(({from, to}) => f >= from && f < to);

export const CHAPTERS = [
  {from: 149, to: 176, index:'01 / 04', accent:'#ff86a1', title:'我的风格库', detail:'我做过的每一种画面风格'},
  {from: 190, to: 218, index:'02 / 04', accent:'#55dfcc', title:'视觉图鉴', count:'504', detail:' 种视觉风格'},
  {from: 232, to: 260, index:'03 / 04', accent:'#f7faf9', title:'白模', count:'197', detail:' 个动作 · 只留动作本身'},
  {from: 274, to: 302, index:'04 / 04', accent:'#b69aff', title:'动效小动画', detail:'运镜 · 转场 · 动态图形'},
];
