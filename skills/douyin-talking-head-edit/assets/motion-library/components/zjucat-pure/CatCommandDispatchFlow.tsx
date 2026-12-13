import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage, clampedLerp} from './stageHelpers';

export interface CatDispatchLane {
  name: string;
  status: string;
  color?: string;
}

export interface CatCommandDispatchFlowProps {
  promptText?: string;
  lanes?: CatDispatchLane[];
  resultTitle?: string;
  resultDetail?: string;
  showFormulaBg?: boolean;
  accent?: string;
}

const DEFAULT_LANES: CatDispatchLane[] = [
  {name: '语义分句校轴', status: 'WAV 对齐完成', color: '#38BDF8'},
  {name: '跨库组件匹配', status: '5 家纯代码池', color: '#FACC15'},
  {name: '声画零空响检验', status: '0 异常 · PASS', color: '#34D399'},
];

const FORMULA_BG_LINES = [
  'x0 ≈ (xt - sqrt(1 - alpha) * eps(xt, t)) / sqrt(alpha)',
  'lerp(a, b, clamp01((frame - delay) / duration))',
  'softmax(q @ k.T / sqrt(d_k)) @ v   |   flow_matching(t)',
  'spring({ frame, fps, config: { damping: 16, stiffness: 150 } })',
];

function cubicPt(t: number, p0: [number, number], p1: [number, number], p2: [number, number], p3: [number, number]): [number, number] {
  const u = 1 - t;
  const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
  const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
  return [x, y];
}

