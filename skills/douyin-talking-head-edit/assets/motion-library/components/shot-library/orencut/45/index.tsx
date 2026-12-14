import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { GlassPillDictationTyping, GLASS_PILL_DICTATION_TYPING_DURATION, shotSchema, shotDefaults } from './GlassPillDictationTyping';

function Root() {
  const shared = { component: GlassPillDictationTyping, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: GLASS_PILL_DICTATION_TYPING_DURATION };
  return <>
    <Composition {...shared} id="Motion45" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion45Alpha" defaultProps={{ ...shotDefaults, transparent: true }} />
  </>;
}
registerRoot(Root);
