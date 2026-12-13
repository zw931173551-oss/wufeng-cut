import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmTaskCubeSplitProps {
  blocks?: Array<{num: string; label: string}>;
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 09 · 任务魔方 4 块十字裂解与流光连线 */
export const WmTaskCubeSplit: React.FC<WmTaskCubeSplitProps> = ({
  blocks = [
    {num: '01', label: '看清目标'},
    {num: '02', label: '拆出步骤'},
    {num: '03', label: '真实执行'},
    {num: '04', label: '核对交付'},
  ],
  tag = '09 · TASK-CUBE-SPLIT · 拆分',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const intro = spring({frame: Math.max(0, frame - 4), fps, config: {damping: 15, stiffness: 150}});
  const split = spring({frame: Math.max(0, frame - 24), fps, config: {damping: 13, stiffness: 135}});
  const lineP = interpolate(frame, [46, 86], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const offset = interpolate(split, [0, 1], [2, 34]);
  const coords = [
    {dx: -1, dy: -1},
    {dx: 1, dy: -1},
    {dx: 1, dy: 1},
    {dx: -1, dy: 1},
  ];

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1000}}>
        <svg width="320" height="320" style={{position: 'absolute', opacity: split}}>
          <rect
            x="64"
            y="64"
            width="192"
            height="192"
            rx="24"
            fill="none"
            stroke={tone === 'dark' ? '#38bdf8' : '#475569'}
            strokeWidth="3.5"
            strokeDasharray="768"
            strokeDashoffset={768 * (1 - lineP)}
          />
        </svg>
        {coords.map((c, idx) => {
          const item = blocks[idx] || {num: `0${idx + 1}`, label: `模块 ${idx + 1}`};
          const lit = lineP >= idx * 0.25;
          return (
            <div
              key={item.num}
              style={{
                position: 'absolute',
                width: 148,
                height: 148,
                opacity: intro,
                transform: `translate(${c.dx * (75 + offset)}px, ${c.dy * (75 + offset)}px) rotateX(10deg) rotateY(-8deg) scale(${interpolate(intro, [0, 1], [0.75, 1])})`,
              }}
            >
              <GreyBlock tone={tone} highlight={lit} style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12}}>
                <div style={{fontSize: 22, fontWeight: 900, color: lit ? (tone === 'dark' ? '#38bdf8' : '#1e293b') : '#64748b'}}>{item.num}</div>
                <div style={{fontSize: 13.5, fontWeight: 700, color: tone === 'dark' ? '#f8fafc' : '#334155', textAlign: 'center'}}>{item.label}</div>
              </GreyBlock>
            </div>
          );
        })}
      </div>
    </Responsive3x4Stage>
  );
};
