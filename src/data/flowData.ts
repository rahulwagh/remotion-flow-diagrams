export interface NodeData {
  id: string;
  label: string;
  icon: string;
  color: string;
  x: number; // center x on the 1920x1080 canvas
  y: number; // center y on the 1920x1080 canvas
}

export interface EdgeData {
  id: string;
  from: string;
  to: string;
  label?: string;
  vertical?: boolean; // true = connect top/bottom instead of right/left
}

// TODO: adjust NODE_WIDTH / NODE_HEIGHT to fit your label lengths
export const NODE_WIDTH = 240;
export const NODE_HEIGHT = 150;

// TODO: tweak x/y positions to adjust the layout
// center-to-center spacing = NODE_WIDTH + 100px gap
export const nodes: NodeData[] = [
  { id: 'app-pods',       label: 'App Pods',       icon: '🐳', color: '#3B82F6', x: 180,  y: 540 },
  { id: 'metrics-server', label: 'Metrics Server', icon: '📊', color: '#EC4899', x: 520,  y: 540 },
  { id: 'hpa-controller', label: 'HPA Controller', icon: '⚙️', color: '#8B5CF6', x: 860,  y: 540 },
  { id: 'cpu-check',      label: 'CPU Threshold?', icon: '🔍', color: '#EF4444', x: 1200, y: 540 },
  { id: 'scale-out',      label: 'Scale Out ↑',   icon: '📈', color: '#10B981', x: 1580, y: 360 },
  { id: 'scale-in',       label: 'Scale In ↓',    icon: '📉', color: '#F59E0B', x: 1580, y: 720 },
];

export const edges: EdgeData[] = [
  { id: 'e1', from: 'app-pods',       to: 'metrics-server', label: 'CPU metrics'  },
  { id: 'e2', from: 'metrics-server', to: 'hpa-controller', label: 'metrics data' },
  { id: 'e3', from: 'hpa-controller', to: 'cpu-check',      label: 'evaluate'     },
  { id: 'e4', from: 'cpu-check',      to: 'scale-out',      label: 'CPU > target' },
  { id: 'e5', from: 'cpu-check',      to: 'scale-in',       label: 'CPU < target' },
];
