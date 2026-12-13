import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Responsive3x4Stage} from './responsiveStage';

export interface TzDualTimelineSplitProps {
  oldTitle?: string;
  oldSub?: string;
  newTitle?: string;
  newSub?: string;
  kpiOld?: string;
  kpiNew?: string;
}

/** Tz06 · 新旧做法双轨时间轴对撞 + 效率大数字对比（无真人） */
export const TzDualTimelineSplit: React.FC<TzDualTimelineSplitProps> = ({
  oldTitle = '传统繁琐流程',
  oldSub = '手动切图 / 页面跳转 / 容易卡死',
  newTitle = '纯代码自动流水线',
  newSub = '一次入库 / 参数直出 / 秒级出片',
  kpiOld = '4 小时',
  kpiNew = '5 分钟',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const topIn = spring({frame: Math.max(0, frame - 6), fps, config: {damping: 14, stiffness: 150}});
  const botIn = spring({frame: Math.max(0, frame - 26), fps, config: {damping: 13, stiffness: 160}});
  const slashW = interpolate(frame, [32, 48], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <Responsive3x4Stage
      style={{
        background: 'linear-gradient(170deg, #0b111e 0%, #090d16 100%)',
        fontFamily: '"PingFang SC", -apple-system, sans-serif',
        padding: '90px 36px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      {/* 上卡：旧做法 + 动态划除线 */}
      <div
        style={{
          position: 'relative',
          borderRadius: 18,
          backgroundColor: 'rgba(248,113,113,0.09)',
          border: '1.5px solid rgba(248,113,113,0.42)',
          padding: '22px 24px',
          opacity: topIn,
          transform: `translateY(${interpolate(topIn, [0, 1], [-30, 0])}px)`,
        }}
      >
        <div style={{fontSize: 13, fontWeight: 800, color: '#f87171'}}>BEFORE · 旧路线</div>
        <div style={{fontSize: 22, fontWeight: 900, color: '#f1f5f9', marginTop: 4}}>{oldTitle}</div>
        <div style={{fontSize: 13.5, color: '#94a3b8', marginTop: 6}}>{oldSub}</div>
        <div style={{fontSize: 32, fontWeight: 900, color: '#fca5a5', marginTop: 10, position: 'relative', display: 'inline-block'}}>
          {kpiOld}
          <div style={{position: 'absolute', left: 0, top: '52%', height: 4, width: `${slashW}%`, backgroundColor: '#ef4444', borderRadius: 2}} />
        </div>
      </div>

      {/* 下卡：新方案高亮 */}
      <div
        style={{
          borderRadius: 18,
          background: 'linear-gradient(135deg, rgba(52,211,153,0.16), rgba(56,189,248,0.1))',
          border: '2px solid #34d399',
          boxShadow: '0 20px 44px rgba(16,185,129,0.2)',
          padding: '24px',
          opacity: botIn,
          transform: `translateY(${interpolate(botIn, [0, 1], [34, 0])}px) scale(${interpolate(botIn, [0, 1], [0.94, 1])})`,
        }}
      >
        <div style={{fontSize: 13, fontWeight: 800, color: '#34d399'}}>AFTER · 现行标准</div>
        <div style={{fontSize: 24, fontWeight: 900, color: '#ffffff', marginTop: 4}}>{newTitle}</div>
        <div style={{fontSize: 14, color: '#cbd5e1', marginTop: 6}}>{newSub}</div>
        <div style={{fontSize: 38, fontWeight: 900, color: '#34d399', marginTop: 10}}>{kpiNew}</div>
      </div>
    </Responsive3x4Stage>
  );
};
