import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CatFullStage, clampedLerp} from './stageHelpers';

export interface CatColorizeRevealProps {
  headline?: string;
  subline?: string;
  badge?: string;
  direction?: 'left-to-right' | 'radial';
  accentColor?: string;
  secondaryColor?: string;
  beforeLabel?: string;
  afterLabel?: string;
  children?: React.ReactNode;
}

/**
 * Cat02 · 黑白单色 → 高饱和彩色扫光点爆转场（100% 零真人 + 1080×1440 全画幅对称）
 * 兼顾单色灰阶中单点亮黄/正红引爆与全屏扫光上色爆发。
 */
export const CatColorizeReveal: React.FC<CatColorizeRevealProps> = ({
  headline = '这一步才是真正拐点',
  subline = '从灰阶枯燥理论切入高光实操爆发',
  badge = 'COLORIZE REVEAL',
  direction = 'left-to-right',
  accentColor = '#EF4444',
  secondaryColor = '#FACC15',
  beforeLabel = '旧路径 · 灰阶停滞',
  afterLabel = '新阶段 · 高光爆发',
  children = null,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const sweep = spring({frame: Math.max(0, frame - 8), fps, config: {damping: 16, stiffness: 110}});
  const pop = spring({frame: Math.max(0, frame - 14), fps, config: {damping: 14, stiffness: 170}});
  const pct = (sweep * 100).toFixed(1);

  const clipPath =
    direction === 'radial'
      ? `circle(${(sweep * 85).toFixed(1)}% at 50% 46%)`
      : `inset(0 ${(100 - sweep * 100).toFixed(1)}% 0 0)`;

  const beamLeft = interpolate(sweep, [0, 1], [-80, 1120]);

  const renderLayerContent = (colored: boolean) => (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 64px',
        filter: colored ? 'none' : 'grayscale(100%) contrast(1.06)',
        background: colored
          ? `radial-gradient(circle at 50% 42%, ${accentColor}38 0%, #101829 58%, #070B12 100%)`
          : 'radial-gradient(circle at 50% 42%, #24262B 0%, #111216 74%)',
      }}
    >
      {children ? (
        children
      ) : (
        <>
          <div
            style={{
              padding: '8px 22px',
              borderRadius: 999,
              border: `2px solid ${colored ? secondaryColor : '#64748B'}`,
              backgroundColor: colored ? `${accentColor}28` : 'rgba(255,255,255,0.06)',
              color: colored ? secondaryColor : '#CBD5E1',
              fontFamily: CAT_FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '0.12em',
              marginBottom: 28,
            }}
          >
            {colored ? `${badge} · ${afterLabel}` : beforeLabel}
          </div>

          <div
            style={{
              width: 952,
              textAlign: 'center',
              fontSize: 78,
              lineHeight: 1.16,
              fontWeight: 900,
              color: '#F8FAFC',
              padding: '22px 28px',
              borderRadius: 24,
              background: colored
                ? `linear-gradient(120deg, ${accentColor} 0%, ${secondaryColor} 100%)`
                : 'rgba(255,255,255,0.08)',
              WebkitBackgroundClip: colored ? 'text' : undefined,
              WebkitTextFillColor: colored ? 'transparent' : undefined,
              textShadow: colored ? undefined : '0 10px 28px rgba(0,0,0,0.55)',
              transform: `scale(${interpolate(pop, [0, 1], [0.92, 1]).toFixed(4)})`,
            }}
          >
            {headline}
          </div>

          <div
            style={{
              marginTop: 22,
              fontSize: 32,
              fontWeight: 700,
              color: colored ? '#F1F5F9' : '#94A3B8',
              textAlign: 'center',
              maxWidth: 880,
            }}
          >
            {subline}
          </div>
        </>
      )}
    </div>
  );

  return (
    <CatFullStage background="#090D16">
      {/* 底层黑白静态层 */}
      {renderLayerContent(false)}

      {/* 上层彩色动态揭晓层 */}
      <div style={{position: 'absolute', inset: 0, clipPath}}>{renderLayerContent(true)}</div>

      {/* 扫光光束边 */}
      {direction === 'left-to-right' ? (
        <div
          style={{
            position: 'absolute',
            top: -120,
            bottom: -120,
            left: beamLeft,
            width: 92,
            opacity: clampedLerp(frame, [6, 12], [0, 0.85]) * (1 - clampedLerp(frame, [34, 46], [0, 1])),
            background: `linear-gradient(90deg, transparent, ${secondaryColor}CC, #FFFFFFEE, transparent)`,
            transform: 'skewX(-14deg)',
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* 右下辅助小进度标识（居中安全区上方） */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 110,
          bottom: 240,
          width: 220,
          textAlign: 'center',
          fontFamily: CAT_FONT_MONO,
          fontSize: 18,
          fontWeight: 700,
          color: 'rgba(248, 250, 252, 0.6)',
        }}
      >
        CHROMA {pct}%
      </div>
    </CatFullStage>
  );
};
