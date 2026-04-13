import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FlowDiagramScene } from '../components/FlowDiagramScene';
import { nlbLayer4Nodes, nlbLayer4Edges } from '../data/nlbLayer4Routing';

export const NlbLayer4Routing: React.FC = () => {
  return (
    <AbsoluteFill>
      <FlowDiagramScene
        nodes={nlbLayer4Nodes}
        edges={nlbLayer4Edges}
        title="NLB — Layer 4 Routing (IP + Port Only)"
        theme="dark"
      />
    </AbsoluteFill>
  );
};
