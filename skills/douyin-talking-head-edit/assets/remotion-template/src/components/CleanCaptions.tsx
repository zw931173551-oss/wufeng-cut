import React from 'react';

export interface CaptionCue {
  startFrame: number;
  endFrame: number;
  text: string;
}

const FONT_SANS = '"PingFang SC", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';

/** v4.3 标准 x=540 全画幅正中对称干净字幕 (left: 48, width: 984, bottom: 268, 35-38px 纯白磨砂底托) */
export const CleanCaptions: React.FC<{frame: number; captions: CaptionCue[]}> = ({frame, captions}) => {
  const active = captions.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!active) return null;
  const local = frame - active.startFrame;
  const opacity = local < 2 ? 0.75 + local * 0.125 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: 48,
        width: 984,
        bottom: 268,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 85,
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: active.text.length > 15 ? 35 : 38,
          fontWeight: 800,
          lineHeight: 1.32,
          maxWidth: 860,
          padding: '10px 24px',
          borderRadius: 16,
          backgroundColor: 'rgba(10, 14, 24, 0.74)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
          color: '#FFFFFF',
          textAlign: 'center',
          letterSpacing: '0.015em',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
