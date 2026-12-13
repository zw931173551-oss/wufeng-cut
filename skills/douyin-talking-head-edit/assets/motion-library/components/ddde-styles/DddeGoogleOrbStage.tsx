import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage} from '../zjucat-pure/stageHelpers';

export interface DddeOrbBadge {
  code: string;
  title: string;
  sub: string;
  accent?: string;
}

export interface DddeGoogleOrbStageProps {
  kicker?: string;
  headline?: string;
  subline?: string;
  badges?: DddeOrbBadge[];
}

const DEFAULT_BADGES: DddeOrbBadge[] = [
  {code: '01', title: '网络重配', sub: '免虚拟网卡', accent: '#38BDF8'},
  {code: '02', title: '配额可视', sub: '512K翻倍', accent: '#FBBC05'},
  {code: '03', title: '对话分叉', sub: 'Fork试错', accent: '#34A853'},
];

const ORBS = [
  {color: '#4285F4', cx: 310, cy: 290, rx: 190, ry: 150, size: 390, speedX: 0.055, speedY: 0.042, phase: 0.0},
  {color: '#A855F7', cx: 740, cy: 270, rx: 170, ry: 140, size: 360, speedX: 0.048, speedY: 0.061, phase: 1.7},
  {color: '#34A853', cx: 380, cy: 520, rx: 150, ry: 120, size: 330, speedX: 0.063, speedY: 0.039, phase: 3.1},
  {color: '#FBBC05', cx: 690, cy: 495, rx: 165, ry: 125, size: 320, speedX: 0.044, speedY: 0.058, phase: 4.5},
];

/**
 * 风格一 · 谷歌光团（Google / Gemini Organic Light Blobs）
 * 多枚有机流动光团融合 + 液态磨砂玻璃主标题卡 + 3枚递进点亮徽章
 */
