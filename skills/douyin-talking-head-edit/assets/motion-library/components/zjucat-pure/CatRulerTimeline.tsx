import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage, clampedLerp} from './stageHelpers';

export interface CatTimelineNode {
  label: string;
  detail?: string;
  badge?: string;
  accent?: string;
}

export interface CatRulerTimelineProps {
  title?: string;
  items?: CatTimelineNode[];
  variant?: 'ruler' | 'radial-orbit';
  activeIndex?: number;
  theme?: 'paper' | 'dark';
  accent?: string;
}

const DEFAULT_ITEMS: CatTimelineNode[] = [
  {label: '提示词直出', detail: '文本结构拆解', badge: '01'},
  {label: '代码化编排', detail: '逐帧可控动效', badge: '02'},
  {label: '声画精准锁轴', detail: '零空响检验', badge: '03'},
  {label: '全宽成片直出', detail: '对称构图定稿', badge: '04'},
];

/**
 * Cat03 · 全画幅游标刻度演进轴 / 圆周表盘节奏轮（100% 零真人 + 1080×1440 全画幅对称）
 * - 'ruler': 1000px 对称居中游标标尺 + 指针锁点 + 上下交替事件节点卡；
 * - 'radial-orbit': 沿大圆周轨道放射排布词组与状态徽章（还原《国模动效》环形排版）。
 */
