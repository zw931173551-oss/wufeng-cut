// Local: support classic JSX mode.
import React from 'react';
import {useId, type CSSProperties, type ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {DEFAULT_CHART_ART, DEFAULT_TITLES} from './ChartArt';
import {CARD_H, CARD_W, DESIGN_H, DESIGN_W, RING, getChartCardsFrame} from './motion';

export type ChartCardsProps = {
  /** Replace titles by index, keeping the arrangement of 20 cards. */
  cardTitles?: readonly string[];
  /** React SVG children inside the 205 × 150 viewBox (chart artwork below y=35). */
  cardArt?: readonly (ReactNode | undefined)[];
  timerLabel?: string;
  countSuffix?: string;
  groupLabels?: readonly string[];
  groupColors?: readonly string[];
  accent?: string;
  /** Off by default so the component can overlay existing footage. */
  showGrid?: boolean;
};

const DEFAULT_ACCENT = '#ffb433';
const DEFAULT_GROUP_LABELS = ['01 找参照物', '02 一图一句话', '03 讲清变化', '04 换个尺度'] as const;
const DEFAULT_GROUP_COLORS = ['#ffb638', '#4cd8d2', '#ff7897', '#a88bfc'] as const;
const LABEL_WIDTHS = [242, 262, 228, 227];
const font = '"PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';
const n = (v: number) => Number(v.toFixed(3));
const clampScale = (text: string, px: number, maxPoints: number) => Math.max(12, Math.min(px, px * maxPoints / Math.max(1, [...text].length)));
const mixColor = (a: string, percent: number, b: string) => `color-mix(in srgb, ${a} ${percent}%, ${b})`;
const pose = ({x,y,scale,roll,yaw}: {x:number;y:number;scale:number;roll:number;yaw:number}) => `translate3d(${n(x-CARD_W/2)}px,${n(y-CARD_H/2)}px,0) rotateZ(${n(roll)}deg) scale(${n(scale)}) rotateY(${n(yaw)}deg)`;
const tile: CSSProperties = {position:'absolute', width:CARD_W, height:CARD_H, left:0, top:0, transformStyle:'preserve-3d'};
const face: CSSProperties = {position:'absolute', inset:0, borderRadius:11, overflow:'hidden', backfaceVisibility:'hidden', boxSizing:'border-box', display:'grid', placeItems:'center'};
const hatches = 'repeating-linear-gradient(134deg,#1b1d1f 0 7px,#32322f 7px 9px,#1b1d1f 9px 11px)';
const matte: CSSProperties = {backgroundColor:'#050506', backgroundImage:'radial-gradient(ellipse 63% 68% at 49% 50%,rgba(0,0,0,.88) 0,rgba(0,0,0,.43) 56%,transparent 100%),linear-gradient(90deg,rgba(120,109,89,.20) 1px,transparent 1px),linear-gradient(rgba(120,109,89,.20) 1px,transparent 1px)', backgroundSize:'100% 100%,55px 53px,55px 53px',backgroundPosition:'0 0,-1px 10px,-1px 10px'};
const toXY = (r: number, a: number) => [n(RING.x+r*Math.sin(a)),n(RING.y-r*Math.cos(a))] as const;
const visible = (opacity: number) => opacity > .001;

function Badge({children,color,style}: {children: ReactNode; color: string; style?: CSSProperties}) {
  return <div style={{position:'absolute',boxSizing:'border-box',display:'grid',placeItems:'center',whiteSpace:'nowrap',lineHeight:1,fontWeight:760,borderRadius:999,color:'#110e10',background:color,boxShadow:`0 0 23px ${mixColor(color,58,'transparent')}, inset 0 1px 3px #ffffff56`,padding:'8px 12px',...style}}>{children}</div>;
}
function Mark({accent}: {accent:string}) {
  return <span style={{color:mixColor(accent,88,'#fff3d6'),fontFamily:'"SF Mono",Menlo,monospace',fontSize:40,fontWeight:650,letterSpacing:-5,textShadow:`0 0 7px ${mixColor(accent,25,'transparent')}`,lineHeight:1}}>//</span>;
}
function ChartFace({index,title,art,color,opacity,blur}: {index:number; title:string; art:ReactNode; color?:string; opacity:number; blur:number}) {
  const chars = [...title];
  const cut = Math.max(1, chars.length - 4);
  return <div style={{...face, opacity:n(opacity), filter:blur>.05?`blur(${n(blur)}px)`:undefined, border:`2px solid ${color ? mixColor(color,68,'#2b2227') : '#383838'}`,background:'linear-gradient(125deg,#151619,#0e0f12)', boxShadow:color ? `inset 0 0 0 1px ${mixColor(color,22,'transparent')}` : 'inset 0 0 0 1px #ffffff05'}}>
    <svg viewBox="0 0 205 150" role="img" aria-label={title} style={{display:'block',width:'79%',height:'92%',overflow:'hidden',background:'linear-gradient(#1d1e24,#15161a)',borderRadius:3}}>
      <text x={13} y={14} fill="#9e9486" fontSize={6.6} fontWeight={550}>{String(index+1).padStart(2,'0')}  /  数据图表  ·  年终汇报</text>
      <text x={13} y={28} fill="#e9dfd0" fontSize={Math.min(11.6,175/Math.max(1,chars.length))} fontWeight={700}>
        {chars.slice(0,cut).join('')}<tspan fill="#efab54">{chars.slice(cut).join('')}</tspan>
      </text>
      {art}
    </svg>
  </div>;
}

/** Drop inside a Remotion Sequence: the current frame is local to the Sequence. */
export function ChartCards({cardTitles, cardArt, timerLabel='几分钟', countSuffix='张', groupLabels, groupColors, accent=DEFAULT_ACCENT, showGrid=false}: ChartCardsProps) {
  const frame = useCurrentFrame();
  const {fps,width,height} = useVideoConfig();
  const {deck,ring,cards,count,countOpacity,countScale,groups} = getChartCardsFrame(frame / fps);
  const zoom = Math.min(width / DESIGN_W, height / DESIGN_H);
  const haloid = `chart-halo-${useId().replace(/[^a-zA-Z0-9_-]/g,'')}`;
  const [rx,ry] = toXY(RING.r,ring.angle);
  const sweep = ring.angle > .001 ? `M${RING.x} ${RING.y-RING.r} A${RING.r} ${RING.r} 0 0 1 ${rx} ${ry}` : undefined;
  const outlineColor = mixColor(accent,80,'#2d220b');
  const resolvedColors = DEFAULT_GROUP_COLORS.map((color,i)=>groupColors?.[i]??color);
  const countText = `${count}${countSuffix ? ` ${countSuffix}` : ''}`;
  return <AbsoluteFill style={{overflow:'hidden',pointerEvents:'none'}}>
    <div aria-label="计时翻牌图表" style={{position:'absolute',left:(width-DESIGN_W*zoom)/2,top:(height-DESIGN_H*zoom)/2,width:DESIGN_W,height:DESIGN_H,transform:`scale(${zoom})`,transformOrigin:'top left',fontFamily:font,isolation:'isolate',overflow:'hidden'}}>
      {showGrid && <AbsoluteFill style={matte}/>}
      {visible(deck.opacity) && <div style={{...tile,zIndex:1,opacity:n(deck.opacity),transform:pose(deck),filter:deck.blur>.05?`blur(${n(deck.blur)}px)`:undefined}}>
        {[5,4,3,2,1,0].map(j=><div key={j} style={{...face,border:`2px solid ${outlineColor}`,background:j?'#342818':hatches,boxShadow:'inset 0 0 20px #090a0b9c',transform:`translate(${-j*3.1*deck.stack}px,${j*3.25*deck.stack}px)`}}>{j===0&&<Mark accent={accent}/>}</div>)}
      </div>}
      <AbsoluteFill style={{zIndex:2,perspective:1740,perspectiveOrigin:'1104px 520px'}}>
        {cards.map(c=>{
          const title=cardTitles?.[c.index]??DEFAULT_TITLES[c.index];
          const art=cardArt?.[c.index]===undefined?DEFAULT_CHART_ART[c.index]:cardArt[c.index];
          return <Cards key={c.index} {...{c,title,art,accent,outlineColor}} groupColor={resolvedColors[c.row]}/>;
        })}
      </AbsoluteFill>
      {visible(ring.opacity) && <AbsoluteFill style={{zIndex:3,opacity:n(ring.opacity)}}>
        <svg viewBox="0 0 1920 1080" width={DESIGN_W} height={DESIGN_H} aria-hidden="true" style={{position:'absolute',inset:0}}>
          <defs><filter id={haloid} x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation={10}/></filter></defs>
          <circle cx={RING.x} cy={RING.y} r={RING.r} fill="none" stroke="#222324" strokeWidth={7}/>
          {Array.from({length:12},(_,i)=>{
            const [x1,y1]=toXY(181,i*Math.PI/6), [x2,y2]=toXY(191,i*Math.PI/6);
            return <line key={i} {...{x1,y1,x2,y2}} stroke="#514b42" strokeWidth={2} opacity={.8}/>;
          })}
          {sweep&&<g fill="none" strokeLinecap="round">
            <path d={sweep} stroke={accent} strokeOpacity={.53} strokeWidth={14} filter={`url(#${haloid})`}/>
            <path d={sweep} stroke={mixColor(accent,94,'#fff3d6')} strokeWidth={8}/>
          </g>}
          <circle cx={rx} cy={ry} r={17} fill={accent} filter={`url(#${haloid})`} opacity={n(ring.tip)}/>
          <circle cx={rx} cy={ry} r={9} fill="#fff3d6" opacity={n(ring.tip)}/>
        </svg>
        <Badge color={accent} style={{left:1052,top:286,width:105,height:44,fontSize:clampScale(timerLabel,27,4.3),letterSpacing:-.5,opacity:n(ring.badgeOpacity),transform:`translateY(${n((1-ring.badgeScale)*9)}px) scale(${n(ring.badgeScale)})`}}>{timerLabel}</Badge>
      </AbsoluteFill>}
      {visible(countOpacity) && <Badge color={accent} style={{zIndex:4,left:1704,top:68,width:111,height:55,fontSize:clampScale(countText,32,4.5),fontVariantNumeric:'tabular-nums',opacity:n(countOpacity),transform:`scale(${n(countScale)})`}}>{countText}</Badge>}
      {groups.map((g,i)=>{
        if(!visible(g.opacity)) return null;
        const label=groupLabels?.[i]??DEFAULT_GROUP_LABELS[i];
        const labelWidth=LABEL_WIDTHS[i];
        return <Badge key={i} color={resolvedColors[i]} style={{zIndex:5,width:labelWidth,height:62,left:g.x-labelWidth/2-22,top:g.y,fontSize:clampScale(label,35,7.7),transformOrigin:'50% 95%',transform:`translateY(${n(g.dy)}px) scale(${n(g.scale)})`,opacity:n(g.opacity)}}>{label}</Badge>;
      })}
    </div>
  </AbsoluteFill>;
}

function Cards({c,title,art,accent,outlineColor,groupColor}: {c:ReturnType<typeof getChartCardsFrame>['cards'][number];title:string;art:ReactNode;accent:string;outlineColor:string;groupColor:string}) {
  return <>
    {c.echoes.map((e,j)=>visible(e.opacity)&&<div key={j} aria-hidden="true" style={{...tile,zIndex:e.z,transformStyle:'flat',transform:pose(e),opacity:n(e.opacity),filter:`blur(${e.blur}px)`}}>
      <ChartFace index={c.index} {...{title,art}} opacity={1} blur={0}/>
    </div>)}
    {visible(c.opacity)&&<div style={{...tile,zIndex:c.z,transform:pose(c)}}>
      <div style={{...face,opacity:n(c.opacity),filter:c.blur>.05?`blur(${n(c.blur)}px)`:undefined,transform:'rotateY(180deg)',border:`2px solid ${outlineColor}`,background:hatches}}><Mark accent={accent}/></div>
      <ChartFace index={c.index} {...{title,art}} color={c.grouped?groupColor:undefined} opacity={c.opacity} blur={c.blur}/>
    </div>}
  </>;
}
