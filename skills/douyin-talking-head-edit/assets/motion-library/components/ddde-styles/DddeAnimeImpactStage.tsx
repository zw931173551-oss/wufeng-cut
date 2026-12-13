import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage} from '../zjucat-pure/stageHelpers';

export interface DddeAnimeImpactStageProps {
  badge?: string;
  headline?: string;
  sfxSticker?: string;
  accent?: string;
  children?: React.ReactNode;
}

/**
 * 风格四 · 日系动漫（Cel-Shaded Manga Panel + Speedlines）
 * 粗墨线漫格 + 半调网点 + SVG 放射速度线 + 冲击拟声贴片 + 实拍聚焦框
 */
export const DddeAnimeImpactStage: React.FC<DddeAnimeImpactStageProps> = ({
  badge = 'EP.03 // FORK!',
  headline = '点击分叉 · 一键开出新平行世界',
  sfxSticker = 'ドーン!! 秒开分叉',
  accent = '#4ADE80',
  children = null,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const slam = spring({frame: Math.max(0, frame - 2), fps, config: {damping: 11, stiffness: 220}});
  const stickerIn = spring({frame: Math.max(0, frame - 14), fps, config: {damping: 10, stiffness: 240}});
  const pulse = 1 + Math.sin(frame * 0.24) * 0.014;

  return (
    <CatFullStage background="radial-gradient(circle at 50% 40%, #1F2A4D 0%, #141C36 62%, #0F172A 100%)">
      {/* 漫画半调网点底纹 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.1) 1.6px, transparent 1.6px)',
          backgroundSize: '18px 18px',
          opacity: 0.55,
          pointerEvents: 'none',
        }}
      />

      {/* SVG 日漫放射速度线（居中聚焦，避开中间内容区过暗） */}
      <svg width="1080" height="1440" style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.24}}>
        {Array.from({length: 28}).map((_, i) => {
          const deg = (i * 360) / 28 + (frame % 4) * 0.8;
          const rad = (deg * Math.PI) / 180;
          const r1 = 290 + (i % 3) * 35;
          const r2 = 820;
          const cx = 540;
          const cy = 430;
          return (
            <line
              key={i}
              x1={cx + Math.cos(rad) * r1}
              y1={cy + Math.sin(rad) * r1}
              x2={cx + Math.cos(rad) * r2}
              y2={cy + Math.sin(rad) * r2}
              stroke={i % 2 === 0 ? '#FACC15' : '#38BDF8'}
              strokeWidth={i % 3 === 0 ? 4.5 : 2.2}
            />
          );
        })}
      </svg>

      {/* 顶部日系漫画标题条 (y=136..202) */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          width: 968,
          top: 136,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 24px',
          boxSizing: 'border-box',
          backgroundColor: '#FEF9E7',
          border: '4px solid #0B1120',
          boxShadow: '8px 8px 0px #0B1120',
          borderRadius: 12,
          transform: `rotate(-0.8deg) scale(${interpolate(slam, [0, 1], [0.92, 1]).toFixed(3)})`,
          opacity: slam,
        }}
      >
        <span
          style={{
            padding: '4px 14px',
            borderRadius: 8,
            backgroundColor: '#EF4444',
            color: '#FFFFFF',
            fontFamily: CAT_FONT_MONO,
            fontSize: 20,
            fontWeight: 900,
            border: '2.5px solid #0B1120',
          }}
        >
          {badge}
        </span>
        <span style={{fontFamily: CAT_FONT_SANS, fontSize: 28, fontWeight: 900, color: '#0F172A'}}>
          {headline}
        </span>
      </div>

      {/* 主漫格实拍舞台框 (y=222..710，固定 overflow:hidden 装真机 Fork 录像) */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 220,
          height: 492,
          borderRadius: 18,
          backgroundColor: '#0F172A',
          border: '5px solid #0B1120',
          boxShadow: `12px 12px 0px ${accent}`,
          overflow: 'hidden',
          opacity: slam,
          transform: `scale(${(interpolate(slam, [0, 1], [1.08, 1]) * pulse).toFixed(4)})`,
        }}
      >
        <div style={{width: '100%', height: '100%', position: 'relative'}}>{children}</div>

        {/* 漫画网点内角标 */}
        <div
          style={{
            position: 'absolute',
            left: 18,
            top: 16,
            padding: '6px 16px',
            backgroundColor: '#FACC15',
            border: '3px solid #0B1120',
            boxShadow: '4px 4px 0px #0B1120',
            color: '#0B1120',
            fontFamily: CAT_FONT_SANS,
            fontSize: 22,
            fontWeight: 900,
            transform: `rotate(-3deg) scale(${interpolate(stickerIn, [0, 1], [0.6, 1]).toFixed(3)})`,
            opacity: stickerIn,
          }}
        >
          {sfxSticker}
        </div>
      </div>
    </CatFullStage>
  );
};
