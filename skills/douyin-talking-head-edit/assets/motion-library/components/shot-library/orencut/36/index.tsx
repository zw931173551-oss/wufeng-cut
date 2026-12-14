import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { ChartSuite, WIDTH, HEIGHT, FPS, FRAMES, CHART_FRAMES, type ChartSuiteProps } from './ChartSuite';
const config={component:ChartSuite,width:WIDTH,height:HEIGHT,fps:FPS};
const alpha:ChartSuiteProps={showGrid:false,showRail:false,showChapterBar:false};
export function ChartSuiteRoot(){
  return <>
    <Composition id="Motion36" {...config} durationInFrames={FRAMES} />
    <Composition id="Motion36Alpha" {...config} defaultProps={alpha} durationInFrames={FRAMES} />
    <Composition id="Motion36Spark" {...config} defaultProps={{...alpha,only:'spark'}} durationInFrames={CHART_FRAMES.spark}/>
    <Composition id="Motion36Bullet" {...config} defaultProps={{...alpha,only:'bullet'}} durationInFrames={CHART_FRAMES.bullet}/>
    <Composition id="Motion36Dumbbell" {...config} defaultProps={{...alpha,only:'dumbbell'}} durationInFrames={CHART_FRAMES.dumbbell}/>
  </>;
}
registerRoot(ChartSuiteRoot);
