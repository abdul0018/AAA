import React from 'react';
import {Composition} from 'remotion';
import {BasharReel, type BasharProps} from './BasharReel';
const ph: BasharProps = {words: [], scenes: [{from: 0, to: 2, img: 'img/demo_0.jpg'}], handle: '@yourhandle', site: 'yoursite.uz', end: 2};
export const RemotionRoot: React.FC = () => (
  <Composition id="BasharReel" component={BasharReel} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={ph}
    calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as unknown as BasharProps).end * 30)})} />
);
