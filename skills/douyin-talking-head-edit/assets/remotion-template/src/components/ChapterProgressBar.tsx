import React from 'react';

export interface ChapterItem {
  id: string;
  name: string;
  startFrame: number;
  endFrame: number;
}

const FONT_SANS = '"PingFang SC", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';

/** v4.3 标准 x=540 全画幅正中对称章节进度条 (top: 136, left: 48, width: 984, height: 38) */
export const ChapterProgressBar: React.FC<{
  frame: number;
  totalFrames: number;
  chapters: ChapterItem[];
  accentColor?: string;
}> = ({frame, totalFrames, chapters, accentColor = '#38BDF8'}) => {
  const progress = Math.max(0, Math.min(1, (frame - 6) / Math.max(1, totalFrames - 6)));
  return (
    <div
      style={{
        position: 'absolute',
        top: 136,
        left: 48,
        width: 984,
        height: 38,
        padding: '4px 16px',
        borderRadius: 10,
        backgroundColor: 'rgba(10, 14, 24, 0.56)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        pointerEvents: 'none',
        zIndex: 80,
        boxSizing: 'border-box',
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 22}}>
        {chapters.map((ch) => {
          const active = frame >= ch.startFrame && frame < ch.endFrame;
          return (
            <div
              key={ch.id}
              style={{
                fontFamily: FONT_SANS,
                fontSize: active ? 18 : 16,
                fontWeight: active ? 800 : 500,
                letterSpacing: '0.02em',
                color: active ? '#FFFFFF' : 'rgba(226, 232, 240, 0.70)',
                textShadow: '0 1px 4px rgba(0, 0, 0, 0.65)',
                whiteSpace: 'nowrap',
              }}
            >
              {ch.name}
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 4, height: 3, width: '100%', borderRadius: 2, backgroundColor: 'rgba(255, 255, 255, 0.24)'}}>
        <div style={{width: `${(progress * 100).toFixed(2)}%`, height: '100%', borderRadius: 2, backgroundColor: accentColor}} />
      </div>
    </div>
  );
};
