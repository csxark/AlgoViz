import { useState, useCallback, useRef, useEffect } from 'react';
import { sleep } from '../../../shared/utils/time';
import { useSound } from '../../../shared/context/SoundContext';

const INITIAL_COUNT = 8;

export interface UFVisualNode {
  id: number;
  parent: number;
  rank: number;
  x: number;
  y: number;
  state: 'default' | 'active' | 'root' | 'compressed';
}

export interface UFVisualEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  highlighted: boolean;
}

export const useUnionFind = () => {
  const [parent, setParent] = useState<number[]>(() => Array.from({ length: INITIAL_COUNT }, (_, i) => i));
  const [rank, setRank] = useState<number[]>(() => Array(INITIAL_COUNT).fill(0));
  const [activeIds, setActiveIds] = useState<number[]>([]);
  const [rootIds, setRootIds] = useState<number[]>([]);
  const [compressedIds, setCompressedIds] = useState<number[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState('Disjoint Set Union (Union by Rank + Path Compression)');
  const [speed, setSpeed] = useState(650);

  const parentRef = useRef(parent);
  parentRef.current = parent;
  const rankRef = useRef(rank);
  rankRef.current = rank;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const isMounted = useRef(true);
  const runIdRef = useRef(0);
  const { play } = useSound();

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      runIdRef.current++;
    };
  }, []);

  const wait = async (runId: number) => {
    await sleep(speedRef.current);
    if (!isMounted.current || runIdRef.current !== runId) throw new Error('Cancelled');
  };

  // Compute forest layout
  const computeLayout = useCallback((): { nodes: UFVisualNode[]; edges: UFVisualEdge[]; components: number } => {
    const n = parent.length;
    const children: number[][] = Array.from({ length: n }, () => []);
    const roots: number[] = [];

    for (let i = 0; i < n; i++) {
      if (parent[i] === i) roots.push(i);
      else children[parent[i]].push(i);
    }

    const subtreeWidth = (u: number): number => {
      if (children[u].length === 0) return 76;
      return children[u].reduce((sum, v) => sum + subtreeWidth(v), 0);
    };

    const positions: { x: number; y: number }[] = Array.from({ length: n }, () => ({ x: 0, y: 0 }));

    const assignPos = (u: number, centerX: number, y: number) => {
      positions[u] = { x: centerX, y };
      const totalW = subtreeWidth(u);
      let cursor = centerX - totalW / 2;
      for (const v of children[u]) {
        const w = subtreeWidth(v);
        assignPos(v, cursor + w / 2, y + 88);
        cursor += w;
      }
    };

    const totalForestW = roots.reduce((sum, r) => sum + subtreeWidth(r) + 24, 0);
    let cursor = Math.max(40, (1000 - totalForestW) / 2);
    for (const r of roots) {
      const w = subtreeWidth(r);
      assignPos(r, cursor + w / 2, 70);
      cursor += w + 24;
    }

    const nodes: UFVisualNode[] = Array.from({ length: n }, (_, i) => {
      let state: UFVisualNode['state'] = 'default';
      if (compressedIds.includes(i)) state = 'compressed';
      else if (rootIds.includes(i)) state = 'root';
      else if (activeIds.includes(i)) state = 'active';
      return {
        id: i,
        parent: parent[i],
        rank: rank[i],
        x: positions[i].x,
        y: positions[i].y,
        state
      };
    });

    const edges: UFVisualEdge[] = [];
    for (let i = 0; i < n; i++) {
      if (parent[i] !== i) {
        edges.push({
          id: `${i}->${parent[i]}`,
          x1: positions[i].x,
          y1: positions[i].y,
          x2: positions[parent[i]].x,
          y2: positions[parent[i]].y,
          highlighted: activeIds.includes(i) || compressedIds.includes(i)
        });
      }
    }

    return { nodes, edges, components: roots.length };
  }, [parent, rank, activeIds, rootIds, compressedIds]);

  const findAnimated = async (x: number, runId: number): Promise<number> => {
    const p = [...parentRef.current];
    const path: number[] = [];
    let curr = x;
    while (p[curr] !== curr) {
      path.push(curr);
      setActiveIds([...path]);
      setMessage(`find(${x}): at node ${curr}, moving to parent ${p[curr]}`);
      play('click');
      await wait(runId);
      curr = p[curr];
    }
    const root = curr;
    setRootIds(prev => Array.from(new Set([...prev, root])));
    setMessage(`find(${x}) reached root ${root}`);
    await wait(runId);

    // Path compression if path length > 1
    if (path.length > 1) {
      const nextP = [...parentRef.current];
      const compressed: number[] = [];
      for (const node of path) {
        if (nextP[node] !== root) {
          nextP[node] = root;
          compressed.push(node);
        }
      }
      if (compressed.length > 0) {
        parentRef.current = nextP;
        setParent(nextP);
        setCompressedIds(compressed);
        setMessage(`Path Compression: attached [${compressed.join(', ')}] directly to root ${root}!`);
        play('pop');
        await wait(runId);
      }
    }

    return root;
  };

  const union = async (a: number, b: number) => {
    if (isBusy || a === b) return;
    const runId = ++runIdRef.current;
    setIsBusy(true);
    setActiveIds([]);
    setRootIds([]);
    setCompressedIds([]);

    try {
      setMessage(`Union(${a}, ${b}): finding roots...`);
      const ra = await findAnimated(a, runId);
      const rb = await findAnimated(b, runId);

      if (ra === rb) {
        setMessage(`${a} and ${b} are already in the same set (root ${ra}).`);
        play('error');
      } else {
        const nextP = [...parentRef.current];
        const nextR = [...rankRef.current];
        if (nextR[ra] < nextR[rb]) {
          nextP[ra] = rb;
          setMessage(`rank[${ra}] < rank[${rb}]: attaching root ${ra} under ${rb}`);
        } else if (nextR[ra] > nextR[rb]) {
          nextP[rb] = ra;
          setMessage(`rank[${ra}] > rank[${rb}]: attaching root ${rb} under ${ra}`);
        } else {
          nextP[rb] = ra;
          nextR[ra]++;
          setMessage(`Equal rank: attaching ${rb} under ${ra} and incrementing rank[${ra}] = ${nextR[ra]}`);
        }
        parentRef.current = nextP;
        rankRef.current = nextR;
        setParent(nextP);
        setRank(nextR);
        play('success');
        await wait(runId);
      }
    } catch (e) {}

    setActiveIds([]);
    setRootIds([]);
    setCompressedIds([]);
    setIsBusy(false);
  };

  const find = async (x: number) => {
    if (isBusy) return;
    const runId = ++runIdRef.current;
    setIsBusy(true);
    setActiveIds([]);
    setRootIds([]);
    setCompressedIds([]);
    try {
      const r = await findAnimated(x, runId);
      setMessage(`Root of ${x} is ${r}.`);
      play('success');
    } catch (e) {}
    setActiveIds([]);
    setRootIds([]);
    setCompressedIds([]);
    setIsBusy(false);
  };

  const connected = async (a: number, b: number) => {
    if (isBusy) return;
    const runId = ++runIdRef.current;
    setIsBusy(true);
    setActiveIds([]);
    setRootIds([]);
    setCompressedIds([]);
    try {
      const ra = await findAnimated(a, runId);
      const rb = await findAnimated(b, runId);
      if (ra === rb) {
        setMessage(`Connected! ${a} and ${b} share root ${ra}.`);
        play('success');
      } else {
        setMessage(`Not connected (${a} -> ${ra}, ${b} -> ${rb}).`);
        play('error');
      }
    } catch (e) {}
    setActiveIds([]);
    setRootIds([]);
    setCompressedIds([]);
    setIsBusy(false);
  };

  const runDemo = async () => {
    if (isBusy) return;
    const runId = ++runIdRef.current;
    const initP = Array.from({ length: INITIAL_COUNT }, (_, i) => i);
    const initR = Array(INITIAL_COUNT).fill(0);
    parentRef.current = initP;
    rankRef.current = initR;
    setParent(initP);
    setRank(initR);
    setIsBusy(true);

    const ops: [number, number][] = [[0, 1], [2, 3], [1, 3], [4, 5], [6, 7], [5, 7], [3, 7]];
    try {
      for (const [u, v] of ops) {
        setActiveIds([]);
        setRootIds([]);
        setCompressedIds([]);
        setMessage(`Demo Union(${u}, ${v})`);
        const ra = await findAnimated(u, runId);
        const rb = await findAnimated(v, runId);
        if (ra !== rb) {
          const np = [...parentRef.current];
          const nr = [...rankRef.current];
          if (nr[ra] < nr[rb]) np[ra] = rb;
          else if (nr[ra] > nr[rb]) np[rb] = ra;
          else { np[rb] = ra; nr[ra]++; }
          parentRef.current = np;
          rankRef.current = nr;
          setParent(np);
          setRank(nr);
          play('insert');
          await wait(runId);
        }
      }
      setMessage('Demo complete! Try Find(3) or Find(7) to trigger Path Compression.');
      play('success');
    } catch (e) {}

    setActiveIds([]);
    setRootIds([]);
    setCompressedIds([]);
    setIsBusy(false);
  };

  const reset = useCallback(() => {
    runIdRef.current++;
    const initP = Array.from({ length: INITIAL_COUNT }, (_, i) => i);
    const initR = Array(INITIAL_COUNT).fill(0);
    parentRef.current = initP;
    rankRef.current = initR;
    setParent(initP);
    setRank(initR);
    setActiveIds([]);
    setRootIds([]);
    setCompressedIds([]);
    setIsBusy(false);
    setMessage('Reset: 8 disjoint singleton sets.');
  }, []);

  const layout = computeLayout();

  return {
    count: INITIAL_COUNT,
    nodes: layout.nodes,
    edges: layout.edges,
    components: layout.components,
    isBusy,
    message,
    speed,
    setSpeed,
    union,
    find,
    connected,
    runDemo,
    reset
  };
};
