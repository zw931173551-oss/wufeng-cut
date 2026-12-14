import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Fracture, FRACTURE_DURATION, shotSchema, shotDefaults } from './Fracture';

function Root() {
  const shared = { component: Fracture, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: FRACTURE_DURATION };
  return <>
    <Composition {...shared} id="Motion46" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion46Alpha" defaultProps={{ ...shotDefaults, transparent: true }} />
  </>;
}
registerRoot(Root);