/** 发光四芒小星星（每条调度连线精准贴合节点时爆闪点亮！） */
const SparkleStar: React.FC<{cx: number; cy: number; triggerFrame: number; color: string}> = ({
  cx,
  cy,
  triggerFrame,
  color,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dt = frame - triggerFrame;
  if (dt < 0) return null;
  const pop = spring({frame: dt, fps, config: {damping: 10, stiffness: 210}});
  const twinkle = 0.85 + Math.sin(dt * 0.25) * 0.15;
  const ringR = interpolate(dt, [0, 20], [4, 28], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ringOp = interpolate(dt, [0, 20], [0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = (0.35 + 0.85 * pop) * twinkle;
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {ringOp > 0.02 ? <circle r={ringR} fill="none" stroke={color} strokeWidth={2.4} opacity={ringOp} /> : null}
      <circle r={13 * s} fill={color} opacity={0.34 * twinkle} />
      <g transform={`scale(${s.toFixed(3)}) rotate(${(dt * 2).toFixed(1)})`}>
        <path
          d="M 0 -15 C 1.8 -4.5, 4.5 -1.8, 15 0 C 4.5 1.8, 1.8 4.5, 0 15 C -1.8 4.5, -4.5 1.8, -15 0 C -4.5 -1.8, -1.8 -4.5, 0 -15 Z"
          fill="#FEF9C3"
          stroke={color}
          strokeWidth={1.5}
        />
      </g>
    </g>
  );
};

/**
 * Cat04 · CLI 提示词打字机 + 100% 严丝合缝 pathLength=1 贝塞尔连线 + 真实曲率流光脉冲 + 发光小星星
 */
export const CatCommandDispatchFlow: React.FC<CatCommandDispatchFlowProps> = ({
  promptText = '> run --pipeline adaptive-vibe-motion --ratio 3:4',
  lanes = DEFAULT_LANES,
  resultTitle = '成片总装直出就绪',
  resultDetail = '对称满幅 · 逐帧确定性渲染完成',
  showFormulaBg = true,
  accent = '#38BDF8',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const laneList = lanes.length > 0 ? lanes.slice(0, 4) : DEFAULT_LANES;
  const typedCount = Math.floor(clampedLerp(frame, [2, 24], [0, promptText.length]));
  const visibleCmd = promptText.slice(0, typedCount);
  const cursorVisible = Math.floor(frame / 8) % 2 === 0;

  const boxWidth = 1000;
  const cardSlotW = Math.floor((boxWidth - (laneList.length - 1) * 20) / laneList.length);
  const resultIn = spring({frame: Math.max(0, frame - 42), fps, config: {damping: 15, stiffness: 150}});

  return (
    <CatFullStage background="radial-gradient(circle at 50% 34%, #152136 0%, #090D16 78%)">
      {showFormulaBg ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '80px 44px',
            opacity: 0.07,
            fontFamily: CAT_FONT_MONO,
            fontSize: 21,
            lineHeight: 2.3,
            color: '#E2E8F0',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          {Array.from({length: 12}).map((_, idx) => (
            <div key={idx}>{FORMULA_BG_LINES[idx % FORMULA_BG_LINES.length]}</div>
          ))}
        </div>
      ) : null}

      <div style={{position: 'absolute', left: 40, width: boxWidth, top: 148}}>
        {/* 顶部 CLI 命令打字输入框 */}
        <div
          style={{
            width: '100%',
            padding: '22px 28px',
            borderRadius: 20,
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            border: `2px solid ${accent}`,
            boxShadow: `0 18px 46px rgba(0, 0, 0, 0.48), 0 0 28px ${accent}2A`,
            boxSizing: 'border-box',
          }}
        >
          <div style={{display: 'flex', gap: 8, marginBottom: 12}}>
            <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444'}} />
            <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#FACC15'}} />
            <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#34D399'}} />
          </div>
          <div style={{fontFamily: CAT_FONT_MONO, fontSize: 27, fontWeight: 700, color: '#F8FAFC', minHeight: 40}}>
            {visibleCmd}
            <span style={{color: accent, opacity: cursorVisible ? 1 : 0}}>▌</span>
          </div>
        </div>

        {/* 上半分发 SVG：使用 pathLength={1} 100% 严丝合缝粘牢每一个节点 + 真实曲线流光 + 发光小星星！ */}
        <svg width={boxWidth} height={144} viewBox={`0 0 ${boxWidth} 144`} style={{display: 'block', overflow: 'visible'}}>
          {laneList.map((lane, idx) => {
            const cx = idx * (cardSlotW + 20) + cardSlotW / 2;
            const c = lane.color || accent;
            const t0 = 14 + idx * 6;
            const t1 = 28 + idx * 6;
            const prog = clampedLerp(frame, [t0, t1], [0, 1]);
            const p0: [number, number] = [boxWidth / 2, 0];
            const p1: [number, number] = [boxWidth / 2, 74];
            const p2: [number, number] = [cx, 70];
            const p3: [number, number] = [cx, 144];
            const d = `M ${p0[0]} ${p0[1]} C ${p1[0]} ${p1[1]}, ${p2[0]} ${p2[1]}, ${p3[0]} ${p3[1]}`;
            const [px, py] = cubicPt(prog, p0, p1, p2, p3);
            return (
              <g key={`top-${idx}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={c}
                  strokeWidth={4.2}
                  strokeOpacity={0.9}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - prog}
                />
                {prog > 0.04 && prog < 0.99 ? (
                  <circle cx={px} cy={py} r={7.5} fill="#FFFFFF" stroke={c} strokeWidth={2.5} />
                ) : null}
                <SparkleStar cx={cx} cy={142} triggerFrame={t1} color={c} />
              </g>
            );
          })}
        </svg>

        {/* 多路 Agent/工作流节点卡片行 */}
        <div style={{display: 'flex', gap: 20, width: boxWidth}}>
          {laneList.map((lane, idx) => {
            const nodeIn = spring({
              frame: Math.max(0, frame - (24 + idx * 6)),
              fps,
              config: {damping: 14, stiffness: 175},
            });
            const c = lane.color || accent;
            return (
              <div
                key={`node-${idx}`}
                style={{
                  width: cardSlotW,
                  padding: '22px 20px',
                  borderRadius: 18,
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: `2px solid ${c}`,
                  boxShadow: `0 16px 36px ${c}28`,
                  opacity: nodeIn,
                  transform: `translateY(${interpolate(nodeIn, [0, 1], [18, 0]).toFixed(1)}px) scale(${(0.92 + 0.08 * nodeIn).toFixed(3)})`,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{fontFamily: CAT_FONT_MONO, fontSize: 18, color: c, fontWeight: 800}}>
                  NODE 0{idx + 1}
                </div>
                <div style={{fontFamily: CAT_FONT_SANS, fontSize: 28, fontWeight: 900, color: '#F8FAFC', marginTop: 8}}>
                  {lane.name}
                </div>
                <div
                  style={{
                    marginTop: 14,
                    display: 'inline-block',
                    padding: '5px 14px',
                    borderRadius: 999,
                    backgroundColor: `${c}26`,
                    color: c,
                    fontSize: 19,
                    fontWeight: 800,
                  }}
                >
                  {lane.status}
                </div>
              </div>
            );
          })}
        </div>

        {/* 下半汇流 SVG：同样使用 pathLength={1} 100% 粘牢结果终卡 + 汇聚发光小星星 */}
        <svg width={boxWidth} height={116} viewBox={`0 0 ${boxWidth} 116`} style={{display: 'block', overflow: 'visible'}}>
          {laneList.map((lane, idx) => {
            const cx = idx * (cardSlotW + 20) + cardSlotW / 2;
            const c = lane.color || accent;
            const prog = clampedLerp(frame, [32 + idx * 3, 46 + idx * 3], [0, 1]);
            const d = `M ${cx} 0 C ${cx} 58, ${boxWidth / 2} 58, ${boxWidth / 2} 116`;
            return (
              <path
                key={`bot-${idx}`}
                d={d}
                fill="none"
                stroke={c}
                strokeWidth={3.8}
                strokeOpacity={0.85}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - prog}
              />
            );
          })}
          <SparkleStar cx={boxWidth / 2} cy={114} triggerFrame={50} color="#34D399" />
        </svg>

        {/* 底部结果终卡 */}
        <div
          style={{
            width: '100%',
            padding: '24px 32px',
            borderRadius: 22,
            background: 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(15,23,42,0.96))',
            border: '2px solid #34D399',
            boxShadow: '0 22px 50px rgba(16,185,129,0.24)',
            textAlign: 'center',
            opacity: resultIn,
            transform: `translateY(${interpolate(resultIn, [0, 1], [16, 0]).toFixed(1)}px) scale(${(0.95 + 0.05 * resultIn).toFixed(3)})`,
            boxSizing: 'border-box',
          }}
        >
          <div style={{fontFamily: CAT_FONT_SANS, fontSize: 36, fontWeight: 900, color: '#F8FAFC'}}>{resultTitle}</div>
          <div style={{fontFamily: CAT_FONT_SANS, fontSize: 22, fontWeight: 700, color: '#6EE7B7', marginTop: 8}}>
            {resultDetail}
          </div>
        </div>
      </div>
    </CatFullStage>
  );
};
