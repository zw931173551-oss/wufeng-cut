import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage} from '../zjucat-pure/stageHelpers';

export interface DddeRealityCard {
  code: string;
  title: string;
  sub: string;
  accent?: string;
}

export interface DddeAiRealityBridgeStageProps {
  mode?: 'snow-ar' | 'magnet-ar';
  kicker?: string;
  title?: string;
  callout?: string;
  cards?: DddeRealityCard[];
  accent?: string;
  children?: React.ReactNode;
}

const DEFAULT_CARDS: DddeRealityCard[] = [
  {code: '01', title: '飘雪插件特效', sub: '输入框实时落雪+积雪冰霜', accent: '#7DD3FC'},
  {code: '02', title: '侧边栏快捷搜索', sub: '历史对话秒级检索直达', accent: '#38BDF8'},
  {code: '03', title: '录屏隐藏账户信息', sub: '一键隐去名字与头像', accent: '#4ADE80'},
];

const SNOWFLAKES = Array.from({length: 22}).map((_, idx) => ({
  x0: 70 + ((idx * 137) % 940),
  y0: 140 + ((idx * 73) % 520),
  r: 5 + (idx % 4) * 2.5,
  speedY: 2.2 + (idx % 5) * 0.6,
  swayAmp: 12 + (idx % 3) * 8,
  phase: idx * 0.85,
}));

/**
 * 风格六 · AI 接现实（Mixed Reality AR Bridge）
 * - 'snow-ar': 真机实拍悬空空间窗 + pathLength={1} AR 引线标注 + 破框飘落到现实空间的冰晶雪花
 * - 'magnet-ar': 3张悬浮 AR 现实卡连续磁吸收拢聚合为 1 枚核心工具包徽章
 */
