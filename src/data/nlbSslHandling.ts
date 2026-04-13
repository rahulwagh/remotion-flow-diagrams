import { NodeData, EdgeData } from './flowData';

// SSL Termination vs SSL Pass-through.
//
//  TERMINATION path:  Client ──TLS──► NLB ──plain──► Server
//                                      ▲
//                                  decrypts here
//
//  PASS-THROUGH path: Client ──TLS──► NLB ──TLS──► Server
//                                     (never decrypts)
//
// Choose termination for offloading; pass-through for end-to-end encryption.

export const nlbSslNodes: NodeData[] = [
  { id: 'client',      label: 'Client',          icon: '💻', color: '#6B7280', x: 160,  y: 540 },
  { id: 'nlb',         label: 'Network LB',       icon: '⚖️', color: '#8B5CF6', x: 760,  y: 540 },
  { id: 'terminate',   label: 'SSL Termination',  icon: '🔓', color: '#10B981', x: 1280, y: 300 },
  { id: 'passthrough', label: 'SSL Pass-Through', icon: '🔒', color: '#F59E0B', x: 1280, y: 780 },
  { id: 'server-t',    label: 'Server\n(plain)',  icon: '🖥️', color: '#3B82F6', x: 1760, y: 300 },
  { id: 'server-p',    label: 'Server\n(TLS)',    icon: '🖥️', color: '#3B82F6', x: 1760, y: 780 },
];

export const nlbSslEdges: EdgeData[] = [
  { id: 'e1', from: 'client',      to: 'nlb',         label: 'TLS request'    },
  { id: 'e2', from: 'nlb',         to: 'terminate',   label: 'decrypt here'   },
  { id: 'e3', from: 'nlb',         to: 'passthrough', label: 'forward as-is'  },
  { id: 'e4', from: 'terminate',   to: 'server-t',    label: 'plain HTTP'     },
  { id: 'e5', from: 'passthrough', to: 'server-p',    label: 'TLS intact'     },
];
