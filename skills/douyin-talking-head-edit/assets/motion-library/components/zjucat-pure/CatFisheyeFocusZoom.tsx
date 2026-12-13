import React from 'react';
import {Img, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage, clampedLerp} from './stageHelpers';

export interface CatFisheyeFocusZoomProps {
  title?: string;
  subtitle?: string;
  callout?: string;
  src?: string;
  focusX?: number;
  focusY?: number;
  zoomScale?: number;
  tiltXDeg?: number;
  tiltYDeg?: number;
  accent?: string;
  theme?: 'dark' | 'paper';
  children?: React.ReactNode;
}

/**
 * Cat01 · 屏摄透视聚焦推镜（100% 零真人 + 1080×1440 全画幅对称放开）
 * 还原 3D 倾斜屏幕推镜、微曲面边缘暗角、细密摩尔网纹与高对比荧光标注滑入。
 */
export const CatFisheyeFocusZoom: React.FC<CatFisheyeFocusZoomProps> = ({
  title = '关键配置实拍核验',
  subtitle = '3D 屏摄聚焦推镜 · 局部精准放大',
  callout = '核心命中点 · 一眼锁焦',
  src,
  focusX = 0.5,
  focusY = 0.46,
  zoomScale = 1.36,
  tiltXDeg = 5,
  tiltYDeg = -6,
  accent = '#FACC15',
  theme = 'dark',
  children = null,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const zoomP = spring({frame: Math.max(0, frame - 4), fps, config: {damping: 18, stiffness: 120}});
  const calloutIn = spring({frame: Math.max(0, frame - 18), fps, config: {damping: 14, stiffness: 190}});

  const scale = interpolate(zoomP, [0, 1], [1.0, zoomScale]);
  const rx = interpolate(zoomP, [0, 1], [tiltXDeg, tiltXDeg * 0.35]);
  const ry = interpolate(zoomP, [0, 1], [tiltYDeg, tiltYDeg * 0.25]);
  const tx = (0.5 - focusX) * 260 * zoomP;
  const ty = (0.5 - focusY) * 240 * zoomP;

  const isDark = theme === 'dark';
  const bg = isDark
    ? 'radial-gradient(circle at 50% 42%, #192234 0%, #090D16 78%)'
    : 'radial-gradient(circle at 50% 42%, #F6F3EC 0%, #E7E1D4 82%)';

  return (
    <CatFullStage background={bg}>
      {/* 全宽居中屏摄舞台 */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          top: 150,
          width: 968,
          height: 820,
          perspective: 1200,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 28,
            overflow: 'hidden',
            border: isDark ? '2px solid rgba(255,255,255,0.16)' : '2px solid rgba(15,23,42,0.12)',
            boxShadow: '0 32px 72px rgba(0, 0, 0, 0.52)',
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(4)}) translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`,
            transformOrigin: '50% 50%',
            position: 'relative',
          }}
        >
          {src ? (
            <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          ) : children ? (
            children
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                padding: '54px 52px',
                boxSizing: 'border-box',
                background: isDark
                  ? 'linear-gradient(135deg, #111827 0%, #0B1120 100%)'
                  : 'linear-gradient(135deg, #FCFBF8 0%, #F1EDE4 100%)',
                color: isDark ? '#E2E8F0' : '#0F172A',
              }}
            >
              <div style={{fontFamily: CAT_FONT_MONO, fontSize: 22, color: accent, fontWeight: 700}}>
                VIEWPORT // FOCUS INSPECTOR
              </div>
              <div style={{fontSize: 44, fontWeight: 900, marginTop: 14}}>{title}</div>
              <div style={{fontSize: 26, opacity: 0.72, marginTop: 10}}>{subtitle}</div>
              <div
                style={{
                  marginTop: 40,
                  padding: '26px 28px',
                  borderRadius: 18,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)',
                  border: `1.5px solid ${accent}66`,
                  fontFamily: CAT_FONT_MONO,
                  fontSize: 23,
                  lineHeight: 1.65,
                }}
              >
                <div>01  mode = &quot;adaptive-motion-inspection&quot;</div>
                <div style={{color: accent, fontWeight: 800}}>02  highlight = &quot;{callout}&quot;</div>
                <div>03  symmetry = &quot;1080x1440-full-width&quot;</div>
              </div>
            </div>
          )}

          {/* 屏摄细微摩尔网纹叠加 */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: 0.14,
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 4px)',
            }}
          />

          {/* 聚焦圆角暗角 */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background:
                'radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.68) 100%)',
            }}
          />
        </div>

        {/* 荧光高亮滑入标注框（精准锁在焦点近旁） */}
        <div
          style={{
            position: 'absolute',
            left: 540 - 280,
            top: Math.round(focusY * 820) + 46,
            width: 560,
            transform: `translateX(${interpolate(calloutIn, [0, 1], [-120, 0]).toFixed(1)}px) scale(${interpolate(calloutIn, [0, 1], [0.9, 1]).toFixed(3)})`,
            opacity: clampedLerp(frame, [16, 24], [0, 1]),
            padding: '16px 26px',
            borderRadius: 16,
            backgroundColor: accent,
            color: '#090D16',
            fontFamily: CAT_FONT_SANS,
            fontSize: 30,
            fontWeight: 900,
            textAlign: 'center',
            boxShadow: '0 16px 36px rgba(0, 0, 0, 0.45)',
          }}
        >
          {callout}
        </div>
      </div>
    </CatFullStage>
  );
};
