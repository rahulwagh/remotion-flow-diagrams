import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FlowDiagramScene } from '../components/FlowDiagramScene';
import { gslbNodes, gslbEdges } from '../data/gslbGeographicDistribution';

export const GslbGeographicDistribution: React.FC = () => {
  return (
    <AbsoluteFill>
      <FlowDiagramScene
        nodes={gslbNodes}
        edges={gslbEdges}
        title="GSLB — Global Server Load Balancing"
        theme="dark"
      />
    </AbsoluteFill>
  );
};
