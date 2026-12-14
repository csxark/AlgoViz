import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GraphNode, GraphEdge, AlgorithmStep, AlgorithmType, GraphState, StructureState, DijkstraTableItem } from '../types';

const INITIAL_NODES: GraphNode[] = [
  { id: 'A', label: 'A', x: 250, y: 100, state: 'default' },
  { id: 'B', label: 'B', x: 150, y: 250, state: 'default' },
  { id: 'C', label: 'C', x: 350, y: 250, state: 'default' },
  { id: 'D', label: 'D', x: 100, y: 400, state: 'default' },
  { id: 'E', label: 'E', x: 250, y: 400, state: 'default' },
  { id: 'F', label: 'F', x: 400, y: 400, state: 'default' },
];

const INITIAL_EDGES: GraphEdge[] = [
  { id: 'A-B', source: 'A', target: 'B', weight: 4, state: 'default' },
  { id: 'A-C', source: 'A', target: 'C', weight: 2, state: 'default' },
  { id: 'B-D', source: 'B', target: 'D', weight: 3, state: 'default' },
  { id: 'B-E', source: 'B', target: 'E', weight: 3, state: 'default' },
  { id: 'C-E', source: 'C', target: 'E', weight: 1, state: 'default' },
  { id: 'C-F', source: 'C', target: 'F', weight: 5, state: 'default' },
  { id: 'E-F', source: 'E', target: 'F', weight: 1, state: 'default' },
];

