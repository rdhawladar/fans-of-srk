import React from 'react';
import { Composition } from 'remotion';
import { getAudioDurationInSeconds } from '@remotion/media-utils';
import { staticFile } from 'remotion';
import { StoryVideo, Props } from './Story';
import { FPS, INTRO_S, OUTRO_S, sceneSeconds, splitScenes } from './scenes';
import sample from '../../stories/s01-papa-journal.json';

const defaults: Props = { story: sample as unknown as Props['story'] };

async function meta({ props }: { props: Props }) {
  let narrationSec = props.narrationSec;
  if (props.audioSrc && !narrationSec) narrationSec = await getAudioDurationInSeconds(staticFile(props.audioSrc));
  const narr = narrationSec ?? sceneSeconds(splitScenes(props.story.script_bn), undefined, props.story.script_bn, props.timing).reduce((a, b) => a + b, 0);
  return { durationInFrames: Math.round((INTRO_S + narr + OUTRO_S) * FPS), props: { ...props, narrationSec } };
}

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={(p: Props) => <StoryVideo {...p} vertical />} width={1080} height={1920} fps={FPS} durationInFrames={900} defaultProps={defaults} calculateMetadata={meta} />
    <Composition id="Youtube" component={(p: Props) => <StoryVideo {...p} vertical={false} />} width={1920} height={1080} fps={FPS} durationInFrames={900} defaultProps={defaults} calculateMetadata={meta} />
  </>
);
