import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { RadialRipplePhoneChips, RADIAL_RIPPLE_PHONE_CHIPS_DURATION, shotSchema, shotDefaults } from './RadialRipplePhoneChips';

function Root() {
  const shared = { component: RadialRipplePhoneChips, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: RADIAL_RIPPLE_PHONE_CHIPS_DURATION };
  return <>
    <Composition {...shared} id="Motion43" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion43Alpha" defaultProps={{...shotDefaults, transparent: true}} />
  </>;
}

registerRoot(Root);
