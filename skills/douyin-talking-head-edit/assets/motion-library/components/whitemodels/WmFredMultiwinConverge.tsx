import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmFredMultiwinConvergeProps {
  winLabels?: string[];
  badgeNum?: string;
  finalRule?: string;
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 15 · 吸收 FredTalk · 五个散窗挤拢收敛成一条核心指令 */
export const WmFredMultiwinConverge: React.FC<WmFredMultiwinConvergeProps> = ({
  winLabels = ['网页 A', '表格 B', '工具 C', '笔记 D', '文档 E'],
  badgeNum = '1',
  finalRule = '一条整合指令直接完成',
  tag = '15 · FRED-MULTIWIN-CONVERGE · 吸收 FredTalk',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const merge = spring({frame: Math.max(0, frame - 46), fps, config: {damping: 14, stiffness: 150}});
  const pill = spring({frame: Math.max(0, frame - 54), fps, config: {damping: 13, stiffness: 165}});

  const wins = [
    {x: -115, y: -135, r: -7, d: 4},
    {x: 115, y: -115, r: 6, d: 10},
    {x: -100, y: 18, r: -4, d: 16},
    {x: 110, y: 42, r: 5, d: 22},
    {x: -8, y: 150, r: -2, d: 28},
  ];

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {wins.map((w, idx) => {
          const enter = spring({frame: Math.max(0, frame - w.d), fps, config: {damping: 15, stiffness: 160}});
          const curX = interpolate(merge, [0, 1], [w.x, 0]);
          const curY = interpolate(merge, [0, 1], [w.y, 0]);
          const curR = interpolate(merge, [0, 1], [w.r, 0]);
          const sc = interpolate(merge, [0, 1], [1, 0.45]) * interpolate(enter, [0, 1], [0.7, 1]);
          const op = enter * interpolate(merge, [0, 0.72, 1], [1, 0.7, 0]);
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                width: 196,
                height: 110,
                opacity: op,
                transform: `translate(${curX}px, ${curY}px) rotate(${curR}deg) scale(${sc})`,
              }}
            >
              <GreyBlock tone={tone} style={{width: '100%', height: '100%', padding: 14}}>
                <div style={{display: 'flex', gap: 5, marginBottom: 12}}>
                  <div style={{width: 7, height: 7, borderRadius: 4, backgroundColor: '#64748b'}} />
                  <div style={{width: 7, height: 7, borderRadius: 4, backgroundColor: '#94a3b8'}} />
                </div>
                <div style={{fontSize: 13.5, fontWeight: 800, color: tone === 'dark' ? '#e2e8f0' : '#334155'}}>{winLabels[idx] || `窗口 ${idx + 1}`}</div>
                <div style={{height: 8, width: '50%', borderRadius: 4, backgroundColor: '#94a3b8', marginTop: 8}} />
              </GreyBlock>
            </div>
          );
        })}

        <div
          style={{
            position: 'absolute',
            width: interpolate(pill, [0, 1], [220, 410]),
            height: 88,
            opacity: pill,
            transform: `scale(${interpolate(pill, [0, 1], [0.82, 1])})`,
          }}
        >
          <GreyBlock tone={tone} highlight style={{width: '100%', height: '100%', padding: '0 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <div style={{width: 38, height: 38, borderRadius: 19, backgroundColor: tone === 'dark' ? '#38bdf8' : '#1e293b', color: tone === 'dark' ? '#06131f' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18}}>
                {badgeNum}
              </div>
              <div style={{fontSize: 16.5, fontWeight: 800, color: tone === 'dark' ? '#f8fafc' : '#0f172a'}}>{finalRule}</div>
            </div>
          </GreyBlock>
        </div>
      </div>
    </Responsive3x4Stage>
  );
};
