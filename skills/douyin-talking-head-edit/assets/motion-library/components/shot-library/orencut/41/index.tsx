import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { GrazeFaceTour, GRAZE_FACE_TOUR_DURATION, shotSchema, shotDefaults } from './GrazeFaceTour';

function Root() {
  const shared = { component: GrazeFaceTour, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: GRAZE_FACE_TOUR_DURATION };
  return <><Composition {...shared} id="Motion41" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion41Alpha" defaultProps={{...shotDefaults,transparent:true}} /></>;
}
registerRoot(Root);
