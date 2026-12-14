import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {rawData} from './data-cells';
import {captionCues, clamp, defaultScore, firstFrame, lerp, plateSrc, rectAt, scoreAt, sweep,
  type Rect, type ScoreKeyframe} from './frame-data';

const chinese = '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const mono = '"SFMono-Regular", "Menlo", "Consolas", monospace';
const tabs = ['引子', '01 找参照物', '02 一图一句话', '03 讲清变化', '04 换个尺度', '20张数据图分享'];
const tabWidths = [154, 236, 237, 237, 237, 292];

export type DashboardProps = {
  presenterSrc?: string;
  dataTitle?: string;
  dataSubtitle?: string;
  gaugeTitle?: string;
  gaugeSubtitle?: string;
  chapterTitle?: string;
  data?: readonly (readonly (number | string)[])[];
  scores?: readonly ScoreKeyframe[];
  captions?: readonly (readonly [number, string])[];
  showNavigation?: boolean;
  showCaptions?: boolean;
};

const at = ([left, top, width, height]: Rect): React.CSSProperties => ({position: 'absolute', left, top, width, height});

function Navigation({frame, title}: {frame: number; title: string}) {
  const time = Math.max(0, frame - 1);
  const digits = [0, Math.floor(time / 1800), Math.floor(time / 30) % 60, time % 30];
  return <div data-layer="navigation" style={{position: 'absolute', inset: '0 0 auto', height: 54, display: 'flex', alignItems: 'center', gap: 7,
    background: '#0e1015', borderBottom: '2px solid #a271378f', fontFamily: chinese, fontSize: 20, fontWeight: 640, color: '#f3f3f4'}}>
    <div style={{width: 193, flexShrink: 0, paddingLeft: 15}}>// {title}</div>
    {tabs.map((tab, index) => <div key={tab} style={{position: 'relative', width: tabWidths[index], height: 41, borderRadius: 8,
      border: `1px solid ${index === 0 ? '#a2742e' : '#292b31'}`, display: 'grid', placeItems: 'center', background: '#15171c',
      color: index === 0 ? '#f8f8fa' : '#9fa0ad'}}>
      {index === 0 ? <><div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 35 + (frame - 900) * .18,
        borderRadius: '7px 0 0 7px', background: '#dc9b2b'}}/>
        <div style={{position: 'absolute', left: 34 + (frame - 900) * .18, top: -4, bottom: -4, width: 4, background: '#f3f1e9'}}/></> : null}
      <span style={{position: 'relative'}}>{tab}</span>
    </div>)}
    <div style={{marginLeft: 13, display: 'flex', alignItems: 'center', gap: 13, whiteSpace: 'nowrap'}}>
      <span style={{color: '#ff494b', fontFamily: mono, fontSize: 16, fontWeight: 770}}>● REC</span>
      <span style={{fontFamily: mono, fontSize: 27, fontWeight: 550}}>{digits.map(value => String(value).padStart(2, '0')).join(':')}</span>
    </div>
  </div>;
}

function Grid({frame}: {frame: number}) {
  const heading = frame < 918 ? lerp(94, 41, sweep(frame, 898, 20)) : 41 + 2.2 * Math.sin((frame - 918) / 18);
  return <AbsoluteFill data-layer="grid" style={{backgroundColor: '#040404',
    backgroundImage: 'radial-gradient(ellipse at 52% 54%, #0000 22%, #0009 100%), linear-gradient(0deg, #45382080 1px, transparent 3px), linear-gradient(90deg, #47392170 1px, transparent 3px)',
    backgroundSize: `100% 100%, ${heading}px ${heading}px, ${heading}px ${heading}px`,
    backgroundPosition: `0 0, ${4 + (frame - firstFrame) * .14}px ${frame * .31}px, ${4 + frame * .18}px 0`}} />;
}

