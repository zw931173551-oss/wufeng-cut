import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { RowEmbed, ROW_EMBED_DURATION, shotSchema, shotDefaults } from './RowEmbed';

function Root() {
  const shared = { component: RowEmbed, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: ROW_EMBED_DURATION };
  return <>
    <Composition {...shared} id="Motion44" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion44Alpha" defaultProps={{...shotDefaults, transparent: true}} />
  </>;
}

registerRoot(Root);
