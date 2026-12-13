import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';

/** 3:4 矢量等比容器（基准 540×720，入 1080×1440 抖音成片自动无损 2× 缩放） */
export const Responsive3x4Stage: React.FC<{
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({children, style}) => {
  const {width} = useVideoConfig();
  const s = width > 0 ? width / 540 : 1;
  return (
    <AbsoluteFill style={style}>
      <div
        style={{
          position: 'relative',
          width: 540,
          height: 720,
          transform: `scale(${s})`,
          transformOrigin: '0 0',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
