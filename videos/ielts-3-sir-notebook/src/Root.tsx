import React from 'react';
import {Composition} from 'remotion';
import {NotebookReel, type NotebookProps} from './NotebookReel';
const ph: NotebookProps = {words: [], end: 2};
export const RemotionRoot: React.FC = () => (
  <Composition id="NotebookReel" component={NotebookReel} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={ph}
    calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as unknown as NotebookProps).end * 30)})} />
);
