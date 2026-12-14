import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VisualRBNode, VisualRBEdge } from '../types';

interface RBCanvasProps {
  nodes: VisualRBNode[];
  edges: VisualRBEdge[];
}

export const RBCanvas: React.FC<RBCanvasProps> = ({ nodes, edges }) => {
  const minX = Math.min(...nodes.map(n => n.x), 0);
  const maxX = Math.max(...nodes.map(n => n.x), 1000);

  return (
    <div className="w-full h-[500px] bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-inner relative">
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />
      <svg
        className="w-full h-full"
        viewBox={`${minX - 60} 0 ${maxX - minX + 120} 540`}
        preserveAspectRatio="xMidYMin meet"
      >
        <AnimatePresence>
          {edges.map(edge => (
            <motion.line
              key={edge.id}
              initial={{ opacity: 0 }}
              animate={{ x1: edge.x1, y1: edge.y1, x2: edge.x2, y2: edge.y2, opacity: 1 }}
              exit={{ opacity: 0 }}
              stroke="#4b5563"
              strokeWidth={2}
            />
          ))}
        </AnimatePresence>

        <AnimatePresence>
          {nodes.map(node => {
            const isRed = node.color === 'RED';
            const strokeColor =
              node.state === 'violating'
                ? '#facc15'
                : node.state === 'rotating'
                  ? '#00f5ff'
                  : node.state === 'found'
                    ? '#22c55e'
                    : node.state === 'checking'
                      ? '#38bdf8'
                      : isRed
                        ? '#f87171'
                        : '#94a3b8';

            return (
              <motion.g
                key={node.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ x: node.x, y: node.y, scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                {node.state !== 'default' && (
                  <circle r={28} fill="none" stroke={strokeColor} strokeWidth={2} strokeDasharray="4 3" opacity={0.8} />
                )}
                <circle
                  r={22}
                  fill={isRed ? '#dc2626' : '#0f172a'}
                  stroke={strokeColor}
                  strokeWidth={3}
                />
                <text
                  textAnchor="middle"
                  dy=".35em"
                  fill="#ffffff"
                  fontSize="13"
                  fontWeight="800"
                >
                  {node.value}
                </text>
                <g transform="translate(18, -18)">
                  <rect
                    x={-8}
                    y={-8}
                    width={16}
                    height={16}
                    rx={4}
                    fill={isRed ? '#7f1d1d' : '#1e293b'}
                    stroke={isRed ? '#f87171' : '#64748b'}
                    strokeWidth={1}
                  />
                  <text textAnchor="middle" dy=".35em" fill="#fff" fontSize="9" fontWeight="900">
                    {isRed ? 'R' : 'B'}
                  </text>
                </g>
              </motion.g>
            );
          })}
        </AnimatePresence>

        {nodes.length === 0 && (
          <text x="500" y="250" textAnchor="middle" fill="#6b7280" fontSize="14" fontWeight="600">
            Insert values or click Sorted / Random to build a Red-Black Tree
          </text>
        )}
      </svg>
    </div>
  );
};
