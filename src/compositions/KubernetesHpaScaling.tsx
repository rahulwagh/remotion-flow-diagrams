import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FlowDiagramScene } from '../components/FlowDiagramScene';
import { nodes, edges } from '../data/flowData';

export const KubernetesHpaScaling: React.FC = () => {
  return (
    <AbsoluteFill>
      <FlowDiagramScene
        nodes={nodes}
        edges={edges}
        title="Kubernetes HPA — Pod Scaling Flow"
        theme="dark"
      />
    </AbsoluteFill>
  );
};
