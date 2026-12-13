import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmWordOrbitRingProps {
  centerTitle?: string;
  chips?: string[];
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 16 · 吸收一页枝鸥 `word-orbit-ring` · 关键词沿 3D 椭圆轨道环绕主体前后穿梭 */
export const WmWordOrbitRing: React.FC<WmWordOrbitRingProps> = ({
  centerTitle = '核心命题',
  chips = ['语义', '实景', '声画', '节奏', '安全区', '焦点'],
  tag = '16 · WORD-ORBIT-RING · 吸收一页枝鸥',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const intro = spring({frame: Math.max(0, frame - 3), fps, config: {damping: 14, stiffness: 150}});
  const rotOffset = interpolate(frame, [6, 95], [0, Math.PI * 1.65], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const list = chips.slice(0, 6);

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            position: 'absolute',
            width: 390,
            height: 150,
            borderRadius: '50%',
            border: tone === 'dark' ? '2px dashed rgba(56,189,248,0.34)' : '2px dashed rgba(71,85,105,0.34)',
            transform: 'rotateZ(-10deg)',
            opacity: intro,
          }}
        />
        <div style={{position: 'relative', zIndex: 50, transform: `scale(${intro})`}}>
          <GreyBlock tone={tone} highlight style={{width: 146, height: 146, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8}}>
            <div style={{fontSize: 22, fontWeight: 900, color: tone === 'dark' ? '#38bdf8' : '#0f172a'}}>{centerTitle}</div>
            <div style={{height: 7, width: '52%', borderRadius: 4, backgroundColor: '#64748b'}} />
          </GreyBlock>
        </div>

        {list.map((txt, idx) => {
          const theta = rotOffset + (idx / list.length) * Math.PI * 2;
          const x = Math.cos(theta) * 195;
          const y = Math.sin(theta) * 76 - x * 0.14;
          const depth = Math.sin(theta);
          const sc = interpolate(depth, [-1, 1], [0.72, 1.12]) * intro;
          const op = interpolate(depth, [-1, 1], [0.46, 1.0]) * intro;
          return (
            <div
              key={txt}
              style={{
                position: 'absolute',
                zIndex: depth >= 0 ? 75 : 25,
                opacity: op,
                transform: `translate(${x}px, ${y}px) scale(${sc})`,
              }}
            >
              <GreyBlock tone={tone} highlight={depth > 0.2} style={{padding: '10px 18px', borderRadius: 999}}>
                <span style={{fontSize: 15, fontWeight: 800, color: tone === 'dark' ? '#f8fafc' : depth > 0 ? '#0f172a' : '#475569'}}>{txt}</span>
              </GreyBlock>
            </div>
          );
        })}
      </div>
    </Responsive3x4Stage>
  );
};
