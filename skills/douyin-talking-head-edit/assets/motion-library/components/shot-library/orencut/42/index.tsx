import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { InkBleedReveal, INK_BLEED_REVEAL_DURATION, shotSchema, shotDefaults } from './InkBleedReveal';

function Root() {
  const shared = { component: InkBleedReveal, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: INK_BLEED_REVEAL_DURATION };
  return <><Composition {...shared} id="Motion42" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion42Alpha" defaultProps={{...shotDefaults,transparent:true}} /></>;
}
registerRoot(Root);
