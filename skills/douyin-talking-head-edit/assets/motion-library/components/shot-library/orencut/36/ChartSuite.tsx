import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { dataChartScene } from './chart-art.mjs';

export type ChartKind = 'spark' | 'bullet' | 'dumbbell';
export type ChartSuiteProps = {
  showGrid?: boolean;
  showRail?: boolean;
  showFootnotes?: boolean;
  showChapterBar?: boolean;
  panelX?: number;
  panelY?: number;
  panelScale?: number;
  accent?: string;
  motionSpeed?: number;
  only?: ChartKind;
  spark?: {reference?: number; rows?: {label:string; value:number; unit:string; decimals:number; change:number; points:number[]}[]};
  bullet?: {target?:number; maximum?:number; rows?: {label:string; value:number}[]};
  dumbbell?: {unit?:string; rows?: {label:string; before:number; after:number}[]};
};

export const FPS=30, WIDTH=1920, HEIGHT=1080, FRAMES=390;
export const CHART_FRAMES={spark:160,bullet:166,dumbbell:138} as const;
const cuts = {spark:0, bullet:143, dumbbell:291} as const;
const playOrder: ChartKind[] = ['spark','bullet','dumbbell'];
const paintOrder: ChartKind[] = ['dumbbell','spark','bullet'];
const chinese={spark:'走势微图',bullet:'子弹目标图',dumbbell:'哑铃差距图'};
const relation={spark:'跟自己比',bullet:'跟目标比',dumbbell:'跟改前比'};
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const smooth=(n:number)=>{const a=clamp(n);return a*a*(3-2*a);};
const curve=(f:number,pts:readonly (readonly [number,number])[])=>{
  const i=pts.findIndex(([x])=>x>f); if(i<0)return pts.at(-1)![1];if(!i)return pts[0][1];
  const [a,x]=pts[i-1], [b,y]=pts[i];return x+(y-x)*(f-a)/(b-a);
};
const slideIn=[[0,1440],[2,1186],[6,1028],[10,744],[14,414],[18,130],[22,9],[25,0]] as const;
const slideOut=[[0,0],[3,-108],[7,-285],[11,-598],[15,-1000],[18,-1510]] as const;

function ChapterBar({frame}:{frame:number}){
  const f=2009+frame, secs=Math.floor(f/30), timecode=[0,Math.floor(secs/60),secs%60,f%30].map(v=>String(v).padStart(2,'0')).join(':');
  const tabs=[['引子',153],['01 找参照物',237],['02 一图一句话',236],['03 讲清变化',237],['04 换个尺度',236],['20张数据图分享',292]] as const;
  return <div style={{position:'absolute',top:0,left:0,right:0,height:53,padding:'0 13px',display:'flex',alignItems:'center',gap:7,background:'#101218',borderBottom:'2px solid #9a743b'}}>
    <b style={{flex:'0 0 180px',fontSize:23}}>// 用数据讲故事</b>
    {tabs.map(([s,w],i)=><span key={s} style={{position:'relative',width:w,height:41,borderRadius:8,border:'1px solid #5c4b32',background:i===0?'#3a2b18':'#171a20',display:'grid',placeItems:'center',fontSize:21,color:i===1?'#fff5de':'#a3a2a3'}}>
      {i===1&&<span style={{position:'absolute',inset:'0 auto 0 0',width:63+7.34*frame/30,background:'#dc9024',borderRight:'3px solid #fff2d1',borderRadius:'7px 0 0 7px'}}/>}<b style={{zIndex:1}}>{s}</b>
    </span>)}
    <b style={{marginLeft:12,color:'#f95f69',fontFamily:'Menlo',fontSize:16}}>● REC</b><span style={{fontFamily:'Menlo',fontSize:24,marginLeft:14}}>{timecode}</span>
  </div>;
}

