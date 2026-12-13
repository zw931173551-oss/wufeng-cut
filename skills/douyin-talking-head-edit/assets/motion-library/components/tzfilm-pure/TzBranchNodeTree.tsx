import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Responsive3x4Stage} from './responsiveStage';

export interface TzBranchNodeTreeProps {
  rootTitle?: string;
  rootSub?: string;
  nodes?: Array<{label: string; tag?: string}>;
  accent?: string;
}

/** 发光四芒小星星 + 粒子微爆（每条分支连接完成瞬间点亮！） */
const SparkleStar: React.FC<{cx: number; cy: number; triggerFrame: number; color?: string}> = ({
  cx,
  cy,
  triggerFrame,
  color = '#FACC15',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dt = frame - triggerFrame;
  if (dt < 0) return null;
  const pop = spring({frame: dt, fps, config: {damping: 10, stiffness: 220}});
  const twinkle = 0.84 + Math.sin(dt * 0.28) * 0.16;
  const ringR = interpolate(dt, [0, 18], [3, 20], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ringOp = interpolate(dt, [0, 18], [0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = (0.35 + 0.85 * pop) * twinkle;

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {ringOp > 0.02 ? (
        <circle r={ringR} fill="none" stroke={color} strokeWidth={2} opacity={ringOp} />
      ) : null}
      {/* 四芒星外光晕 */}
      <circle r={9 * s} fill={color} opacity={0.32 * twinkle} />
      {/* 精致四芒星主体 */}
      <g transform={`scale(${(s * 0.82).toFixed(3)}) rotate(${(dt * 2.2).toFixed(1)})`}>
        <path
          d="M 0 -11 C 1.2 -3.2, 3.2 -1.2, 11 0 C 3.2 1.2, 1.2 3.2, 0 11 C -1.2 3.2, -3.2 1.2, -11 0 C -3.2 -1.2, -1.2 -3.2, 0 -11 Z"
          fill="#FEF9C3"
          stroke={color}
          strokeWidth={1.1}
        />
      </g>
      {/* 3 颗微小星尘 */}
      {[0, 1, 2].map((k) => {
        const ang = (k * 2.1) + 0.4;
        const dist = interpolate(dt, [0, 16], [2, 16 + k * 3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const op = interpolate(dt, [0, 6, 20], [0, 0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <circle
            key={k}
            cx={Math.cos(ang) * dist}
            cy={Math.sin(ang) * dist}
            r={1.8}
            fill="#FEF08A"
            opacity={op}
          />
        );
      })}
    </g>
  );
};

/** Tz02 · 树状流光分支节点展开 + 连接完成发光小星星（100% 居中对称 + 严格对齐星星音效） */
export const TzBranchNodeTree: React.FC<TzBranchNodeTreeProps> = ({
  rootTitle = '核心中枢能力',
  rootSub = '一条命令分发多项自动任务',
  nodes = [
    {label: '自动回复与互动', tag: '互动'},
    {label: '竞品与热词拆解', tag: '分析'},
    {label: '评论画像聚合', tag: '洞察'},
    {label: '脚本模板直出', tag: '交付'},
  ],
  accent = '#38bdf8',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rootIn = spring({frame: Math.max(0, frame - 4), fps, config: {damping: 14, stiffness: 155}});
  const list = nodes.slice(0, 5);
  const gapY = list.length <= 3 ? 82 : 64;
  const startY = list.length <= 3 ? 216 : 200;

  return (
    <Responsive3x4Stage
      style={{
        background: 'radial-gradient(circle at 50% 24%, #142136 0%, #090d16 74%)',
        fontFamily: '"PingFang SC", -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* 根卡片（水平居中 44..496） */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          top: 82,
          width: 452,
          borderRadius: 16,
          background: 'linear-gradient(155deg, rgba(30,41,59,0.94), rgba(15,23,42,0.97))',
          border: `1.5px solid ${accent}`,
          boxShadow: `0 18px 42px rgba(0,0,0,0.5), 0 0 28px ${accent}22`,
          padding: '14px 20px',
          opacity: rootIn,
          transform: `translateY(${interpolate(rootIn, [0, 1], [20, 0]).toFixed(1)}px)`,
        }}
      >
        <div style={{fontSize: 11.5, fontWeight: 800, color: accent, letterSpacing: '0.1em'}}>ANTIGRAVITY · WORKFLOW</div>
        <div style={{fontSize: 22, fontWeight: 900, color: '#f8fafc', marginTop: 4}}>{rootTitle}</div>
        <div style={{fontSize: 13, color: '#94a3b8', marginTop: 3}}>{rootSub}</div>
      </div>

      {/* SVG 流动分支轨迹 + 严丝合缝 pathLength=1 + 发光小星星 */}
      <svg width="540" height="720" style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 12}}>
        {list.map((_, i) => {
          const lineStart = 14 + i * 11;
          const lineP = spring({frame: Math.max(0, frame - lineStart), fps, config: {damping: 15, stiffness: 150}});
          const yEnd = startY + 24 + i * gapY;
          const d = `M 94 172 C 94 ${yEnd}, 122 ${yEnd}, 162 ${yEnd}`;
          const starFrame = lineStart + 8;
          return (
            <g key={i}>
              <path
                d={d}
                fill="none"
                stroke={accent}
                strokeWidth={2.6}
                strokeOpacity={0.88}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={Math.max(0, 1 - lineP)}
              />
              <SparkleStar cx={158} cy={yEnd} triggerFrame={starFrame} color={i === list.length - 1 ? '#FACC15' : accent} />
            </g>
          );
        })}
      </svg>

      {/* 子分支节点 */}
      {list.map((n, i) => {
        const pop = spring({frame: Math.max(0, frame - (20 + i * 11)), fps, config: {damping: 12, stiffness: 185}});
        const topY = startY + i * gapY;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 162,
              top: topY,
              width: 334,
              height: 48,
              borderRadius: 12,
              backgroundColor: 'rgba(19, 28, 46, 0.94)',
              border: `1.2px solid ${i === list.length - 1 ? '#FACC15' : `${accent}66`}`,
              boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
              padding: '0 16px 0 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: pop,
              transform: `translateX(${interpolate(pop, [0, 1], [28, 0]).toFixed(1)}px) scale(${interpolate(pop, [0, 1], [0.9, 1]).toFixed(3)})`,
            }}
          >
            <span style={{fontSize: 16, fontWeight: 800, color: '#f1f5f9'}}>{n.label}</span>
            {n.tag ? (
              <span style={{fontSize: 11.5, fontWeight: 800, padding: '3px 9px', borderRadius: 999, backgroundColor: `${accent}28`, color: accent}}>
                {n.tag}
              </span>
            ) : null}
          </div>
        );
      })}
    </Responsive3x4Stage>
  );
};
