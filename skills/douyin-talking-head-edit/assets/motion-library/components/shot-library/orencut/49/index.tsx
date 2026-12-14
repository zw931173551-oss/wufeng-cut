import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {BlindsSlice, BLINDS_SLICE_DURATION, shotSchema, shotDefaults} from './BlindsSlice';
function Root() {
  const common={component:BlindsSlice, schema:shotSchema, fps:30, width:1920, height:1080, durationInFrames:BLINDS_SLICE_DURATION};
  return <><Composition {...common} id="Motion49" defaultProps={shotDefaults}/><Composition {...common} id="Motion49Alpha" defaultProps={{...shotDefaults, transparent:true}}/></>;
}
registerRoot(Root);
