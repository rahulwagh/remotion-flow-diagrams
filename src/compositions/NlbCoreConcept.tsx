import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FlowDiagramScene } from '../components/FlowDiagramScene';
import { nlbCoreNodes, nlbCoreEdges } from '../data/nlbCoreConcept';

export const NlbCoreConcept: React.FC = () => {
  return (
    <AbsoluteFill>
      <FlowDiagramScene
        nodes={nlbCoreNodes}
        edges={nlbCoreEdges}
        title="NLB Core Concept — Traffic Distribution"
        theme="dark"
      />
    </AbsoluteFill>
  );
};
