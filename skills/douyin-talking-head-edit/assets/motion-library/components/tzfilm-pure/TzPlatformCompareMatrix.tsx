import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Responsive3x4Stage} from './responsiveStage';

export interface TzPlatformCompareMatrixProps {
  title?: string;
  items?: Array<{name: string; status: string; active?: boolean}>;
}

/** Tz04 · 多工具/多平台矩阵横纵对比 + 焦点脉冲定位框（无真人，适配 3:4） */
export const TzPlatformCompareMatrix: React.FC<TzPlatformCompareMatrixProps> = ({
  title = '主流入口开放能力横向对照',
  items = [
    {name: '方案 A', status: '未开放直连'},
    {name: '方案 B', status: '仅限网页抓取'},
    {name: '方案 C', status: '需人工翻页'},
    {name: '官方新方案', status: '原生已上线 ✓', active: true},
  ],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const list = items.slice(0, 6);
  const pulse = 1 + Math.sin(frame * 0.16) * 0.025;

  return (
    <Responsive3x4Stage
      style={{
        background: 'radial-gradient(circle at 50% 20%, #162238 0%, #090d16 78%)',
        fontFamily: '"PingFang SC", -apple-system, sans-serif',
        padding: '78px 34px 40px',
      }}
    >
      <div style={{fontSize: 22, fontWeight: 900, color: '#f8fafc', textAlign: 'center', marginBottom: 24}}>{title}</div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>
        {list.map((it, idx) => {
          const pop = spring({frame: Math.max(0, frame - (10 + idx * 8)), fps, config: {damping: 13, stiffness: 155}});
          return (
            <div
              key={idx}
              style={{
                borderRadius: 16,
                backgroundColor: it.active ? 'rgba(56,189,248,0.16)' : 'rgba(19,28,46,0.9)',
                border: it.active ? '2px solid #38bdf8' : '1px solid rgba(148,163,184,0.22)',
                boxShadow: it.active ? '0 0 28px rgba(56,189,248,0.25)' : 'none',
                padding: '22px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: 10,
                opacity: pop,
                transform: `scale(${interpolate(pop, [0, 1], [0.82, 1]) * (it.active ? pulse : 1)})`,
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: it.active ? '#38bdf8' : '#1e293b',
                  color: it.active ? '#06131f' : '#94a3b8',
                  fontSize: 18,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {idx + 1}
              </div>
              <div style={{fontSize: 16, fontWeight: 800, color: '#f8fafc'}}>{it.name}</div>
              <div style={{fontSize: 12.5, fontWeight: 700, color: it.active ? '#34d399' : '#64748b'}}>{it.status}</div>
            </div>
          );
        })}
      </div>
    </Responsive3x4Stage>
  );
};
