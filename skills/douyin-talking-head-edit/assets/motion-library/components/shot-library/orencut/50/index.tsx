// Local adaptation: resolve helpers and sample textures offline.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {z} from '../../vendor/zod.mjs';
import {Dashboard} from './Dashboard';
import {ReferencePlates} from './ReferencePlates';
import {durationInFrames, fps, height, width} from './frame-data';

const spec = {width, height, fps, durationInFrames};
const presenterSchema = z.object({presenterSrc: z.string()}).passthrough();

function Root() {
  return <>
    <Composition id="Motion50" component={ReferencePlates} {...spec} defaultProps={{}} />
    <Composition id="Motion50Editable" component={Dashboard} {...spec} schema={presenterSchema} defaultProps={{presenterSrc: ''}} />
  </>;
}

registerRoot(Root);
