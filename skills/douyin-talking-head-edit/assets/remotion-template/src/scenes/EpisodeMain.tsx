import React from 'react';
import {AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ChapterProgressBar} from '../components/ChapterProgressBar';
import {CleanCaptions} from '../components/CleanCaptions';
import {TzDarkWatermarkSpace, TzSpatialSandwichWord} from '../components/TzSpatialStage';
import {TzDepthHeroWord} from '../lib/tzfilm-pure/TzDepthHeroWord';
import {WmThreeMagneticCollect} from '../lib/whitemodels/WmThreeMagneticCollect';
import {CatFisheyeFocusZoom} from '../lib/zjucat-pure/CatFisheyeFocusZoom';

const CHAPTERS = [
  {id: 'ch0', name: '开篇', startFrame: 6, endFrame: 120},
  {id: 'ch1', name: '核心拆解', startFrame: 120, endFrame: 240},
  {id: 'ch2', name: '结尾', startFrame: 240, endFrame: 330},
];

const CAPTIONS = [
  {startFrame: 8, endFrame: 90, text: '先听原片，再定封面和标题'},
  {startFrame: 122, endFrame: 210, text: '让观众看清每一步操作'},
  {startFrame: 242, endFrame: 315, text: '试剪确认后再剪全片'},
];

export const EpisodeMain: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const leftIn = spring({frame: Math.max(0, frame - 12), fps, config: {damping: 14, stiffness: 150}});
  const rightIn = spring({frame: Math.max(0, frame - 18), fps, config: {damping: 14, stiffness: 150}});

  return (
    <AbsoluteFill style={{backgroundColor: '#070a12', overflow: 'hidden'}}>
      <TzDarkWatermarkSpace frame={frame} />
      {frame < 120 ? (
        <Sequence from={6} durationInFrames={114}>
          <TzDepthHeroWord heroWord="无锋口播" subLine="205 个动效组件 · 21 项剪辑检查" badge="V5.0" />
          <TzSpatialSandwichWord frame={frame} leftChars={['真', '3D']} rightChars={['融', '景']} leftIn={leftIn} rightIn={rightIn} fadeOut={1} />
        </Sequence>
      ) : null}
      {frame >= 120 && frame < 240 ? (
        <Sequence from={120} durationInFrames={120}>
          <WmThreeMagneticCollect
            tag="01 · CORE PIPELINE"
            tone="dark"
            showWatermark={false}
            steps={[
              {code: '01', title: '柱子哥空间融景', sub: '实景夹层与两拍垂向补偿抽离'},
              {code: '02', title: 'x=540 全宽对称', sub: '章节条与卡片居中铺满'},
              {code: '03', title: '半音阶触感混音', sub: '0 / +2 / +4 无损升调'},
            ]}
          />
        </Sequence>
      ) : null}
      {frame >= 240 ? (
        <Sequence from={240} durationInFrames={90} style={{top: 90}}>
          <CatFisheyeFocusZoom zoomScale={1.06} title="3D 聚焦演示" subtitle="曲面视窗 · 荧光锁焦" callout="导出后检查画面和声音" theme="dark" />
        </Sequence>
      ) : null}
      <ChapterProgressBar frame={frame} totalFrames={330} chapters={CHAPTERS} />
      <CleanCaptions frame={frame} captions={CAPTIONS} />
    </AbsoluteFill>
  );
};
