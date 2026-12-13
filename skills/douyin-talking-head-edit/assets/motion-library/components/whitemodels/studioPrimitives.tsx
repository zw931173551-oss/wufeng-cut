import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';

export type WmStageTone = 'studio' | 'dark' | 'cream';

/** 3:4 矢量等比容器（基准 540×720，入 1080×1440 抖音成片自动无损 2× 缩放） */
export const Responsive3x4Stage: React.FC<{
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({children, style}) => {
  const {width} = useVideoConfig();
  const s = width > 0 ? width / 540 : 1;
  return (
    <AbsoluteFill style={style}>
      <div
        style={{
          position: 'relative',
          width: 540,
          height: 720,
          transform: `scale(${s})`,
          transformOrigin: '0 0',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const STAGE_BG_MAP: Record<WmStageTone, string> = {
  studio: 'radial-gradient(circle at 38% 28%, #f3f5f8 0%, #e1e5ed 65%, #cfd5e0 100%)',
  dark: 'radial-gradient(circle at 35% 25%, #162034 0%, #0b111e 68%, #060910 100%)',
  cream: 'radial-gradient(circle at 40% 30%, #fcfaf4 0%, #f1ede2 68%, #e4dfd1 100%)',
};

export const getWhiteStageStyle = (tone: WmStageTone = 'studio'): React.CSSProperties => ({
  background: STAGE_BG_MAP[tone],
  fontFamily: '"PingFang SC", -apple-system, BlinkMacSystemFont, sans-serif',
  overflow: 'hidden',
});

export const StudioBackdrop: React.FC<{
  tag: string;
  ratio?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}> = ({tag, ratio = '3:4 白模骨架', tone = 'studio', showWatermark = false}) => {
  const isDark = tone === 'dark';
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: isDark
            ? 'linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)'
            : 'linear-gradient(rgba(15,23,42,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.045) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
      {showWatermark ? (
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 24,
            right: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: isDark ? '#cbd5e1' : '#475569',
              backgroundColor: isDark ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.68)',
              border: isDark ? '1px solid rgba(148,163,184,0.28)' : '1px solid rgba(100,116,139,0.22)',
              padding: '4px 12px',
              borderRadius: 999,
            }}
          >
            {tag}
          </div>
          <div style={{fontSize: 12, fontWeight: 600, color: isDark ? '#94a3b8' : '#64748b'}}>{ratio}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const GreyBlock: React.FC<{
  children?: React.ReactNode;
  style?: React.CSSProperties;
  highlight?: boolean;
  tone?: WmStageTone;
}> = ({children, style, highlight = false, tone = 'studio'}) => {
  const isDark = tone === 'dark';
  const bg = isDark
    ? highlight
      ? 'linear-gradient(155deg, #1e293b 0%, #0f172a 100%)'
      : 'linear-gradient(160deg, #162033 0%, #0d1422 100%)'
    : highlight
      ? 'linear-gradient(155deg, #ffffff 0%, #e2e8f0 100%)'
      : 'linear-gradient(160deg, #dde2eb 0%, #c1c9d6 100%)';

  return (
    <div
      style={{
        background: bg,
        border: isDark
          ? highlight
            ? '1.5px solid #38bdf8'
            : '1px solid rgba(148,163,184,0.22)'
          : highlight
            ? '1.5px solid #64748b'
            : '1px solid rgba(71,85,105,0.28)',
        boxShadow: isDark
          ? '0 18px 36px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)'
          : highlight
            ? '0 22px 44px rgba(15,23,42,0.18), inset 0 1px 0 rgba(255,255,255,0.95)'
            : '0 14px 30px rgba(15,23,42,0.12), inset 0 1px 0 rgba(255,255,255,0.75)',
        borderRadius: 16,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
