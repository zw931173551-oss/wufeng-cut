import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage} from '../zjucat-pure/stageHelpers';

export interface DddeMacroNode {
  badge: string;
  label: string;
  detail: string;
  accent?: string;
}

export interface DddeMacro3DStageProps {
  kicker?: string;
  title?: string;
  nodes?: DddeMacroNode[];
  heroMetric?: string;
  accent?: string;
}

const DEFAULT_NODES: DddeMacroNode[] = [
  {badge: 'OLD', label: '256K', detail: '长对话常触顶', accent: '#60A5FA'},
  {badge: 'UPGRADE', label: '× 2.0', detail: '底层容量翻倍', accent: '#38BDF8'},
  {badge: 'NEW', label: '512K', detail: '彻底告别焦虑', accent: '#FACC15'},
];

/**
 * 风格三 · 3D微距（3D Macro Depth-of-Field Lens）
 * 散景虚化大光斑 + 3D 微距斜面物理芯片刻度台 + 聚焦扫光与游标推升拉焦
 */
export const DddeMacro3DStage: React.FC<DddeMacro3DStageProps> = ({
  kicker = 'MACRO 3D // LENS F/1.4',
  title = '上下文窗口容量直接翻倍',
  nodes = DEFAULT_NODES,
  heroMetric = '2× CAPACITY',
  accent = '#FACC15',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const focusP = spring({frame: Math.max(0, frame - 3), fps, config: {damping: 16, stiffness: 130}});
  const boostPop = spring({frame: Math.max(0, frame - 26), fps, config: {damping: 11, stiffness: 210}});
  const list = nodes.slice(0, 3);

  // 微距推镜与浅景深轴移（更强烈的 3D 微距立体透视同时维持左右居中）
  const macroScale = interpolate(focusP, [0, 1], [0.9, 1.03]);
  const rotX = interpolate(focusP, [0, 1], [22, 13]);
  const rotY = interpolate(focusP, [0, 1], [-5, 0]);
  const sheenX = interpolate(frame, [10, 56], [-240, 1080], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cursorPct = interpolate(focusP, [0, 1], [16, 84]);

  return (
    <CatFullStage background="radial-gradient(circle at 50% 38%, #21203B 0%, #11192E 64%, #0C1324 100%)">
      {/* 远景散景虚化 Bokeh 光斑 */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'}}>
        {[
          {x: 150, y: 200, r: 190, c: '#FACC15'},
          {x: 860, y: 220, r: 210, c: '#38BDF8'},
          {x: 240, y: 580, r: 170, c: '#A855F7'},
          {x: 780, y: 550, r: 185, c: '#F59E0B'},
        ].map((b, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x - b.r / 2 + Math.sin(frame * 0.04 + i) * 14,
              top: b.y - b.r / 2 + Math.cos(frame * 0.035 + i) * 10,
              width: b.r,
              height: b.r,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${b.c}55 0%, transparent 70%)`,
              filter: 'blur(26px)',
            }}
          />
        ))}
      </div>

      {/* 居中微距标题区 (y=138..236) */}
      <div style={{position: 'absolute', left: 60, width: 960, top: 138, textAlign: 'center'}}>
        <div
          style={{
            display: 'inline-block',
            padding: '5px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(250, 204, 21, 0.14)',
            border: `1px solid ${accent}`,
            fontFamily: CAT_FONT_MONO,
            fontSize: 18,
            fontWeight: 900,
            color: accent,
            letterSpacing: '0.12em',
            marginBottom: 10,
          }}
        >
          {kicker}
        </div>
        <div style={{fontFamily: CAT_FONT_SANS, fontSize: 48, fontWeight: 900, color: '#F8FAFC', textShadow: '0 8px 24px rgba(0,0,0,0.45)'}}>
          {title}
        </div>
      </div>

      {/* 3D 微距物理实体底座台 (y=268..668) */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 274,
          height: 392,
          perspective: 1100,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 30,
            padding: '32px 34px',
            boxSizing: 'border-box',
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(155deg, rgba(34, 47, 76, 0.96), rgba(15, 23, 42, 0.98))',
            border: '2px solid rgba(250, 204, 21, 0.55)',
            borderBottom: '12px solid rgba(11, 18, 34, 0.98)',
            boxShadow: '0 44px 86px rgba(4, 8, 18, 0.8), 0 0 36px rgba(250, 204, 21, 0.16), inset 0 2px 0 rgba(255,255,255,0.24)',
            transform: `scale(${macroScale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`,
            transformOrigin: '50% 50%',
          }}
        >
          {/* 3 枚物理雕刻节点块（三栏高对比均衡亮度） */}
          <div style={{display: 'flex', gap: 20, marginBottom: 34}}>
            {list.map((it, idx) => {
              const c = it.accent || accent;
              const isNew = idx === list.length - 1;
              return (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    borderRadius: 20,
                    padding: '20px 18px',
                    background: isNew
                      ? 'linear-gradient(145deg, rgba(250, 204, 21, 0.22), rgba(245, 158, 11, 0.1))'
                      : 'linear-gradient(145deg, rgba(56, 189, 248, 0.18), rgba(30, 58, 138, 0.14))',
                    border: `2px solid ${isNew ? '#FACC15' : c}`,
                    boxShadow: isNew ? '0 0 32px rgba(250, 204, 21, 0.28)' : `0 0 24px ${c}24`,
                    textAlign: 'center',
                  }}
                >
                  <div style={{fontFamily: CAT_FONT_MONO, fontSize: 17, fontWeight: 900, color: c}}>{it.badge}</div>
                  <div style={{fontFamily: CAT_FONT_MONO, fontSize: 54, fontWeight: 900, color: isNew ? '#FEF08A' : '#FFFFFF', marginTop: 4}}>
                    {it.label}
                  </div>
                  <div style={{fontFamily: CAT_FONT_SANS, fontSize: 22, fontWeight: 700, color: '#E2E8F0', marginTop: 6}}>{it.detail}</div>
                </div>
              );
            })}
          </div>

          {/* 微距物理金属游标刻度槽 */}
          <div
            style={{
              position: 'relative',
              height: 64,
              borderRadius: 16,
              background: '#0C1426',
              border: '1.5px solid rgba(148, 163, 184, 0.32)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              padding: '0 24px 10px',
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            {Array.from({length: 37}).map((_, i) => (
              <div
                key={i}
                style={{
                  width: i % 6 === 0 ? 4 : 2,
                  height: i % 6 === 0 ? 30 : 15,
                  borderRadius: 2,
                  backgroundColor: i >= 24 ? '#FACC15' : 'rgba(148, 163, 184, 0.45)',
                }}
              />
            ))}
            {/* 发光激光游标针 */}
            <div
              style={{
                position: 'absolute',
                left: `${cursorPct.toFixed(2)}%`,
                top: 0,
                bottom: 0,
                width: 6,
                backgroundColor: accent,
                boxShadow: `0 0 24px ${accent}, 0 0 8px #FFFFFF`,
                transform: 'translateX(-50%)',
              }}
            />
          </div>

          {/* 微距镜头镜面扫光 */}
          <div
            style={{
              position: 'absolute',
              top: -40,
              bottom: -40,
              left: sheenX,
              width: 140,
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)',
              transform: 'skewX(-22deg)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* 居中对称微距翻倍浮动角章 */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: -20,
            padding: '8px 24px',
            borderRadius: 14,
            background: 'linear-gradient(135deg, #FACC15, #F59E0B)',
            color: '#0B1220',
            fontFamily: CAT_FONT_MONO,
            fontSize: 21,
            fontWeight: 900,
            boxShadow: '0 14px 32px rgba(245, 158, 11, 0.45)',
            opacity: boostPop,
            transform: `translateX(-50%) scale(${interpolate(boostPop, [0, 1], [0.72, 1]).toFixed(3)})`,
          }}
        >
          {heroMetric}
        </div>
      </div>
    </CatFullStage>
  );
};