function Portrait({frame, source}: {frame: number; source?: string}) {
  const pose = rectAt(frame, 'portrait');
  const radius = lerp(5, 25, sweep(frame, 893, 17)) * (1 - .82 * sweep(frame, 1026, 12));
  const supplied = source?.trim();
  const media = supplied ? (/^(?:https?:|data:|blob:)/i.test(supplied) ? supplied : staticFile(supplied.replace(/^\/+/, ''))) : plateSrc('host-stage.png');
  const video = /\.(?:mp4|webm|mov)(?:[?#]|$)|^data:video\//i.test(supplied ?? '');
  return <div data-layer="portrait" style={{...at(pose), borderRadius: radius, overflow: 'hidden', background: '#171813',
    boxShadow: '0 0 17px #db9c2945'}}>
    {video ? <OffthreadVideo src={media} muted style={{width: '100%', height: '100%', objectFit: 'cover'}}/> : <>
      {supplied ? <Img src={media} aria-hidden style={{position: 'absolute', width: '100%', height: '100%',
        objectFit: 'cover', filter: 'blur(28px) brightness(.55)', transform: 'scale(1.08)'}}/> : null}
      <Img src={media} style={{position: 'absolute', width: '100%', height: '100%', objectFit: supplied ? 'contain' : 'cover'}}/>
    </>}
    <div style={{position: 'absolute', inset: 0, border: '3px solid #c9913d', borderRadius: radius,
      boxShadow: 'inset 0 0 0 2px #f4d8a681, inset 0 0 12px #e7d3aa44', pointerEvents: 'none'}}/>
  </div>;
}

function BoardLabel({number, title, subtitle, amber = false}: {number: string; title: string; subtitle: string; amber?: boolean}) {
  return <div style={{display: 'flex', alignItems: 'flex-start', gap: amber ? 13 : 17, fontFamily: chinese, color: '#f5f5f2'}}>
    <div style={{width: amber ? 36 : 44, height: amber ? 36 : 44, flexShrink: 0, borderRadius: 8,
      display: 'grid', placeItems: 'center', fontFamily: mono, fontSize: amber ? 16 : 20, fontWeight: 880, color: '#171911',
      background: amber ? '#ffbc44' : '#989daa', boxShadow: amber ? '0 0 17px #eac34d99' : undefined}}>{number}</div>
    <div><div style={{fontSize: amber ? 26 : 35, lineHeight: 1.13, fontWeight: 850, letterSpacing: '-.025em'}}>{title}</div>
      <div style={{fontFamily: mono, color: '#8c8d86', fontWeight: 650, fontSize: amber ? 11 : 14, marginTop: amber ? 3 : 5}}>{subtitle}</div></div>
  </div>;
}

function DataGrid({frame, data, compact}: {frame: number; data: NonNullable<DashboardProps['data']>; compact: boolean}) {
  const cols = compact ? 12 : 6;
  const rowHeight = compact ? 20.8 : 40;
  const top = compact ? sweep(frame, 936, 83) * -235 : 0;
  const fading = compact ? sweep(frame, 931, 9) : 1 - sweep(frame, 931, 9);
  const chilly = sweep(frame, 1008, 12);
  return <div data-layer={compact ? 'dense-data' : 'raw-data'} style={{position: 'absolute', left: 40, top: 91, width: 720, height: 579, overflow: 'hidden',
    borderRadius: 5, opacity: fading, background: `rgba(29,47,72,${.44 * chilly})`, maskImage: 'linear-gradient(0deg, #0000, #000 17%, #000 90%, #0001)'}}>
    <div style={{transform: `translateY(${top}px)`, display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, fontFamily: mono,
      fontWeight: compact ? 640 : 760, lineHeight: `${rowHeight}px`, fontSize: compact ? 10.5 : 18.5,
      filter: !compact && frame >= 932 && frame <= 936 ? 'blur(2px)' : undefined}}>
      {Array.from({length: compact ? 44 : 15}, (_, index) => {
        const row = data[index % data.length] ?? [];
        const rowOpacity = compact ? .64 : sweep(frame, 907 + index * 1.2, 7);
        return Array.from({length: cols}, (_, col) => {
          const value = row[col] ?? '';
          const hot = !compact && Number(value) > 8200 && (index + col * 2) % 7 !== 1;
          const color = hot ? '#edab40' : chilly > .4 ? '#8e9bae' : '#8b8a82';
          return <span key={`${index}-${col}`} style={{paddingLeft: compact ? 8 : 13, whiteSpace: 'nowrap', overflow: 'hidden',
            opacity: rowOpacity, color, borderBottom: `1px solid ${compact ? '#73746e10' : '#73746e1b'}`}}>{value}</span>;
        });
      })}
    </div>
  </div>;
}

function DataWall({frame, data, title, subtitle}: {frame: number; data: NonNullable<DashboardProps['data']>; title: string; subtitle: string}) {
  if (frame < 897 || frame >= 1035) return null;
  const pose = rectAt(frame, 'board');
  const opacity = sweep(frame, 897, 9) * (1 - sweep(frame, 1027, 8));
  return <div data-layer="data-wall" style={{...at(pose), borderRadius: 23, border: '2.4px solid #b98535', overflow: 'hidden', opacity,
    background: 'radial-gradient(ellipse at 72% 110%, #211609bf, transparent 74%), linear-gradient(173deg,#080b0b 4%,#0b0c0a 45%,#201709 100%)',
    boxShadow: 'inset 0 0 32px #c0892027, 0 0 22px #d197161f'}}>
    <div style={{position:'absolute', left: 41, top: 28, opacity: sweep(frame, 902, 10)}}><BoardLabel number="03" title={title} subtitle={subtitle}/></div>
    <DataGrid frame={frame} data={data} compact={false}/>
    <DataGrid frame={frame} data={data} compact/>
  </div>;
}

const point = (radius: number, angle: number) => {
  const rad = angle * Math.PI / 180;
  return [207 + radius * Math.cos(rad), 264 + radius * Math.sin(rad)];
};
const arc = (radius: number, start: number, end: number) => `M${point(radius, start).join(',')} A${radius} ${radius} 0 0 1 ${point(radius, end).join(',')}`;

function Meter({frame, value, title, subtitle, offset = 0, ghost = 0}: {frame: number; value: number; title: string; subtitle: string; offset?: number; ghost?: number}) {
  const pose = rectAt(frame + offset, 'gauge');
  const positive = value >= 0;
  const bright = positive ? '#ff9d3e' : '#82b6ff';
  const label = positive ? '#ffd075' : '#83aff2';
  const angle = clamp(-138 + 1.42 * value, -179.5, -.5);
  const needle = point(113, angle);
  const back = point(17, angle + 180);
  const alpha = (1 - sweep(frame, 1028, 7)) * (ghost || 1);
  const gleam = sweep(frame % 80, 0, 32);
  const motionBlur = frame >= 893 && frame <= 902 ? 4.1 * Math.exp(-((frame - 899) ** 2) / 4.2) : 0;
  return <div data-layer={ghost ? 'gauge-trail' : 'gauge'} style={{...at(pose), borderRadius: 20, border: `2px solid ${positive ? '#b98535' : '#83a2e3'}`,
    overflow: 'hidden', opacity: alpha, filter: `blur(${ghost ? 4 : motionBlur}px)`,
    background: positive ? 'linear-gradient(162deg,#080b0c 20%,#10100a 58%,#251909 100%)' : 'linear-gradient(165deg,#090c11 16%,#0f121c 61%,#182338 100%)',
    boxShadow: `0 0 16px ${positive ? '#d38f3222' : '#6389d823'}, inset 0 0 31px ${positive ? '#af942827' : '#7489c52a'}`}}>
    <div style={{position: 'absolute', inset: 0, opacity: .18 + .26 * Math.sin(gleam * Math.PI),
      background: `linear-gradient(115deg, transparent ${8 + gleam * 80}%, #fff2 ${19 + gleam * 80}%, transparent ${29 + gleam * 80}%)`}}/>
    <div style={{position: 'absolute', left: pose[2] * .072, top: pose[3] * .075,
      transform: `scale(${pose[2] / 417},${pose[3] / 385})`, transformOrigin: '0 0'}}>
      <BoardLabel number="02" title={title} subtitle={subtitle} amber/>
    </div>
    <svg width="100%" height="100%" viewBox="0 0 417 385" preserveAspectRatio="none" style={{position: 'absolute', inset: 0}} aria-label={`说服力 ${value}`}>
      <path d={arc(132, -180, 0)} fill="none" stroke="#242521" strokeWidth="14" strokeLinecap="round"/>
      <path d={arc(132, -180, -138)} fill="none" stroke={positive ? '#404d65' : '#364c70'} strokeWidth="14" strokeLinecap="round"/>
      <path d={positive ? arc(132, -138, Math.max(-137.9, angle)) : arc(132, angle, -138)} fill="none" stroke={bright}
        strokeWidth="14" strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${bright})`}}/>
      {Array.from({length: 15}, (_, index) => {
        const r = -180 + index * (180 / 14);
        const heavy = [3, 9, 14].includes(index);
        const [x1,y1] = point(heavy ? 101 : 108, r);
        const [x2,y2] = point(121, r);
        return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke={heavy ? '#e0bb6d' : index < 3 ? '#637ba7' : '#65665e'} strokeWidth={heavy ? 2.2 : 1.3}/>;
      })}
      <g fontSize="13" fontWeight="700" fontFamily={mono} fill="#aca9a1">
        <text x="87" y="165" fill="#eee">0</text><text x="254" y="123">50</text><text x="352" y="269">100</text>
      </g>
      <line x1={back[0]} y1={back[1]} x2={needle[0]} y2={needle[1]} stroke="#fcfbf5" strokeWidth="3.5" strokeLinecap="round"
        style={{filter: `drop-shadow(0 0 4px ${bright})`}}/>
      <circle cx="207" cy="264" r="10" fill="#14151c" stroke={bright} strokeWidth="6.6" style={{filter:`drop-shadow(0 0 7px ${bright})`}}/>
      <text x="207" y="344" textAnchor="middle" fontFamily={chinese} fontSize="51" letterSpacing="-1.5" fontWeight="820" fill={label}
        style={{filter:`drop-shadow(0 0 11px ${bright})`}}>{value > 0 ? '+' : ''}{value}</text>
    </svg>
  </div>;
}

export function Dashboard({presenterSrc, dataTitle = '一整面数据', dataSubtitle = 'RAW DATA', gaugeTitle = '说服力', gaugeSubtitle = 'PERSUASION',
  chapterTitle = '用数据讲故事', data = rawData, scores = defaultScore, captions = captionCues, showNavigation = true, showCaptions = true}: DashboardProps) {
  const local = useCurrentFrame();
  const frame = firstFrame + local;
  const value = scoreAt(frame, scores);
  let caption: string | undefined;
  for (const [start, text] of captions) if (start <= frame) caption = text;
  return <AbsoluteFill style={{overflow: 'hidden', color: '#fff', background: '#040404'}}>
    <Grid frame={frame}/>
    <Portrait frame={frame} source={presenterSrc}/>
    <DataWall frame={frame} data={data} title={dataTitle} subtitle={dataSubtitle}/>
    {frame >= 894 && frame <= 903 ? <Meter frame={frame} value={value} title={gaugeTitle} subtitle={gaugeSubtitle} offset={-1.45} ghost={.22}/> : null}
    {frame < 1035 ? <Meter frame={frame} value={value} title={gaugeTitle} subtitle={gaugeSubtitle}/> : null}
    {showNavigation ? <Navigation frame={frame} title={chapterTitle}/> : null}
    {showCaptions && caption ? <div data-layer="caption" style={{position: 'absolute', left: 0, right: 0, bottom: 19, textAlign: 'center',
      fontFamily: chinese, fontSize: 43, lineHeight: 1.2, letterSpacing: '-.018em', fontWeight: 840,
      WebkitTextStroke: '1.1px #fff', textShadow: '0 1px 3px #000, 0 2px 4px #000'}}>{caption}</div> : null}
  </AbsoluteFill>;
}