export const useGraph = () => {
  const [nodes, setNodes] = useState<GraphNode[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<GraphEdge[]>(INITIAL_EDGES);
  
  // Interaction State
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const dragOffset = useRef<{ x: number, y: number }>({ x: 0, y: 0 });

  // Animation State
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [activeAlgorithm, setActiveAlgorithm] = useState<AlgorithmType>('bfs');
  const [isDirected, setIsDirected] = useState(false);
  const timerRef = useRef<number | null>(null);

  // --- Graph Manipulation ---

  const addNode = (x: number, y: number) => {
    const label = String.fromCharCode(65 + nodes.length + Math.floor(nodes.length / 26) * 26); // A, B, C...
    const newNode: GraphNode = {
      id: `n-${Date.now()}`,
      label: nodes.length < 26 ? label : `N${nodes.length}`,
      x,
      y,
      state: 'default'
    };
    setNodes(prev => [...prev, newNode]);
  };

  const removeNode = (id: string) => {
    setNodes(prev => prev.filter(n => n.id !== id));
    setEdges(prev => prev.filter(e => e.source !== id && e.target !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  const toggleEdge = (sourceId: string, targetId: string) => {
    const existingEdge = edges.find(
      e => isDirected
        ? (e.source === sourceId && e.target === targetId)
        : ((e.source === sourceId && e.target === targetId) || (e.source === targetId && e.target === sourceId))
    );

    if (existingEdge) {
      setEdges(prev => prev.filter(e => e.id !== existingEdge.id));
    } else {
      const newEdge: GraphEdge = {
        id: `${sourceId}-${targetId}-${Date.now()}`,
        source: sourceId,
        target: targetId,
        weight: Math.floor(Math.random() * 9) + 1, // Random weight 1-9
        state: 'default'
      };
      setEdges(prev => [...prev, newEdge]);
    }
  };

  // --- Algorithmic Logic ---

  const generateSteps = (
    algoType: AlgorithmType, 
    startNodeId: string
  ) => {
    setActiveAlgorithm(algoType);
    const newSteps: AlgorithmStep[] = [];
    
    const record = (
      currentNodes: GraphNode[], 
      currentEdges: GraphEdge[], 
      structure: StructureState, 
      message: string,
      structureType: 'queue' | 'stack' | 'table' | 'mst' | 'order' = 'queue'
    ) => {
      newSteps.push({
        graphState: { 
          nodes: currentNodes.map(n => ({...n})), 
          edges: currentEdges.map(e => ({...e})) 
        },
        structureState: JSON.parse(JSON.stringify(structure)),
        structureType,
        message
      });
    };

    let currentNodes: GraphNode[] = nodes.map(n => ({ ...n, state: 'default', distance: Infinity }));
    let currentEdges: GraphEdge[] = edges.map(e => ({ ...e, state: 'default' }));

    const startNode = currentNodes.find(n => n.id === startNodeId);
    if (!startNode) return;

    if (algoType === 'bfs') {
      const queue: string[] = [startNodeId];
      const visited = new Set<string>([startNodeId]);
      startNode.state = 'start';
      record(currentNodes, currentEdges, queue, `Start BFS at ${startNode.label}`, 'queue');

      while (queue.length > 0) {
        const currId = queue[0];
        const currNode = currentNodes.find(n => n.id === currId)!;
        currNode.state = 'current';
        record(currentNodes, currentEdges, queue, `Visiting ${currNode.label}`, 'queue');
        
        queue.shift();
        currNode.state = 'visited';

        const neighbors = currentEdges
          .filter(e => isDirected ? e.source === currId : (e.source === currId || e.target === currId))
          .map(e => {
            const neighborId = e.source === currId ? e.target : e.source;
            return { id: neighborId, edgeId: e.id };
          });

        for (const { id: nextId, edgeId } of neighbors) {
          if (!visited.has(nextId)) {
            visited.add(nextId);
            queue.push(nextId);
            const nextNode = currentNodes.find(n => n.id === nextId)!;
            nextNode.state = 'queued';
            const edge = currentEdges.find(e => e.id === edgeId)!;
            edge.state = 'traversed';
            record(currentNodes, currentEdges, queue, `Queueing neighbor ${nextNode.label}`, 'queue');
          }
        }
      }
      record(currentNodes, currentEdges, [], "BFS Traversal Complete", 'queue');
    }

    if (algoType === 'dfs') {
      const stack: string[] = [startNodeId];
      const visited = new Set<string>();
      record(currentNodes, currentEdges, stack, `Push start node ${startNode.label}`, 'stack');

      while (stack.length > 0) {
        const currId = stack.pop()!;
        const currNode = currentNodes.find(n => n.id === currId)!;

        if (!visited.has(currId)) {
          visited.add(currId);
          currNode.state = 'current';
          record(currentNodes, currentEdges, stack, `Pop and visit ${currNode.label}`, 'stack');
          currNode.state = 'visited';

          const neighbors = currentEdges
            .filter(e => isDirected ? e.source === currId : (e.source === currId || e.target === currId))
            .map(e => e.source === currId ? e.target : e.source);

          let added = false;
          for (const nextId of neighbors) {
            if (!visited.has(nextId)) {
               stack.push(nextId);
               const nextNode = currentNodes.find(n => n.id === nextId)!;
               if (nextNode.state !== 'visited') nextNode.state = 'queued';
               added = true;
            }
          }
          if(added) record(currentNodes, currentEdges, stack, `Push neighbors of ${currNode.label}`, 'stack');
          else record(currentNodes, currentEdges, stack, `Backtracking from ${currNode.label}`, 'stack');
        }
      }
      record(currentNodes, currentEdges, [], "DFS Traversal Complete", 'stack');
    }

    if (algoType === 'dijkstra') {
      startNode.distance = 0;
      startNode.state = 'start';
      let pq: DijkstraTableItem[] = [{ id: startNodeId, dist: 0 }];
      const visited = new Set<string>();
      
      record(currentNodes, currentEdges, pq, `Initialize distances. Start: 0`, 'table');

      while (pq.length > 0) {
        pq.sort((a, b) => a.dist - b.dist);
        const { id: currId, dist } = pq.shift()!;
        
        if (visited.has(currId)) continue;
        visited.add(currId);

        const currNode = currentNodes.find(n => n.id === currId)!;
        currNode.state = 'current';
        record(currentNodes, currentEdges, pq, `Visit closest node: ${currNode.label} (dist: ${dist})`, 'table');
        currNode.state = 'visited';

        const neighbors = currentEdges
          .filter(e => isDirected ? e.source === currId : (e.source === currId || e.target === currId))
          .map(e => ({ 
             id: e.source === currId ? e.target : e.source, 
             weight: e.weight,
             edgeId: e.id 
          }));

        for (const { id: nextId, weight, edgeId } of neighbors) {
           if (!visited.has(nextId)) {
             const nextNode = currentNodes.find(n => n.id === nextId)!;
             const newDist = dist + weight;
             
             if (newDist < (nextNode.distance || Infinity)) {
               nextNode.distance = newDist;
               pq.push({ id: nextId, dist: newDist });
               const edge = currentEdges.find(e => e.id === edgeId)!;
               edge.state = 'traversed';
               record(currentNodes, currentEdges, pq, `Update ${nextNode.label} dist to ${newDist}`, 'table');
             }
           }
        }
      }
      record(currentNodes, currentEdges, [], "Shortest paths calculated", 'table');
    }

    if (algoType === 'prim') {
      const inMST = new Set<string>([startNodeId]);
      const mstList: DijkstraTableItem[] = [];
      let totalWeight = 0;
      startNode.state = 'start';
      record(currentNodes, currentEdges, mstList, `Prim's MST starting from ${startNode.label}`, 'mst');

      while (inMST.size < currentNodes.length) {
        let minEdge: GraphEdge | null = null;
        let nextNodeId: string | null = null;

        for (const e of currentEdges) {
          const sIn = inMST.has(e.source);
          const tIn = inMST.has(e.target);
          if (sIn !== tIn) {
            if (!minEdge || e.weight < minEdge.weight) {
              minEdge = e;
              nextNodeId = sIn ? e.target : e.source;
            }
          }
        }

        if (!minEdge || !nextNodeId) break;

        minEdge.state = 'traversed';
        const targetNode = currentNodes.find(n => n.id === nextNodeId)!;
        targetNode.state = 'current';
        record(currentNodes, currentEdges, mstList, `Checking min cut edge (${minEdge.source}-${minEdge.target}, w=${minEdge.weight})`, 'mst');

        inMST.add(nextNodeId);
        minEdge.state = 'path';
        targetNode.state = 'visited';
        totalWeight += minEdge.weight;
        const sLabel = currentNodes.find(n => n.id === minEdge.source)?.label || minEdge.source;
        const tLabel = currentNodes.find(n => n.id === minEdge.target)?.label || minEdge.target;
        mstList.push({ id: `${sLabel} - ${tLabel}`, dist: minEdge.weight });
        record(currentNodes, currentEdges, mstList, `Added edge ${sLabel}-${tLabel} (Total MST: ${totalWeight})`, 'mst');
      }
      record(currentNodes, currentEdges, mstList, `Prim's MST Complete! Total Weight: ${totalWeight}`, 'mst');
    }

    if (algoType === 'kruskal') {
      const parent: Record<string, string> = {};
      currentNodes.forEach(n => { parent[n.id] = n.id; });
      const find = (x: string): string => {
        if (parent[x] !== x) parent[x] = find(parent[x]);
        return parent[x];
      };
      const union = (a: string, b: string) => {
        const ra = find(a);
        const rb = find(b);
        if (ra !== rb) parent[ra] = rb;
      };

      const sortedEdges = [...currentEdges].sort((a, b) => a.weight - b.weight);
      const mstList: DijkstraTableItem[] = [];
      let totalWeight = 0;

      record(currentNodes, currentEdges, mstList, `Sorted ${sortedEdges.length} edges by ascending weight`, 'mst');

      for (const edge of sortedEdges) {
        const eRef = currentEdges.find(e => e.id === edge.id)!;
        const sNode = currentNodes.find(n => n.id === edge.source)!;
        const tNode = currentNodes.find(n => n.id === edge.target)!;
        eRef.state = 'traversed';
        record(currentNodes, currentEdges, mstList, `Inspecting edge ${sNode.label}-${tNode.label} (w=${edge.weight})`, 'mst');

        if (find(edge.source) !== find(edge.target)) {
          union(edge.source, edge.target);
          eRef.state = 'path';
          sNode.state = 'visited';
          tNode.state = 'visited';
          totalWeight += edge.weight;
          mstList.push({ id: `${sNode.label} - ${tNode.label}`, dist: edge.weight });
          record(currentNodes, currentEdges, mstList, `Accepted ${sNode.label}-${tNode.label} (Total MST: ${totalWeight})`, 'mst');
        } else {
          eRef.state = 'default';
          record(currentNodes, currentEdges, mstList, `Skipped ${sNode.label}-${tNode.label} (would form cycle)`, 'mst');
        }
      }
      record(currentNodes, currentEdges, mstList, `Kruskal's MST Complete! Total Weight: ${totalWeight}`, 'mst');
    }

    if (algoType === 'bellman-ford') {
      startNode.distance = 0;
      startNode.state = 'start';
      const distSnapshot = (): DijkstraTableItem[] =>
        currentNodes.map(n => ({ id: n.label, dist: n.distance ?? Infinity }));

      record(currentNodes, currentEdges, distSnapshot(), `Bellman-Ford: dist[${startNode.label}] = 0`, 'table');

      const directedEdges = isDirected
        ? currentEdges
        : currentEdges.flatMap(e => [
            { ...e, u: e.source, v: e.target },
            { ...e, u: e.target, v: e.source }
          ]);

      const V = currentNodes.length;
      for (let iter = 1; iter <= V - 1; iter++) {
        let updated = false;
        for (const e of directedEdges) {
          const uId = 'u' in e ? (e as any).u : e.source;
          const vId = 'v' in e ? (e as any).v : e.target;
          const uNode = currentNodes.find(n => n.id === uId)!;
          const vNode = currentNodes.find(n => n.id === vId)!;
          const eRef = currentEdges.find(edge => edge.id === e.id)!;

          if ((uNode.distance ?? Infinity) !== Infinity && (uNode.distance! + e.weight) < (vNode.distance ?? Infinity)) {
            vNode.distance = uNode.distance! + e.weight;
            vNode.state = 'visited';
            eRef.state = 'path';
            updated = true;
            record(currentNodes, currentEdges, distSnapshot(), `Pass ${iter}: Relaxed ${uNode.label}->${vNode.label} (dist=${vNode.distance})`, 'table');
          }
        }
        if (!updated) break;
      }

      // Negative cycle check
      let hasNegCycle = false;
      for (const e of directedEdges) {
        const uId = 'u' in e ? (e as any).u : e.source;
        const vId = 'v' in e ? (e as any).v : e.target;
        const uNode = currentNodes.find(n => n.id === uId)!;
        const vNode = currentNodes.find(n => n.id === vId)!;
        if ((uNode.distance ?? Infinity) !== Infinity && (uNode.distance! + e.weight) < (vNode.distance ?? Infinity)) {
          hasNegCycle = true;
          break;
        }
      }
      record(
        currentNodes,
        currentEdges,
        distSnapshot(),
        hasNegCycle ? 'Negative weight cycle detected!' : 'Bellman-Ford Shortest Paths Complete',
        'table'
      );
    }

    if (algoType === 'toposort') {
      const indeg: Record<string, number> = {};
      currentNodes.forEach(n => { indeg[n.id] = 0; });
      currentEdges.forEach(e => { indeg[e.target] = (indeg[e.target] || 0) + 1; });

      const queue: string[] = currentNodes.filter(n => indeg[n.id] === 0).map(n => n.id);
      const order: string[] = [];
      queue.forEach(id => {
        const n = currentNodes.find(x => x.id === id);
        if (n) n.state = 'queued';
      });
      record(currentNodes, currentEdges, queue.map(id => currentNodes.find(n => n.id === id)?.label || id), `Kahn's Init: ${queue.length} node(s) with in-degree 0`, 'order');

      while (queue.length > 0) {
        const uId = queue.shift()!;
        const uNode = currentNodes.find(n => n.id === uId)!;
        uNode.state = 'visited';
        order.push(uNode.label);
        record(currentNodes, currentEdges, [...order], `Popped ${uNode.label} -> Order: [${order.join(' → ')}]`, 'order');

        for (const e of currentEdges.filter(edge => edge.source === uId)) {
          e.state = 'path';
          indeg[e.target]--;
          if (indeg[e.target] === 0) {
            queue.push(e.target);
            const vNode = currentNodes.find(n => n.id === e.target)!;
            vNode.state = 'queued';
            record(currentNodes, currentEdges, [...order], `In-degree of ${vNode.label} reached 0 -> queued`, 'order');
          }
        }
      }

      const msg = order.length === currentNodes.length
        ? `Topological Order: ${order.join(' → ')}`
        : 'Cycle detected! Full topological ordering impossible.';
      record(currentNodes, currentEdges, order, msg, 'order');
    }

    if (algoType === 'cycle') {
      if (isDirected) {
        const color: Record<string, 0 | 1 | 2> = {};
        currentNodes.forEach(n => { color[n.id] = 0; });
        let foundCycle = false;

        const dfsDir = (uId: string) => {
          if (foundCycle) return;
          color[uId] = 1;
          const uNode = currentNodes.find(n => n.id === uId)!;
          uNode.state = 'current';
          record(currentNodes, currentEdges, Object.keys(color).filter(k => color[k] === 1), `Exploring ${uNode.label} (GRAY / active recursion)`, 'stack');

          for (const e of currentEdges.filter(edge => edge.source === uId)) {
            const vId = e.target;
            const vNode = currentNodes.find(n => n.id === vId)!;
            if (color[vId] === 1) {
              e.state = 'path';
              vNode.state = 'target';
              foundCycle = true;
              record(currentNodes, currentEdges, [uNode.label, vNode.label], `Back-edge ${uNode.label} -> ${vNode.label}: CYCLE DETECTED!`, 'stack');
              return;
            }
            if (color[vId] === 0) {
              e.state = 'traversed';
              dfsDir(vId);
            }
          }
          color[uId] = 2;
          uNode.state = 'visited';
        };

        for (const n of currentNodes) {
          if (color[n.id] === 0 && !foundCycle) dfsDir(n.id);
        }
        record(currentNodes, currentEdges, [], foundCycle ? 'Directed Cycle Confirmed!' : 'Acyclic Directed Graph (DAG)', 'stack');
      } else {
        const parent: Record<string, string> = {};
        currentNodes.forEach(n => { parent[n.id] = n.id; });
        const find = (x: string): string => (parent[x] === x ? x : (parent[x] = find(parent[x])));
        let foundCycle = false;

        for (const e of currentEdges) {
          const s = currentNodes.find(n => n.id === e.source)!;
          const t = currentNodes.find(n => n.id === e.target)!;
          e.state = 'traversed';
          const rs = find(e.source);
          const rt = find(e.target);
          if (rs === rt) {
            e.state = 'path';
            s.state = 'target';
            t.state = 'target';
            foundCycle = true;
            record(currentNodes, currentEdges, [s.label, t.label], `Edge ${s.label}-${t.label} connects same component: CYCLE DETECTED!`, 'stack');
            break;
          } else {
            parent[rs] = rt;
            s.state = 'visited';
            t.state = 'visited';
            record(currentNodes, currentEdges, [s.label, t.label], `Union(${s.label}, ${t.label}) — no cycle yet`, 'stack');
          }
        }
        if (!foundCycle) {
          record(currentNodes, currentEdges, [], 'No cycles found (Forest / Tree)', 'stack');
        }
      }
    }

    setSteps(newSteps);
    setCurrentStepIndex(0);
    setIsPlaying(true);
  };

  const handleNodeMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) return;
    setDraggingNodeId(id);
  };

  const handleNodeClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) return;
    if (selectedNodeId === null) setSelectedNodeId(id);
    else if (selectedNodeId === id) setSelectedNodeId(null);
    else {
      toggleEdge(selectedNodeId, id);
      setSelectedNodeId(null);
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isPlaying) return;
    const pt = e.currentTarget.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(e.currentTarget.getScreenCTM()?.inverse());
    dragOffset.current = { x: svgP.x, y: svgP.y };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!draggingNodeId) return;
    const pt = e.currentTarget.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(e.currentTarget.getScreenCTM()?.inverse());
    setNodes(prev => prev.map(n => n.id === draggingNodeId ? { ...n, x: svgP.x, y: svgP.y } : n));
  };

  const handleCanvasMouseUp = () => {
    setDraggingNodeId(null);
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isPlaying || draggingNodeId) return;
    if (selectedNodeId) {
      setSelectedNodeId(null);
      return;
    }
    const pt = e.currentTarget.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(e.currentTarget.getScreenCTM()?.inverse());
    addNode(svgP.x, svgP.y);
  };

  const handleNodeTouchStart = (id: string, e: React.TouchEvent) => {
    e.stopPropagation();
    if (isPlaying) return;
    setDraggingNodeId(id);
    setSelectedNodeId(prev => prev === id ? null : id);
  };

  const handleCanvasTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    if (isPlaying) return;
    if (e.touches.length > 1) return;
    const touch = e.touches[0];
    const pt = e.currentTarget.createSVGPoint();
    pt.x = touch.clientX;
    pt.y = touch.clientY;
    const svgP = pt.matrixTransform(e.currentTarget.getScreenCTM()?.inverse());
    dragOffset.current = { x: svgP.x, y: svgP.y };
  };

  const handleCanvasTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    if (!draggingNodeId) return;
    const touch = e.touches[0];
    const pt = e.currentTarget.createSVGPoint();
    pt.x = touch.clientX;
    pt.y = touch.clientY;
    const svgP = pt.matrixTransform(e.currentTarget.getScreenCTM()?.inverse());
    setNodes(prev => prev.map(n => n.id === draggingNodeId ? { ...n, x: svgP.x, y: svgP.y } : n));
  };

  const handleCanvasTouchEnd = () => {
    setDraggingNodeId(null);
  };

  const stop = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setCurrentStepIndex(prev => {
          if (prev >= steps.length - 1) {
            stop();
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => stop();
  }, [isPlaying, steps.length, speed]);

  const reset = () => {
    stop();
    setSteps([]);
    setCurrentStepIndex(0);
    setNodes(prev => prev.map(n => ({...n, state: 'default', distance: undefined})));
    setEdges(prev => prev.map(e => ({...e, state: 'default'})));
    setSelectedNodeId(null);
  };

  const loadPreset = (type: 'social' | 'map' | 'tree' | 'dag') => {
    reset();
    if (type === 'dag') {
      setIsDirected(true);
      setNodes([
        { id: 'A', label: 'A', x: 120, y: 120, state: 'default' },
        { id: 'B', label: 'B', x: 120, y: 300, state: 'default' },
        { id: 'C', label: 'C', x: 290, y: 120, state: 'default' },
        { id: 'D', label: 'D', x: 290, y: 300, state: 'default' },
        { id: 'E', label: 'E', x: 460, y: 210, state: 'default' },
      ]);
      setEdges([
        { id: 'd1', source: 'A', target: 'C', weight: 2, state: 'default' },
        { id: 'd2', source: 'B', target: 'C', weight: 3, state: 'default' },
        { id: 'd3', source: 'B', target: 'D', weight: 1, state: 'default' },
        { id: 'd4', source: 'C', target: 'E', weight: 4, state: 'default' },
        { id: 'd5', source: 'D', target: 'E', weight: 2, state: 'default' },
      ]);
    } else if (type === 'tree') {
      setIsDirected(false);
      setNodes([
        { id: '1', label: 'Root', x: 250, y: 50, state: 'default' },
        { id: '2', label: 'L', x: 150, y: 150, state: 'default' },
        { id: '3', label: 'R', x: 350, y: 150, state: 'default' },
        { id: '4', label: 'LL', x: 100, y: 250, state: 'default' },
        { id: '5', label: 'LR', x: 200, y: 250, state: 'default' }
      ]);
      setEdges([
        { id: 'e1', source: '1', target: '2', weight: 1, state: 'default' },
        { id: 'e2', source: '1', target: '3', weight: 1, state: 'default' },
        { id: 'e3', source: '2', target: '4', weight: 1, state: 'default' },
        { id: 'e4', source: '2', target: '5', weight: 1, state: 'default' }
      ]);
    } else {
      setIsDirected(false);
      setNodes(INITIAL_NODES);
      setEdges(INITIAL_EDGES);
    }
  };

  const currentStep = steps[currentStepIndex];
  const activeNodes = currentStep ? currentStep.graphState.nodes : nodes;
  const activeEdges = currentStep ? currentStep.graphState.edges : edges;

  return {
    nodes: activeNodes,
    edges: activeEdges,
    selectedNodeId,
    isPlaying,
    currentStepIndex,
    totalSteps: steps.length,
    currentStep,
    activeAlgorithm,
    isDirected,
    setIsDirected: (d: boolean) => { reset(); setIsDirected(d); },
    speed,
    setSpeed,
    handlers: {
      handleCanvasClick,
      handleCanvasMouseDown,
      handleCanvasMouseMove,
      handleCanvasMouseUp,
      handleNodeClick,
      handleNodeMouseDown,
      handleCanvasTouchStart,
      handleCanvasTouchMove,
      handleCanvasTouchEnd,
      handleNodeTouchStart,
      removeNode
    },
    runAlgorithm: generateSteps,
    reset,
    loadPreset,
    stop,
    stepForward: () => { stop(); setCurrentStepIndex(p => Math.min(p + 1, steps.length - 1)); },
    stepBackward: () => { stop(); setCurrentStepIndex(p => Math.max(p - 1, 0)); }
  };
};
