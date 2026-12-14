import poses from './wall-poses.json' with {type:'json'};

export const tileWidth = 176, tileHeight = 101;
export const stepX = 190, stepY = 116;
export const tileCorners = (col,row) => [[0,0],[tileWidth,0],[tileWidth,tileHeight],[0,tileHeight]].map(([x,y]) => [x+col*stepX,y+row*stepY]);
export const whiteCard = tileCorners(0,0);
export const cameraCard = tileCorners(-2,1);
export const project = (m,[x,y]) => {
  const z=m[6]*x+m[7]*y+m[8];
  return [(m[0]*x+m[1]*y+m[2])/z,(m[3]*x+m[4]*y+m[5])/z];
};
export const cssProject = m => `matrix3d(${m[0]},${m[3]},0,${m[6]},${m[1]},${m[4]},0,${m[7]},0,0,1,0,${m[2]},${m[5]},0,${m[8]})`;
const clamp = x=> Math.max(0,Math.min(1,x));
const mix = (a,b,p) => a+(b-a)*p;
const smooth = x => { const t=clamp(x);return t*t*(3-2*t); };
const ease = x => 1-(1-clamp(x))**3;
const track = (f,keys) => {
  if(f<=keys[0][0]) return keys[0][1];
  for(let j=1;j<keys.length;j++){
    const [hi,to]=keys[j];
    const [lo,from]=keys[j-1];
    if(f<=hi) return mix(from,to,(f-lo)/(hi-lo));
  }
  return keys.at(-1)[1];
};
const letterStarts = [47.4,51,56,61];
export const RETURN_START = 74;
export const RETURN_DISSOLVE = 80;
export const RETURN_LANDED = 91;
export const FULL_RETURN_DURATION = 102;
export const RETURN_DURATION = FULL_RETURN_DURATION - RETURN_START;
export const captionAt = (frame) => frame < 32 ? '那第一招就是给你的' : frame < 81 ? '数据找一个参考物' : '一个数单独甩出来';
export const motionAt = (frame) => {
  const f = Math.min(FULL_RETURN_DURATION-1,Math.max(0,frame));
  const k = Math.min(f,38);
  const i = Math.max(0,Math.floor(k)-4);
  const a = poses[i], b=poses[Math.min(i+1,poses.length-1)];
  const wall=a.slice(1).map((v,j)=>mix(v,b[j+1],clamp(k-a[0])));
  return {
    intro:f<4, wall, foreground:f>=39,
    showWall:f>=4&&f<RETURN_LANDED, returning:f>=RETURN_DISSOLVE,
    screenWidth:track(f,[[79,560],[80,580],[81,594],[82,626],[83,673],[84,729],[85,798],[86,862],[87,907],[88,932],[89,949],[90,958],[91,960]]),
    screenX:track(f,[[79,480],[83,480],[84,481.5],[85,485],[86,484],[87,479.5],[88,479],[89,479.5],[91,480]]),
    screenY:track(f,[[79,280],[80,279],[82,278],[84,272],[85,270.5],[86,274.5],[87,272],[88,271.5],[89,272],[90,270.5],[91,270]]),
    screenRadius:track(f,[[79,11],[82,8],[84,5],[88,2],[91,0]]),
    returnCamera:track(f,[[79,0],[80,.095],[81,.245],[82,.43],[83,.72],[84,1]]),
    returnInk:track(f,[[79,1],[80,.96],[81,.84],[82,.78],[83,.26],[84,0]]),
    returnCorners:track(f,[[79,.38],[80,.56],[81,.9],[82,.67],[83,.17],[84,0]]),
    cardWidth:track(f,[[38,180],[39,259],[40,382],[41,526],[42,572],[43,584],[44,578],[46,563],[48,560]]),
    amber:track(f,[[39,0],[40,.16],[41,.38],[42,.58],[43,.705],[44,.818],[45,.913],[46,.967],[47,1]]),
    popBlur:track(f,[[39,4.2],[40,4.9],[41,2.3],[42,.65],[44,0]]),
    numberScale:track(f,[[39,1.66],[40,1.58],[41,1.44],[42,1.28],[43,1.41],[44,1.09],[46,1]]),
    numberAlpha:track(f,[[39,.77],[41,1]]),
    corner:track(f,[[39,0],[41,.32],[43,1],[44,.5],[46,.25],[48,.38]]),
    wallDim:track(f,[[39,0],[42,.10],[44,.23],[47,.44],[50,.52]]),
    zoomBlur:track(f,[[4,0],[6,.36],[9,1.6],[10,2.3],[11,2.9],[12,2.4],[13,1.7],[14,.9],[16,0]]),
    sweepBlur:track(f,[[20,0],[23,.36],[25,1.6],[27,3.9],[29,6.6],[31,4.4],[33,1.9],[35,.55],[37,0]]),
    partAlpha:smooth((f-41)/2),
    titleOpacity:letterStarts.map(at=>smooth((f-at+0.13)/2.65)),
    titleScale:letterStarts.map(at=>.56+.44*ease((f-at)/3.6)),
    pillAlpha:smooth((f-65)/6),
    pillBlur:3*(1-smooth((f-65)/6)),
  };
};
