import React from 'react';
import {Composition} from 'remotion';
import {InstaReel, type InstaProps} from './InstaReel';
const ph: InstaProps = {words: [], handle: '@autopodveska.uz', end: 2};
export const RemotionRoot: React.FC = () => (
  <Composition id="InstaReel" component={InstaReel} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={ph}
    calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as unknown as InstaProps).end * 30)})} />
);
