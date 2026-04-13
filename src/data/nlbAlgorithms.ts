import { NodeData, EdgeData } from './flowData';

// Load balancing algorithms — how NLB picks the target server.
//
//  Round Robin   → requests cycle 1→2→3→1→2→3…
//  Least Conn.   → next request goes to server with fewest open connections
//  IP Hash       → client IP always maps to the same server (session affinity)
//
//  All three algorithms sit inside the NLB decision box.

export const nlbAlgorithmNodes: NodeData[] = [
  { id: 'client',       label: 'Client',           icon: '💻', color: '#6B7280', x: 160,  y: 540 },
  { id: 'nlb',          label: 'NLB Algorithm',    icon: '⚖️', color: '#8B5CF6', x: 680,  y: 540 },
  { id: 'round-robin',  label: 'Round Robin',      icon: '🔄', color: '#3B82F6', x: 1200, y: 260 },
  { id: 'least-conn',   label: 'Least Connection', icon: '📉', color: '#10B981', x: 1200, y: 540 },
  { id: 'ip-hash',      label: 'IP Hash',          icon: '#️⃣', color: '#F59E0B', x: 1200, y: 820 },
  { id: 'server',       label: 'Target Server',    icon: '🖥️', color: '#6B7280', x: 1720, y: 540 },
];

export const nlbAlgorithmEdges: EdgeData[] = [
  { id: 'e1', from: 'client',      to: 'nlb',         label: 'new request'       },
  { id: 'e2', from: 'nlb',         to: 'round-robin', label: '1→2→3→1…'          },
  { id: 'e3', from: 'nlb',         to: 'least-conn',  label: 'fewest conns'      },
  { id: 'e4', from: 'nlb',         to: 'ip-hash',     label: 'client IP % n'     },
  { id: 'e5', from: 'round-robin', to: 'server',      label: 'chosen server'     },
  { id: 'e6', from: 'least-conn',  to: 'server',      label: 'chosen server'     },
  { id: 'e7', from: 'ip-hash',     to: 'server',      label: 'chosen server'     },
];
