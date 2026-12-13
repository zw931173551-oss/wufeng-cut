import React from 'react';
import {Composition} from 'remotion';
import {EpisodeMain} from './scenes/EpisodeMain';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="EpisodeMain"
      component={EpisodeMain}
      durationInFrames={330}
      fps={30}
      width={1080}
      height={1440}
    />
  </>
);
