import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Responsive3x4Stage} from './responsiveStage';

export interface TzIsometricWorkflowDeckProps {
  centerLabel?: string;
  modules?: string[];
  accent?: string;
}

/** Tz05 · 3D 等轴测浮空工作流立体平台（已根治 Responsive3x4Stage 偏右 Bug，100% 绝对居中 + 扫光） */
export const TzIsometricWorkflowDeck: React.FC<TzIsometricWorkflowDeckProps> = ({
  centerLabel = '你的标准工作流',
  modules = ['数据看板', '智能分身', '自动分析', '结构模板'],
  accent = '#38bdf8',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const baseIn = spring({frame: Math.max(0, frame - 4), fps, config: {damping: 14, stiffness: 135}});
  const floatY = Math.sin(frame * 0.08) * 5;
  const sheenX = interpolate(frame, [20, 72], [-140, 520], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <Responsive3x4Stage
      style={{
        background: 'radial-gradient(circle at 50% 38%, #13223a 0%, #070b13 78%)',
        fontFamily: '"PingFang SC", -apple-system, sans-serif',
      }}
    >
      {/* 必须在 540x720 内部居中，绝不把 flex 居中传给 Responsive3x4Stage 外层！ */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 108,
          perspective: 1100,
        }}
      >
        {/* 顶部小标签，充实上半屏视觉重心 */}
        <div
          style={{
            marginBottom: 18,
            padding: '5px 14px',
            borderRadius: 999,
            backgroundColor: 'rgba(56,189,248,0.14)',
            border: `1px solid ${accent}88`,
            color: accent,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: '0.12em',
            opacity: baseIn,
          }}
        >
          ANTIGRAVITY · WORKFLOW ENGINE
        </div>

        <div
          style={{
            position: 'relative',
            width: 430,
            borderRadius: 24,
            background: 'linear-gradient(155deg, rgba(30,41,59,0.96), rgba(11,17,30,0.98))',
            border: `2px solid ${accent}`,
            boxShadow: `0 34px 64px rgba(0,0,0,0.65), 0 0 42px ${accent}33`,
            padding: '24px 22px 26px',
            opacity: baseIn,
            overflow: 'hidden',
            transform: `translateY(${(floatY + interpolate(baseIn, [0, 1], [48, 0])).toFixed(1)}px) rotateX(16deg) rotateZ(-3deg)`,
          }}
        >
          {/* 玻璃扫光 */}
          <div
            style={{
              position: 'absolute',
              top: -40,
              bottom: -40,
              left: sheenX,
              width: 90,
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)',
              transform: 'skewX(-22deg)',
              pointerEvents: 'none',
            }}
          />

          <div style={{fontSize: 22, fontWeight: 900, color: '#f8fafc', textAlign: 'center', marginBottom: 18}}>
            {centerLabel}
          </div>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
            {modules.slice(0, 4).map((m, i) => {
              const modIn = spring({frame: Math.max(0, frame - (16 + i * 9)), fps, config: {damping: 13, stiffness: 165}});
              const lit = frame >= 18 + i * 9 && frame <= 36 + i * 9;
              return (
                <div
                  key={i}
                  style={{
                    borderRadius: 12,
                    backgroundColor: lit ? 'rgba(56,189,248,0.28)' : 'rgba(56,189,248,0.14)',
                    border: `1.5px solid ${lit ? '#FACC15' : accent}`,
                    boxShadow: lit ? '0 0 18px rgba(250,204,21,0.35)' : 'none',
                    padding: '16px 10px',
                    textAlign: 'center',
                    fontSize: 15,
                    fontWeight: 800,
                    color: '#e0f2fe',
                    opacity: modIn,
                    transform: `translateY(${interpolate(modIn, [0, 1], [-18, 0]).toFixed(1)}px)`,
                  }}
                >
                  {m}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Responsive3x4Stage>
  );
};
