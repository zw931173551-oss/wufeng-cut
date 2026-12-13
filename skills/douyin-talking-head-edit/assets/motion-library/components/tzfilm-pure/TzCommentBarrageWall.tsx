import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Responsive3x4Stage} from './responsiveStage';

export interface TzCommentBarrageWallProps {
  command?: string;
  kpiNumber?: string;
  kpiLabel?: string;
  bubbles?: Array<{user: string; text: string; highlight?: boolean}>;
}

/** Tz03 · 命令行触发评论/数据气泡弹幕聚合 wall（100% 无真人） */
export const TzCommentBarrageWall: React.FC<TzCommentBarrageWallProps> = ({
  command = '$ fetch-audience-signals --recent 7d',
  kpiNumber = '491',
  kpiLabel = '条高意向真实信号已自动聚拢',
  bubbles = [
    {user: '高频问题 #1', text: '这玩意到底怎么配置才不踩坑？', highlight: true},
    {user: '高频问题 #2', text: '有没有无须手动复制的一键工作流？'},
    {user: '高频问题 #3', text: '对比传统方法能省多少时间？', highlight: true},
    {user: '高频问题 #4', text: '可以直接导出现成模板吗？'},
  ],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const kpiIn = spring({frame: Math.max(0, frame - 8), fps, config: {damping: 14, stiffness: 150}});
  const numVal = Math.round(interpolate(frame, [10, 56], [0, parseInt(kpiNumber, 10) || 491], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  return (
    <Responsive3x4Stage
      style={{
        background: 'linear-gradient(165deg, #0b111e 0%, #070a12 100%)',
        fontFamily: '"PingFang SC", -apple-system, sans-serif',
        padding: '74px 36px 40px',
      }}
    >
      {/* 终端输入栏 */}
      <div
        style={{
          borderRadius: 12,
          backgroundColor: '#0f172a',
          border: '1px solid #334155',
          padding: '10px 14px',
          fontFamily: '"SF Mono", Menlo, monospace',
          fontSize: 13,
          color: '#38bdf8',
          marginBottom: 18,
        }}
      >
        {command}
      </div>

      {/* 滚动计数聚集卡 */}
      <div
        style={{
          borderRadius: 16,
          background: 'linear-gradient(135deg, rgba(251,191,36,0.16), rgba(245,158,11,0.05))',
          border: '1.5px solid rgba(251,191,36,0.55)',
          padding: '16px 20px',
          marginBottom: 22,
          opacity: kpiIn,
          transform: `scale(${interpolate(kpiIn, [0, 1], [0.92, 1])})`,
        }}
      >
        <div style={{fontSize: 44, fontWeight: 900, color: '#fbbf24', lineHeight: 1.05}}>{numVal}</div>
        <div style={{fontSize: 14, fontWeight: 700, color: '#fef3c7', marginTop: 6}}>{kpiLabel}</div>
      </div>

      {/* 错峰弹出气泡列表 */}
      <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        {bubbles.slice(0, 4).map((b, i) => {
          const pop = spring({frame: Math.max(0, frame - (22 + i * 11)), fps, config: {damping: 12, stiffness: 165}});
          return (
            <div
              key={i}
              style={{
                borderRadius: 14,
                backgroundColor: b.highlight ? 'rgba(56,189,248,0.14)' : 'rgba(30,41,59,0.72)',
                border: b.highlight ? '1.5px solid #38bdf8' : '1px solid rgba(148,163,184,0.2)',
                padding: '12px 16px',
                opacity: pop,
                transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px) translateX(${i % 2 === 0 ? 0 : 14}px)`,
              }}
            >
              <div style={{fontSize: 11.5, fontWeight: 800, color: b.highlight ? '#38bdf8' : '#94a3b8'}}>{b.user}</div>
              <div style={{fontSize: 15, fontWeight: 700, color: '#f8fafc', marginTop: 4}}>{b.text}</div>
            </div>
          );
        })}
      </div>
    </Responsive3x4Stage>
  );
};
