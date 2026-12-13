import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GreyBlock, Responsive3x4Stage, StudioBackdrop, getWhiteStageStyle, WmStageTone} from './studioPrimitives';

export interface WmVerifyScannerProps {
  rows?: Array<{label: string; status: 'ok' | 'bad'}>;
  tag?: string;
  tone?: WmStageTone;
  showWatermark?: boolean;
}

/** 10 · AI 交付扫光验真面板 */
export const WmVerifyScanner: React.FC<WmVerifyScannerProps> = ({
  rows = [
    {label: '真实源文件可追溯', status: 'ok'},
    {label: '虚构引用与假截图', status: 'bad'},
    {label: '参数结构一次跑通', status: 'ok'},
    {label: '手机 360px 安全可读', status: 'ok'},
  ],
  tag = '10 · VERIFY-SWEEP-SCANNER · 验真',
  tone = 'studio',
  showWatermark = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: Math.max(0, frame - 5), fps, config: {damping: 16, stiffness: 150}});
  const scanP = interpolate(frame, [20, 82], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const list = rows.slice(0, 4);

  return (
    <Responsive3x4Stage style={getWhiteStageStyle(tone)}>
      <StudioBackdrop tag={tag} tone={tone} showWatermark={showWatermark} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1000}}>
        <div
          style={{
            position: 'relative',
            width: 396,
            height: 410,
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px) rotateX(8deg) rotateY(-5deg)`,
          }}
        >
          <GreyBlock tone={tone} highlight style={{width: '100%', height: '100%', padding: 24, position: 'relative', overflow: 'hidden'}}>
            {list.map((r, i) => {
              const yRatio = (i + 1) / (list.length + 0.8);
              const checked = scanP >= yRatio;
              return (
                <div
                  key={i}
                  style={{
                    height: 68,
                    marginBottom: 18,
                    borderRadius: 12,
                    padding: '0 18px',
                    backgroundColor: tone === 'dark'
                      ? checked ? (r.status === 'bad' ? 'rgba(248,113,113,0.16)' : 'rgba(52,211,153,0.16)') : '#1e293b'
                      : checked ? (r.status === 'bad' ? '#cbd5e1' : '#f8fafc') : '#e2e8f0',
                    border: checked
                      ? r.status === 'bad'
                        ? '1.5px solid #ef4444'
                        : '1.5px solid #10b981'
                      : '1px solid rgba(148,163,184,0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{fontSize: 15, fontWeight: 700, color: tone === 'dark' ? '#f8fafc' : '#1e293b'}}>{r.label}</div>
                  <div style={{fontSize: 18, fontWeight: 900, color: checked ? (r.status === 'bad' ? '#dc2626' : '#059669') : 'transparent'}}>
                    {r.status === 'bad' ? '✕' : '✓'}
                  </div>
                </div>
              );
            })}
            {scanP > 0 && scanP < 1 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${scanP * 92}%`,
                  height: 6,
                  background: 'linear-gradient(90deg, transparent, #38bdf8, transparent)',
                  boxShadow: '0 0 18px rgba(56,189,248,0.55)',
                }}
              />
            )}
          </GreyBlock>
        </div>
      </div>
    </Responsive3x4Stage>
  );
};
