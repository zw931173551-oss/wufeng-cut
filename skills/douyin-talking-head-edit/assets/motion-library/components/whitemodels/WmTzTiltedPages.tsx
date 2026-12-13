import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmTzTiltedPagesProps {
  pages?: Array<{num: string; title: string; sub?: string}>;
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 14 · 吸收柱子哥 · 3D 斜角多层页面纵深滑入与焦点提亮叠栈 */
export const WmTzTiltedPages: React.FC<WmTzTiltedPagesProps> = ({
  pages = [
    {num: '01', title: '选题拆解', sub: '提取热议疑问'},
    {num: '02', title: '实录工作流', sub: '一键拉出真结果'},
    {num: '03', title: '评论画像', sub: '高赞焦点聚合'},
    {num: '04', title: '数据复盘', sub: '闭环沉淀下一期'},
  ],
  tag = '14 · TZ-3D-TILTED-PAGES · 吸收柱子哥',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const focusShift = spring({frame: Math.max(0, frame - 52), fps, config: {damping: 14, stiffness: 135}});
  const activeIdx = focusShift > 0.45 ? 1 : 0;
  const list = pages.slice(0, 4);

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1050}}>
        {list.map((p, i) => {
          const enter = spring({frame: Math.max(0, frame - (6 + i * 7)), fps, config: {damping: 15, stiffness: 150}});
          const relPos = i - focusShift * 1.05;
          const x = relPos * 76 - 26;
          const y = relPos * -28 + 38 + interpolate(enter, [0, 1], [80, 0]);
          const z = -Math.abs(relPos) * 85;
          const isFocus = i === activeIdx;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: 245,
                height: 330,
                opacity: enter * (isFocus ? 1 : 0.86),
                zIndex: 20 - Math.round(Math.abs(relPos) * 5),
                transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(-24deg) rotateX(8deg) scale(${isFocus ? 1.04 : 0.94})`,
              }}
            >
              <GreyBlock tone={tone} highlight={isFocus} style={{width: '100%', height: '100%', padding: 20, display: 'flex', flexDirection: 'column', gap: 12}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <div style={{width: 34, height: 34, borderRadius: 10, backgroundColor: isFocus ? (tone === 'dark' ? '#38bdf8' : '#1e293b') : '#94a3b8', color: isFocus && tone === 'dark' ? '#06131f' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13}}>
                    {p.num}
                  </div>
                  <div style={{height: 8, width: 52, borderRadius: 4, backgroundColor: isFocus ? '#475569' : '#cbd5e1'}} />
                </div>
                <div style={{height: 118, borderRadius: 12, backgroundColor: tone === 'dark' ? 'rgba(56,189,248,0.08)' : isFocus ? '#e2e8f0' : '#cbd5e1', border: '1px solid rgba(71,85,105,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#64748b'}}>
                  真实界面/截图区
                </div>
                <div style={{fontSize: 16, fontWeight: 800, color: tone === 'dark' ? '#f8fafc' : isFocus ? '#0f172a' : '#475569'}}>{p.title}</div>
                {p.sub ? <div style={{fontSize: 12, color: '#64748b'}}>{p.sub}</div> : null}
              </GreyBlock>
            </div>
          );
        })}
      </div>
    </Responsive3x4Stage>
  );
};
