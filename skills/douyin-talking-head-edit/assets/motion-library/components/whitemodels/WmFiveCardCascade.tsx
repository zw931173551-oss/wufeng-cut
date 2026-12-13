import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmFiveCardCascadeProps {
  items?: Array<{title: string; sub?: string}>;
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 05 · 5 层 3D 卡片错峰阶梯叠落 + 首卡淡出级联上补 */
export const WmFiveCardCascade: React.FC<WmFiveCardCascadeProps> = ({
  items = [
    {title: '核心要点 01', sub: '首个输入说明'},
    {title: '核心要点 02', sub: '第二阶段推进'},
    {title: '核心要点 03', sub: '对照检查条件'},
    {title: '核心要点 04', sub: '自动收拢结果'},
    {title: '核心要点 05', sub: '最终落地交付'},
  ],
  tag = '05 · FIVE-CARD-3D-CASCADE · 累积',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const retireP = spring({frame: Math.max(0, frame - 66), fps, config: {damping: 16, stiffness: 130}});
  const shiftUp = interpolate(retireP, [0, 1], [0, -56]);
  const list = items.slice(0, 5);
  const indices = list.map((_, i) => i).reverse();

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1100}}>
        {indices.map((idx) => {
          const item = list[idx];
          const enterDelay = (list.length - 1 - idx) * 6 + 6;
          const enter = spring({frame: Math.max(0, frame - enterDelay), fps, config: {damping: 14, stiffness: 145}});
          const isTop = idx === 0;
          const retireOp = isTop ? interpolate(retireP, [0, 0.7], [1, 0], {extrapolateRight: 'clamp'}) : 1;
          const retireY = isTop ? interpolate(retireP, [0, 1], [0, -75]) : shiftUp;
          const yBase = 110 - idx * 54 + retireY + interpolate(enter, [0, 1], [90, 0]);
          const zDepth = -idx * 42 + (isTop ? 0 : retireP * 42);
          const scale = 1 - idx * 0.045 + (isTop ? 0 : retireP * 0.045);

          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                width: 390,
                height: 114,
                opacity: enter * retireOp,
                transform: `translateY(${yBase}px) translateZ(${zDepth}px) rotateX(14deg) rotateY(-8deg) scale(${scale})`,
              }}
            >
              <GreyBlock tone={tone} highlight={idx === 0 || (idx === 1 && retireP > 0.3)} style={{width: '100%', height: '100%', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16}}>
                <div style={{width: 44, height: 44, borderRadius: 12, backgroundColor: tone === 'dark' ? '#38bdf8' : '#64748b', color: tone === 'dark' ? '#06131f' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 17}}>
                  0{list.length - idx}
                </div>
                <div style={{flex: 1, minWidth: 0}}>
                  <div style={{fontSize: 17, fontWeight: 800, color: tone === 'dark' ? '#f8fafc' : '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{item.title}</div>
                  {item.sub ? <div style={{fontSize: 12.5, color: tone === 'dark' ? '#94a3b8' : '#64748b', marginTop: 4}}>{item.sub}</div> : null}
                </div>
              </GreyBlock>
            </div>
          );
        })}
      </div>
    </Responsive3x4Stage>
  );
};
