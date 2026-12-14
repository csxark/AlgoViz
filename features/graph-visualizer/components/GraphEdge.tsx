import React from 'react';
import { motion } from 'framer-motion';
import { GraphEdge as IGraphEdge, GraphNode } from '../types';

interface GraphEdgeProps {
  edge: IGraphEdge;
  source: GraphNode;
  target: GraphNode;
  isDirected?: boolean;
}

export const GraphEdge: React.FC<GraphEdgeProps> = ({ edge, source, target, isDirected = false }) => {
  if (!source || !target) return null;

  const isPath = edge.state === 'path';
  const isTraversed = edge.state === 'traversed';

  const strokeColor = isPath ? '#00f5ff' : isTraversed ? '#fbbf24' : '#4b5563';
  const strokeWidth = isPath ? 4.5 : isTraversed ? 3.5 : 2;

  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const len = Math.hypot(dx, dy) || 1;
  const nodeRadius = 22;
  const x2 = isDirected ? target.x - (dx / len) * nodeRadius : target.x;
  const y2 = isDirected ? target.y - (dy / len) * nodeRadius : target.y;

  const midX = (source.x + target.x) / 2;
  const midY = (source.y + target.y) / 2;

  const markerId = isPath
    ? 'url(#arrow-path)'
    : isTraversed
      ? 'url(#arrow-traversed)'
      : 'url(#arrow-default)';

  return (
    <g>
      <motion.line
        x1={source.x}
        y1={source.y}
        x2={x2}
        y2={y2}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        markerEnd={isDirected ? markerId : undefined}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1, stroke: strokeColor }}
        transition={{ duration: 0.25 }}
      />

      {/* Weight Label Background */}
      <circle cx={midX} cy={midY} r="10" fill="#111827" stroke={isPath ? '#00f5ff' : '#374151'} strokeWidth="1" />

      {/* Weight Text */}
      <text
        x={midX}
        y={midY}
        dy=".3em"
        textAnchor="middle"
        fill={isPath ? '#00f5ff' : '#9ca3af'}
        fontSize="10"
        fontWeight={isPath ? '800' : '500'}
        className="select-none pointer-events-none font-mono"
      >
        {edge.weight}
      </text>
    </g>
  );
};
