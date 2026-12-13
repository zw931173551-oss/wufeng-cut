import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SERIF, CatFullStage, clampedLerp} from './stageHelpers';

export interface CatSpotlightHeadlineProps {
  headline?: string;
  watermarkWord?: string;
  kicker?: string;
  subline?: string;
  mode?: 'dark-spotlight' | 'paper-bokeh';
  accent?: string;
}

/**
 * Cat05 · 摆动聚光灯扫光 & 纸面暗角虚化大字（100% 零真人 + 1080×1440 全画幅对称）
 * - 'dark-spotlight': 暗场圆锥/椭圆强聚光扫过居中金句，光斑覆盖处锐利高光（还原《战争》暗场亮牌 +《vibe》发光词）；
 * - 'paper-bokeh': 浅灰微粒纸面 + 背景斜置虚化大字 + 极细参考线 + 前景填空字（还原《国模动效》t=1s）。
 */
export const CatSpotlightHeadline: React.FC<CatSpotlightHeadlineProps> = ({
  headline = '真正的竞争力\n在底层工作流',
  watermarkWord = 'WORKFLOW',
  kicker = 'CORE CONCLUSION',
  subline = '把每一步可复用的效果直接写进代码总库',
  mode = 'dark-spotlight',
  accent = '#38BDF8',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: Math.max(0, frame - 4), fps, config: {damping: 15, stiffness: 145}});

  const lines = headline.split('\n').map((s) => s.trim()).filter(Boolean);

  if (mode === 'paper-bokeh') {
    const blurAmt = interpolate(enter, [0, 1], [14, 7]);
    return (
      <CatFullStage background="radial-gradient(circle at 50% 45%, #F4F2ED 0%, #DFDCD4 84%)">
        {/* 背景斜置超大景深虚化衬字 */}
        <div
          style={{
            position: 'absolute',
            right: 40,
            top: 190,
            fontSize: 220,
            fontWeight: 900,
            color: 'rgba(15, 23, 42, 0.14)',
            transform: `rotate(-14deg) translateY(${interpolate(enter, [0, 1], [28, 0]).toFixed(1)}px)`,
            filter: `blur(${blurAmt.toFixed(1)}px)`,
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          {watermarkWord}
        </div>

        {/* 四周柔和胶片暗角 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 45%, transparent 45%, rgba(0,0,0,0.16) 100%)',
            pointerEvents: 'none',
          }}
        />

        {/* 全画幅居中竖参考线 */}
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 120,
            bottom: 240,
            width: 1.5,
            backgroundColor: 'rgba(15, 23, 42, 0.16)',
          }}
        />

        {/* 居中对称前景大字 */}
        <div
          style={{
            position: 'absolute',
            left: 60,
            width: 960,
            top: 390,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [24, 0]).toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              fontFamily: CAT_FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: accent,
              marginBottom: 20,
            }}
          >
            {kicker}
          </div>
          {lines.map((ln, idx) => (
            <div
              key={idx}
              style={{
                fontFamily: idx === lines.length - 1 ? CAT_FONT_SERIF : undefined,
                fontSize: 78,
                fontWeight: 900,
                lineHeight: 1.2,
                color: '#111827',
                marginBottom: idx === 0 ? 18 : 0,
              }}
            >
              {ln}
            </div>
          ))}
          <div
            style={{
              marginTop: 28,
              width: 320,
              height: 4,
              borderRadius: 999,
              backgroundColor: accent,
            }}
          />
          <div style={{marginTop: 24, fontSize: 30, fontWeight: 700, color: '#334155', maxWidth: 860}}>{subline}</div>
        </div>
      </CatFullStage>
    );
  }

  // dark-spotlight 模式：平滑摆动圆锥聚光灯扫过暗场大字
  const beamCenterPct = clampedLerp(frame, [4, 42], [18, 82]);
  const swayAngle = Math.sin(frame * 0.06) * 4;
  const revealOpacity = clampedLerp(frame, [2, 16], [0.22, 1]);

  return (
    <CatFullStage background="radial-gradient(circle at 50% 42%, #131B2E 0%, #05080F 82%)">
      {/* 顶部聚光光源弧 */}
      <div
        style={{
          position: 'absolute',
          left: `${beamCenterPct}%`,
          top: -80,
          width: 720,
          height: 1180,
          transform: `translateX(-50%) rotate(${swayAngle.toFixed(2)}deg)`,
          transformOrigin: '50% 0%',
          background: `radial-gradient(ellipse at 50% 15%, ${accent}48 0%, ${accent}14 48%, transparent 74%)`,
          filter: 'blur(18px)',
          pointerEvents: 'none',
        }}
      />

      {/* 低对比暗底全字影 */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 380,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            padding: '7px 22px',
            borderRadius: 999,
            border: `1.5px solid ${accent}`,
            color: accent,
            fontFamily: CAT_FONT_MONO,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.16em',
            marginBottom: 28,
            opacity: enter,
          }}
        >
          {kicker}
        </div>

        {lines.map((ln, idx) => (
          <div
            key={idx}
            style={{
              fontSize: 82,
              lineHeight: 1.18,
              fontWeight: 900,
              color: '#F8FAFC',
              opacity: revealOpacity,
              textShadow: `0 0 36px ${accent}99, 0 14px 36px rgba(0, 0, 0, 0.72)`,
              transform: `scale(${interpolate(enter, [0, 1], [0.94, 1]).toFixed(3)})`,
            }}
          >
            {ln}
          </div>
        ))}

        <div
          style={{
            marginTop: 28,
            fontSize: 30,
            fontWeight: 700,
            color: 'rgba(226, 232, 240, 0.88)',
            maxWidth: 880,
            opacity: clampedLerp(frame, [10, 22], [0, 1]),
          }}
        >
          {subline}
        </div>
      </div>
    </CatFullStage>
  );
};