export const DddeAiRealityBridgeStage: React.FC<DddeAiRealityBridgeStageProps> = ({
  mode = 'snow-ar',
  kicker = 'AR BRIDGE // MIXED REALITY',
  title = '真实桌面效果破屏融入现实空间',
  callout = '真机实拍 · 飘雪特效破框而出',
  cards = DEFAULT_CARDS,
  accent = '#7DD3FC',
  children = null,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  if (mode === 'magnet-ar') {
    const items = cards.slice(0, 3);
    const collapseP = interpolate(frame, [30, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const corePop = spring({frame: Math.max(0, frame - 38), fps, config: {damping: 11, stiffness: 205}});

    return (
      <CatFullStage background="radial-gradient(circle at 50% 38%, #18294A 0%, #101A30 64%, #0C1425 100%)">
        {/* AR 现实空间居中能量光环（确保吸合过程始终水平居中且高亮） */}
        <div
          style={{
            position: 'absolute',
            left: 220,
            top: 230,
            width: 640,
            height: 440,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, rgba(125, 211, 252, 0.08) 52%, transparent 72%)',
            pointerEvents: 'none',
          }}
        />
        {/* AR 现实空间网格地平线 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(125, 211, 252, 0.16) 1.5px, transparent 1.5px)',
            backgroundSize: '30px 30px',
            opacity: 0.55,
            pointerEvents: 'none',
          }}
        />

        {/* 顶部 AR 标题栏 (y=136..218) */}
        <div style={{position: 'absolute', left: 60, width: 960, top: 136, textAlign: 'center'}}>
          <div
            style={{
              display: 'inline-block',
              padding: '5px 16px',
              borderRadius: 999,
              backgroundColor: 'rgba(125, 211, 252, 0.14)',
              border: `1.5px solid ${accent}`,
              fontFamily: CAT_FONT_MONO,
              fontSize: 18,
              fontWeight: 900,
              color: accent,
              letterSpacing: '0.1em',
              marginBottom: 8,
            }}
          >
            {kicker}
          </div>
          <div style={{fontFamily: CAT_FONT_SANS, fontSize: 44, fontWeight: 900, color: '#F8FAFC'}}>{title}</div>
        </div>

        {/* 3 张 AR 现实悬浮卡 + 连续磁吸收拢动画 (y=248..680) */}
        <div style={{position: 'absolute', left: 60, width: 960, top: 256, height: 420}}>
          {items.map((it, idx) => {
            const enter = spring({frame: Math.max(0, frame - (5 + idx * 8)), fps, config: {damping: 13, stiffness: 185}});
            const restY = idx * 124;
            const targetY = 148;
            const curY = interpolate(collapseP, [0, 1], [restY, targetY]);
            const curScale = interpolate(collapseP, [0, 1], [1, 0.72]) * interpolate(enter, [0, 1], [0.9, 1]);
            const cardOp = enter * interpolate(collapseP, [0.55, 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            const c = it.accent || accent;

            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: 110,
                  width: 740,
                  top: curY,
                  height: 102,
                  borderRadius: 20,
                  padding: '0 28px',
                  boxSizing: 'border-box',
                  background: 'linear-gradient(135deg, rgba(20, 34, 62, 0.92), rgba(14, 24, 46, 0.96))',
                  border: `2px solid ${c}`,
                  boxShadow: `0 16px 36px rgba(6, 12, 26, 0.5), 0 0 24px ${c}28`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: cardOp,
                  transform: `scale(${curScale.toFixed(4)})`,
                  transformOrigin: '50% 50%',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 14,
                      backgroundColor: `${c}24`,
                      border: `1.5px solid ${c}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: CAT_FONT_MONO,
                      fontSize: 24,
                      fontWeight: 900,
                      color: c,
                    }}
                  >
                    {it.code}
                  </div>
                  <div>
                    <div style={{fontFamily: CAT_FONT_SANS, fontSize: 30, fontWeight: 900, color: '#F8FAFC'}}>{it.title}</div>
                    <div style={{fontFamily: CAT_FONT_SANS, fontSize: 20, fontWeight: 700, color: '#CBD5E1', marginTop: 2}}>{it.sub}</div>
                  </div>
                </div>
                <span style={{fontFamily: CAT_FONT_MONO, fontSize: 18, fontWeight: 900, color: c}}>AR READY</span>
              </div>
            );
          })}

          {/* 收拢定格核心现实徽章 */}
          <div
            style={{
              position: 'absolute',
              left: 150,
              width: 660,
              top: 112,
              borderRadius: 26,
              padding: '28px 34px',
              boxSizing: 'border-box',
              background: 'linear-gradient(145deg, rgba(26, 46, 82, 0.96), rgba(14, 24, 46, 0.98))',
              border: '2.5px solid #7DD3FC',
              boxShadow: '0 24px 56px rgba(6, 12, 28, 0.62), 0 0 42px rgba(125, 211, 252, 0.35)',
              textAlign: 'center',
              opacity: corePop,
              transform: `scale(${interpolate(corePop, [0, 1], [0.76, 1]).toFixed(3)})`,
            }}
          >
            <div style={{fontFamily: CAT_FONT_MONO, fontSize: 19, fontWeight: 900, color: '#7DD3FC', letterSpacing: '0.12em'}}>
              ALL-IN-ONE TOOLKIT LOCKED
            </div>
            <div style={{fontFamily: CAT_FONT_SANS, fontSize: 40, fontWeight: 900, color: '#FFFFFF', marginTop: 8}}>
              飘雪 · 侧边搜索 · 隐私隐藏
            </div>
            <div style={{fontFamily: CAT_FONT_SANS, fontSize: 23, fontWeight: 700, color: '#FEF08A', marginTop: 8}}>
              3 项实用小功能一键收入工作流
            </div>
          </div>
        </div>
      </CatFullStage>
    );
  }

  // snow-ar：真机实拍窗悬浮在现实空间，雪花与 AR 引线突破边框进入前景
  const enter = spring({frame: Math.max(0, frame - 2), fps, config: {damping: 14, stiffness: 160}});
  const lineP = spring({frame: Math.max(0, frame - 10), fps, config: {damping: 15, stiffness: 145}});

  return (
    <CatFullStage background="radial-gradient(circle at 50% 38%, #162B4A 0%, #0E1B32 64%, #0C1527 100%)">
      {/* AR 现实标题顶栏 */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          width: 968,
          top: 132,
          padding: '10px 22px',
          boxSizing: 'border-box',
          borderRadius: 14,
          background: 'rgba(13, 27, 50, 0.88)',
          border: `1.5px solid ${accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{fontFamily: CAT_FONT_MONO, fontSize: 18, fontWeight: 900, color: accent}}>{kicker}</span>
        <span style={{fontFamily: CAT_FONT_SANS, fontSize: 25, fontWeight: 900, color: '#F8FAFC'}}>{callout}</span>
      </div>

      {/* 中央悬浮 3D 实拍窗口（固定 overflow:hidden，宽 948 保留实拍完整边栏文字） */}
      <div
        style={{
          position: 'absolute',
          left: 66,
          width: 948,
          top: 204,
          height: 500,
          perspective: 1100,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [16, 0]).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 24,
            overflow: 'hidden',
            border: `2.5px solid ${accent}`,
            boxShadow: `0 24px 60px rgba(6, 12, 26, 0.6), 0 0 36px ${accent}38`,
            backgroundColor: '#101D34',
            transform: 'rotateX(3deg)',
            position: 'relative',
          }}
        >
          {children}
        </div>
      </div>

      {/* SVG AR 虚实引线 (pathLength={1}) */}
      <svg width="1080" height="1440" style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25}}>
        <path
          d="M 180 510 L 106 590 L 106 670"
          fill="none"
          stroke={accent}
          strokeWidth={3}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={Math.max(0, 1 - lineP)}
        />
        <circle cx={180} cy={510} r={6} fill="#FEF08A" opacity={lineP} />
      </svg>

      {/* 现实空间浮动 AR 标注卡 */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 660,
          padding: '10px 20px',
          borderRadius: 14,
          background: 'rgba(15, 29, 56, 0.92)',
          border: `1.5px solid ${accent}`,
          fontFamily: CAT_FONT_SANS,
          fontSize: 22,
          fontWeight: 900,
          color: '#E0F2FE',
          opacity: lineP,
          zIndex: 26,
        }}
      >
        冰晶粒子破框飘入现实画面
      </div>

      {/* 突破屏幕边框飘洒到全画幅前景现实空间的雪花粒子 */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 35, overflow: 'hidden'}}>
        {SNOWFLAKES.map((sf, i) => {
          const y = 140 + ((sf.y0 - 140 + frame * sf.speedY) % 880);
          const x = sf.x0 + Math.sin(frame * 0.08 + sf.phase) * sf.swayAmp;
          const op = y > 960 ? interpolate(y, [960, 1020], [0.85, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0.85;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: sf.r,
                height: sf.r,
                borderRadius: '50%',
                backgroundColor: '#E0F2FE',
                boxShadow: '0 0 12px rgba(125, 211, 252, 0.9)',
                opacity: op,
              }}
            />
          );
        })}
      </div>
    </CatFullStage>
  );
};
