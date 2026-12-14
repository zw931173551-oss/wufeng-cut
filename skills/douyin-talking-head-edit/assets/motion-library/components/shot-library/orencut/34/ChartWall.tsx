import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ChartArt, type ChartKind} from './ChartArt';
import {captionAt, cssProject, FULL_RETURN_DURATION, motionAt, RETURN_DISSOLVE, stepX, stepY, tileHeight, tileWidth} from './motion.mjs';

type ChartCell = ChartKind|'presenter'|'chapter';
const layout: ChartCell[][] = [
  ['growth','table','units','wave','waterfall','bubble','donut','benchmark','trends'],
  ['bubble','donut','trends','scatter','curve','compare','radar','area','table'],
  ['table','units','wave','waterfall','bubble','donut','benchmark','trends','scatter'],
  ['stock','donut','pareto','growth','chapter','trends','scatter','curve','compare'],
  ['radar','area','presenter','table','units','wave','waterfall','bubble','donut'],
  ['benchmark','compare','tree','stock','donut','pareto','growth','table','units'],
  ['units','area','trends','compare','radar','area','scatter','table','wave'],
];
const cells=layout.flatMap((row,y)=>row.map((kind,x)=>({kind,col:x-4,row:y-3,seed:1+x+y*row.length})));
const gold='#f1a320';
const font='"PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';
const mono='Menlo, "SFMono-Regular", Consolas, monospace';
const paperGrid='linear-gradient(to right, transparent calc(100% - 1px), #9d9f9179 0),linear-gradient(to bottom, transparent calc(100% - 1px), #92968670 0)';
const gridLines='repeating-linear-gradient(0deg, transparent 0 20px,#77634226 21px,transparent 22px),repeating-linear-gradient(90deg,transparent 0 20px,#77634226 21px,transparent 22px)';
const overlayBounds = {position:'absolute', inset:0} as const;
const fitVideo={width:'100%',height:'100%',objectFit:'cover'} as const;

export type ChartWallProps = {
  title: string;
  partNumber: string;
  partTotal: string;
  takeaway: string;
  presenterSrc: string | null;
  showHeader: boolean;
  showCaptions: boolean;
  startFrame: number;
};
export const defaults: ChartWallProps={title:'找参照物',partNumber:'01',partTotal:'04',takeaway:'第一招 · 给数据找一个参考物',presenterSrc:null,showHeader:false,showCaptions:false,startFrame:0};

const GlassCamera = ({src,trimBefore=0}:{src:string;trimBefore?:number}) => <OffthreadVideo muted src={src} trimBefore={trimBefore} style={fitVideo}/>;

const Wall: React.FC<{state:ReturnType<typeof motionAt>; src:string; frame:number; custom:boolean}> = ({state,src,frame,custom}) => <div style={overlayBounds}>
  <div style={{...overlayBounds,backgroundColor:'#090806',backgroundImage:gridLines,opacity:.94}}/>
  <svg aria-hidden='true' width='0' height='0' style={{position:'absolute'}}><defs>
    <filter id='chart-wall-motion' x='-20%' width='140%' y='-20%' height='140%'>
      <feGaussianBlur stdDeviation={`${Math.max(.01,state.sweepBlur)} ${Math.max(.01,state.sweepBlur*.30)}`}/>
    </filter>

  </defs></svg>
  <div style={{...overlayBounds,filter:state.sweepBlur>.12?'url(#chart-wall-motion)':undefined}}>
    <div style={{position:'absolute',left:0,top:0,transformOrigin:'0 0',transform:cssProject(state.wall)}}>
      {cells.map(({kind,col,row,seed})=>{
        const isCamera=kind==='presenter';
        const isWhite=kind==='chapter';
        const isPaper=isWhite&&!state.foreground;
        return <div key={seed} style={{position:'absolute',left:col*stepX,top:row*stepY,width:tileWidth,height:tileHeight,
          boxSizing:'border-box', overflow:'hidden',borderRadius:isCamera?5.8:4.6,
          background:isPaper?'#e6e9df':'#100f12',
          boxShadow:isPaper?'0 0 1px 1px #3d3e31':'0 0 0 .9px #80613159, 1.8px 2.5px 0 #2e261793',
          filter:!isCamera&&state.zoomBlur>.2?`blur(${state.zoomBlur*1.05}px)`:undefined}}>
          {isCamera ? (frame>=75&&!custom ? <Sequence from={75} name='墙上人物延续' layout='none'><GlassCamera src={staticFile('chart-wall-34/presenter-wall-tail.mp4')}/></Sequence> : <GlassCamera src={src}/>) : isWhite ? (isPaper ? <div style={{...overlayBounds,backgroundImage:paperGrid,backgroundSize:'29.4px 24.9px',backgroundPosition:'1px 0',opacity:.56}}/>:null) : <ChartArt kind={kind} seed={seed}/>}
          {!isPaper&&<div style={{...overlayBounds,border:`${isCamera?1.8:.62}px solid ${isCamera?'#8e641e6e':'#51452b83'}`,borderRadius:'inherit',boxShadow:isCamera?'inset 0 0 7px #72521a66':undefined,pointerEvents:'none'}}/>}
        </div>;
      })}
    </div>
  </div>
  <div style={{...overlayBounds,background:'linear-gradient(115deg, #11090016, transparent 51%, #00000021)',pointerEvents:'none'}}/>
  <div style={{...overlayBounds,backgroundColor:'#000',opacity:state.wallDim,pointerEvents:'none'}}/>
