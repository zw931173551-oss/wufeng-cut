import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ChartWallTransition, type ChartWallOptions} from './ChartWall';
import {FULL_RETURN_DURATION, RETURN_DURATION, RETURN_START} from './motion.mjs';

const settings = {component: ChartWallTransition, width: 1920, height: 1080, fps: 30};
const editable: ChartWallOptions = {title: '找参照物', partNumber: '01', partTotal: '04', takeaway: '第一招 · 给数据找一个参考物', presenterSrc: null, showHeader: false, showCaptions: false};
function Root() {
  return <>
    <Composition id="Motion34" {...settings} defaultProps={editable} durationInFrames={FULL_RETURN_DURATION} />
    <Composition id="Motion34Return" {...settings} defaultProps={{...editable, startFrame: RETURN_START}} durationInFrames={RETURN_DURATION} />
  </>;
}
registerRoot(Root);
