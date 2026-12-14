import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { ExplodedView, EXPLODED_VIEW_DURATION, shotSchema, shotDefaults } from './ExplodedView';

function Root() {
  const shared = { component: ExplodedView, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: EXPLODED_VIEW_DURATION };
  return <><Composition {...shared} id="Motion47" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion47Alpha" defaultProps={{ ...shotDefaults, transparent: true }} /></>;
}
registerRoot(Root);
