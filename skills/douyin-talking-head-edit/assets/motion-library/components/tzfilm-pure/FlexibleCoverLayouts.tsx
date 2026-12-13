import React from 'react';
import {AbsoluteFill, Img, useVideoConfig} from 'remotion';

export type FlexibleCoverLayout =
  | 'center-hero'
  | 'asymmetric-split'
  | 'editorial-vertical'
  | 'bold-sticker'
  | 'minimal-depth';

export interface FlexibleCoverLayoutsProps {
  /** 可选起手版式参考（仅作启发，可随每期主题与画面重心自由改写或弃用） */
  layout?: FlexibleCoverLayout;
  /** 1~3 行自由封面文案，按行数与字符宽度自动计算字号和间距，严禁固定槽位 */
  lines?: string[];
  /** 需要重点强调的行索引（0 起，传 -1 表示不高亮任何单行） */
  accentLineIndex?: number;
  /** 可选顶部/角标短标签（留空则不渲染） */
  kicker?: string;
  /** 可选背景大字水印（留空则不渲染） */
  watermarkText?: string;
  /** 主强调色（随每期场景光影自由调整） */
  primaryColor?: string;
  /** 次强调色 / 高亮底色 */
  secondaryColor?: string;
  /** 可选无字实拍/生成底图（人物服饰、动作、手里道具与景别均每期独立定制） */
  bgSrc?: string;
  /** 可选自定义背景层插槽 */
  backgroundSlot?: React.ReactNode;
  /** 可选自定义前景层插槽 */
  foregroundSlot?: React.ReactNode;
}

const FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", -apple-system, BlinkMacSystemFont, sans-serif';
const FONT_MONO = '"SF Mono", "JetBrains Mono", Menlo, Monaco, Consolas, monospace';

const SAFE_SHADOW = '0 6px 24px rgba(0, 0, 0, 0.52), 0 2px 6px rgba(0, 0, 0, 0.42)';

/** 计算中英文混排视觉宽度，避免英文/数字短词过大或长句溢出安全区 */
function measureVisualWidth(text: string): number {
  let width = 0;
  for (const ch of text) {
    width += ch.charCodeAt(0) <= 0x00ff ? 0.56 : 1.0;
  }
  return width;
}

interface TypographySpec {
  cleanLines: string[];
  fontSize: number;
  lineGap: number;
  accentIdx: number;
}

function computeTypographySpec(
  rawLines: string[] | undefined,
  maxSafeWidth: number,
  accentLineIndex: number | undefined,
): TypographySpec {
  const normalized = (rawLines ?? ['主题直击', '实测拆解'])
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const cleanLines = normalized.length > 0 ? normalized : ['主题直击'];
  const count = cleanLines.length;
  const maxVisual = cleanLines.reduce((acc, line) => Math.max(acc, measureVisualWidth(line)), 1);

  const maxFontByCount = count === 1 ? 110 : count === 2 ? 90 : 72;
  const minFontByCount = count === 1 ? 56 : count === 2 ? 48 : 40;
  const fitted = Math.floor(maxSafeWidth / Math.max(maxVisual, 3.2));
  const fontSize = Math.max(minFontByCount, Math.min(maxFontByCount, fitted));
  const lineGap = count === 1 ? 0 : count === 2 ? 18 : 12;

  let accentIdx = -1;
  if (accentLineIndex === undefined) {
    accentIdx = count > 1 ? count - 1 : 0;
  } else if (accentLineIndex >= 0 && accentLineIndex < count) {
    accentIdx = accentLineIndex;
  }

  return {cleanLines, fontSize, lineGap, accentIdx};
}

function getBackdropGradient(layout: FlexibleCoverLayout): string {
  switch (layout) {
    case 'asymmetric-split':
      return 'linear-gradient(180deg, rgba(6,10,18,0.56) 0%, rgba(6,10,18,0) 36%, rgba(6,10,18,0) 62%, rgba(6,10,18,0.68) 100%)';
    case 'minimal-depth':
      return 'radial-gradient(circle at 50% 48%, rgba(6,10,18,0.06) 0%, rgba(6,10,18,0.54) 100%)';
    default:
      return 'linear-gradient(180deg, rgba(6,10,18,0.62) 0%, rgba(6,10,18,0.22) 52%, rgba(6,10,18,0) 100%)';
  }
}

