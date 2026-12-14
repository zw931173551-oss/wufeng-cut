import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { DeckDealFlyin, DECK_DEAL_FLYIN_DURATION, shotSchema, shotDefaults } from './DeckDealFlyin';

function Root() {
  const shared = { component: DeckDealFlyin, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: DECK_DEAL_FLYIN_DURATION };
  return <><Composition {...shared} id="Motion39" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion39Alpha" defaultProps={{...shotDefaults,transparent:true}} /></>;
}
registerRoot(Root);
