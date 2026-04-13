import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';
import { NodeData, EdgeData, NODE_WIDTH, NODE_HEIGHT } from '../data/flowData';
import { FlowNode } from './FlowNode';
import { FlowEdge } from './FlowEdge';

// TODO: adjust stagger timing to speed up or slow down the reveal
const NODE_STAGGER = 25; // frames between each successive node appearing
const EDGE_OFFSET  = 15; // frames after its source node for an edge to start

const THEME_BG    = { dark: '#0F172A',  light: '#F0F4F8' };
const THEME_TITLE = { dark: 'white',    light: '#1E293B' };

interface FlowDiagramSceneProps {
  nodes: NodeData[];
  edges: EdgeData[];
  title: string;
  theme: 'dark' | 'light';
}

export const FlowDiagramScene: React.FC<FlowDiagramSceneProps> = ({ nodes, edges, title, theme }) => {
  const frame = useCurrentFrame();
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        backgroundColor: THEME_BG[theme],
        position: 'relative',
        overflow: 'hidden',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {/* Title */}
      <div
        style={{
          position: 'absolute',
          top: 60,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: titleOpacity,
        }}
      >
        <span style={{ color: THEME_TITLE[theme], fontSize: 40, fontWeight: 800, letterSpacing: '-0.5px' }}>
          {title}
        </span>
      </div>

      {/* Edges rendered first so they appear behind nodes */}
      {edges.map((edge) => {
        const fromNode = nodeMap[edge.from];
        const toNode   = nodeMap[edge.to];
        const fromNodeIndex = nodes.findIndex((n) => n.id === edge.from);
        const delay = fromNodeIndex * NODE_STAGGER + EDGE_OFFSET;

        // Vertical edge: connect bottom→top or top→bottom between nodes
        // Horizontal edge: connect right-centre of source → left-centre of target
        let fromX: number, fromY: number, toX: number, toY: number;
        if (edge.vertical) {
          const goingDown = fromNode.y < toNode.y;
          fromX = fromNode.x;
          fromY = goingDown ? fromNode.y + NODE_HEIGHT / 2 : fromNode.y - NODE_HEIGHT / 2;
          toX   = toNode.x;
          toY   = goingDown ? toNode.y - NODE_HEIGHT / 2 : toNode.y + NODE_HEIGHT / 2;
        } else {
          fromX = fromNode.x + NODE_WIDTH  / 2;
          fromY = fromNode.y;
          toX   = toNode.x   - NODE_WIDTH  / 2;
          toY   = toNode.y;
        }

        return (
          <FlowEdge
            key={edge.id}
            id={edge.id}
            fromX={fromX}
            fromY={fromY}
            toX={toX}
            toY={toY}
            delay={delay}
            label={edge.label}
            theme={theme}
          />
        );
      })}

      {/* Nodes */}
      {nodes.map((node, i) => (
        <FlowNode
          key={node.id}
          label={node.label}
          icon={node.icon}
          color={node.color}
          x={node.x}
          y={node.y}
          delay={i * NODE_STAGGER}
          theme={theme}
        />
      ))}
    </div>
  );
};
