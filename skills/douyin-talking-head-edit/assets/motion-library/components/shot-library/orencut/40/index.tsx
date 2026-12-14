import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { MultiplaneReal, MULTIPLANE_DUR, shotSchema, shotDefaults } from './MultiplaneReal';

function Root() {
  const shared = { component: MultiplaneReal, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: MULTIPLANE_DUR };
  return <><Composition {...shared} id="Motion40" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion40Alpha" defaultProps={{...shotDefaults,transparent:true}} /></>;
}
registerRoot(Root);
