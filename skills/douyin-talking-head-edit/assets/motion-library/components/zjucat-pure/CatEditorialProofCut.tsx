import React from 'react';
import {Img, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAT_FONT_MONO, CAT_FONT_SANS, CatFullStage, clampedLerp} from './stageHelpers';

export interface ProofCompareSide {
  tag: string;
  title: string;
  detail: string;
  src?: string;
}

export interface CatEditorialProofCutProps {
  /** 三大招牌实证形态：长文荧光标注 / 极简推文+中文译注 / 双卡路线对比 */
  variant?: 'doc-highlight' | 'social-proof' | 'dual-compare';
  /** 外场视觉皮肤：暖网格纸面 / 深红危机渐变 / 暗夜压暗 */
  themeSkin?: 'warm-grid-paper' | 'crimson-tension' | 'night-city-dim';
  /** doc-highlight：上方普通引言段落 */
  docBefore?: string;
  /** doc-highlight：中间荧光笔划亮核心句 */
  docHighlight?: string;
  /** doc-highlight：下方普通后续文本 */
  docAfter?: string;
  /** doc-highlight：高亮颜色（亮黄或珊瑚粉） */
  highlightColor?: string;
  /** doc-highlight：是否用红框圈出而非单纯荧光条 */
  redBoxOutline?: boolean;
  /** doc-highlight：是否在后半段自动推近焦段（模拟全景→贴脸） */
  zoomFocus?: boolean;
  /** social-proof：发帖人名称/头衔（仅用字母几何徽标，0 外人照片） */
  authorName?: string;
  authorHandle?: string;
  postBody?: string;
  /** social-proof：英文句重点下划线片段 */
  postFocusQuote?: string;
  /** social-proof：中下部弹出的深褐红中文译注浮条 */
  zhNoteBanner?: string;
  /** dual-compare：左右对比双卡 */
  leftCard?: ProofCompareSide;
  rightCard?: ProofCompareSide;
}

const SKIN_BG: Record<NonNullable<CatEditorialProofCutProps['themeSkin']>, string> = {
  'warm-grid-paper': 'radial-gradient(circle at 50% 45%, #FBF9F4 0%, #EAE4D7 84%)',
  'crimson-tension': 'linear-gradient(180deg, #4B0B0E 0%, #170507 48%, #090305 100%)',
  'night-city-dim': 'radial-gradient(circle at 50% 35%, #1E293B 0%, #090D16 78%)',
};

/**
 * Cat06 · 编辑部实证原文高亮与双卡对比切镜（100% 零真人 + 1080×1440 全画幅对称）
 * 还原《没有硝烟的战争》7/10 核心切镜底座：微网格原文荧光划重点、社媒贴文+深褐红中文译注压条、错落双图对比胶囊。
 */
