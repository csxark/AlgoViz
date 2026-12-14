import { useState, useCallback, useRef, useEffect } from 'react';
import { BTreeNode, VisualBTreeNode, VisualBTreeEdge, BTreeOperation } from '../types';
import { sleep } from '../../../shared/utils/time';
import { useSound } from '../../../shared/context/SoundContext';

const MIN_DEGREE = 2; // Order 4 B-Tree (2-3-4 Tree, max 3 keys per node)
const LEVEL_HEIGHT = 95;
const KEY_BOX_WIDTH = 36;
const NODE_PADDING = 14;
const SIBLING_GAP = 26;

export const useBTree = () => {
  const [visualNodes, setVisualNodes] = useState<VisualBTreeNode[]>([]);
  const [visualEdges, setVisualEdges] = useState<VisualBTreeEdge[]>([]);
  const [operation, setOperation] = useState<BTreeOperation>('idle');
  const [message, setMessage] = useState('B-Tree (Order 4 / 2-3-4) Ready');
  const [speed, setSpeed] = useState(750);
  const [splitCount, setSplitCount] = useState(0);
  const [height, setHeight] = useState(0);

  const rootRef = useRef<BTreeNode | null>(null);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const isMounted = useRef(true);
  const runIdRef = useRef(0);

  const checkingIdRef = useRef<string | null>(null);
  const splittingIdRef = useRef<string | null>(null);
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

  const getNodeWidth = (node: BTreeNode) => Math.max(46, node.keys.length * KEY_BOX_WIDTH + NODE_PADDING);

  const computeHeight = (node: BTreeNode | null): number => {
    if (!node) return 0;
    if (node.leaf || node.children.length === 0) return 1;
    return 1 + computeHeight(node.children[0]);
  };

  const syncVisuals = useCallback(() => {
    if (!rootRef.current) {
      setVisualNodes([]);
      setVisualEdges([]);
      setHeight(0);
      return;
    }

    const layout = (
      node: BTreeNode,
      level: number
    ): { width: number; nodes: VisualBTreeNode[]; edges: VisualBTreeEdge[]; rootX: number } => {
      const nodeW = getNodeWidth(node);
      const y = 55 + level * LEVEL_HEIGHT;

      let state: VisualBTreeNode['state'] = 'default';
      if (checkingIdRef.current === node.id) state = 'checking';
      if (splittingIdRef.current === node.id) state = 'splitting';
      if (foundIdRef.current === node.id) state = 'found';

      if (node.leaf || node.children.length === 0) {
        return {
          width: nodeW + SIBLING_GAP,
          rootX: 0,
          nodes: [{ id: node.id, keys: [...node.keys], x: 0, y, width: nodeW, state }],
          edges: []
        };
      }

      const childLayouts = node.children.map(c => layout(c, level + 1));
      const totalChildrenWidth = childLayouts.reduce((acc, ch) => acc + ch.width, 0);
      const totalWidth = Math.max(nodeW + SIBLING_GAP, totalChildrenWidth);

      let cursorX = -totalChildrenWidth / 2;
      const allNodes: VisualBTreeNode[] = [];
      const allEdges: VisualBTreeEdge[] = [];

      const childCenters: number[] = [];
      for (let i = 0; i < childLayouts.length; i++) {
        const ch = childLayouts[i];
        const centerX = cursorX + ch.width / 2;
        childCenters.push(centerX);

        ch.nodes.forEach(n => { n.x += centerX; });
        ch.edges.forEach(e => { e.x1 += centerX; e.x2 += centerX; });

        allNodes.push(...ch.nodes);
        allEdges.push(...ch.edges);

        const childRoot = ch.nodes[0];
        if (childRoot) {
          allEdges.push({
            id: `${node.id}-${childRoot.id}`,
            x1: 0,
            y1: y + 18,
            x2: childRoot.x,
            y2: childRoot.y - 18
          });
        }
        cursorX += ch.width;
      }

      const vNode: VisualBTreeNode = {
        id: node.id,
        keys: [...node.keys],
        x: 0,
        y,
        width: nodeW,
        state
      };

      return {
        width: totalWidth,
        rootX: 0,
        nodes: [vNode, ...allNodes],
        edges: allEdges
      };
    };

    const res = layout(rootRef.current, 0);
    setVisualNodes(res.nodes);
    setVisualEdges(res.edges);
    setHeight(computeHeight(rootRef.current));
  }, []);

  const createNode = (leaf: boolean, keys: number[] = []): BTreeNode => ({
    id: `bt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    keys,
    children: [],
    leaf
  });

  const splitChild = async (parent: BTreeNode, idx: number, runId: number) => {
    const fullChild = parent.children[idx];
    const median = fullChild.keys[MIN_DEGREE - 1];
    splittingIdRef.current = fullChild.id;
    setMessage(`Node [${fullChild.keys.join(', ')}] is full! Splitting & promoting ${median}.`);
    play('pop');
    syncVisuals();
    await wait(runId);

    const rightNode = createNode(fullChild.leaf, fullChild.keys.slice(MIN_DEGREE));
    if (!fullChild.leaf) {
      rightNode.children = fullChild.children.slice(MIN_DEGREE);
      fullChild.children = fullChild.children.slice(0, MIN_DEGREE);
    }
    fullChild.keys = fullChild.keys.slice(0, MIN_DEGREE - 1);

    parent.children.splice(idx + 1, 0, rightNode);
    parent.keys.splice(idx, 0, median);

    setSplitCount(c => c + 1);
    splittingIdRef.current = null;
    foundIdRef.current = parent.id;
    syncVisuals();
    await wait(runId, speedRef.current * 0.8);
    foundIdRef.current = null;
  };

  const containsKey = (node: BTreeNode | null, k: number): boolean => {
    if (!node) return false;
    let i = 0;
    while (i < node.keys.length && k > node.keys[i]) i++;
    if (i < node.keys.length && node.keys[i] === k) return true;
    if (node.leaf) return false;
    return containsKey(node.children[i], k);
  };

  const insertNonFull = async (node: BTreeNode, key: number, runId: number) => {
    checkingIdRef.current = node.id;
    setMessage(`Inspecting node [${node.keys.join(', ')}]`);
    syncVisuals();
    await wait(runId, speedRef.current * 0.6);

    if (node.leaf) {
      let i = node.keys.length - 1;
      node.keys.push(key);
      while (i >= 0 && node.keys[i] > key) {
        node.keys[i + 1] = node.keys[i];
        i--;
      }
      node.keys[i + 1] = key;
      checkingIdRef.current = null;
      foundIdRef.current = node.id;
      setMessage(`Inserted ${key} into leaf [${node.keys.join(', ')}].`);
      play('insert');
      syncVisuals();
      await wait(runId);
      foundIdRef.current = null;
      syncVisuals();
      return;
    }

    let i = node.keys.length - 1;
    while (i >= 0 && key < node.keys[i]) i--;
    i++;

    if (node.children[i].keys.length === 2 * MIN_DEGREE - 1) {
      await splitChild(node, i, runId);
      if (key > node.keys[i]) i++;
    }
    checkingIdRef.current = null;
    await insertNonFull(node.children[i], key, runId);
  };

  const insertInternal = async (key: number, runId: number) => {
    if (!rootRef.current) {
      rootRef.current = createNode(true, [key]);
      foundIdRef.current = rootRef.current.id;
      setMessage(`Created B-Tree root [${key}].`);
      play('insert');
      syncVisuals();
      await wait(runId);
      foundIdRef.current = null;
      syncVisuals();
      return;
    }

    if (containsKey(rootRef.current, key)) {
      setMessage(`${key} already exists in B-Tree.`);
      play('error');
      return;
    }

    if (rootRef.current.keys.length === 2 * MIN_DEGREE - 1) {
      const s = createNode(false, []);
      s.children.push(rootRef.current);
      rootRef.current = s;
      await splitChild(s, 0, runId);
      await insertNonFull(s, key, runId);
    } else {
      await insertNonFull(rootRef.current, key, runId);
    }
  };

  const insert = useCallback(async (key: number) => {
    if (operation !== 'idle') return;
    const runId = ++runIdRef.current;
    setOperation('inserting');
    try {
      await insertInternal(key, runId);
      play('success');
    } catch (e) {}
    checkingIdRef.current = null;
    splittingIdRef.current = null;
    foundIdRef.current = null;
    setOperation('idle');
    syncVisuals();
  }, [operation, syncVisuals]);

  const insertSequence = async (vals: number[], label: string) => {
    if (operation !== 'idle') return;
    const runId = ++runIdRef.current;
    rootRef.current = null;
    setSplitCount(0);
    setOperation('inserting');
    setMessage(label);
    syncVisuals();
    try {
      for (const v of vals) {
        await insertInternal(v, runId);
      }
      setMessage(`${label} Complete!`);
      play('success');
    } catch (e) {}
    checkingIdRef.current = null;
    splittingIdRef.current = null;
    foundIdRef.current = null;
    setOperation('idle');
    syncVisuals();
  };

  const insertDemo = useCallback(() => {
    return insertSequence([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 'Sorted sequence (10..100)');
  }, [operation]);

  const insertRandom = useCallback(() => {
    const s = new Set<number>();
    while (s.size < 10) s.add(Math.floor(Math.random() * 90) + 10);
    return insertSequence(Array.from(s), 'Random 10-key B-Tree build');
  }, [operation]);

  const search = useCallback(async (key: number) => {
    if (operation !== 'idle' || !rootRef.current) return;
    const runId = ++runIdRef.current;
    setOperation('searching');
    try {
      let curr: BTreeNode | null = rootRef.current;
      let found = false;
      while (curr) {
        checkingIdRef.current = curr.id;
        setMessage(`Searching ${key} in [${curr.keys.join(', ')}]`);
        play('click');
        syncVisuals();
        await wait(runId, speedRef.current * 0.7);

        let i = 0;
        while (i < curr.keys.length && key > curr.keys[i]) i++;
        if (i < curr.keys.length && curr.keys[i] === key) {
          checkingIdRef.current = null;
          foundIdRef.current = curr.id;
          setMessage(`Found ${key}!`);
          play('success');
          found = true;
          syncVisuals();
          await wait(runId);
          break;
        }
        if (curr.leaf) break;
        curr = curr.children[i];
      }
      if (!found) {
        setMessage(`${key} not found in B-Tree.`);
        play('error');
      }
    } catch (e) {}
    checkingIdRef.current = null;
    foundIdRef.current = null;
    setOperation('idle');
    syncVisuals();
  }, [operation, syncVisuals]);

  const reset = useCallback(() => {
    runIdRef.current++;
    rootRef.current = null;
    checkingIdRef.current = null;
    splittingIdRef.current = null;
    foundIdRef.current = null;
    setOperation('idle');
    setSplitCount(0);
    setMessage('B-Tree Cleared');
    syncVisuals();
  }, [syncVisuals]);

  return {
    visualNodes,
    visualEdges,
    operation,
    message,
    height,
    splitCount,
    speed,
    setSpeed,
    insert,
    search,
    insertDemo,
    insertRandom,
    reset
  };
};