export function ChartSuite(p:ChartSuiteProps){
  const frame=useCurrentFrame();
  const {only,showGrid=true,showRail=!only,showChapterBar=!only,showFootnotes=true,panelX=only?215:422,panelY=only?150:95,panelScale=only?1.8:1.61}=p;
  const accent=typeof p.accent==='string'&&/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:'#ffb331';
  const focus=frame<214?'spark':frame<292?'bullet':'dumbbell';
  return <AbsoluteFill style={{overflow:'hidden',color:'#f4f0e9',fontFamily:'PingFang SC, Microsoft YaHei, sans-serif',background:showGrid?'radial-gradient(ellipse at 64% 46%, transparent 28%, #0008 100%),linear-gradient(#76736230 1.5px,transparent 1.5px),linear-gradient(90deg,#76736230 1.5px,transparent 1.5px),#050505':'transparent',backgroundSize:showGrid?'auto,46px 46px,46px 46px,auto':undefined}}>
    {(only?[only]:paintOrder).map(kind=>{
      const local=only?frame:frame-cuts[kind];
      if(local<0||local>=CHART_FRAMES[kind])return null;
      const shifting=only?0:kind==='spark'?590*(1-smooth(local/17)):curve(local,slideIn);
      const out=only||kind==='dumbbell'?0:curve(local-(kind==='spark'?142:145),slideOut);
      const shrink=1-.095*clamp(shifting/(kind==='spark'?590:1440))-.065*clamp(-out/1510);
      const opacity=only?1:(1-smooth((-out/1510-.28)/.40));
      const blur=only?0:4*Math.max(Math.sin(Math.PI*clamp(shifting/1440)),Math.sin(Math.PI*clamp(-out/1510)));
      const t=clamp(Math.max(0,local-(only?0:kind==='spark'?0:kind==='bullet'?3:5))/(CHART_FRAMES[kind]-1));
      const markup=dataChartScene(kind,t,{id:kind,panelOnly:true,accent,gain:p.motionSpeed,showFootnotes,spark:p.spark,bullet:p.bullet,dumbbell:p.dumbbell});
      return <div key={kind} data-chart={kind} style={{position:'absolute',top:panelY+(1-shrink)*30,left:panelX+shifting+out,width:836*panelScale*shrink,height:500*panelScale*shrink,opacity,filter:blur>.08?`blur(${blur}px)`:undefined,transform:'perspective(2200px) rotateY(-3.5deg)',transformOrigin:'center'}}>
        <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="62 74 836 410" role="img" aria-label={chinese[kind]} dangerouslySetInnerHTML={{__html:markup}}/>
      </div>;
    })}
    {!only&&frame<35&&<div style={{position:'absolute',left:496-28*smooth(frame/16),top:255-20*smooth(frame/16),width:412,height:225,borderRadius:24,border:`2px solid ${accent}`,background:'linear-gradient(145deg,#18150e,#070906 68%,#2c1a0a)',opacity:1-smooth((frame-23)/12),padding:29,boxSizing:'border-box'}}>
      <div style={{fontSize:26,color:'#b9b4a9'}}>本月{p.spark?.rows?.[0]?.label??'涨粉'}</div><strong style={{fontFamily:'Menlo',fontSize:80}}>+{new Intl.NumberFormat('en-US').format(p.spark?.rows?.[0]?.value??5000)}</strong>
    </div>}
    {showRail&&<aside style={{position:'absolute',left:95,top:102,width:266}}>
      <div style={{height:48,paddingLeft:5,color:accent,fontWeight:750,fontSize:27}}>参照物 <small style={{font:'700 13px Menlo',color:'#aaa18c',paddingLeft:10}}>REFERENCE</small></div>
      {[...playOrder,'future' as const].map((kind,i)=>{
        const current=kind===focus,wait=kind==='future'||i>playOrder.indexOf(focus);
        return <div key={kind} style={{padding:'0 19px',height:94,marginBottom:18,borderRadius:19,border:`2px ${wait?'dashed':'solid'} ${wait?'#625f544f':'#a17b3c'}`,background:current?accent:wait?'#090a08aa':'#36270fb0',color:current?'#291906':wait?'#74726b':'#f5ebd8',boxShadow:current?`0 0 24px ${accent}8c`:undefined,display:'flex',alignItems:'center',gap:16}}>
          <b style={{font:'700 23px Menlo'}}>{String(i+1).padStart(2,'0')}</b><div><strong style={{fontSize:26}}>{wait?'?':relation[kind]}</strong>{!wait&&frame>9&&<small style={{fontSize:15,display:'block',opacity:.75,marginTop:5}}>图 {String(i+1).padStart(2,'0')} · {chinese[kind]}</small>}</div>
        </div>;
      })}
    </aside>}
    {showChapterBar&&<ChapterBar frame={frame}/>}
  </AbsoluteFill>;
}
