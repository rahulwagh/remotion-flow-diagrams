import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FlowDiagramScene } from '../components/FlowDiagramScene';
import { nlbSslNodes, nlbSslEdges } from '../data/nlbSslHandling';

export const NlbSslHandling: React.FC = () => {
  return (
    <AbsoluteFill>
      <FlowDiagramScene
        nodes={nlbSslNodes}
        edges={nlbSslEdges}
        title="NLB — SSL Termination vs Pass-Through"
        theme="dark"
      />
    </AbsoluteFill>
  );
};