</div>;

const FocusCorners=({alpha}:{alpha:number})=><div style={{...overlayBounds,opacity:alpha,pointerEvents:'none',filter:'blur(.75px)'}}>{([['top','left'],['top','right'],['bottom','left'],['bottom','right']] as const).map(([y,x])=><div key={x+y} style={{position:'absolute',[x]:9-24*alpha,[y]:9-24*alpha,width:35,height:35,boxSizing:'border-box',[y==='top'?'borderTop':'borderBottom']:`${4+5*alpha}px solid #ffbb4273`,[x==='left'?'borderLeft':'borderRight']:`${4+5*alpha}px solid #ffbb4273`,borderRadius:4,boxShadow:'0 0 7px #fe990a55'}}/>)}</div>;

const ChapterNumber=({value}:{value:string})=>value==='01' ? <svg aria-label='01' width='105' height='75' viewBox='0 0 105 75' style={{display:'block'}}><path fill='currentColor' fillRule='evenodd' d='M25 0C9 0 0 14 0 37.5S9 74 25 74 50 61 50 37.5 41 0 25 0ZM25 12C33 12 36 21 36 37.5S33 62 25 62 14 54 14 37.5 17 12 25 12ZM59 9 80 1H93V60H102V73H59V60H77V16L59 20Z'/></svg> : <span style={{fontFamily:'Arial,sans-serif',fontSize:99,fontWeight:800,lineHeight:'.85',letterSpacing:-3}}>{value}</span>;

const Chapter=({state,props}:{state:ReturnType<typeof motionAt>;props:ChartWallProps})=>{
  const letters=Array.from(props.title);
  const fontSize=Math.min(76,388/Math.max(1,letters.length));
  const ratio=(state.returning?state.screenWidth:state.cardWidth)/560;
  const wipe=state.amber*100;
  const saturation='linear-gradient(132deg,#fbae28 0%,#f2a520 46%,#e69716 100%)';
  const ramp=`linear-gradient(90deg,#000 ${Math.max(0,wipe-4)}%,transparent ${Math.min(104,wipe+3)}%)`;
  return <div style={{position:'absolute',left:state.screenX-280,top:state.screenY-157.5,width:560,height:315,transformOrigin:'50% 50%',transform:`scale(${ratio})`,opacity:1-state.returnCamera,filter:state.popBlur>0?`blur(${state.popBlur}px)`:undefined}}>
    <div style={{...overlayBounds,borderRadius:state.returning?state.screenRadius/ratio:11,overflow:'hidden',backgroundColor:'#e8e9e2',boxShadow:'0 0 0 1px #ba7e294c,0 2px 9px #0009'}}>
      <div style={{...overlayBounds,backgroundImage:paperGrid,backgroundSize:'93px 78.75px',opacity:.7}}/>
      {state.amber>0&&<div style={{...overlayBounds,background:saturation,maskImage:state.amber===1?undefined:ramp}}/>}
      <div style={{...overlayBounds,borderRadius:11,border:`1px solid ${state.amber>.7?'#ffb941b5':'#ffffff4a'}`,boxShadow:state.amber>.7?'inset 0 0 0 3px #ffc34e24':undefined,pointerEvents:'none'}}/>
      <div style={{position:'absolute',top:25,left:36,color:'#291b0a',fontFamily:mono,fontSize:14,fontWeight:700,opacity:state.partAlpha*state.returnInk}}>PART {props.partNumber} / {props.partTotal}</div>
      <div style={{position:'absolute',left:20,top:58,color:'#161309',opacity:state.numberAlpha*state.returnInk,transformOrigin:'0 0',transform:`translate(${(1-state.numberScale)*20}px, ${(1-state.numberScale)*34}px) scale(${state.numberScale})`}}><ChapterNumber value={props.partNumber}/></div>
      <div style={{position:'absolute',top:115,left:151,color:'#100d08',fontSize,fontWeight:750,whiteSpace:'nowrap',lineHeight:'85px',width:390,display:'flex',opacity:state.returnInk}}>
        {letters.map((letter,i)=>{
          const ix=Math.min(3,i);
          return <span key={i} style={{display:'inline-block',transformOrigin:'50% 58%',transform:`scale(${state.titleScale[ix]})`,opacity:state.titleOpacity[ix]}}>{letter}</span>;
        })}
      </div>
      <div style={{position:'absolute',left:151,top:224,height:31,display:'flex',alignItems:'center',borderRadius:20,background:'#101011',padding:'0 11px',color:'#fff',fontSize:19,fontWeight:700,wordSpacing:-2,whiteSpace:'nowrap',opacity:state.pillAlpha*state.returnInk,filter:`blur(${state.pillBlur}px)`}}>{props.takeaway}</div>
    </div>
    <FocusCorners alpha={state.returning?state.returnCorners:state.corner}/>
  </div>;
};

