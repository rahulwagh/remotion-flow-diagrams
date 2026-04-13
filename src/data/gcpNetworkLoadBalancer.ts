import { NodeData, EdgeData } from './flowData';

// Request flow sequence:
//
//  [Client App] ─①─► [Forwarding Rule] ─②─► [Network LB] ─③─► [VM Instance 1]
//                                                  │                 (healthy)
//                                                  │ ⑤ monitor
//                                                  ▼
//                                            [Health Check]  ─③─► [VM Instance 2]
//                                                                   (healthy)
//
// ① TCP/UDP request hits the single external IP
// ② Forwarding rule hands the packet to the backend pool
// ③ NLB distributes to a healthy VM (chosen based on health probe results)
// ④ VM processes the request and responds directly to client
// ⑤ Health Check continuously probes each VM — only healthy ones receive traffic

export const gcpNodes: NodeData[] = [
  {
    id: 'client',
    label: 'Client App',
    icon: 'icons/gcp/cloud_generic.svg',
    color: '#6B7280',
    x: 160,
    y: 420,
  },
  {
    id: 'forwarding-rule',
    label: 'Forwarding Rule',
    icon: 'icons/gcp/cloud_external_ip_addresses.svg',
    color: '#8B5CF6',
    x: 540,
    y: 420,
  },
  {
    id: 'network-lb',
    label: 'Network Load Balancer',
    icon: 'icons/gcp/cloud_load_balancing.svg',
    color: '#3B82F6',
    x: 960,
    y: 420,
  },
  {
    id: 'vm-1',
    label: 'VM Instance 1',
    icon: 'icons/gcp/compute_engine.svg',
    color: '#10B981',
    x: 1500,
    y: 260,
  },
  {
    id: 'vm-2',
    label: 'VM Instance 2',
    icon: 'icons/gcp/compute_engine.svg',
    color: '#10B981',
    x: 1500,
    y: 580,
  },
  {
    id: 'health-check',
    label: 'Health Check',
    icon: 'icons/gcp/cloud_monitoring.svg',
    color: '#F59E0B',
    x: 960,
    y: 730,
  },
];

export const gcpEdges: EdgeData[] = [
  // ① Client sends TCP/UDP to the single external IP
  { id: 'e1', from: 'client',         to: 'forwarding-rule', label: '① TCP / UDP'        },
  // ② Forwarding rule passes the packet to the NLB backend pool
  { id: 'e2', from: 'forwarding-rule', to: 'network-lb',      label: '② to backend pool' },
  // ③ NLB dispatches to each healthy VM (traffic distribution)
  { id: 'e3', from: 'network-lb',      to: 'vm-1',            label: '③ healthy VM'      },
  { id: 'e4', from: 'network-lb',      to: 'vm-2',            label: '③ healthy VM'      },
  // ⑤ Health Check runs continuously below — vertical link, no badge needed
  { id: 'e5', from: 'network-lb',      to: 'health-check',    vertical: true             },
];
