import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage} from '../zjucat-pure/stageHelpers';

export interface DddeHoloMetric {
  code: string;
  label: string;
  value: string;
  accent?: string;
}

export interface DddeCyberHologramStageProps {
  hudTag?: string;
  title?: string;
  metrics?: DddeHoloMetric[];
  accent?: string;
  children?: React.ReactNode;
}

const DEFAULT_METRICS: DddeHoloMetric[] = [
  {code: 'CONTEXT WINDOW', label: '当前上下文配额', value: '512K', accent: '#22D3EE'},
  {code: 'WEEKLY QUOTA', label: '周额度实时可视', value: 'LIVE', accent: '#FACC15'},
];

/**
 * 风格二 · 赛博全息（Cyber Hologram HUD）
 * 透视 3D 青色全息网格 + 光学扫描线 + 对称双遥测全息卡 + 固定 overflow:hidden 实拍嵌窗
 */
export const DddeCyberHologramStage: React.FC<DddeCyberHologramStageProps> = ({
  hudTag = 'HOLOGRAM // LIVE TELEMETRY',
  title = '真机全息透视 · 上下文配额可视',
  metrics = DEFAULT_METRICS,
  accent = '#22D3EE',
  children = null,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const enter = spring({frame: Math.max(0, frame - 2), fps, config: {damping: 15, stiffness: 155}});
  const scanY = ((frame * 6.5) % 520) - 20;
  const gridShift = (frame * 1.4) % 48;
  const tiltY = Math.sin(frame * 0.05) * 1.6;
  const cards = metrics.slice(0, 2);

  return (
    <CatFullStage background="radial-gradient(circle at 50% 36%, #132A42 0%, #0E1D33 60%, #0B1526 100%)">
      {/* 全息 3D 透视地板与顶部光网格 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage: `
            linear-gradient(90deg, rgba(34, 211, 238, 0.09) 1px, transparent 1px),
            linear-gradient(0deg, rgba(34, 211, 238, 0.09) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
          backgroundPosition: `0 ${gridShift.toFixed(1)}px`,
          opacity: 0.75,
        }}
      />

      {/* 居中全息主标题栏 (y=132..192，左右对称排版防偏移) */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          width: 968,
          top: 132,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          padding: '10px 22px',
          boxSizing: 'border-box',
          borderRadius: 14,
          background: 'rgba(12, 28, 48, 0.9)',
          border: `1.5px solid ${accent}`,
          boxShadow: `0 0 26px ${accent}33`,
          opacity: enter,
        }}
      >
        <span
          style={{
            padding: '4px 12px',
            borderRadius: 8,
            backgroundColor: `${accent}26`,
            border: `1px solid ${accent}`,
            fontFamily: CAT_FONT_MONO,
            fontSize: 17,
            fontWeight: 900,
            color: accent,
            letterSpacing: '0.08em',
          }}
        >
          {hudTag}
        </span>
        <span style={{fontFamily: CAT_FONT_SANS, fontSize: 25, fontWeight: 900, color: '#F8FAFC'}}>
          {title}
        </span>
      </div>

      {/* 居中全息主视窗框（固定 overflow:hidden，装实拍或全息数据流，y=198..708） */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          width: 968,
          top: 202,
          height: 510,
          perspective: 1200,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [16, 0]).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 24,
            overflow: 'hidden',
            position: 'relative',
            border: `2px solid ${accent}`,
            backgroundColor: '#101D32',
            boxShadow: `0 24px 60px rgba(6, 12, 24, 0.58), 0 0 34px ${accent}2E`,
            transform: `rotateX(3deg) rotateY(${tiltY.toFixed(2)}deg)`,
          }}
        >
          {/* 内嵌实拍视频/子视图 */}
          <div style={{width: '100%', height: '100%', position: 'relative'}}>{children}</div>

          {/* 赛博全息遥测双卡叠层（左右亮度与对比度均衡对称） */}
          <div
            style={{
              position: 'absolute',
              left: 34,
              right: 34,
              top: 24,
              height: 142,
              display: 'flex',
              gap: 18,
              pointerEvents: 'none',
            }}
          >
            {cards.map((m, idx) => {
              const pop = spring({frame: Math.max(0, frame - (8 + idx * 8)), fps, config: {damping: 14, stiffness: 180}});
              const mc = m.accent || accent;
              return (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    padding: '16px 22px',
                    background: `linear-gradient(135deg, rgba(16, 36, 64, 0.94), rgba(14, 28, 52, 0.92))`,
                    border: `2px solid ${mc}`,
                    boxShadow: `0 12px 28px rgba(4, 10, 20, 0.48), inset 0 0 24px ${mc}33`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: pop,
                    transform: `translateY(${interpolate(pop, [0, 1], [-14, 0]).toFixed(1)}px)`,
                  }}
                >
                  <div>
                    <div style={{fontFamily: CAT_FONT_MONO, fontSize: 16, fontWeight: 900, color: mc}}>{m.code}</div>
                    <div style={{fontFamily: CAT_FONT_SANS, fontSize: 27, fontWeight: 900, color: '#FFFFFF', marginTop: 6}}>{m.label}</div>
                  </div>
                  <div style={{fontFamily: CAT_FONT_MONO, fontSize: 36, fontWeight: 900, color: mc, textShadow: `0 0 18px ${mc}88`}}>
                    {m.value}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 赛博扫描线与横向光束 */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(34, 211, 238, 0.11) 0px, rgba(34, 211, 238, 0.11) 1px, transparent 1px, transparent 5px)',
              opacity: 0.45,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: scanY,
              height: 4,
              background: `linear-gradient(90deg, transparent 0%, ${accent} 50%, transparent 100%)`,
              boxShadow: `0 0 22px ${accent}`,
              opacity: 0.85,
              pointerEvents: 'none',
            }}
          />

          {/* 四角全息 HUD 瞄准角标 */}
          {[
            {left: 14, top: 14, borderLeft: `4px solid ${accent}`, borderTop: `4px solid ${accent}`},
            {right: 14, top: 14, borderRight: `4px solid ${accent}`, borderTop: `4px solid ${accent}`},
            {left: 14, bottom: 14, borderLeft: `4px solid ${accent}`, borderBottom: `4px solid ${accent}`},
            {right: 14, bottom: 14, borderRight: `4px solid ${accent}`, borderBottom: `4px solid ${accent}`},
          ].map((pos, idx) => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                width: 26,
                height: 26,
                pointerEvents: 'none',
                ...pos,
              }}
            />
          ))}
        </div>
      </div>
    </CatFullStage>
  );
};
