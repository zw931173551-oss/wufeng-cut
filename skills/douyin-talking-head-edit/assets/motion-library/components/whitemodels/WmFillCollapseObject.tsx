import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmFillCollapseObjectProps {
  finalTitle?: string;
  finalBadge?: string;
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 17 · 吸收一页枝鸥 `fill-collapse-to-object` · 满屏散格极速坍缩凝结为结论实体卡 */
export const WmFillCollapseObject: React.FC<WmFillCollapseObjectProps> = ({
  finalTitle = '多维凝结结论实体',
  finalBadge = '✓',
  tag = '17 · FILL-COLLAPSE-OBJECT · 吸收一页枝鸥',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const collapse = spring({frame: Math.max(0, frame - 28), fps, config: {damping: 13, stiffness: 140}});
  const cardOut = spring({frame: Math.max(0, frame - 52), fps, config: {damping: 12, stiffness: 170}});

  const cells: Array<{r: number; c: number}> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      cells.push({r, c});
    }
  }

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 950}}>
        {cells.map(({r, c}, idx) => {
          const pop = spring({frame: Math.max(0, frame - idx * 2), fps, config: {damping: 14, stiffness: 180}});
          const gx = (c - 1) * 144;
          const gy = (r - 1.5) * 130;
          const curX = interpolate(collapse, [0, 1], [gx, 0]);
          const curY = interpolate(collapse, [0, 1], [gy, 0]);
          const sc = interpolate(collapse, [0, 1], [1, 0.2]) * pop;
          const op = pop * interpolate(collapse, [0, 0.78, 1], [1, 0.75, 0]);
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                width: 118,
                height: 102,
                opacity: op,
                transform: `translate(${curX}px, ${curY}px) scale(${sc}) rotate(${interpolate(collapse, [0, 1], [0, (idx % 2 === 0 ? 1 : -1) * 18])}deg)`,
              }}
            >
              <GreyBlock tone={tone} style={{width: '100%', height: '100%'}} />
            </div>
          );
        })}

        <div
          style={{
            position: 'absolute',
            width: 310,
            height: 220,
            opacity: cardOut,
            transform: `scale(${interpolate(cardOut, [0, 1], [0.55, 1])}) rotateX(${interpolate(cardOut, [0, 1], [20, 6])}deg)`,
          }}
        >
          <GreyBlock tone={tone} highlight style={{width: '100%', height: '100%', padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
            <div style={{width: 58, height: 58, borderRadius: 16, backgroundColor: tone === 'dark' ? '#38bdf8' : '#1e293b', color: tone === 'dark' ? '#06131f' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 900}}>
              {finalBadge}
            </div>
            <div style={{fontSize: 20, fontWeight: 800, color: tone === 'dark' ? '#f8fafc' : '#0f172a'}}>{finalTitle}</div>
            <div style={{height: 10, width: '62%', borderRadius: 5, backgroundColor: '#64748b'}} />
          </GreyBlock>
        </div>
      </div>
    </Responsive3x4Stage>
  );
};
