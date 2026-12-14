import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import manifest from './manifest.json';
import {MATERIALS, SOURCE_W, SOURCE_H, SOURCE_CAPTION, apertures, sourceCaptionAt} from './sourceFidelity.mjs';
import {CAPTIONS, DURATION, SOURCE_START_FRAME, captionAt} from './timeline.mjs';

export type MaterialId = 'wall' | 'atlas' | 'white' | 'motion' | 'white-return' | 'exit';
export type CaptionCue = {from:number;to:number;text:string};
export type MaterialEdit = {id:MaterialId; src?:string; x?:number; y?:number; zoom?:number; opacity?:number; visible?:boolean};
export type VisualReferenceProps = {
  sourceStart?:number;
  onlyMaterial?:MaterialId;
  materials?:MaterialEdit[];
  captionMode?:'original'|'editable'|'off';
  captions?:CaptionCue[];
  audioMode?:'original'|'off';
  transparent?:boolean;
};
export const visualReferenceDefaults: VisualReferenceProps = {sourceStart:SOURCE_START_FRAME,materials:[],captionMode:'original',captions:CAPTIONS,audioMode:'off',transparent:false};
const base='visual-reference-37';
const resolve = (s:string) => /^(?:https?:|data:|blob:|\/)/i.test(s) ? s : staticFile(s);

export const OriginalMaterial: React.FC<{id:MaterialId; sourceStart:number; edit?:MaterialEdit}> = ({id,sourceStart,edit}) => {
  const f=useCurrentFrame()+sourceStart;
  const material=MATERIALS.find(m=>m.id===id);
  const track=manifest.tracks.find(m=>m.id===id);
  if (!material || !track || edit?.visible===false) return null;
  const aperture=apertures(f).find(m=>m.id===id);
  if (!aperture) return null;
  return <Sequence name={material.label} from={material.from-sourceStart} durationInFrames={material.to-material.from} layout="none">
    <div data-original-material={id} style={{position:'absolute',inset:0,opacity:edit?.opacity??1,
      transform:`translate(${edit?.x??0}px,${edit?.y??0}px) scale(${edit?.zoom??1})`,
      clipPath:`inset(0px ${SOURCE_W-aperture.right}px 0px ${aperture.left}px)`}}>
      <OffthreadVideo muted src={resolve(edit?.src?.trim() || `${base}/${track.file}`)}
        style={{position:'absolute',left:track.x,top:track.y,width:track.width,height:track.height,objectFit:'fill'}}/>
    </div>
  </Sequence>;
};

const OriginalCaption: React.FC<{sourceStart:number}> = ({sourceStart}) => {
  const file=staticFile(`${base}/spoke-caption.mp4`);
  const {x,y,width,height}=SOURCE_CAPTION;
  const style:React.CSSProperties={position:'absolute',left:x,top:y,width,height};
  return CAPTIONS.map(({from,to}) => <Sequence key={from} name="原片字幕" from={from-sourceStart} durationInFrames={to-from} layout="none">
    <OffthreadVideo src={file} trimBefore={sourceCaptionAt(from)?.frame ?? 0} style={style} muted/>
  </Sequence>);
};

export const VisualReference: React.FC<VisualReferenceProps> = ({sourceStart=SOURCE_START_FRAME,onlyMaterial,materials=[],captionMode='original',captions=CAPTIONS,audioMode='off',transparent=false}) => {
  const f=useCurrentFrame()+sourceStart;
  const {width,height}=useVideoConfig();
  const scale=Math.min(width/SOURCE_W,height/SOURCE_H);
  const caption=captionMode==='editable' ? captionAt(f,captions) : undefined;
  return <AbsoluteFill data-motion-scene="37" style={{overflow:'hidden',background:transparent?'transparent':'#080b0d'}}>
    <div style={{position:'absolute',width:SOURCE_W,height:SOURCE_H,left:(width-SOURCE_W*scale)/2,top:(height-SOURCE_H*scale)/2,
      overflow:'hidden',transform:`scale(${scale})`,transformOrigin:'0 0'}}>
      {MATERIALS.filter(m=>!onlyMaterial||onlyMaterial===m.id).map(({id})=><OriginalMaterial key={id} id={id as MaterialId} sourceStart={sourceStart} edit={materials.find(m=>m.id===id)} />)}
      {!onlyMaterial && captionMode==='original' && <OriginalCaption sourceStart={sourceStart} />}
      {caption && <div aria-label={caption.text} style={{position:'absolute',left:0,right:0,bottom:20,textAlign:'center',
        fontFamily:'"PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif',fontSize:40,lineHeight:'50px',fontWeight:700,
        letterSpacing:.1,color:'#fff',WebkitTextStroke:'5.4px rgba(0,0,0,.82)',paintOrder:'stroke fill',textShadow:'0 2px 8px #000'}}>{caption.text}</div>}
      {!onlyMaterial&&audioMode==='original'&&<Sequence name="原片混音" from={SOURCE_START_FRAME-sourceStart} durationInFrames={DURATION} layout="none">
        <Audio src={staticFile(`${base}/${manifest.audio.file}`)}/>
      </Sequence>}
    </div>
  </AbsoluteFill>;
};
