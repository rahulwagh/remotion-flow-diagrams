import { NodeData, EdgeData } from './flowData';

// OSI Layer 4 routing — what the NLB sees vs what it ignores.
//
//  [Client] ──► [NLB]  reads:  IP + Port  (Layer 4 / Transport)
//                │     ignores: HTTP headers, cookies, URL path
//                │
//          ┌─────┴──────┐
//          ▼            ▼
//    [Server A]    [Server B]
//
// NLB forwards raw TCP/UDP packets — it never opens the payload.

export const nlbLayer4Nodes: NodeData[] = [
  { id: 'client',    label: 'Client',          icon: '💻', color: '#6B7280', x: 160,  y: 540 },
  { id: 'nlb',       label: 'NLB\n(Layer 4)',   icon: '⚖️', color: '#8B5CF6', x: 640,  y: 540 },
  { id: 'ip-port',   label: 'IP + Port',        icon: '🔢', color: '#10B981', x: 1120, y: 280 },
  { id: 'payload',   label: 'HTTP / Cookies\n(ignored)', icon: '🚫', color: '#EF4444', x: 1120, y: 540 },
  { id: 'server-a',  label: 'Server A',         icon: '🖥️', color: '#3B82F6', x: 1640, y: 380 },
  { id: 'server-b',  label: 'Server B',         icon: '🖥️', color: '#3B82F6', x: 1640, y: 700 },
];

export const nlbLayer4Edges: EdgeData[] = [
  { id: 'e1', from: 'client',   to: 'nlb',      label: 'TCP/UDP packet'    },
  { id: 'e2', from: 'nlb',      to: 'ip-port',  label: 'reads'             },
  { id: 'e3', from: 'nlb',      to: 'payload',  label: 'ignores'           },
  { id: 'e4', from: 'ip-port',  to: 'server-a', label: 'route to'          },
  { id: 'e5', from: 'ip-port',  to: 'server-b', label: 'route to'          },
];
