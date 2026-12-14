import { useState, useCallback, useRef, useEffect } from 'react';
import { RBNode, VisualRBNode, VisualRBEdge, RBOperation, RBStats } from '../types';
import { sleep } from '../../../shared/utils/time';
import { useSound } from '../../../shared/context/SoundContext';

const FRAME_WIDTH = 1000;
const VERTICAL_SPACING = 75;

interface InternalNode {
  id: string;
  value: number;
  color: 'RED' | 'BLACK';
  left: InternalNode | null;
  right: InternalNode | null;
  parent: InternalNode | null;
}

export const useRedBlackTree = () => {
  const [visualNodes, setVisualNodes] = useState<VisualRBNode[]>([]);
  const [visualEdges, setVisualEdges] = useState<VisualRBEdge[]>([]);
  const [operation, setOperation] = useState<RBOperation>('idle');
  const [message, setMessage] = useState('Red-Black Tree Ready');
  const [speed, setSpeed] = useState(750);
  const [stats, setStats] = useState<RBStats>({ blackHeight: 0, rotations: 0, recolors: 0 });

  const rootRef = useRef<InternalNode | null>(null);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const isMounted = useRef(true);
  const runIdRef = useRef(0);

  const checkingIdsRef = useRef<Set<string>>(new Set());
  const violatingIdRef = useRef<string | null>(null);
  const rotatingIdRef = useRef<string | null>(null);
  const foundIdRef = useRef<string | null>(null);

  const { play } = useSound();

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

  const computeBlackHeight = (node: InternalNode | null): number => {
    let bh = 0;
    let curr = node;
    while (curr) {
      if (curr.color === 'BLACK') bh++;
      curr = curr.left;
    }
    return bh;
  };

  const syncVisuals = useCallback(() => {
    const nodes: VisualRBNode[] = [];
    const edges: VisualRBEdge[] = [];

    const traverse = (node: InternalNode | null, x: number, y: number, level: number) => {
      if (!node) return;
      let state: VisualRBNode['state'] = 'default';
      if (checkingIdsRef.current.has(node.id)) state = 'checking';
      if (violatingIdRef.current === node.id) state = 'violating';
      if (rotatingIdRef.current === node.id) state = 'rotating';
      if (foundIdRef.current === node.id) state = 'found';

      const vNode: VisualRBNode = {
        id: node.id,
        value: node.value,
        color: node.color,
        left: null,
        right: null,
        x,
        y,
        state
      };
      nodes.push(vNode);

      const offset = Math.max(FRAME_WIDTH / Math.pow(2, level + 2), 38);
      if (node.left) {
        const lx = x - offset;
        const ly = y + VERTICAL_SPACING;
        edges.push({ id: `${node.id}-${node.left.id}`, x1: x, y1: y, x2: lx, y2: ly });
        traverse(node.left, lx, ly, level + 1);
      }
      if (node.right) {
        const rx = x + offset;
        const ry = y + VERTICAL_SPACING;
        edges.push({ id: `${node.id}-${node.right.id}`, x1: x, y1: y, x2: rx, y2: ry });
        traverse(node.right, rx, ry, level + 1);
      }
    };

    traverse(rootRef.current, FRAME_WIDTH / 2, 55, 0);
    setVisualNodes(nodes);
    setVisualEdges(edges);
    setStats(prev => ({ ...prev, blackHeight: computeBlackHeight(rootRef.current) }));
  }, []);

  const leftRotate = (x: InternalNode) => {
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

  const rightRotate = (y: InternalNode) => {
    const x = y.left!;
    y.left = x.right;
    if (x.right) x.right.parent = y;
    x.parent = y.parent;
    if (!y.parent) rootRef.current = x;
    else if (y === y.parent.right) y.parent.right = x;
    else y.parent.left = x;
    x.right = y;
    y.parent = x;
  };

  const insertInternal = async (value: number, runId: number) => {
    const newNode: InternalNode = {
      id: `rb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      value,
      color: 'RED',
      left: null,
      right: null,
      parent: null
    };

    if (!rootRef.current) {
      newNode.color = 'BLACK';
      rootRef.current = newNode;
      foundIdRef.current = newNode.id;
      setStats(s => ({ ...s, recolors: s.recolors + 1 }));
      setMessage(`Inserted ${value} as BLACK root.`);
      play('insert');
      syncVisuals();
      await wait(runId);
      foundIdRef.current = null;
      syncVisuals();
      return;
    }

    let y: InternalNode | null = null;
    let x: InternalNode | null = rootRef.current;

    while (x) {
      y = x;
      checkingIdsRef.current = new Set([x.id]);
      setMessage(`Traversing: comparing ${value} with ${x.value}`);
      syncVisuals();
      await wait(runId, speedRef.current * 0.55);

      if (value === x.value) {
        checkingIdsRef.current.clear();
        foundIdRef.current = x.id;
        setMessage(`${value} already exists in tree.`);
        play('error');
        syncVisuals();
        await wait(runId);
        foundIdRef.current = null;
        syncVisuals();
        return;
      }
      x = value < x.value ? x.left : x.right;
    }

    checkingIdsRef.current.clear();
    newNode.parent = y;
    if (value < y!.value) y!.left = newNode;
    else y!.right = newNode;

    foundIdRef.current = newNode.id;
    setMessage(`Inserted ${value} as RED node.`);
    play('insert');
    syncVisuals();
    await wait(runId);
    foundIdRef.current = null;

    // Fix Red-Black violations
    let z: InternalNode = newNode;
    while (z.parent && z.parent.color === 'RED') {
      const parent = z.parent;
      const gp = parent.parent;
      if (!gp) break;

      if (parent === gp.left) {
        const uncle = gp.right;
        if (uncle && uncle.color === 'RED') {
          violatingIdRef.current = z.id;
          setMessage(`Red-Red violation with RED uncle (${uncle.value}). Recoloring!`);
          play('error');
          syncVisuals();
          await wait(runId);

          parent.color = 'BLACK';
          uncle.color = 'BLACK';
          gp.color = 'RED';
          setStats(s => ({ ...s, recolors: s.recolors + 3 }));
          violatingIdRef.current = null;
          z = gp;
          syncVisuals();
          await wait(runId);
        } else {
          if (z === parent.right) {
            rotatingIdRef.current = parent.id;
            setMessage(`LR Case: Left-rotating ${parent.value}`);
            play('pop');
            syncVisuals();
            await wait(runId);
            z = parent;
            leftRotate(z);
            setStats(s => ({ ...s, rotations: s.rotations + 1 }));
            rotatingIdRef.current = null;
            syncVisuals();
            await wait(runId, speedRef.current * 0.7);
          }
          const p2 = z.parent!;
          const gp2 = p2.parent!;
          p2.color = 'BLACK';
          gp2.color = 'RED';
          rotatingIdRef.current = gp2.id;
          setMessage(`LL Case: Recolor & Right-rotate ${gp2.value}`);
          play('pop');
          syncVisuals();
          await wait(runId);
          rightRotate(gp2);
          setStats(s => ({ ...s, rotations: s.rotations + 1, recolors: s.recolors + 2 }));
          rotatingIdRef.current = null;
          syncVisuals();
          await wait(runId);
        }
      } else {
        const uncle = gp.left;
        if (uncle && uncle.color === 'RED') {
          violatingIdRef.current = z.id;
          setMessage(`Red-Red violation with RED uncle (${uncle.value}). Recoloring!`);
          play('error');
          syncVisuals();
          await wait(runId);

          parent.color = 'BLACK';
          uncle.color = 'BLACK';
          gp.color = 'RED';
          setStats(s => ({ ...s, recolors: s.recolors + 3 }));
          violatingIdRef.current = null;
          z = gp;
          syncVisuals();
          await wait(runId);
        } else {
          if (z === parent.left) {
            rotatingIdRef.current = parent.id;
            setMessage(`RL Case: Right-rotating ${parent.value}`);
            play('pop');
            syncVisuals();
            await wait(runId);
            z = parent;
            rightRotate(z);
            setStats(s => ({ ...s, rotations: s.rotations + 1 }));
            rotatingIdRef.current = null;
            syncVisuals();
            await wait(runId, speedRef.current * 0.7);
          }
          const p2 = z.parent!;
          const gp2 = p2.parent!;
          p2.color = 'BLACK';
          gp2.color = 'RED';
          rotatingIdRef.current = gp2.id;
          setMessage(`RR Case: Recolor & Left-rotate ${gp2.value}`);
          play('pop');
          syncVisuals();
          await wait(runId);
          leftRotate(gp2);
          setStats(s => ({ ...s, rotations: s.rotations + 1, recolors: s.recolors + 2 }));
          rotatingIdRef.current = null;
          syncVisuals();
          await wait(runId);
        }
      }
    }

    if (rootRef.current && rootRef.current.color !== 'BLACK') {
      rootRef.current.color = 'BLACK';
      setStats(s => ({ ...s, recolors: s.recolors + 1 }));
      setMessage('Enforcing root BLACK invariant.');
      syncVisuals();
      await wait(runId, speedRef.current * 0.5);
    }
    setMessage(`Tree balanced (Black-Height = ${computeBlackHeight(rootRef.current)}).`);
    syncVisuals();
  };

  const insert = useCallback(async (value: number) => {
    if (operation !== 'idle') return;
    const runId = ++runIdRef.current;
    setOperation('inserting');
    try {
      await insertInternal(value, runId);
      play('success');
    } catch (e) {}
    checkingIdsRef.current.clear();
    violatingIdRef.current = null;
    rotatingIdRef.current = null;
    foundIdRef.current = null;
    setOperation('idle');
    syncVisuals();
  }, [operation, syncVisuals]);

  const insertSequence = async (values: number[], label: string) => {
    if (operation !== 'idle') return;
    const runId = ++runIdRef.current;
    rootRef.current = null;
    setStats({ blackHeight: 0, rotations: 0, recolors: 0 });
    setOperation('inserting');
    setMessage(label);
    syncVisuals();
    try {
      for (const v of values) {
        await insertInternal(v, runId);
      }
      setMessage(`${label} Complete!`);
      play('success');
    } catch (e) {}
    checkingIdsRef.current.clear();
    violatingIdRef.current = null;
    rotatingIdRef.current = null;
    foundIdRef.current = null;
    setOperation('idle');
    syncVisuals();
  };

  const insertWorstCase = useCallback(() => {
    return insertSequence([10, 20, 30, 40, 50, 60, 70, 80], 'Sorted sequence (10..80)');
  }, [operation]);

  const insertRandom = useCallback(() => {
    const s = new Set<number>();
    while (s.size < 8) s.add(Math.floor(Math.random() * 90) + 10);
    return insertSequence(Array.from(s), 'Random 8-node Red-Black build');
  }, [operation]);

  const search = useCallback(async (value: number) => {
    if (operation !== 'idle' || !rootRef.current) return;
    const runId = ++runIdRef.current;
    setOperation('searching');
    try {
      let curr: InternalNode | null = rootRef.current;
      let found = false;
      while (curr) {
        checkingIdsRef.current = new Set([curr.id]);
        setMessage(`Searching ${value}: checking ${curr.value} (${curr.color})`);
        play('click');
        syncVisuals();
        await wait(runId, speedRef.current * 0.7);
        if (value === curr.value) {
          checkingIdsRef.current.clear();
          foundIdRef.current = curr.id;
          setMessage(`Found ${value} (${curr.color} node)!`);
          play('success');
          found = true;
          syncVisuals();
          await wait(runId);
          break;
        }
        curr = value < curr.value ? curr.left : curr.right;
      }
      if (!found) {
        setMessage(`${value} not found.`);
        play('error');
      }
    } catch (e) {}
    checkingIdsRef.current.clear();
    foundIdRef.current = null;
    setOperation('idle');
    syncVisuals();
  }, [operation, syncVisuals]);

  const transplant = (u: InternalNode, v: InternalNode | null) => {
    if (!u.parent) rootRef.current = v;
    else if (u === u.parent.left) u.parent.left = v;
    else u.parent.right = v;
    if (v) v.parent = u.parent;
  };

  const treeMin = (n: InternalNode): InternalNode => {
    let curr = n;
    while (curr.left) curr = curr.left;
    return curr;
  };

  const remove = useCallback(async (value: number) => {
    if (operation !== 'idle' || !rootRef.current) return;
    const runId = ++runIdRef.current;
    setOperation('fixing');
    try {
      let z: InternalNode | null = rootRef.current;
      while (z) {
        checkingIdsRef.current = new Set([z.id]);
        setMessage(`Searching ${value} to delete (at ${z.value})...`);
        syncVisuals();
        await wait(runId, speedRef.current * 0.55);
        if (value === z.value) break;
        z = value < z.value ? z.left : z.right;
      }
      checkingIdsRef.current.clear();

      if (!z) {
        setMessage(`${value} not found.`);
        play('error');
        setOperation('idle');
        syncVisuals();
        return;
      }

      violatingIdRef.current = z.id;
      setMessage(`Deleting ${value} (${z.color})...`);
      play('delete');
      syncVisuals();
      await wait(runId);
      violatingIdRef.current = null;

      let y = z;
      let yOrigColor = y.color;
      let x: InternalNode | null = null;
      let xParent: InternalNode | null = null;

      if (!z.left) {
        x = z.right;
        xParent = z.parent;
        transplant(z, z.right);
      } else if (!z.right) {
        x = z.left;
        xParent = z.parent;
        transplant(z, z.left);
      } else {
        y = treeMin(z.right);
        yOrigColor = y.color;
        x = y.right;
        if (y.parent === z) {
          xParent = y;
        } else {
          xParent = y.parent;
          transplant(y, y.right);
          y.right = z.right;
          if (y.right) y.right.parent = y;
        }
        transplant(z, y);
        y.left = z.left;
        if (y.left) y.left.parent = y;
        y.color = z.color;
      }

      syncVisuals();
      await wait(runId, speedRef.current * 0.7);

      if (yOrigColor === 'BLACK') {
        while (x !== rootRef.current && (!x || x.color === 'BLACK')) {
          if (!xParent) break;
          if (x === xParent.left) {
            let w = xParent.right;
            if (w && w.color === 'RED') {
              w.color = 'BLACK';
              xParent.color = 'RED';
              setMessage(`Delete Fixup: Recolor sibling ${w.value} & Left-Rotate ${xParent.value}`);
              leftRotate(xParent);
              setStats(s => ({ ...s, rotations: s.rotations + 1, recolors: s.recolors + 2 }));
              syncVisuals();
              await wait(runId);
              w = xParent.right;
            }
            if (!w) { x = xParent; xParent = x.parent; continue; }
            const wlBlack = !w.left || w.left.color === 'BLACK';
            const wrBlack = !w.right || w.right.color === 'BLACK';
            if (wlBlack && wrBlack) {
              w.color = 'RED';
              setStats(s => ({ ...s, recolors: s.recolors + 1 }));
              setMessage(`Delete Fixup: Sibling ${w.value} -> RED, move up`);
              x = xParent;
              xParent = x.parent;
              syncVisuals();
              await wait(runId);
            } else {
              if (wrBlack) {
                if (w.left) w.left.color = 'BLACK';
                w.color = 'RED';
                rightRotate(w);
                setStats(s => ({ ...s, rotations: s.rotations + 1, recolors: s.recolors + 2 }));
                syncVisuals();
                await wait(runId);
                w = xParent.right!;
              }
              w.color = xParent.color;
              xParent.color = 'BLACK';
              if (w.right) w.right.color = 'BLACK';
              leftRotate(xParent);
              setStats(s => ({ ...s, rotations: s.rotations + 1, recolors: s.recolors + 2 }));
              setMessage(`Delete Fixup: Left-Rotate ${xParent.value} & fix colors`);
              syncVisuals();
              await wait(runId);
              x = rootRef.current;
              break;
            }
          } else {
            let w = xParent.left;
            if (w && w.color === 'RED') {
              w.color = 'BLACK';
              xParent.color = 'RED';
              rightRotate(xParent);
              setStats(s => ({ ...s, rotations: s.rotations + 1, recolors: s.recolors + 2 }));
              syncVisuals();
              await wait(runId);
              w = xParent.left;
            }
            if (!w) { x = xParent; xParent = x.parent; continue; }
            const wlBlack = !w.left || w.left.color === 'BLACK';
            const wrBlack = !w.right || w.right.color === 'BLACK';
            if (wlBlack && wrBlack) {
              w.color = 'RED';
              setStats(s => ({ ...s, recolors: s.recolors + 1 }));
              x = xParent;
              xParent = x.parent;
              syncVisuals();
              await wait(runId);
            } else {
              if (wlBlack) {
                if (w.right) w.right.color = 'BLACK';
                w.color = 'RED';
                leftRotate(w);
                setStats(s => ({ ...s, rotations: s.rotations + 1, recolors: s.recolors + 2 }));
                syncVisuals();
                await wait(runId);
                w = xParent.left!;
              }
              w.color = xParent.color;
              xParent.color = 'BLACK';
              if (w.left) w.left.color = 'BLACK';
              rightRotate(xParent);
              setStats(s => ({ ...s, rotations: s.rotations + 1, recolors: s.recolors + 2 }));
              syncVisuals();
              await wait(runId);
              x = rootRef.current;
              break;
            }
          }
        }
        if (x) x.color = 'BLACK';
      }

      if (rootRef.current) rootRef.current.color = 'BLACK';
      setMessage(`Deleted ${value} cleanly.`);
      play('success');
    } catch (e) {}
    checkingIdsRef.current.clear();
    violatingIdRef.current = null;
    setOperation('idle');
    syncVisuals();
  }, [operation, syncVisuals]);

  const reset = useCallback(() => {
    runIdRef.current++;
    rootRef.current = null;
    checkingIdsRef.current.clear();
    violatingIdRef.current = null;
    rotatingIdRef.current = null;
    foundIdRef.current = null;
    setOperation('idle');
    setStats({ blackHeight: 0, rotations: 0, recolors: 0 });
    setMessage('Red-Black Tree Cleared');
    syncVisuals();
  }, [syncVisuals]);

  return {
    visualNodes,
    visualEdges,
    operation,
    message,
    stats,
    speed,
    setSpeed,
    insert,
    search,
    remove,
    insertWorstCase,
    insertRandom,
    reset
  };
};
