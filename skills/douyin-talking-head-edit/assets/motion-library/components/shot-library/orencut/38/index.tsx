import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Carousel3D, CAROUSEL_3D_DURATION, shotSchema, shotDefaults } from './Carousel3D';

function Root() {
  const shared = { component: Carousel3D, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: CAROUSEL_3D_DURATION };
  return <><Composition {...shared} id="Motion38" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion38Alpha" defaultProps={{...shotDefaults,transparent:true}} /></>;
}
registerRoot(Root);
