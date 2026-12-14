export const DESIGN_W = 1920;
export const DESIGN_H = 1080;
export const DESIGN_FPS = 30;
export const DESIGN_FRAMES = 202;
export const CHART_CARDS_DURATION = DESIGN_FRAMES / DESIGN_FPS;
export const CARD_W = 292;
export const CARD_H = 182;
export const RING = {x: 1104, y: 522, r: 171};
const ORIGIN = {x: 1118, y: 504};
const GROUP_X = [335, 765, 1196, 1626];
const GROUP_Y = [489, 491, 493, 493];
const unit = (v: number) => Math.max(0, Math.min(1, v));
const phase = (t: number, from: number, to: number) => unit((t - from) / (to - from));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const out = (p: number) => 1 - (1 - p) ** 3;
const smooth = (p: number) => p * p * (3 - 2 * p);
const tween = (t: number, a: number, b: number) => smooth(phase(t, a, b));
const back = (p: number, force = 1.02) => 1 + (force + 1) * (p - 1) ** 3 + force * (p - 1) ** 2;

type Pose = {x: number; y: number; scale: number; roll: number; yaw: number};
export type CardState = Pose & {
  index: number; row: number; opacity: number; blur: number; z: number; grouped: boolean;
  echoes: (Pose & {opacity: number; blur: number; z: number})[];
};

function cardAt(t: number, i: number, exit: number): CardState {
  const row = Math.floor(i / 5), col = i % 5;
  const showAt = 1.55 + i * .069;
  const fly = phase(t, showAt, showAt + .43), arrival = out(fly);
  const wx = 484 + 310 * col, wy = 220 + 200 * row;
  const collectAt = 4.40 + row * .085 + col * .023;
  const collect = phase(t, collectAt, collectAt + .49), merge = out(collect);
  const grouped = collect > .14;
  const height = 43 - 8 * row;
  const hop = Math.sin(Math.PI * fly), swoop = Math.sin(Math.PI * collect);
  const x0 = mix(ORIGIN.x, wx, arrival), y0 = mix(ORIGIN.y, wy, arrival) - hop * (24 + 7 * row + 4 * (4 - col));
  const drift = 1.3 * Math.sin((t - 5.32) * 4 + row * .7) * tween(t, 5.31, 5.62);
  const groupAngle = [3.6, 2.15, -1.8, 1.05, -.8][col] + [-1.1, -.35, 0, .55][row] + drift * .33;
  const stackX = GROUP_X[row] + [-16, -11, -7, -3, 0][col] + drift;
  const stackY = GROUP_Y[row] + [20, 15, 10, 7, 0][col];
  const rollAt = (angle: number, toward: number, arc: number) => mix(angle, groupAngle, toward) - arc * (10 - row * 2);
  const echoes = [.034, .067].map((lag, j) => {
    const p = phase(t - lag, collectAt, collectAt + .49), towards = out(p), arc = Math.sin(Math.PI * p);
    return {x: mix(wx, stackX, towards), y: mix(wy, stackY, towards) - arc * height, scale: mix(1, 1.335, towards), roll: rollAt(0, towards, arc), yaw: 0,
      opacity: p > 0 && collect < .93 ? [ .20, .095 ][j] * arc : 0, blur: [3.5, 6][j], z: 42 + i};
  });
  return {
    index: i, row, grouped, echoes,
    x: mix(x0, stackX, merge), y: mix(y0, stackY, merge) - swoop * height + 18 * (1 - exit),
    scale: mix(.89 + .11 * arrival, 1.335, merge) * (1 - .08 * (1 - exit)),
    roll: rollAt((i % 2 ? 13 : -10) * hop, merge, swoop),
    yaw: 180 * (1 - tween(t, showAt + .04, showAt + .37)) + swoop * (col === 4 ? 15 : 22) * (row % 2 === 0 ? -1 : 1),
    opacity: phase(t, showAt, showAt + .048) * exit,
    blur: (1 - fly) * 1.6 * hop + 2.2 * swoop,
    z: grouped ? 85 + row * 10 + col : fly < 1 ? 70 - i : 1 + i,
  };
}

/** Pure absolute-time evaluation; every value is recomputed on each render or seek. */
export function getChartCardsFrame(seconds: number) {
  const t = Math.max(0, Math.min(CHART_CARDS_DURATION, Number.isFinite(seconds) ? seconds : 0));
  const intro = out(phase(t, 0, .34));
  const knee = 4 / 30, rise = phase(t, 0, knee), land = out(phase(t, knee, .34));
  const fan = tween(t, 1.58, 1.86), exit = 1 - tween(t, 6.36, 6.70);
  const ringOpacity = tween(t, .43, .63) * (1 - tween(t, 1.61, 1.74));
  const showCount = phase(t, 1.64, 1.83), holdCount = 1 - tween(t, 4.42, 4.88);
  const fadeTags = 1 - tween(t, 6.35, 6.68);
  return {
    deck: {
      x: mix(1143, ORIGIN.x, intro) - 7 * fan,
      y: (t < knee ? mix(718, 587, out(rise)) : mix(587, ORIGIN.y, land)) + 7 * fan,
      scale: t < knee ? mix(.21, .93, out(rise)) : mix(.93, 1, back(phase(t, knee, .34), 1.55)),
      roll: mix(6, 0, intro) - fan * .65, yaw: 0,
      opacity: out(phase(t, 0, .11)) * (1 - tween(t, 2.55, 2.81)),
      blur: 3.6 * (1 - intro), stack: 1 - .6 * tween(t, 2, 2.74),
    },
    ring: {
      opacity: ringOpacity, angle: 2.19 * tween(t, .66, 1.27),
      tip: phase(t, .49, .58) * ringOpacity,
      badgeOpacity: ringOpacity * phase(t, .47, .57), badgeScale: back(phase(t, .47, .69)),
    },
    cards: Array.from({length: 20}, (_, i) => cardAt(t, i, exit)),
    count: Math.max(0, Math.min(20, Math.floor((t - 1.53) / .069) + 1)),
    countOpacity: showCount * holdCount,
    countScale: back(showCount) * (.84 + .16 * holdCount),
    groups: GROUP_X.map((x, i) => {
      const p = phase(t, 4.91 + i * .074, 5.26 + i * .074), bounce = back(p);
      return {x, y: 298 + i * 2, scale: .66 + .34 * bounce,
        dy: (1 - bounce) * 20 + (1 - fadeTags) * 14, opacity: phase(p, .03, .38) * fadeTags};
    }),
  };
}
