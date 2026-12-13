import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmScatteredToFolderProps {
  labels?: string[];
  folderTitle?: string;
  doneTitle?: string;
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 11 · 多张散乱卡片弧线吸入顺手卡夹 */
export const WmScatteredToFolder: React.FC<WmScatteredToFolderProps> = ({
  labels = ['工具 A', '插件 B', '提示词 C', '脚本 D', '模板 E'],
  folderTitle = '常用工具夹',
  doneTitle = '✓ 已收拢就绪',
  tag = '11 · SCATTERED-TO-FOLDER · 聚合',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const presets = [
    {x: -145, y: -170, r: -16, d: 22},
    {x: 135, y: -155, r: 14, d: 27},
    {x: -115, y: -55, r: 10, d: 32},
    {x: 145, y: -40, r: -12, d: 37},
    {x: 10, y: -135, r: 6, d: 42},
  ];
  const folderBump = spring({frame: Math.max(0, frame - 66), fps, config: {damping: 10, stiffness: 200}});
  const bumpScale = 1 + Math.sin(folderBump * Math.PI) * 0.06;

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {presets.map((c, idx) => {
          const suck = spring({frame: Math.max(0, frame - c.d), fps, config: {damping: 15, stiffness: 140}});
          const curX = interpolate(suck, [0, 1], [c.x, 0]);
          const curY = interpolate(suck, [0, 1], [c.y, 130]);
          const curR = interpolate(suck, [0, 1], [c.r, 0]);
          const sc = interpolate(suck, [0, 0.85, 1], [1, 0.55, 0.25]);
          const op = interpolate(suck, [0, 0.85, 1], [1, 0.8, 0]);
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                width: 148,
                height: 82,
                opacity: op,
                transform: `translate(${curX}px, ${curY}px) rotate(${curR}deg) scale(${sc})`,
              }}
            >
              <GreyBlock tone={tone} style={{width: '100%', height: '100%', padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <span style={{fontSize: 13.5, fontWeight: 700, color: tone === 'dark' ? '#e2e8f0' : '#334155'}}>{labels[idx] || `项 ${idx + 1}`}</span>
              </GreyBlock>
            </div>
          );
        })}

        <div style={{position: 'absolute', transform: `translateY(148px) scale(${bumpScale})`, width: 288, height: 134}}>
          <GreyBlock tone={tone} highlight style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10}}>
            <div style={{width: 56, height: 8, borderRadius: 4, backgroundColor: folderBump > 0.4 ? '#38bdf8' : '#94a3b8'}} />
            <div style={{fontSize: 16.5, fontWeight: 800, color: tone === 'dark' ? '#f8fafc' : '#334155'}}>
              {folderBump > 0.4 ? doneTitle : folderTitle}
            </div>
          </GreyBlock>
        </div>
      </div>
    </Responsive3x4Stage>
  );
};
