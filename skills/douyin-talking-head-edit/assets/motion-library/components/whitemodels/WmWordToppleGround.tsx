import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmWordToppleGroundProps {
  baseWord?: string;
  leftPillarLabel?: string;
  rightPillarLabel?: string;
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 13 · 吸收一页枝鸥 · 大词立弹并绕 X 轴透视倒地成底座 */
export const WmWordToppleGround: React.FC<WmWordToppleGroundProps> = ({
  baseWord = '底层前提',
  leftPillarLabel = '结构判断',
  rightPillarLabel = '真实验证',
  tag = '13 · WORD-TOPPLE-GROUND · 吸收一页枝鸥',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const stand = spring({frame: Math.max(0, frame - 4), fps, config: {damping: 14, stiffness: 160}});
  const topple = spring({frame: Math.max(0, frame - 32), fps, config: {damping: 11, stiffness: 145}});
  const pillar = spring({frame: Math.max(0, frame - 56), fps, config: {damping: 14, stiffness: 150}});

  const rx = interpolate(topple, [0, 1], [0, 68]);
  const ty = interpolate(topple, [0, 1], [-10, 115]);

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 820}}>
        <div
          style={{
            position: 'absolute',
            width: 390,
            height: 130,
            opacity: stand,
            transformOrigin: 'center bottom',
            transform: `translateY(${ty}px) scale(${interpolate(stand, [0, 1], [0.7, 1])}) rotateX(${rx}deg)`,
          }}
        >
          <GreyBlock tone={tone} highlight style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <span style={{fontSize: 40, fontWeight: 900, letterSpacing: '0.08em', color: tone === 'dark' ? '#38bdf8' : '#334155'}}>{baseWord}</span>
          </GreyBlock>
        </div>

        <div
          style={{
            position: 'absolute',
            display: 'flex',
            gap: 24,
            opacity: pillar,
            transform: `translateY(${interpolate(pillar, [0, 1], [80, -30])}px) scaleY(${Math.max(0.05, pillar)})`,
          }}
        >
          <GreyBlock tone={tone} style={{width: 146, height: 185, padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end'}}>
            <div style={{fontSize: 15, fontWeight: 800, color: tone === 'dark' ? '#e2e8f0' : '#334155', marginBottom: 6}}>{leftPillarLabel}</div>
            <div style={{height: 8, width: '50%', borderRadius: 4, backgroundColor: '#94a3b8'}} />
          </GreyBlock>
          <GreyBlock tone={tone} highlight style={{width: 146, height: 220, padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end'}}>
            <div style={{fontSize: 15, fontWeight: 800, color: tone === 'dark' ? '#38bdf8' : '#0f172a', marginBottom: 6}}>{rightPillarLabel}</div>
            <div style={{height: 8, width: '50%', borderRadius: 4, backgroundColor: '#64748b'}} />
          </GreyBlock>
        </div>
      </div>
    </Responsive3x4Stage>
  );
};
