import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile} from 'remotion';

const FONT_SANS = '"PingFang SC", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
const FONT_MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

/** 柱子哥融景版同款暗网格 + 斜排微漂移深空底座（水印文案可自由传参，默认通用无特定账号绑定） */
export const TzDarkWatermarkSpace: React.FC<{
  frame: number;
  opacity?: number;
  watermarkText?: string;
}> = ({frame, opacity = 1, watermarkText = 'ORIGINAL STUDIO · AI TECH'}) => {
  const driftX = (frame * 0.45) % 240;
  const rowText = `${watermarkText}   ${watermarkText}   ${watermarkText}`;
  return (
    <AbsoluteFill
      style={{
        opacity,
        background: 'radial-gradient(circle at 30% 22%, #172338 0%, #090e1a 70%, #05080f 100%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 74% 72%, rgba(56,189,248,0.11) 0%, transparent 56%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: -260,
          transform: `rotate(-18deg) translateX(${-driftX.toFixed(1)}px)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-around',
          opacity: 0.048,
          pointerEvents: 'none',
        }}
      >
        {Array.from({length: 11}).map((_, r) => (
          <div
            key={r}
            style={{
              fontFamily: FONT_MONO,
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: '0.24em',
              color: '#cbd5e1',
              whiteSpace: 'nowrap',
            }}
          >
            {rowText}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** 实景三层空间夹层左右分字组件（右侧严格控制在 <= 890 抖音安全线内） */
export const TzSpatialSandwichWord: React.FC<{
  frame: number;
  leftChars: string[];
  rightChars: string[];
  leftIn: number;
  rightIn: number;
  fadeOut: number;
  leftColor?: string;
}> = ({frame, leftChars, rightChars, leftIn, rightIn, fadeOut, leftColor = '#F87171'}) => (
  <>
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, rgba(10,14,24,0.38) 0%, rgba(10,14,24,0.12) 55%, rgba(10,14,24,0.42) 100%)',
        opacity: leftIn * fadeOut,
        zIndex: 18,
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 96,
        top: 292 + Math.sin(frame * 0.08) * 4,
        opacity: leftIn * fadeOut,
        transform: `translateY(${interpolate(leftIn, [0, 1], [34, 0]).toFixed(1)}px) scale(${interpolate(leftIn, [0, 1], [0.9, 1]).toFixed(3)})`,
        zIndex: 24,
        fontFamily: FONT_SANS,
        fontSize: 120,
        fontWeight: 900,
        lineHeight: 1.08,
        color: leftColor,
        textShadow: '0 16px 36px rgba(0,0,0,0.55)',
      }}
    >
      {leftChars.map((ch, idx) => (
        <div key={idx}>{ch}</div>
      ))}
    </div>
    <div
      style={{
        position: 'absolute',
        left: 748,
        top: 292 + Math.sin(frame * 0.08 + 1.1) * 4,
        opacity: rightIn * fadeOut,
        transform: `translateY(${interpolate(rightIn, [0, 1], [34, 0]).toFixed(1)}px) scale(${interpolate(rightIn, [0, 1], [0.9, 1]).toFixed(3)})`,
        zIndex: 24,
        fontFamily: FONT_SANS,
        fontSize: 118,
        fontWeight: 900,
        lineHeight: 1.08,
        color: '#F8FAFC',
        textShadow: '0 16px 36px rgba(0,0,0,0.58)',
      }}
    >
      {rightChars.map((ch, idx) => (
        <div key={idx}>{ch}</div>
      ))}
    </div>
  </>
);

/** 无硬白边柔和投影真人抠像（支持 1:1 原位实景遮挡与底部锚点两拍丝滑空间抽离） */
export const CinematicCutout: React.FC<{
  srcFrame: number;
  scale?: number;
  offsetX?: number;
  opacity?: number;
  zIndex?: number;
}> = ({srcFrame, scale = 1, offsetX = 0, opacity = 1, zIndex = 60}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: 1080,
      height: 1440,
      transformOrigin: '50% 100%',
      transform: `translateX(${offsetX.toFixed(1)}px) scale(${scale.toFixed(4)})`,
      opacity,
      zIndex,
      pointerEvents: 'none',
      filter:
        scale < 0.95
          ? 'drop-shadow(0 18px 36px rgba(0,0,0,0.68)) drop-shadow(0 0 28px rgba(56,189,248,0.14))'
          : 'drop-shadow(0 12px 28px rgba(0,0,0,0.48))',
    }}
  >
    <Img
      src={staticFile(`matting/fg_${String(srcFrame).padStart(4, '0')}.png`)}
      style={{width: '100%', height: '100%', objectFit: 'cover'}}
    />
  </div>
);