const Header=({frame,title,partNumber}:{frame:number;title:string;partNumber:string})=>{
  const time=1740+frame-1;
  const tc=[0,Math.floor(time/1800),Math.floor(time/30)%60,time%30].map(x=>String(x).padStart(2,'0')).join(':');
  const tabs=[['引子',100,78],[`${partNumber} ${title}`,180,119],['02 一图一句话',302,119],['03 讲清变化',424,119],['04 换个尺度',546,119],['20张数据图分享',668,148]] as const;
  return <div style={{position:'absolute',left:0,top:0,width:960,height:26,background:'#111216',borderBottom:'1px solid #3d3529',boxShadow:'0 2px 5px #0007'}}>
    <div style={{position:'absolute',left:7,top:4,color:'#eee',fontWeight:690,fontSize:11.1}}>// 用数据讲故事</div>
    {tabs.map(([label,x,width],i)=><div key={i} style={{position:'absolute',left:x,top:2,width,height:21,borderRadius:4,boxSizing:'border-box',display:'grid',placeItems:'center',background:i===0?'#4c361e':'#191a1e',border:`1px solid ${i===1?'#685535':'#29282c'}`,color:i===1?'#f8f5ed':'#91939a',fontSize:10.6,fontWeight:i===1?680:490}}>{label}</div>)}
    <div style={{position:'absolute',left:180,top:2,width:Math.min(9,4+frame/9),height:22,borderRadius:'4px 0 0 4px',background:gold,borderRight:'2px solid #fff5e6',boxShadow:'0 0 4px #ffb75c96'}}/>
    <div style={{position:'absolute',left:826,top:5,color:'#e86562',fontFamily:mono,fontWeight:700,fontSize:8}}><span style={{fontSize:12,marginRight:2}}>●</span>REC</div>
    <div style={{position:'absolute',left:858,top:5,color:'#efeff0',fontFamily:mono,fontSize:12.1,letterSpacing:.61}}>{tc}</div>
  </div>;
};

const ChartWallScene: React.FC<ChartWallProps> = props => {
  const f=useCurrentFrame();
  const {width}=useVideoConfig();
  const state=motionAt(f);
  const src=props.presenterSrc ?? staticFile('chart-wall-34/presenter.mp4');
  const returnH=state.screenWidth*9/16;
  return <AbsoluteFill style={{backgroundColor:'#090807',overflow:'hidden'}}>
    <div style={{position:'absolute',width:960,height:540,transformOrigin:'0 0',transform:`scale(${width/960})`,fontFamily:font,overflow:'hidden'}}>
      {state.intro&&<GlassCamera src={src}/>}
      {state.showWall&&<Wall state={state} src={src} frame={f} custom={Boolean(props.presenterSrc)}/>}
      {state.returning&&<Sequence from={RETURN_DISSOLVE} name='章卡放大接回口播' layout='none'>
        <div style={{position:'absolute',left:state.screenX-state.screenWidth/2,top:state.screenY-returnH/2,width:state.screenWidth,height:returnH,borderRadius:state.screenRadius,overflow:'hidden',boxShadow:state.showWall?'0 2px 11px #0009':undefined}}>
          <GlassCamera src={props.presenterSrc ?? staticFile('chart-wall-34/presenter-return.mp4')} trimBefore={props.presenterSrc?RETURN_DISSOLVE:0}/>
        </div>
      </Sequence>}
      {state.foreground&&state.returnCamera<1&&<Chapter state={state} props={props}/>}
      {props.showHeader&&<Header frame={f} title={props.title} partNumber={props.partNumber}/>}
      {props.showCaptions&&<div style={{position:'absolute',bottom:9,left:0,width:960,textAlign:'center',fontWeight:720,letterSpacing:-.20,fontSize:22.8,lineHeight:'27px',color:'#fff',WebkitTextStroke:'3px #070707',paintOrder:'stroke fill',textShadow:'0 1px 2px #000'}}> {captionAt(f)} </div>}
    </div>
  </AbsoluteFill>;
};

export const ChartWall: React.FC<ChartWallProps> = props => props.startFrame===0 ? <ChartWallScene {...props}/> : <Sequence from={-props.startFrame} durationInFrames={FULL_RETURN_DURATION} layout='none' name='沿用完整转场帧钟'><ChartWallScene {...props}/></Sequence>;


/** Theme and footage are optional; audio is always handled on the host timeline. */
export type ChartWallOptions = Partial<ChartWallProps>;
export const ChartWallTransition: React.FC<ChartWallOptions> = options => <ChartWall {...defaults} {...options}/>;