export const CatEditorialProofCut: React.FC<CatEditorialProofCutProps> = ({
  variant = 'doc-highlight',
  themeSkin = 'crimson-tension',
  docBefore = '条款原文说明中明确规定，任何跨模型竞品调用都会触发风控策略调整：',
  docHighlight = '禁止使用公开接口输出直接训练竞争模型，并立即收紧高频 API 配额。',
  docAfter = '相关策略更新将于本周期面向所有商业开发账号生效。',
  highlightColor = '#FACC15',
  redBoxOutline = false,
  zoomFocus = true,
  authorName = '行业公开实证',
  authorHandle = '@verified_benchmark',
  postBody = '复核完整日志后确认：真正拉开差距的是可复用工程基建，而不是单次抽卡提示词。',
  postFocusQuote = '可复用工程基建与实证闭环决定长期上限',
  zhNoteBanner = '中文核心译注：不拼一次性抽卡，全拼工程化模板沉淀',
  leftCard = {tag: '传统做法', title: '单次手搓提示词', detail: '样式固定、每次从零拼画面'},
  rightCard = {tag: '新工作流', title: '总库跨博主组装', detail: '真源码传参 + 全宽对称直出'},
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cardEnter = spring({frame: Math.max(0, frame - 2), fps, config: {damping: 18, stiffness: 160}});
  const rx = interpolate(cardEnter, [0, 1], [4, 0]);
  const ry = interpolate(cardEnter, [0, 1], [-4, 0]);
  const baseScale = interpolate(cardEnter, [0, 1], [0.94, 1.0]);
  const pushZoom = zoomFocus ? clampedLerp(frame, [24, 54], [1.0, 1.14]) : 1.0;

  const sweepPct = (clampedLerp(frame, [10, 22], [0, 1]) * 100).toFixed(1);
  const noteIn = spring({frame: Math.max(0, frame - 18), fps, config: {damping: 14, stiffness: 180}});

  const initialBadge = (authorName.trim()[0] || 'A').toUpperCase();

  return (
    <CatFullStage background={SKIN_BG[themeSkin]}>
      {/* 微网格背景纹理 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: themeSkin === 'warm-grid-paper' ? 0.35 : 0.12,
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.22) 1px, transparent 1px)',
          backgroundSize: '38px 38px',
          pointerEvents: 'none',
        }}
      />

      {/* 顶部压暗渐变 + 四周暗角 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            themeSkin === 'crimson-tension'
              ? 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 40%, rgba(12,2,4,0.75) 100%)'
              : 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.38) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* 核心主容器：横向 100% 对称居中（x=540），垂直严格锁在 y=140..1000 避开底字幕 */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 165,
          height: 820,
          perspective: 1200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {variant === 'doc-highlight' ? (
          <div
            style={{
              width: 940,
              padding: '54px 52px',
              borderRadius: 24,
              backgroundColor: '#FAF9F5',
              color: '#111827',
              boxShadow: '0 28px 66px rgba(0, 0, 0, 0.48)',
              transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${(baseScale * pushZoom).toFixed(4)})`,
              boxSizing: 'border-box',
              fontSize: 33,
              lineHeight: 1.62,
            }}
          >
            <div style={{fontFamily: CAT_FONT_MONO, fontSize: 19, color: '#2563EB', marginBottom: 18}}>
              POLICY DOCUMENT // VERIFIED EXCERPT
            </div>
            <p style={{margin: 0, color: '#374151'}}>{docBefore}</p>
            <div
              style={{
                position: 'relative',
                margin: '18px 0',
                padding: redBoxOutline ? '10px 14px' : '6px 10px',
                borderRadius: 8,
                border: redBoxOutline ? '3px solid #E53935' : 'none',
              }}
            >
              {!redBoxOutline ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${sweepPct}%`,
                    backgroundColor: highlightColor,
                    opacity: 0.78,
                    borderRadius: 6,
                  }}
                />
              ) : null}
              <span style={{position: 'relative', fontWeight: 900, color: '#090D16'}}>{docHighlight}</span>
            </div>
            <p style={{margin: 0, color: '#4B5563', textDecoration: 'underline', textDecorationColor: '#2563EB'}}>
              {docAfter}
            </p>
          </div>
        ) : null}

        {variant === 'social-proof' ? (
          <div
            style={{
              position: 'relative',
              width: 940,
              padding: '44px 46px 76px',
              borderRadius: 24,
              backgroundColor: '#F8F9FA',
              color: '#0F172A',
              boxShadow: '0 28px 64px rgba(0, 0, 0, 0.48)',
              transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${baseScale.toFixed(4)})`,
              boxSizing: 'border-box',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 24}}>
              {/* 几何首字母徽标：严禁任何真实外人头像 */}
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 16,
                  backgroundColor: '#1E293B',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: CAT_FONT_MONO,
                  fontSize: 32,
                  fontWeight: 900,
                }}
              >
                {initialBadge}
              </div>
              <div>
                <div style={{fontSize: 32, fontWeight: 900}}>{authorName}</div>
                <div style={{fontFamily: CAT_FONT_MONO, fontSize: 21, color: '#64748B'}}>{authorHandle}</div>
              </div>
            </div>

            <div style={{fontSize: 33, lineHeight: 1.56, color: '#1E293B'}}>{postBody}</div>

            <div
              style={{
                marginTop: 20,
                padding: '10px 14px',
                borderRadius: 10,
                backgroundColor: 'rgba(239, 68, 68, 0.14)',
                borderBottom: '3.5px solid #EF4444',
                fontSize: 31,
                fontWeight: 800,
                color: '#7F1D1D',
              }}
            >
              {postFocusQuote}
            </div>

            {/* 中下部弹簧弹出深褐红中文译注压条 */}
            <div
              style={{
                position: 'absolute',
                left: 32,
                right: 32,
                bottom: -26,
                padding: '16px 26px',
                borderRadius: 14,
                backgroundColor: '#4A1C1A',
                color: '#FFFFFF',
                fontFamily: CAT_FONT_SANS,
                fontSize: 28,
                fontWeight: 900,
                boxShadow: '0 16px 36px rgba(0, 0, 0, 0.45)',
                opacity: noteIn,
                transform: `translateY(${interpolate(noteIn, [0, 1], [24, 0]).toFixed(1)}px) scale(${interpolate(noteIn, [0, 1], [0.94, 1]).toFixed(3)})`,
                textAlign: 'center',
              }}
            >
              {zhNoteBanner}
            </div>
          </div>
        ) : null}

        {variant === 'dual-compare' ? (
          <div style={{position: 'relative', width: 960, height: 740}}>
            {[
              {card: leftCard, left: 0, top: 20, delay: 4, tagBg: '#475569'},
              {card: rightCard, left: 480, top: 150, delay: 14, tagBg: '#D84315'},
            ].map(({card, left, top, delay, tagBg}, idx) => {
              const p = spring({frame: Math.max(0, frame - delay), fps, config: {damping: 15, stiffness: 165}});
              return (
                <div
                  key={idx}
                  style={{
                    position: 'absolute',
                    left,
                    top,
                    width: 460,
                    minHeight: 450,
                    padding: '28px',
                    borderRadius: 24,
                    backgroundColor: 'rgba(15, 23, 42, 0.94)',
                    border: idx === 1 ? '2.5px solid #FB923C' : '2px solid rgba(255,255,255,0.16)',
                    boxShadow: '0 24px 52px rgba(0, 0, 0, 0.52)',
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [32, 0]).toFixed(1)}px)`,
                    boxSizing: 'border-box',
                  }}
                >
                  <div
                    style={{
                      display: 'inline-block',
                      padding: '6px 18px',
                      borderRadius: 999,
                      backgroundColor: tagBg,
                      color: '#FFFFFF',
                      fontSize: 22,
                      fontWeight: 900,
                      marginBottom: 18,
                    }}
                  >
                    {card.tag}
                  </div>
                  {card.src ? (
                    <Img
                      src={card.src}
                      style={{width: '100%', height: 220, objectFit: 'cover', borderRadius: 14, marginBottom: 16}}
                    />
                  ) : null}
                  <div style={{fontSize: 36, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.24}}>{card.title}</div>
                  <div style={{fontSize: 24, color: '#CBD5E1', marginTop: 14, lineHeight: 1.5}}>{card.detail}</div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </CatFullStage>
  );
};
