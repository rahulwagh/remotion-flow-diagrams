import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FlowDiagramScene } from '../components/FlowDiagramScene';
import { gcpNodes, gcpEdges } from '../data/gcpNetworkLoadBalancer';

export const GcpNetworkLoadBalancer: React.FC = () => {
  return (
    <AbsoluteFill>
      <FlowDiagramScene
        nodes={gcpNodes}
        edges={gcpEdges}
        title="Google Cloud — Network Load Balancer"
        theme="light"
      />
    </AbsoluteFill>
  );
};