interface KickerBadgeProps {
  kicker?: string;
  primaryColor: string;
  centered?: boolean;
}

const KickerBadge: React.FC<KickerBadgeProps> = ({kicker, primaryColor, centered = false}) => {
  if (!kicker || !kicker.trim()) {
    return null;
  }
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        alignSelf: centered ? 'center' : 'flex-start',
        padding: '8px 20px',
        borderRadius: 999,
        backgroundColor: 'rgba(10, 15, 28, 0.72)',
        border: `1.5px solid ${primaryColor}`,
        color: '#F8FAFC',
        fontFamily: FONT_MONO,
        fontSize: 24,
        fontWeight: 700,
        letterSpacing: '0.06em',
        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.35)',
      }}
    >
      {kicker.trim()}
    </div>
  );
};

interface DisplayLinesProps {
  spec: TypographySpec;
  primaryColor: string;
  secondaryColor: string;
  align?: 'left' | 'center';
  badgeAccent?: boolean;
  staggered?: boolean;
}

const DisplayLines: React.FC<DisplayLinesProps> = ({
  spec,
  primaryColor,
  secondaryColor,
  align = 'left',
  badgeAccent = false,
  staggered = false,
}) => {
  const {cleanLines, fontSize, lineGap, accentIdx} = spec;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        gap: lineGap,
      }}
    >
      {cleanLines.map((line, index) => {
        const isAccent = index === accentIdx;
        const staggerX = staggered ? (index % 2 === 1 ? 36 : 0) : 0;
        const rotateDeg = staggered ? (index % 2 === 0 ? -1.4 : 1.1) : 0;

        if (badgeAccent) {
          const pillBg = isAccent ? secondaryColor : 'rgba(12, 18, 32, 0.88)';
          const pillText = isAccent ? '#090D16' : '#F8FAFC';
          const pillBorder = isAccent ? 'none' : `2px solid ${primaryColor}`;
          return (
            <div
              key={`${index}-${line}`}
              style={{
                display: 'inline-block',
                transform: `translateX(${staggerX}px) rotate(${rotateDeg}deg)`,
                padding: `${Math.round(fontSize * 0.16)}px ${Math.round(fontSize * 0.36)}px`,
                borderRadius: 18,
                backgroundColor: pillBg,
                border: pillBorder,
                color: pillText,
                fontSize,
                lineHeight: 1.12,
                fontWeight: 900,
                letterSpacing: '-0.02em',
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.42)',
                maxWidth: 900,
                wordBreak: 'keep-all',
              }}
            >
              {line}
            </div>
          );
        }

        return (
          <div
            key={`${index}-${line}`}
            style={{
              textAlign: align,
              fontSize,
              lineHeight: 1.14,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: isAccent ? secondaryColor : '#F8FAFC',
              textShadow: SAFE_SHADOW,
              maxWidth: 940,
              wordBreak: 'keep-all',
            }}
          >
            {line}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Tz07 · 自适应零真人多版式封面排版（可选参考）
 * 仅提供 5 种自由起手排版结构，100% 零固定槽位与零绑定人像；每期人物服饰、动作、道具与文案行数完全自由。
 */
export const FlexibleCoverLayouts: React.FC<FlexibleCoverLayoutsProps> = ({
  layout = 'center-hero',
  lines,
  accentLineIndex,
  kicker,
  watermarkText,
  primaryColor = '#38BDF8',
  secondaryColor = '#FACC15',
  bgSrc,
  backgroundSlot = null,
  foregroundSlot = null,
}) => {
  const {width} = useVideoConfig();
  const s = width > 0 ? width / 1080 : 1;

  const safeWidth = layout === 'editorial-vertical' || layout === 'bold-sticker' ? 840 : 920;
  const spec = computeTypographySpec(lines, safeWidth, accentLineIndex);

  const splitTopCount = spec.cleanLines.length > 1 ? Math.ceil(spec.cleanLines.length / 2) : 1;
  const topLines = spec.cleanLines.slice(0, splitTopCount);
  const bottomLines = spec.cleanLines.slice(splitTopCount);

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 34%, #182235 0%, #090D16 78%)',
        fontFamily: FONT_SANS,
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
        {bgSrc ? (
          <Img
            src={bgSrc}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1080,
              height: 1440,
              objectFit: 'cover',
            }}
          />
        ) : null}
        {backgroundSlot}

        {/* 可选轻护字渐变（贴合各版式文字落点） */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: getBackdropGradient(layout),
            pointerEvents: 'none',
          }}
        />

        {/* 可选镂空/极简背景大字水印（留空即跳过） */}
        {watermarkText && watermarkText.trim() ? (
          <div
            style={{
              position: 'absolute',
              left: 40,
              right: 40,
              top: layout === 'minimal-depth' ? 230 : 300,
              textAlign: 'center',
              fontFamily: FONT_MONO,
              fontSize: Math.max(96, Math.min(180, Math.floor(960 / Math.max(measureVisualWidth(watermarkText.trim()), 4)))),
              fontWeight: 900,
              lineHeight: 0.96,
              letterSpacing: '0.04em',
              color: 'rgba(255, 255, 255, 0.14)',
              WebkitTextStroke: `2px ${primaryColor}44`,
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            {watermarkText.trim()}
          </div>
        ) : null}

        {/* 1. 居中海报主标题 */}
        {layout === 'center-hero' ? (
          <div
            style={{
              position: 'absolute',
              left: 60,
              width: 960,
              top: 130,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <KickerBadge kicker={kicker} primaryColor={primaryColor} centered />
            <DisplayLines
              spec={spec}
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
              align="center"
            />
          </div>
        ) : null}

        {/* 2. 上下对角/分屏对比（上下句动态切分，中区彻底留白给主体动作/道具） */}
        {layout === 'asymmetric-split' ? (
          <>
            <div
              style={{
                position: 'absolute',
                left: 56,
                right: 56,
                top: 120,
                maxWidth: 968,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <KickerBadge kicker={kicker} primaryColor={primaryColor} />
              <DisplayLines
                spec={{
                  ...spec,
                  cleanLines: topLines,
                  accentIdx: spec.accentIdx < topLines.length ? spec.accentIdx : -1,
                }}
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                badgeAccent
              />
            </div>

            {bottomLines.length > 0 ? (
              <div
                style={{
                  position: 'absolute',
                  left: 56,
                  right: 56,
                  bottom: 180,
                  maxWidth: 968,
                }}
              >
                <DisplayLines
                  spec={{
                    ...spec,
                    cleanLines: bottomLines,
                    accentIdx:
                      spec.accentIdx >= topLines.length ? spec.accentIdx - topLines.length : -1,
                  }}
                  primaryColor={primaryColor}
                  secondaryColor={secondaryColor}
                  badgeAccent
                />
              </div>
            ) : null}
          </>
        ) : null}

        {/* 3. 杂志竖横混排（竖向引题栏 + 横向自由主标） */}
        {layout === 'editorial-vertical' ? (
          <div
            style={{
              position: 'absolute',
              left: 56,
              top: 136,
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 24,
            }}
          >
            <div
              style={{
                writingMode: 'vertical-rl',
                padding: '16px 10px',
                borderRadius: 12,
                backgroundColor: primaryColor,
                color: '#080C14',
                fontFamily: FONT_MONO,
                fontSize: 26,
                fontWeight: 900,
                letterSpacing: '0.14em',
                boxShadow: '0 10px 24px rgba(0, 0, 0, 0.36)',
              }}
            >
              {kicker?.trim() || '实测拆解'}
            </div>
            <DisplayLines
              spec={spec}
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
            />
          </div>
        ) : null}

        {/* 4. 阶梯撞色贴片（微倾错位贴片，支持 1~3 行互不遮挡） */}
        {layout === 'bold-sticker' ? (
          <div
            style={{
              position: 'absolute',
              left: 56,
              top: 132,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <KickerBadge kicker={kicker} primaryColor={primaryColor} />
            <DisplayLines
              spec={spec}
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
              badgeAccent
              staggered
            />
          </div>
        ) : null}

        {/* 5. 极简景深构图（极克制顶部/左上角排版，把画面重心留给场景、穿搭、姿态与手捧道具） */}
        {layout === 'minimal-depth' ? (
          <div
            style={{
              position: 'absolute',
              left: 56,
              top: 132,
              maxWidth: 940,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <KickerBadge kicker={kicker} primaryColor={primaryColor} />
            <div
              style={{
                width: 72,
                height: 6,
                borderRadius: 999,
                backgroundColor: primaryColor,
              }}
            />
            <DisplayLines
              spec={spec}
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
            />
          </div>
        ) : null}

        {foregroundSlot}
      </div>
    </AbsoluteFill>
  );
};
