import { NodeData, EdgeData } from './flowData';

// Two clients on the left feed into one NLB in the center,
// which distributes across three servers on the right.
// This is the "traffic cop" pattern — the core NLB concept.

export const nlbCoreNodes: NodeData[] = [
  { id: 'client-1',  label: 'Client 1',               icon: '💻', color: '#6B7280', x: 180,  y: 300 },
  { id: 'client-2',  label: 'Client 2',               icon: '💻', color: '#6B7280', x: 180,  y: 780 },
  { id: 'nlb',       label: 'Network Load Balancer',  icon: '⚖️', color: '#8B5CF6', x: 760,  y: 540 },
  { id: 'server-1',  label: 'Server 1',               icon: '🖥️', color: '#3B82F6', x: 1400, y: 260 },
  { id: 'server-2',  label: 'Server 2',               icon: '🖥️', color: '#3B82F6', x: 1400, y: 540 },
  { id: 'server-3',  label: 'Server 3',               icon: '🖥️', color: '#3B82F6', x: 1400, y: 820 },
];

export const nlbCoreEdges: EdgeData[] = [
  { id: 'e1', from: 'client-1', to: 'nlb',      label: 'requests'    },
  { id: 'e2', from: 'client-2', to: 'nlb',      label: 'requests'    },
  { id: 'e3', from: 'nlb',      to: 'server-1', label: 'distribute'  },
  { id: 'e4', from: 'nlb',      to: 'server-2', label: 'distribute'  },
  { id: 'e5', from: 'nlb',      to: 'server-3', label: 'distribute'  },
];
