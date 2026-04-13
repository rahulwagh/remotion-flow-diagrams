import { NodeData, EdgeData } from './flowData';

// Health check + automatic failover flow.
//
//  Health Check probes each server.
//  Healthy servers stay in the pool → receive traffic.
//  Unhealthy server is removed → NLB reroutes traffic automatically.
//
//  [Client] ──► [NLB] ──► [Server A ✅]
//                 │        [Server B ✅]
//                 │        [Server C ❌  (failed)]
//                 └──► [Health Check] ──monitors──► all servers

export const nlbFailoverNodes: NodeData[] = [
  { id: 'client',       label: 'Client',            icon: '💻', color: '#6B7280', x: 160,  y: 540 },
  { id: 'nlb',          label: 'Network LB',         icon: '⚖️', color: '#8B5CF6', x: 640,  y: 540 },
  { id: 'health-check', label: 'Health Check',       icon: '🩺', color: '#F59E0B', x: 640,  y: 820 },
  { id: 'server-a',     label: 'Server A ✅',        icon: '🖥️', color: '#10B981', x: 1300, y: 280 },
  { id: 'server-b',     label: 'Server B ✅',        icon: '🖥️', color: '#10B981', x: 1300, y: 540 },
  { id: 'server-c',     label: 'Server C ❌',        icon: '🖥️', color: '#EF4444', x: 1300, y: 800 },
];

export const nlbFailoverEdges: EdgeData[] = [
  { id: 'e1', from: 'client',       to: 'nlb',          label: 'requests'         },
  { id: 'e2', from: 'nlb',          to: 'server-a',     label: 'active'           },
  { id: 'e3', from: 'nlb',          to: 'server-b',     label: 'active'           },
  { id: 'e4', from: 'nlb',          to: 'server-c',     label: 'removed ❌'       },
  { id: 'e5', from: 'nlb',          to: 'health-check', vertical: true            },
  { id: 'e6', from: 'health-check', to: 'server-c',     label: 'probe failed'     },
];
