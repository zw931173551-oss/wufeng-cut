import React from 'react';
import {interpolate, useVideoConfig} from 'remotion';

export const CAT_FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", -apple-system, BlinkMacSystemFont, sans-serif';
export const CAT_FONT_MONO = '"SF Mono", "JetBrains Mono", Menlo, Monaco, Consolas, monospace';
export const CAT_FONT_SERIF = '"Songti SC", "Noto Serif CJK SC", "Source Serif 4", Georgia, serif';

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const clampedLerp = (
  frame: number,
  inputRange: [number, number],
  outputRange: [number, number],
): number =>
  interpolate(frame, inputRange, outputRange, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** 1080×1440 全画幅对称容器（按实际输出宽度自适应比例缩放） */
export const CatFullStage: React.FC<{
  background?: string;
  children: React.ReactNode;
}> = ({background = '#090D16', children}) => {
  const {width} = useVideoConfig();
  const s = width > 0 ? width / 1080 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background,
        fontFamily: CAT_FONT_SANS,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 1080,
          height: 1440,
          transform: `scale(${s})`,
          transformOrigin: '0 0',
        }}
      >
        {children}
      </div>
    </div>
  );
};
