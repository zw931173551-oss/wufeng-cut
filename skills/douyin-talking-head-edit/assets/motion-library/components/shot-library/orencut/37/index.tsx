import React from 'react';
import {Composition, Folder, registerRoot} from 'remotion';
import {VisualReference, visualReferenceDefaults, type MaterialId} from './VisualReference';
import {MATERIALS, SOURCE_W, SOURCE_H} from './sourceFidelity.mjs';
import {DURATION, FPS} from './timeline.mjs';
const shared = {component:VisualReference,fps:FPS,width:SOURCE_W,height:SOURCE_H};
const Root: React.FC = () => <>
  <Composition id="Motion37" {...shared} durationInFrames={DURATION} defaultProps={visualReferenceDefaults}/>
  <Composition id="Motion37Alpha" {...shared} durationInFrames={DURATION} defaultProps={{...visualReferenceDefaults,transparent:true,captionMode:'off',onlyMaterial:'exit'}}/>
  <Folder name="Original-Materials">
    {MATERIALS.map(({id,from,to},i)=><Composition key={id} id={`Original-${i+2}-${id}`} {...shared} durationInFrames={to-from}
      defaultProps={{...visualReferenceDefaults,captionMode:'off',onlyMaterial:id as MaterialId,sourceStart:from}}/>)}
  </Folder>
</>;
registerRoot(Root);
