import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VisualBTreeNode, VisualBTreeEdge } from '../types';

interface BTreeCanvasProps {
  nodes: VisualBTreeNode[];
  edges: VisualBTreeEdge[];
}

export const BTreeCanvas: React.FC<BTreeCanvasProps> = ({ nodes, edges }) => {
  const minX = nodes.length ? Math.min(...nodes.map(n => n.x - n.width / 2), -450) : -450;
  const maxX = nodes.length ? Math.max(...nodes.map(n => n.x + n.width / 2), 450) : 450;
  const maxY = nodes.length ? Math.max(...nodes.map(n => n.y + 80), 420) : 420;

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
        viewBox={`${minX - 40} 0 ${maxX - minX + 80} ${maxY}`}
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
            const borderColor =
              node.state === 'splitting'
                ? '#facc15'
                : node.state === 'found'
                  ? '#22c55e'
                  : node.state === 'checking'
                    ? '#00f5ff'
                    : '#334155';

            const bgColor =
              node.state === 'splitting'
                ? '#422006'
                : node.state === 'found'
                  ? '#052e16'
                  : node.state === 'checking'
                    ? '#083344'
                    : '#0f172a';

            const slotW = node.width / node.keys.length;

            return (
              <motion.g
                key={node.id}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ x: node.x, y: node.y, scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <rect
                  x={-node.width / 2}
                  y={-18}
                  width={node.width}
                  height={36}
                  rx={10}
                  fill={bgColor}
                  stroke={borderColor}
                  strokeWidth={2.5}
                />
                {node.keys.map((k, idx) => {
                  const slotCenterX = -node.width / 2 + slotW * (idx + 0.5);
                  return (
                    <g key={`${node.id}-k-${idx}`}>
                      {idx > 0 && (
                        <line
                          x1={-node.width / 2 + slotW * idx}
                          y1={-14}
                          x2={-node.width / 2 + slotW * idx}
                          y2={14}
                          stroke={borderColor}
                          strokeWidth={1}
                          opacity={0.5}
                        />
                      )}
                      <text
                        x={slotCenterX}
                        y={0}
                        textAnchor="middle"
                        dy=".35em"
                        fill="#f8fafc"
                        fontSize="13"
                        fontWeight="800"
                      >
                        {k}
                      </text>
                    </g>
                  );
                })}
              </motion.g>
            );
          })}
        </AnimatePresence>

        {nodes.length === 0 && (
          <text x="0" y="210" textAnchor="middle" fill="#6b7280" fontSize="14" fontWeight="600">
            Insert keys or click Sorted / Random to watch 2-3-4 B-Tree splits
          </text>
        )}
      </svg>
    </div>
  );
};
