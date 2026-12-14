import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, BookOpen, Sliders, Plus, Search, Trash2, Sparkles, PlayCircle, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../shared/components/Button';
import { Header } from '../../shared/components/Header';
import { ConceptWindow } from '../../shared/components/ConceptWindow';
import { MobileLandscapeAlert } from '../../shared/components/MobileLandscapeAlert';
import { CONCEPTS } from '../../shared/constants';
import { sleep } from '../../shared/utils/time';
import { useSound } from '../../shared/context/SoundContext';

interface SplayNode {
  id: string;
  value: number;
  left: SplayNode | null;
  right: SplayNode | null;
  parent: SplayNode | null;
}

interface VisualNode {
  id: string;
  value: number;
  x: number;
  y: number;
  highlighted: boolean;
}

interface VisualEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const SplayTreeVisualizer: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [visualNodes, setVisualNodes] = useState<VisualNode[]>([]);
  const [visualEdges, setVisualEdges] = useState<VisualEdge[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState('Splay Tree Ready — Every access splays node to root');
  const [speed, setSpeed] = useState(700);
  const [rotations, setRotations] = useState(0);
  const [input, setInput] = useState('');
  const [isConceptOpen, setIsConceptOpen] = useState(false);

  const rootRef = useRef<SplayNode | null>(null);
  const highlightIdRef = useRef<string | null>(null);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const isMounted = useRef(true);
  const runIdRef = useRef(0);

  const { play } = useSound();
  const conceptData = CONCEPTS['splay-tree'];

  const syncVisuals = useCallback(() => {
    const nodes: VisualNode[] = [];
    const edges: VisualEdge[] = [];

    const walk = (n: SplayNode | null, x: number, y: number, level: number) => {
      if (!n) return;
      nodes.push({ id: n.id, value: n.value, x, y, highlighted: highlightIdRef.current === n.id });
      const offset = Math.max(1000 / Math.pow(2, level + 2), 38);
      if (n.left) {
        const lx = x - offset;
        const ly = y + 75;
        edges.push({ id: `${n.id}-${n.left.id}`, x1: x, y1: y, x2: lx, y2: ly });
        walk(n.left, lx, ly, level + 1);
      }
      if (n.right) {
        const rx = x + offset;
        const ry = y + 75;
        edges.push({ id: `${n.id}-${n.right.id}`, x1: x, y1: y, x2: rx, y2: ry });
        walk(n.right, rx, ry, level + 1);
      }
    };

    walk(rootRef.current, 500, 55, 0);
    setVisualNodes(nodes);
    setVisualEdges(edges);
  }, []);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      runIdRef.current++;
    };
  }, []);

  const wait = async (runId: number, ms?: number) => {
    await sleep(ms ?? speedRef.current);
    if (!isMounted.current || runIdRef.current !== runId) throw new Error('Cancelled');
  };

  const rightRotate = (y: SplayNode) => {
    const x = y.left!;
    y.left = x.right;
    if (x.right) x.right.parent = y;
    x.parent = y.parent;
    if (!y.parent) rootRef.current = x;
    else if (y === y.parent.left) y.parent.left = x;
    else y.parent.right = x;
    x.right = y;
    y.parent = x;
  };

  const leftRotate = (x: SplayNode) => {
    const y = x.right!;
    x.right = y.left;
    if (y.left) y.left.parent = x;
    y.parent = x.parent;
    if (!x.parent) rootRef.current = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
  };

  const splay = async (x: SplayNode, runId: number) => {
    highlightIdRef.current = x.id;
    while (x.parent) {
      const p = x.parent;
      const g = p.parent;
      if (!g) {
        if (x === p.left) {
          setMessage(`Zig (Right Rotate ${p.value}) -> bring ${x.value} to root`);
          rightRotate(p);
        } else {
          setMessage(`Zag (Left Rotate ${p.value}) -> bring ${x.value} to root`);
          leftRotate(p);
        }
        setRotations(r => r + 1);
        play('pop');
        syncVisuals();
        await wait(runId);
      } else if (x === p.left && p === g.left) {
        setMessage(`Zig-Zig (Right-Right Rotate on ${g.value}, ${p.value})`);
        rightRotate(g);
        rightRotate(p);
        setRotations(r => r + 2);
        play('pop');
        syncVisuals();
        await wait(runId);
      } else if (x === p.right && p === g.right) {
        setMessage(`Zag-Zag (Left-Left Rotate on ${g.value}, ${p.value})`);
        leftRotate(g);
        leftRotate(p);
        setRotations(r => r + 2);
        play('pop');
        syncVisuals();
        await wait(runId);
      } else if (x === p.right && p === g.left) {
        setMessage(`Zig-Zag (Left Rotate ${p.value}, Right Rotate ${g.value})`);
        leftRotate(p);
        rightRotate(g);
        setRotations(r => r + 2);
        play('pop');
        syncVisuals();
        await wait(runId);
      } else {
        setMessage(`Zag-Zig (Right Rotate ${p.value}, Left Rotate ${g.value})`);
        rightRotate(p);
        leftRotate(g);
        setRotations(r => r + 2);
        play('pop');
        syncVisuals();
        await wait(runId);
      }
    }
  };

  const insertInternal = async (val: number, runId: number) => {
    let curr = rootRef.current;
    let p: SplayNode | null = null;
    while (curr) {
      p = curr;
      highlightIdRef.current = curr.id;
      setMessage(`Inserting ${val}: comparing with ${curr.value}`);
      syncVisuals();
      await wait(runId, speedRef.current * 0.45);
      if (val === curr.value) {
        setMessage(`${val} already exists -> splaying to root`);
        await splay(curr, runId);
        return;
      }
      curr = val < curr.value ? curr.left : curr.right;
    }

    const node: SplayNode = {
      id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      value: val,
      left: null,
      right: null,
      parent: p
    };
    if (!p) rootRef.current = node;
    else if (val < p.value) p.left = node;
    else p.right = node;

    highlightIdRef.current = node.id;
    setMessage(`Inserted ${val}, splaying to root...`);
    play('insert');
    syncVisuals();
    await wait(runId, speedRef.current * 0.6);

    await splay(node, runId);
    setMessage(`${val} is now root!`);
    play('success');
  };

  const handleInsert = async (val: number) => {
    if (isBusy) return;
    const runId = ++runIdRef.current;
    setIsBusy(true);
    try {
      await insertInternal(val, runId);
    } catch (e) {}
    highlightIdRef.current = null;
    setIsBusy(false);
    syncVisuals();
  };

  const handleSearch = async (val: number) => {
    if (isBusy || !rootRef.current) return;
    const runId = ++runIdRef.current;
    setIsBusy(true);
    try {
      let curr: SplayNode | null = rootRef.current;
      let last: SplayNode = rootRef.current;
      let found = false;
      while (curr) {
        last = curr;
        highlightIdRef.current = curr.id;
        setMessage(`Searching ${val}: checking ${curr.value}`);
        play('click');
        syncVisuals();
        await wait(runId, speedRef.current * 0.55);
        if (val === curr.value) {
          found = true;
          break;
        }
        curr = val < curr.value ? curr.left : curr.right;
      }
      await splay(last, runId);
      if (found) {
        setMessage(`Found & splayed ${val} to root!`);
        play('success');
      } else {
        setMessage(`${val} not found (splayed closest node ${last.value} to root).`);
        play('error');
      }
    } catch (e) {}
    highlightIdRef.current = null;
    setIsBusy(false);
    syncVisuals();
  };

  const handleDelete = async (val: number) => {
    if (isBusy || !rootRef.current) return;
    const runId = ++runIdRef.current;
    setIsBusy(true);
    try {
      let curr: SplayNode | null = rootRef.current;
      while (curr && curr.value !== val) {
        curr = val < curr.value ? curr.left : curr.right;
      }
      if (!curr) {
        setMessage(`${val} not found.`);
        play('error');
      } else {
        await splay(curr, runId);
        const leftSub = curr.left;
        const rightSub = curr.right;
        if (leftSub) leftSub.parent = null;
        if (rightSub) rightSub.parent = null;

        if (!leftSub) {
          rootRef.current = rightSub;
        } else {
          let maxL = leftSub;
          while (maxL.right) maxL = maxL.right;
          rootRef.current = leftSub;
          await splay(maxL, runId);
          maxL.right = rightSub;
          if (rightSub) rightSub.parent = maxL;
        }
        setMessage(`Deleted ${val} cleanly.`);
        play('delete');
      }
    } catch (e) {}
    highlightIdRef.current = null;
    setIsBusy(false);
    syncVisuals();
  };

  const runSequence = async (vals: number[], label: string) => {
    if (isBusy) return;
    const runId = ++runIdRef.current;
    rootRef.current = null;
    setRotations(0);
    setIsBusy(true);
    setMessage(label);
    syncVisuals();
    try {
      for (const v of vals) {
        await insertInternal(v, runId);
      }
      setMessage(`${label} Complete!`);
      play('success');
    } catch (e) {}
    highlightIdRef.current = null;
    setIsBusy(false);
    syncVisuals();
  };

  const reset = () => {
    runIdRef.current++;
    rootRef.current = null;
    highlightIdRef.current = null;
    setIsBusy(false);
    setRotations(0);
    setMessage('Splay Tree Cleared');
    syncVisuals();
  };

  const minX = Math.min(...visualNodes.map(n => n.x), 0);
  const maxX = Math.max(...visualNodes.map(n => n.x), 1000);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex flex-col">
      <Header />
      <MobileLandscapeAlert />

      <div className="flex-1 flex flex-col pt-24 overflow-y-auto">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur gap-4">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={onBack} className="rounded-full w-10 h-10 p-0 flex items-center justify-center shrink-0 border-white/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-[#00f5ff]" />
              <h1 className="text-xl sm:text-2xl font-black uppercase">
                Splay <span className="text-[#00f5ff]">Tree</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono uppercase">
              Rotations: <strong className="text-[#00f5ff] ml-1.5">{rotations}</strong>
            </div>
            <button
              onClick={() => setIsConceptOpen(!isConceptOpen)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-all ${
                isConceptOpen ? 'bg-brand-teal text-black border-brand-teal' : 'bg-white/5 border-white/10 text-brand-teal/70 hover:bg-white/10'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">Logic Docs</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto w-full p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 bg-gray-800 p-4 rounded-xl border border-gray-700 space-y-4">
              <div className="flex flex-col md:flex-row gap-2">
                <div className="flex-1 flex gap-2">
                  <input
                    type="number"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const v = parseInt(input, 10);
                        if (!isNaN(v)) { handleInsert(v); setInput(''); }
                      }
                    }}
                    placeholder="Value (e.g. 25)"
                    disabled={isBusy}
                    className="flex-1 min-w-0 bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white outline-none"
                  />
                  <Button size="sm" disabled={isBusy || !input} onClick={() => { const v = parseInt(input, 10); if (!isNaN(v)) { handleInsert(v); setInput(''); } }}>
                    <Plus className="w-4 h-4 mr-1" /> Insert
                  </Button>
                  <Button size="sm" variant="secondary" disabled={isBusy || !input} onClick={() => { const v = parseInt(input, 10); if (!isNaN(v)) handleSearch(v); }}>
                    <Search className="w-4 h-4 mr-1" /> Splay/Find
                  </Button>
                  <Button size="sm" variant="outline" disabled={isBusy || !input} onClick={() => { const v = parseInt(input, 10); if (!isNaN(v)) { handleDelete(v); setInput(''); } }} className="text-orange-400 border-orange-500/30">
                    Del
                  </Button>
                </div>
                <Button size="sm" variant="outline" disabled={isBusy} onClick={reset} className="text-red-400">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex gap-2 border-t border-gray-700 pt-3">
                <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => runSequence([10, 20, 30, 40, 50, 25], 'Splay Demo (10..50, then 25)')} className="flex-1">
                  <ArrowUpRight className="w-4 h-4 mr-2" /> Demo Sequence
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => {
                    const s = new Set<number>();
                    while (s.size < 7) s.add(Math.floor(Math.random() * 90) + 10);
                    runSequence(Array.from(s), 'Random 7 Splay Build');
                  }}
                  className="flex-1"
                >
                  <PlayCircle className="w-4 h-4 mr-2" /> Random 7
                </Button>
              </div>
            </div>

            <div className="bg-brand-dark p-6 rounded-2xl border border-brand-blue/30 shadow-2xl flex flex-col justify-center">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Sliders className="w-4 h-4 text-brand-teal" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-teal/70">System Hz</span>
                </div>
                <span className="text-xs font-mono text-brand-teal font-bold">{speed}ms</span>
              </div>
              <input
                type="range"
                min="150"
                max="1500"
                step="50"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full h-1.5 bg-brand-blue/30 rounded-lg appearance-none cursor-pointer accent-brand-teal"
              />
            </div>
          </div>

          <div className="text-center">
            <motion.div key={message} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block px-4 py-1.5 rounded-full bg-brand-dark border border-white/5 text-xs text-brand-teal font-bold">
              {message}
            </motion.div>
          </div>

          <div className="w-full h-[480px] bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-inner relative">
            <svg className="w-full h-full" viewBox={`${minX - 60} 0 ${maxX - minX + 120} 520`} preserveAspectRatio="xMidYMin meet">
              <AnimatePresence>
                {visualEdges.map(edge => (
                  <motion.line
                    key={edge.id}
                    animate={{ x1: edge.x1, y1: edge.y1, x2: edge.x2, y2: edge.y2 }}
                    stroke="#4b5563"
                    strokeWidth={2}
                  />
                ))}
              </AnimatePresence>
              <AnimatePresence>
                {visualNodes.map(node => (
                  <motion.g
                    key={node.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ x: node.x, y: node.y, scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  >
                    <circle
                      r={22}
                      fill={node.highlighted ? '#083344' : '#0f172a'}
                      stroke={node.highlighted ? '#00f5ff' : '#38bdf8'}
                      strokeWidth={node.highlighted ? 3 : 2}
                    />
                    <text textAnchor="middle" dy=".35em" fill="#fff" fontSize="13" fontWeight="800">
                      {node.value}
                    </text>
                  </motion.g>
                ))}
              </AnimatePresence>
              {visualNodes.length === 0 && (
                <text x="500" y="240" textAnchor="middle" fill="#6b7280" fontSize="14" fontWeight="600">
                  Insert values or click Demo Sequence to watch Splay rotations
                </text>
              )}
            </svg>
          </div>
        </div>
      </div>

      <ConceptWindow
        isOpen={isConceptOpen}
        onClose={() => setIsConceptOpen(false)}
        title="Splay Tree"
        concept={conceptData.concept}
        pseudocode={conceptData.pseudocode}
      />
    </div>
  );
};