export const CatRulerTimeline: React.FC<CatRulerTimelineProps> = ({
  title = '演进节奏与关键节点',
  items = DEFAULT_ITEMS,
  variant = 'ruler',
  activeIndex = 1,
  theme = 'paper',
  accent = '#EF4444',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const list = items.length > 0 ? items.slice(0, 6) : DEFAULT_ITEMS;
  const clampedActive = Math.max(0, Math.min(list.length - 1, activeIndex));
  const pointerP = spring({frame: Math.max(0, frame - 6), fps, config: {damping: 16, stiffness: 120}});
  const isPaper = theme === 'paper';

  const bg = isPaper
    ? 'radial-gradient(circle at 50% 42%, #FAF8F2 0%, #EAE4D7 82%)'
    : 'radial-gradient(circle at 50% 42%, #162033 0%, #080C14 82%)';
  const mainColor = isPaper ? '#0F172A' : '#F8FAFC';

  return (
    <CatFullStage background={bg}>
      {/* 居中对称顶标题 */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          width: 1000,
          top: 132,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            fontFamily: CAT_FONT_MONO,
            fontSize: 20,
            fontWeight: 800,
            color: accent,
            letterSpacing: '0.14em',
            marginBottom: 10,
          }}
        >
          TIMELINE // {variant.toUpperCase()}
        </div>
        <div style={{fontSize: 50, fontWeight: 900, color: mainColor}}>{title}</div>
      </div>

      {variant === 'ruler' ? (
        <div style={{position: 'absolute', left: 40, width: 1000, top: 280, height: 690}}>
          {/* 中轴刻度标尺轨道（全宽 1000px 对称铺满） */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 320,
              height: 64,
              borderRadius: 14,
              backgroundColor: isPaper ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.06)',
              border: isPaper ? '1.5px solid rgba(15,23,42,0.14)' : '1.5px solid rgba(255,255,255,0.14)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              padding: '0 24px 8px',
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            {Array.from({length: 41}).map((_, i) => (
              <div
                key={i}
                style={{
                  width: i % 5 === 0 ? 3 : 1.5,
                  height: i % 5 === 0 ? 28 : 14,
                  backgroundColor: isPaper ? 'rgba(15,23,42,0.42)' : 'rgba(226,232,240,0.38)',
                  borderRadius: 2,
                }}
              />
            ))}

            {/* 动态滑移游标指示器 */}
            {(() => {
              const targetPct = list.length > 1 ? clampedActive / (list.length - 1) : 0.5;
              const currentPct = interpolate(pointerP, [0, 1], [0.05, Math.max(0.08, Math.min(0.92, targetPct))]);
              return (
                <div
                  style={{
                    position: 'absolute',
                    top: -10,
                    bottom: -10,
                    left: `${(currentPct * 100).toFixed(2)}%`,
                    width: 4,
                    backgroundColor: accent,
                    boxShadow: `0 0 18px ${accent}`,
                    transform: 'translateX(-50%)',
                  }}
                />
              );
            })()}
          </div>

          {/* 上下交替事件节点卡（均匀横向对称排开） */}
          {list.map((item, idx) => {
            const cardIn = spring({
              frame: Math.max(0, frame - idx * 7),
              fps,
              config: {damping: 16, stiffness: 170},
            });
            const isTop = idx % 2 === 0;
            const slotW = Math.floor(940 / list.length);
            const cx = 30 + slotW * idx + slotW / 2;
            const cardW = Math.min(280, Math.max(200, slotW + 28));
            const cardLeft = Math.max(8, Math.min(1000 - cardW - 8, Math.round(cx - cardW / 2)));
            const isActive = idx === clampedActive;
            const nodeAccent = item.accent || accent;

            return (
              <div
                key={`${idx}-${item.label}`}
                style={{
                  position: 'absolute',
                  left: cardLeft,
                  top: isTop ? 92 : 418,
                  width: cardW,
                  padding: '18px 20px',
                  borderRadius: 18,
                  backgroundColor: isActive
                    ? isPaper
                      ? '#FFFFFF'
                      : 'rgba(30, 41, 59, 0.96)'
                    : isPaper
                      ? 'rgba(255,255,255,0.78)'
                      : 'rgba(15,23,42,0.82)',
                  border: isActive
                    ? `2.5px solid ${nodeAccent}`
                    : isPaper
                      ? '1.5px solid rgba(15,23,42,0.12)'
                      : '1.5px solid rgba(255,255,255,0.14)',
                  boxShadow: isActive ? `0 18px 36px ${nodeAccent}2E` : '0 10px 24px rgba(0,0,0,0.14)',
                  opacity: cardIn,
                  transform: `translateY(${interpolate(cardIn, [0, 1], [isTop ? -20 : 20, 0]).toFixed(1)}px)`,
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    fontFamily: CAT_FONT_MONO,
                    fontSize: 18,
                    fontWeight: 800,
                    color: nodeAccent,
                    marginBottom: 6,
                  }}
                >
                  {item.badge || `0${idx + 1}`}
                </div>
                <div style={{fontSize: 28, fontWeight: 900, color: mainColor, lineHeight: 1.2}}>{item.label}</div>
                {item.detail ? (
                  <div style={{fontSize: 20, color: isPaper ? '#475569' : '#94A3B8', marginTop: 6}}>{item.detail}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        /* 圆周表盘放射排版（还原《国模动效》t=16s 环形排布，圆心清爽留白） */
        <div
          style={{
            position: 'absolute',
            left: 540 - 360,
            top: 320,
            width: 720,
            height: 720,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 70,
              borderRadius: '50%',
              border: isPaper ? '2px dashed rgba(15,23,42,0.18)' : '2px dashed rgba(248,250,252,0.2)',
            }}
          />
          {list.map((item, idx) => {
            const angle = (idx / list.length) * Math.PI * 2 - Math.PI / 2 + clampedLerp(frame, [0, 120], [0, 0.25]);
            const r = 275;
            const px = 360 + Math.cos(angle) * r;
            const py = 360 + Math.sin(angle) * r;
            const pop = spring({frame: Math.max(0, frame - idx * 5), fps, config: {damping: 14, stiffness: 170}});
            const isHot = idx === clampedActive;
            return (
              <div
                key={`${idx}-${item.label}`}
                style={{
                  position: 'absolute',
                  left: Math.round(px - 115),
                  top: Math.round(py - 46),
                  width: 230,
                  padding: '14px 18px',
                  borderRadius: 16,
                  backgroundColor: isHot ? item.accent || accent : isPaper ? '#FFFFFF' : '#1E293B',
                  color: isHot ? '#FFFFFF' : mainColor,
                  fontFamily: CAT_FONT_SANS,
                  textAlign: 'center',
                  boxShadow: '0 14px 28px rgba(0,0,0,0.18)',
                  transform: `scale(${pop.toFixed(3)})`,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{fontSize: 28, fontWeight: 900}}>{item.label}</div>
                {item.detail ? <div style={{fontSize: 18, opacity: 0.78, marginTop: 4}}>{item.detail}</div> : null}
              </div>
            );
          })}
        </div>
      )}
    </CatFullStage>
  );
};
