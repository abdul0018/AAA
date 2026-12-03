import React from 'react';
import {Composition} from 'remotion';
import {IeltsReel, type IeltsProps} from './IeltsReel';
const ph: IeltsProps = {words: [], end: 2};
export const RemotionRoot: React.FC = () => (
  <Composition id="IeltsReel" component={IeltsReel} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={ph}
    calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as unknown as IeltsProps).end * 30)})} />
);
