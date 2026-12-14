import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {plates, plateOrder, plateSrc, type Layer} from './frame-data';

export type PlateProps = {layers?: readonly Layer[]};

/** Source-positioned graphics and captions; all plates carry the same sanitized AI portrait composite. */
export function ReferencePlates({layers = plateOrder}: PlateProps) {
  const frame = useCurrentFrame();
  const current = plates[frame];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {plateOrder.filter(layer => layers.includes(layer)).map(layer => {
        const asset = current?.[layer];
        if (!asset) return null;
        const [left, top, width, height, file] = asset;
        return <Img key={layer} src={plateSrc(file)} data-layer={layer}
          style={{position: 'absolute', left, top, width, height, display: 'block'}} />;
      })}
    </AbsoluteFill>
  );
}