export const DddeGoogleOrbStage: React.FC<DddeGoogleOrbStageProps> = ({
  kicker = 'ANTIGRAVITY · 3 KEY UPDATES',
  headline = '更新必开这 3 个\n神级高效设置',
  subline = '谷歌光团流体交互 · 网络 / 配额 / Fork',
  badges = DEFAULT_BADGES,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cardIn = spring({frame: Math.max(0, frame - 2), fps, config: {damping: 14, stiffness: 165}});
  const lines = headline.split('\n').map((s) => s.trim()).filter(Boolean);
  const items = badges.slice(0, 3);

  return (
    <CatFullStage background="radial-gradient(circle at 50% 34%, #182746 0%, #0F192E 62%, #0C1426 100%)">
      {/* 有机谷歌极光光团层（全画幅居中对称呼吸融合） */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'}}>
        {ORBS.map((orb, i) => {
          const dx = Math.sin(frame * orb.speedX + orb.phase) * orb.rx * 0.42;
          const dy = Math.cos(frame * orb.speedY + orb.phase * 1.3) * orb.ry * 0.36;
          const breathe = 1 + Math.sin(frame * 0.09 + orb.phase) * 0.11;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: orb.cx + dx - orb.size / 2,
                top: orb.cy + dy - orb.size / 2,
                width: orb.size,
                height: orb.size,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${orb.color}CC 0%, ${orb.color}55 46%, transparent 74%)`,
                filter: 'blur(34px)',
                transform: `scale(${breathe.toFixed(4)})`,
                opacity: 0.78,
              }}
            />
          );
        })}
        {/* 细小光团微尘 */}
        {Array.from({length: 12}).map((_, idx) => {
          const px = 140 + ((idx * 83) % 800);
          const py = 175 + ((idx * 67) % 480) + Math.sin(frame * 0.08 + idx) * 14;
          const op = 0.38 + Math.sin(frame * 0.14 + idx * 0.9) * 0.28;
          const palette = ['#60A5FA', '#C084FC', '#FDE047', '#4ADE80'];
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: px,
                top: py,
                width: idx % 3 === 0 ? 9 : 6,
                height: idx % 3 === 0 ? 9 : 6,
                borderRadius: '50%',
                backgroundColor: palette[idx % palette.length],
                boxShadow: `0 0 14px ${palette[idx % palette.length]}`,
                opacity: op,
              }}
            />
          );
        })}
      </div>

      {/* 居中对称液态玻璃主视卡（y=158..490） */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          width: 936,
          top: 158,
          borderRadius: 32,
          padding: '34px 40px 36px',
          boxSizing: 'border-box',
          background: 'linear-gradient(145deg, rgba(22, 36, 66, 0.72), rgba(13, 22, 42, 0.84))',
          border: '2px solid rgba(147, 197, 253, 0.42)',
          boxShadow: '0 26px 64px rgba(8, 14, 28, 0.55), inset 0 1px 0 rgba(255,255,255,0.22)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: cardIn,
          transform: `translateY(${interpolate(cardIn, [0, 1], [22, 0]).toFixed(1)}px) scale(${interpolate(cardIn, [0, 1], [0.94, 1]).toFixed(4)})`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 20px',
            borderRadius: 999,
            background: 'rgba(15, 25, 48, 0.72)',
            border: '1.5px solid rgba(96, 165, 250, 0.55)',
            fontFamily: CAT_FONT_MONO,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '0.12em',
            color: '#93C5FD',
            marginBottom: 18,
          }}
        >
          <span style={{width: 10, height: 10, borderRadius: '50%', background: 'linear-gradient(135deg, #4285F4, #34A853)'}} />
          {kicker}
        </div>

        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              fontFamily: CAT_FONT_SANS,
              fontSize: 66,
              fontWeight: 900,
              lineHeight: 1.16,
              letterSpacing: '-0.01em',
              color: i === lines.length - 1 ? '#FEF08A' : '#F8FAFC',
              textShadow: '0 8px 28px rgba(0,0,0,0.45)',
            }}
          >
            {line}
          </div>
        ))}

        <div
          style={{
            marginTop: 14,
            fontFamily: CAT_FONT_SANS,
            fontSize: 25,
            fontWeight: 700,
            color: '#CBD5E1',
            letterSpacing: '0.04em',
          }}
        >
          {subline}
        </div>
      </div>

      {/* 下方 3 枚流光徽章对称排布（y=518..670，与下方人物抠像完全隔离） */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          width: 936,
          top: 516,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 18,
        }}
      >
        {items.map((b, idx) => {
          const delay = 8 + idx * 14;
          const pop = spring({frame: Math.max(0, frame - delay), fps, config: {damping: 12, stiffness: 200}});
          const c = b.accent || '#38BDF8';
          const isLit = frame >= delay + 10;
          const glow = isLit ? 0.34 + Math.sin(frame * 0.16 - idx) * 0.12 : 0.14;
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                borderRadius: 20,
                padding: '18px 18px',
                background: 'linear-gradient(160deg, rgba(20, 32, 58, 0.92), rgba(14, 22, 42, 0.95))',
                border: `2px solid ${c}`,
                boxShadow: `0 16px 36px rgba(6, 12, 24, 0.52), 0 0 28px ${c}${Math.round(glow * 255).toString(16).padStart(2, '0')}`,
                textAlign: 'center',
                opacity: pop,
                transform: `translateY(${interpolate(pop, [0, 1], [24, 0]).toFixed(1)}px) scale(${interpolate(pop, [0, 1], [0.9, 1]).toFixed(3)})`,
              }}
            >
              <div style={{fontFamily: CAT_FONT_MONO, fontSize: 20, fontWeight: 900, color: c}}>{b.code}</div>
              <div style={{fontFamily: CAT_FONT_SANS, fontSize: 30, fontWeight: 900, color: '#F8FAFC', marginTop: 4}}>{b.title}</div>
              <div style={{fontFamily: CAT_FONT_SANS, fontSize: 21, fontWeight: 700, color: '#CBD5E1', marginTop: 4}}>{b.sub}</div>
            </div>
          );
        })}
      </div>
    </CatFullStage>
  );
};
