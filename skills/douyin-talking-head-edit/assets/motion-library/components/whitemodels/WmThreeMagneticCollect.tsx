import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmThreeMagneticCollectProps {
  steps?: Array<{code: string; title: string; sub?: string}>;
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 06 · 多步卡片弹入与磁吸收拢成整叠 */
export const WmThreeMagneticCollect: React.FC<WmThreeMagneticCollectProps> = ({
  steps = [
    {code: 'S1', title: '识别原始痛点', sub: '保留有效语义'},
    {code: 'S2', title: '匹配纯代码骨架', sub: '剔除干扰废帧'},
    {code: 'S3', title: '一键收拢封装', sub: '形成可控工作流'},
  ],
  tag = '06 · MAGNETIC-COLLECT · 聚合',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const merge = spring({frame: Math.max(0, frame - 52), fps, config: {damping: 15, stiffness: 155}});
  const list = steps.slice(0, 3);

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1000}}>
        {list.map((s, i) => {
          const pop = spring({frame: Math.max(0, frame - (8 + i * 10)), fps, config: {damping: 13, stiffness: 160}});
          const spreadY = (i - 1) * 142;
          const packedY = (i - 1) * 14;
          const curY = interpolate(merge, [0, 1], [spreadY, packedY]) + interpolate(pop, [0, 1], [50, 0]);
          const rotZ = interpolate(merge, [0, 1], [0, (i - 1) * -4.5]);
          const rotX = interpolate(merge, [0, 1], [4, 16]);
          const sc = interpolate(pop, [0, 1], [0.85, 1]) - merge * i * 0.02;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: 370,
                height: 112,
                opacity: pop,
                transform: `translateY(${curY}px) rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${sc})`,
                zIndex: 10 - i,
              }}
            >
              <GreyBlock tone={tone} highlight={i === 0} style={{width: '100%', height: '100%', padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 16}}>
                <div style={{width: 40, height: 40, borderRadius: 10, backgroundColor: tone === 'dark' ? '#38bdf8' : '#64748b', color: tone === 'dark' ? '#06131f' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 15}}>
                  {s.code}
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 16.5, fontWeight: 800, color: tone === 'dark' ? '#f8fafc' : '#1e293b'}}>{s.title}</div>
                  {s.sub ? <div style={{fontSize: 12, color: tone === 'dark' ? '#94a3b8' : '#64748b', marginTop: 3}}>{s.sub}</div> : null}
                </div>
              </GreyBlock>
            </div>
          );
        })}
      </div>
    </Responsive3x4Stage>
  );
};
