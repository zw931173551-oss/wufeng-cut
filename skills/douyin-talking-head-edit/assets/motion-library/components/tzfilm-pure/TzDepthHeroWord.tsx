import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Responsive3x4Stage} from './responsiveStage';

export interface TzDepthHeroWordProps {
  heroWord?: string;
  subLine?: string;
  badge?: string;
  accent?: string;
  bgTone?: 'void' | 'crimson' | 'slate' | 'cream';
  /** 剪辑调用时可传入无锋本人透明前景抠像节点，纯动效库预览时留空（绝不含对标博主真人） */
  foregroundSlot?: React.ReactNode;
}

const BG_MAP = {
  void: 'radial-gradient(circle at 50% 34%, #152238 0%, #090d16 70%, #05070c 100%)',
  crimson: 'radial-gradient(circle at 50% 34%, #31121c 0%, #15090e 72%, #090407 100%)',
  slate: 'radial-gradient(circle at 50% 34%, #1e293b 0%, #0f172a 72%, #070b14 100%)',
  cream: 'radial-gradient(circle at 50% 34%, #fcfbf7 0%, #ede8db 72%, #ded6c4 100%)',
};

/** Tz01 · 空间大字前后景深槽：斜纹水印层 + 居中巨型立体字 + 前景抠像预留槽 */
export const TzDepthHeroWord: React.FC<TzDepthHeroWordProps> = ({
  heroWord = 'CLI 开放',
  subLine = 'AI AGENT 直接接入工作流',
  badge = 'CORE CONCEPT',
  accent = '#38bdf8',
  bgTone = 'void',
  foregroundSlot = null,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: Math.max(0, frame - 3), fps, config: {damping: 13, stiffness: 150}});
  const driftX = interpolate(frame, [0, 105], [18, -18]);
  const sweep = interpolate(frame, [24, 68], [-220, 620], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const isLight = bgTone === 'cream';

  return (
    <Responsive3x4Stage style={{background: BG_MAP[bgTone], fontFamily: '"PingFang SC", -apple-system, sans-serif', overflow: 'hidden'}}>
      {/* 背景斜纹微动标识 */}
      <div
        style={{
          position: 'absolute',
          inset: -60,
          opacity: isLight ? 0.06 : 0.08,
          transform: `rotate(-18deg) translateX(${driftX}px)`,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 36,
          alignContent: 'center',
          justifyContent: 'center',
          color: isLight ? '#0f172a' : '#f8fafc',
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: '0.16em',
        }}
      >
        {Array.from({length: 12}).map((_, idx) => (
          <span key={idx}>DEPTH STAGE</span>
        ))}
      </div>

      {/* 中景立体空间大字层（位于背底与前景人物槽之间） */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 44px',
          transform: `scale(${interpolate(enter, [0, 1], [1.28, 1])}) translateY(${interpolate(enter, [0, 1], [-18, 0])}px)`,
          opacity: enter,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: '0.2em',
            color: accent,
            border: `1px solid ${accent}`,
            padding: '4px 14px',
            borderRadius: 999,
            marginBottom: 18,
          }}
        >
          {badge}
        </div>
        <div
          style={{
            position: 'relative',
            fontSize: 84,
            fontWeight: 900,
            lineHeight: 1.04,
            textAlign: 'center',
            letterSpacing: '-0.02em',
            color: isLight ? '#0f172a' : '#f8fafc',
            textShadow: isLight ? '0 18px 36px rgba(15,23,42,0.12)' : `0 22px 48px rgba(0,0,0,0.65), 0 0 36px ${accent}44`,
            overflow: 'hidden',
          }}
        >
          {heroWord}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: sweep,
              width: 90,
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.42), transparent)',
              transform: 'skewX(-20deg)',
            }}
          />
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 18,
            fontWeight: 700,
            color: isLight ? '#475569' : '#cbd5e1',
            letterSpacing: '0.06em',
          }}
        >
          {subLine}
        </div>
      </div>

      {/* 前景抠像人物透明安全槽（默认净空，调用方叠无锋本人） */}
      {foregroundSlot ? <AbsoluteFill>{foregroundSlot}</AbsoluteFill> : null}
    </Responsive3x4Stage>
  );
};
