import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage} from '../zjucat-pure/stageHelpers';

export interface DddeOneTakeNode {
  label: string;
  tag: string;
  detail: string;
  accent?: string;
}

export interface DddeOneTakeFlowStageProps {
  kicker?: string;
  rootTitle?: string;
  nodes?: DddeOneTakeNode[];
  accent?: string;
}

const DEFAULT_NODES: DddeOneTakeNode[] = [
  {label: '生成全新隔离窗口', tag: '01 · 完整上下文', detail: '直接继承当前全部对话历史', accent: '#38BDF8'},
  {label: '大胆试错验证新想法', tag: '02 · 0 污染', detail: '怎么折腾都不会影响原窗口', accent: '#A855F7'},
  {label: '满意并回 / 随时回退', tag: '03 · 双向闭环', detail: '结果好直接合并，不好切回继续', accent: '#4ADE80'},
];

/** 发光四芒小星星（每条一镜到底路径到达节点瞬间绽放） */
const OneTakeSparkleStar: React.FC<{cx: number; cy: number; triggerFrame: number; color: string}> = ({
  cx,
  cy,
  triggerFrame,
  color,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dt = frame - triggerFrame;
  if (dt < 0) return null;
  const pop = spring({frame: dt, fps, config: {damping: 10, stiffness: 230}});
  const twinkle = 0.85 + Math.sin(dt * 0.28) * 0.15;
  const ringR = interpolate(dt, [0, 18], [4, 24], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ringOp = interpolate(dt, [0, 18], [0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = (0.4 + 0.85 * pop) * twinkle;

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {ringOp > 0.02 ? <circle r={ringR} fill="none" stroke={color} strokeWidth={2.4} opacity={ringOp} /> : null}
      <circle r={11 * s} fill={color} opacity={0.35 * twinkle} />
      <g transform={`scale(${s.toFixed(3)}) rotate(${(dt * 2.4).toFixed(1)})`}>
        <path
          d="M 0 -13 C 1.5 -3.8, 3.8 -1.5, 13 0 C 3.8 1.5, 1.5 3.8, 0 13 C -1.5 3.8, -3.8 1.5, -13 0 C -3.8 -1.5, -1.5 -3.8, 0 -13 Z"
          fill="#FEF9C3"
          stroke={color}
          strokeWidth={1.3}
        />
      </g>
    </g>
  );
};

/**
 * 风格五 · 一镜到底（Continuous One-Take Camera Flow）
 * 固定居中 overflow:hidden 视口内连续三维推进运镜 + pathLength={1} SVG 连线 + 发光四芒小星星
 */
export const DddeOneTakeFlowStage: React.FC<DddeOneTakeFlowStageProps> = ({
  kicker = 'ONE-TAKE // CONTINUOUS CAMERA',
  rootTitle = 'Fork 对话分叉引擎 · 一镜到底工作流',
  nodes = DEFAULT_NODES,
  accent = '#38BDF8',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const items = nodes.slice(0, 3);
  // 连续运镜：在 0..64 帧内从主干平滑横推聚焦至第3节点，保证所有节点完整落入 968px 视口内 0 裁切
  const camX = interpolate(frame, [0, 64], [14, -308], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const camY = Math.sin(frame * 0.045) * 5;
  const camScale = interpolate(frame, [0, 32, 68, 105], [0.97, 1.01, 1.02, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rootIn = spring({frame: Math.max(0, frame - 2), fps, config: {damping: 14, stiffness: 165}});

  // 紧凑世界坐标：Root [34..294]，Node0..2 右缘最大 1212，配合 camX=-308 -> 904 < 968 零截字
  const nodeCoords = [
    {x: 346, y: 74, w: 326, h: 118, lineStart: 10, starFrame: 22, fromX: 294, fromY: 214},
    {x: 618, y: 204, w: 326, h: 118, lineStart: 22, starFrame: 34, fromX: 672, fromY: 133},
    {x: 876, y: 338, w: 336, h: 118, lineStart: 34, starFrame: 46, fromX: 944, fromY: 263},
  ];

  return (
    <CatFullStage background="radial-gradient(circle at 50% 38%, #162442 0%, #0E182D 64%, #0B1324 100%)">
      {/* 顶部居中标题胶囊 (y=132..188) */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          width: 968,
          top: 132,
          padding: '10px 24px',
          boxSizing: 'border-box',
          borderRadius: 16,
          background: 'rgba(15, 25, 48, 0.88)',
          border: `1.5px solid ${accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
      >
        <span style={{fontFamily: CAT_FONT_MONO, fontSize: 18, fontWeight: 900, color: accent}}>{kicker}</span>
        <span style={{fontFamily: CAT_FONT_SANS, fontSize: 24, fontWeight: 900, color: '#F8FAFC'}}>{rootTitle}</span>
      </div>

      {/* 固定居中 overflow:hidden 一镜到底镜头视口 (y=200..704) */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          width: 968,
          top: 200,
          height: 504,
          borderRadius: 26,
          overflow: 'hidden',
          border: '2px solid rgba(56, 189, 248, 0.38)',
          background: 'radial-gradient(circle at 46% 42%, #1A2B4C 0%, #101A30 85%)',
          boxShadow: '0 24px 60px rgba(5, 10, 22, 0.55)',
          perspective: 1100,
        }}
      >
        {/* 连续世界画布（随摄像机平移缩放，绝不露出容器边界） */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1340,
            height: 504,
            transform: `translate3d(${camX.toFixed(1)}px, ${camY.toFixed(1)}px, 0) scale(${camScale.toFixed(4)})`,
            transformOrigin: '480px 252px',
          }}
        >
          {/* 世界底层点阵轨道网格 */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.22) 1.5px, transparent 1.5px)',
              backgroundSize: '28px 28px',
              opacity: 0.65,
            }}
          />

          {/* 入口主干节点卡 */}
          <div
            style={{
              position: 'absolute',
              left: 34,
              top: 152,
              width: 260,
              borderRadius: 20,
              padding: '18px 20px',
              boxSizing: 'border-box',
              background: 'linear-gradient(145deg, rgba(30, 48, 84, 0.96), rgba(15, 25, 48, 0.98))',
              border: `2px solid ${accent}`,
              boxShadow: `0 18px 42px rgba(5, 10, 20, 0.52), 0 0 26px ${accent}33`,
              opacity: rootIn,
            }}
          >
            <div style={{fontFamily: CAT_FONT_MONO, fontSize: 15, fontWeight: 900, color: accent}}>MAIN BRANCH</div>
            <div style={{fontFamily: CAT_FONT_SANS, fontSize: 26, fontWeight: 900, color: '#F8FAFC', marginTop: 6}}>主对话窗口</div>
            <div style={{fontFamily: CAT_FONT_SANS, fontSize: 18, fontWeight: 700, color: '#CBD5E1', marginTop: 6}}>点击 Fork 触发分叉</div>
          </div>

          {/* SVG pathLength={1} 严丝合缝流光连线 + 发光四芒星 */}
          <svg width="1340" height="504" style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 10}}>
            {items.map((it, idx) => {
              const cfg = nodeCoords[idx];
              const lineP = spring({frame: Math.max(0, frame - cfg.lineStart), fps, config: {damping: 15, stiffness: 150}});
              const toX = cfg.x;
              const toY = cfg.y + cfg.h / 2;
              const midX = (cfg.fromX + toX) / 2;
              const d = `M ${cfg.fromX} ${cfg.fromY} C ${midX} ${cfg.fromY}, ${midX} ${toY}, ${toX} ${toY}`;
              const c = it.accent || accent;
              return (
                <g key={idx}>
                  <path
                    d={d}
                    fill="none"
                    stroke={c}
                    strokeWidth={4}
                    strokeOpacity={0.9}
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={Math.max(0, 1 - lineP)}
                  />
                  <OneTakeSparkleStar cx={toX} cy={toY} triggerFrame={cfg.starFrame} color={c} />
                </g>
              );
            })}
          </svg>

          {/* 3 个连续节点卡片（左侧留足 30px 内边距防星星压首字） */}
          {items.map((it, idx) => {
            const cfg = nodeCoords[idx];
            const pop = spring({frame: Math.max(0, frame - (cfg.lineStart + 6)), fps, config: {damping: 13, stiffness: 175}});
            const c = it.accent || accent;
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: cfg.x,
                  top: cfg.y,
                  width: cfg.w,
                  height: cfg.h,
                  borderRadius: 18,
                  padding: '16px 22px 16px 32px',
                  boxSizing: 'border-box',
                  background: 'linear-gradient(155deg, rgba(24, 38, 68, 0.96), rgba(14, 22, 42, 0.98))',
                  border: `2px solid ${c}`,
                  boxShadow: `0 16px 38px rgba(4, 10, 22, 0.5), 0 0 24px ${c}26`,
                  opacity: pop,
                  transform: `scale(${interpolate(pop, [0, 1], [0.92, 1]).toFixed(3)})`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{fontFamily: CAT_FONT_MONO, fontSize: 15, fontWeight: 900, color: c}}>{it.tag}</div>
                <div style={{fontFamily: CAT_FONT_SANS, fontSize: 23, fontWeight: 900, color: '#F8FAFC', marginTop: 4}}>{it.label}</div>
                <div style={{fontFamily: CAT_FONT_SANS, fontSize: 17, fontWeight: 700, color: '#CBD5E1', marginTop: 4}}>{it.detail}</div>
              </div>
            );
          })}
        </div>

        {/* 一镜到底底部运镜进度指示 */}
        <div
          style={{
            position: 'absolute',
            left: 28,
            right: 28,
            bottom: 16,
            height: 6,
            borderRadius: 999,
            backgroundColor: 'rgba(255,255,255,0.14)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${interpolate(frame, [0, 95], [12, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}).toFixed(1)}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #38BDF8, #A855F7, #4ADE80)',
            }}
          />
        </div>
      </div>
    </CatFullStage>
  );
};
