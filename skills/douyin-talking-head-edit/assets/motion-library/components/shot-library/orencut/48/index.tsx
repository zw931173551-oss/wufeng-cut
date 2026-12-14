import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { SpotlightHeroCard, SPOTLIGHT_HERO_CARD_DURATION, shotSchema, shotDefaults } from './SpotlightHeroCard';

function Root() {
  const shared = { component: SpotlightHeroCard, schema: shotSchema, width: 1920, height: 1080, fps: 30, durationInFrames: SPOTLIGHT_HERO_CARD_DURATION };
  return <><Composition {...shared} id="Motion48" defaultProps={shotDefaults} />
    <Composition {...shared} id="Motion48Alpha" defaultProps={{ ...shotDefaults, transparent: true }} /></>;
}
registerRoot(Root);
