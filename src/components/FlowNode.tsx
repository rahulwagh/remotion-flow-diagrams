import React from 'react';
import { useCurrentFrame, useVideoConfig, spring, staticFile } from 'remotion';
import { NODE_WIDTH, NODE_HEIGHT } from '../data/flowData';

interface FlowNodeProps {
  label: string;
  icon: string;        // emoji string OR staticFile path ending in .svg/.png
  color: string;
  x: number;
  y: number;
  delay: number;
  theme: 'dark' | 'light';
}

const THEME = {
  dark:  { text: 'white'   },
  light: { text: '#1E293B' },
};

export const FlowNode: React.FC<FlowNodeProps> = ({ label, icon, color, x, y, delay, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  const isImageIcon = icon.endsWith('.svg') || icon.endsWith('.png');
  const t = THEME[theme];

  return (
    <div
      style={{
        position: 'absolute',
        left: x - NODE_WIDTH / 2,
        top: y - NODE_HEIGHT / 2,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        backgroundColor: 'transparent',
        borderRadius: 14,
        border: '3px dashed #004D80',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
      }}
    >
      {isImageIcon ? (
        <img
          src={staticFile(icon)}
          style={{ width: 72, height: 72, objectFit: 'contain' }}
          alt=""
        />
      ) : (
        <span style={{ fontSize: 36, lineHeight: 1 }}>{icon}</span>
      )}
      <span
        style={{
          color: t.text,
          fontSize: isImageIcon ? 20 : 26,
          fontWeight: 700,
          textAlign: 'center',
          lineHeight: 1.2,
          padding: '0 12px',
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        {label}
      </span>
    </div>
  );
};
