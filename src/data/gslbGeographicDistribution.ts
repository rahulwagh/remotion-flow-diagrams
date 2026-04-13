import { NodeData, EdgeData } from './flowData';

// GSLB — Global Server Load Balancing across multiple regions.
//
//  DNS query resolves to the nearest/healthiest regional NLB.
//  Each regional NLB has its own pool of local servers.
//
//  [Client] ──DNS──► [GSLB / DNS LB]
//                         │
//              ┌──────────┼──────────┐
//              ▼          ▼          ▼
//         [US NLB]   [EU NLB]   [AP NLB]
//              │          │          │
//          [US Pool]  [EU Pool]  [AP Pool]

export const gslbNodes: NodeData[] = [
  { id: 'client',   label: 'Client',        icon: '💻', color: '#6B7280', x: 160,  y: 540 },
  { id: 'gslb',     label: 'GSLB\n(DNS LB)',icon: '🌐', color: '#8B5CF6', x: 640,  y: 540 },
  { id: 'us-nlb',   label: 'US NLB',        icon: '⚖️', color: '#3B82F6', x: 1200, y: 260 },
  { id: 'eu-nlb',   label: 'EU NLB',        icon: '⚖️', color: '#3B82F6', x: 1200, y: 540 },
  { id: 'ap-nlb',   label: 'AP NLB',        icon: '⚖️', color: '#3B82F6', x: 1200, y: 820 },
  { id: 'us-pool',  label: 'US Server Pool',icon: '🖥️', color: '#10B981', x: 1720, y: 260 },
  { id: 'eu-pool',  label: 'EU Server Pool',icon: '🖥️', color: '#10B981', x: 1720, y: 540 },
  { id: 'ap-pool',  label: 'AP Server Pool',icon: '🖥️', color: '#10B981', x: 1720, y: 820 },
];

export const gslbEdges: EdgeData[] = [
  { id: 'e1', from: 'client',  to: 'gslb',    label: 'DNS query'        },
  { id: 'e2', from: 'gslb',    to: 'us-nlb',  label: 'nearest region'   },
  { id: 'e3', from: 'gslb',    to: 'eu-nlb',  label: 'nearest region'   },
  { id: 'e4', from: 'gslb',    to: 'ap-nlb',  label: 'nearest region'   },
  { id: 'e5', from: 'us-nlb',  to: 'us-pool', label: 'distribute'       },
  { id: 'e6', from: 'eu-nlb',  to: 'eu-pool', label: 'distribute'       },
  { id: 'e7', from: 'ap-nlb',  to: 'ap-pool', label: 'distribute'       },
];
