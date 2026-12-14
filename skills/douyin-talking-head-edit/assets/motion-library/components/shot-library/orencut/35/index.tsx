import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { ChartCards, type ChartCardsProps } from './ChartCards';
import { DESIGN_FPS, DESIGN_FRAMES, DESIGN_H, DESIGN_W } from './motion';

const config = {component: ChartCards, fps: DESIGN_FPS, durationInFrames: DESIGN_FRAMES, width: DESIGN_W, height: DESIGN_H};
const grid: ChartCardsProps = {showGrid:true};
const alpha: ChartCardsProps = {showGrid:false};
function ChartCardsRoot() {
  return <>
    <Composition id="Motion35" {...config} defaultProps={grid} />
    <Composition id="Motion35Alpha" {...config} defaultProps={alpha} />
  </>;
}
registerRoot(ChartCardsRoot);
