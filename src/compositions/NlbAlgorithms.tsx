import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FlowDiagramScene } from '../components/FlowDiagramScene';
import { nlbAlgorithmNodes, nlbAlgorithmEdges } from '../data/nlbAlgorithms';

export const NlbAlgorithms: React.FC = () => {
  return (
    <AbsoluteFill>
      <FlowDiagramScene
        nodes={nlbAlgorithmNodes}
        edges={nlbAlgorithmEdges}
        title="NLB — Load Balancing Algorithms"
        theme="dark"
      />
    </AbsoluteFill>
  );
};
