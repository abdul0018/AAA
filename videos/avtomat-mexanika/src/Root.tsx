import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
export const Root: React.FC = () => (
  <Composition id="AvtoReel" component={Reel} durationInFrames={Math.round(85.2 * 30)} fps={30} width={1080} height={1920} />
);
