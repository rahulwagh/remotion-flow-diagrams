import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FlowDiagramScene } from '../components/FlowDiagramScene';
import { nlbFailoverNodes, nlbFailoverEdges } from '../data/nlbFailoverFlow';

export const NlbFailoverFlow: React.FC = () => {
  return (
    <AbsoluteFill>
      <FlowDiagramScene
        nodes={nlbFailoverNodes}
        edges={nlbFailoverEdges}
        title="NLB — Health Check & Automatic Failover"
        theme="dark"
      />
    </AbsoluteFill>
  );
};
