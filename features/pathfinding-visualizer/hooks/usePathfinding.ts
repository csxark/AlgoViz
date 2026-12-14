import { useState, useCallback, useRef, useEffect } from 'react';
import { GridCell, AlgorithmType, MouseMode, CellType } from '../types';
import { useSound } from '../../../shared/context/SoundContext';

// Helper to determine grid size based on viewport
const getGridDimensions = () => {
  if (typeof window === 'undefined') return { rows: 20, cols: 40 };
  const width = window.innerWidth;

  if (width < 640) return { rows: 25, cols: 15 }; // Vertical for mobile
  if (width < 1024) return { rows: 25, cols: 30 }; // Tablet
  return { rows: 22, cols: 50 }; // Desktop
};

export const usePathfinding = () => {
  const [dimensions, setDimensions] = useState(getGridDimensions());
  const [grid, setGrid] = useState<GridCell[][]>([]);

  const getInitialNodes = (rows: number, cols: number) => ({
    start: { row: Math.floor(rows * 0.2), col: Math.floor(cols / 2) },
    finish: { row: Math.floor(rows * 0.8), col: Math.floor(cols / 2) }
  });

  const [startNode, setStartNode] = useState(getInitialNodes(dimensions.rows, dimensions.cols).start);
  const [finishNode, setFinishNode] = useState(getInitialNodes(dimensions.rows, dimensions.cols).finish);

  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [stats, setStats] = useState({ visited: 0, length: 0 });
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('dijkstra');
  const [speed, setSpeed] = useState(20);

  const isMousePressed = useRef(false);
  const mouseMode = useRef<MouseMode>('idle');
  const timeoutsRef = useRef<number[]>([]);
  const { play } = useSound();

  const clearScheduledTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((id) => clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledTimeouts();
  }, [clearScheduledTimeouts]);

  useEffect(() => {
    const handleResize = () => {
      const newDims = getGridDimensions();
      if (newDims.rows !== dimensions.rows || newDims.cols !== dimensions.cols) {
        setDimensions(newDims);
        const { start, finish } = getInitialNodes(newDims.rows, newDims.cols);
        setStartNode(start);
        setFinishNode(finish);
      }
    };

    let timeoutId: number;
    const debouncedResize = () => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(handleResize, 200);
    };

    window.addEventListener('resize', debouncedResize);
    return () => {
      window.removeEventListener('resize', debouncedResize);
      clearTimeout(timeoutId);
    };
  }, [dimensions]);

  const createNode = useCallback((row: number, col: number, sNode: {row:number, col:number}, fNode: {row:number, col:number}): GridCell => {
    return {
      row,
      col,
      type: (row === sNode.row && col === sNode.col) ? 'start' :
            (row === fNode.row && col === fNode.col) ? 'finish' : 'empty',
      distance: Infinity,
      isVisited: false,
      previousNode: null,
      fScore: Infinity,
      gScore: Infinity,
      hScore: Infinity
    };
  }, []);

  const resetGrid = useCallback((clearWalls = false) => {
    clearScheduledTimeouts();
    setIsRunning(false);
    const newGrid: GridCell[][] = [];
    for (let row = 0; row < dimensions.rows; row++) {
      const currentRow: GridCell[] = [];
      for (let col = 0; col < dimensions.cols; col++) {
        const node = createNode(row, col, startNode, finishNode);
        if (!clearWalls && grid[row] && grid[row][col] && grid[row][col].type === 'wall') {
          node.type = 'wall';
        }
        currentRow.push(node);
      }
      newGrid.push(currentRow);
    }
    setGrid(newGrid);
    setIsFinished(false);
    setStats({ visited: 0, length: 0 });
  }, [dimensions, startNode, finishNode, grid, createNode, clearScheduledTimeouts]);

  useEffect(() => {
    if (grid.length !== dimensions.rows || (grid[0] && grid[0].length !== dimensions.cols)) {
      resetGrid(true);
    }
  }, [dimensions, resetGrid, grid]);

  const handleMouseDown = (row: number, col: number) => {
    if (isRunning) return;
    isMousePressed.current = true;
    if (row === startNode.row && col === startNode.col) mouseMode.current = 'moveStart';
    else if (row === finishNode.row && col === finishNode.col) mouseMode.current = 'moveFinish';
    else { mouseMode.current = 'wall'; toggleWall(row, col); }
  };

  const handleMouseEnter = (row: number, col: number) => {
    if (!isMousePressed.current || isRunning) return;
    if (row < 0 || row >= dimensions.rows || col < 0 || col >= dimensions.cols) return;

    if (mouseMode.current === 'moveStart') {
      if (grid[row][col].type !== 'wall' && grid[row][col].type !== 'finish') {
        const newGrid = grid.map(r => r.map(c => ({...c})));
        newGrid[startNode.row][startNode.col].type = 'empty';
        newGrid[row][col].type = 'start';
        setStartNode({ row, col });
        setGrid(newGrid);
      }
    } else if (mouseMode.current === 'moveFinish') {
      if (grid[row][col].type !== 'wall' && grid[row][col].type !== 'start') {
        const newGrid = grid.map(r => r.map(c => ({...c})));
        newGrid[finishNode.row][finishNode.col].type = 'empty';
        newGrid[row][col].type = 'finish';
        setFinishNode({ row, col });
        setGrid(newGrid);
      }
    } else if (mouseMode.current === 'wall') {
      toggleWall(row, col);
    }
  };

  const handleMouseUp = () => { isMousePressed.current = false; mouseMode.current = 'idle'; };

  const toggleWall = (row: number, col: number) => {
    if (row < 0 || row >= dimensions.rows || col < 0 || col >= dimensions.cols) return;
    if (grid[row][col].type === 'start' || grid[row][col].type === 'finish') return;
    const newGrid = grid.map(r => r.map(c => ({...c})));
    newGrid[row][col].type = newGrid[row][col].type === 'wall' ? 'empty' : 'wall';
    setGrid(newGrid);
    play('click');
  };

  const getNeighbors = (node: GridCell, currentGrid: GridCell[][]) => {
    const neighbors: GridCell[] = [];
    const { row, col } = node;
    if (row > 0) neighbors.push(currentGrid[row - 1][col]);
    if (row < dimensions.rows - 1) neighbors.push(currentGrid[row + 1][col]);
    if (col > 0) neighbors.push(currentGrid[row][col - 1]);
    if (col < dimensions.cols - 1) neighbors.push(currentGrid[row][col + 1]);
    return neighbors.filter(neighbor => !neighbor.isVisited && neighbor.type !== 'wall');
  };

  const getOpenNeighbors = (node: GridCell, currentGrid: GridCell[][]) => {
    const neighbors: GridCell[] = [];
    const { row, col } = node;
    if (row > 0) neighbors.push(currentGrid[row - 1][col]);
    if (row < dimensions.rows - 1) neighbors.push(currentGrid[row + 1][col]);
    if (col > 0) neighbors.push(currentGrid[row][col - 1]);
    if (col < dimensions.cols - 1) neighbors.push(currentGrid[row][col + 1]);
    return neighbors.filter(neighbor => neighbor.type !== 'wall');
  };

  const manhattanDistance = (nodeA: GridCell, nodeB: GridCell) =>
    Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);

  const getAllNodes = (g: GridCell[][]) => {
    const ns = [];
    for (const row of g) for (const node of row) ns.push(node);
    return ns;
  };

  const updateNodeState = (r: number, c: number, type: CellType) => {
    setGrid(prev => {
      const g = prev.map(row => [...row]);
      if (g[r] && g[r][c]) g[r][c] = { ...g[r][c], type };
      return g;
    });
  };

  const animatePathList = (path: GridCell[], visitedCount: number) => {
    if (path.length <= 1) {
      setStats({ visited: visitedCount, length: 0 });
      setIsRunning(false);
      setIsFinished(true);
      play('error');
      return;
    }

    setStats({ visited: visitedCount, length: path.length });
    for (let i = 0; i < path.length; i++) {
      const t = window.setTimeout(() => {
        if (path[i].type !== 'start' && path[i].type !== 'finish') {
          updateNodeState(path[i].row, path[i].col, 'path');
        }
        if (i === path.length - 1) {
          setIsRunning(false);
          setIsFinished(true);
          play('success');
        }
      }, 45 * i);
      timeoutsRef.current.push(t);
    }
  };

  const runAlgorithm = async () => {
    if (isRunning) return;
    clearScheduledTimeouts();
    setIsRunning(true);
    setIsFinished(false);
    setStats({ visited: 0, length: 0 });

    const newGrid: GridCell[][] = grid.map(row => row.map(node => ({
      ...node,
      isVisited: false,
      previousNode: null,
      distance: Infinity,
      fScore: Infinity,
      gScore: Infinity,
      hScore: Infinity,
      type: (node.type === 'visited' || node.type === 'path' || node.type === 'frontier') ? 'empty' : node.type
    })));
    setGrid(newGrid);

    const visitedNodesInOrder: GridCell[] = [];
    const start = newGrid[startNode.row][startNode.col];
    const finish = newGrid[finishNode.row][finishNode.col];
    let explicitPath: GridCell[] | null = null;

    if (algorithm === 'dijkstra') {
      start.distance = 0;
      const unvisitedNodes = getAllNodes(newGrid);
      while (unvisitedNodes.length) {
        unvisitedNodes.sort((a, b) => a.distance - b.distance);
        const closest = unvisitedNodes.shift();
        if (!closest || closest.distance === Infinity) break;
        closest.isVisited = true;
        visitedNodesInOrder.push(closest);
        if (closest === finish) break;
        for (const n of getNeighbors(closest, newGrid)) {
          n.distance = closest.distance + 1;
          n.previousNode = closest;
        }
      }
    } else if (algorithm === 'astar') {
      start.gScore = 0;
      start.fScore = manhattanDistance(start, finish);
      const openSet = [start];
      while (openSet.length > 0) {
        openSet.sort((a, b) => a.fScore - b.fScore);
        const current = openSet.shift()!;
        if (current.isVisited) continue;
        current.isVisited = true;
        visitedNodesInOrder.push(current);
        if (current === finish) break;
        for (const n of getNeighbors(current, newGrid)) {
          const tentativeG = current.gScore + 1;
          if (tentativeG < n.gScore) {
            n.previousNode = current;
            n.gScore = tentativeG;
            n.fScore = n.gScore + manhattanDistance(n, finish);
            if (!openSet.includes(n)) openSet.push(n);
          }
        }
      }
    } else if (algorithm === 'greedy') {
      start.hScore = manhattanDistance(start, finish);
      const openSet = [start];
      const inOpen = new Set<GridCell>([start]);
      while (openSet.length > 0) {
        openSet.sort((a, b) => a.hScore - b.hScore);
        const current = openSet.shift()!;
        if (current.isVisited) continue;
        current.isVisited = true;
        visitedNodesInOrder.push(current);
        if (current === finish) break;
        for (const n of getNeighbors(current, newGrid)) {
          if (!inOpen.has(n)) {
            n.previousNode = current;
            n.hScore = manhattanDistance(n, finish);
            openSet.push(n);
            inOpen.add(n);
          }
        }
      }
    } else if (algorithm === 'bfs') {
      const queue = [start];
      start.isVisited = true;
      while (queue.length) {
        const current = queue.shift()!;
        visitedNodesInOrder.push(current);
        if (current === finish) break;
        for (const n of getNeighbors(current, newGrid)) {
          n.isVisited = true;
          n.previousNode = current;
          queue.push(n);
        }
      }
    } else if (algorithm === 'bidirectional') {
      const qStart: GridCell[] = [start];
      const qEnd: GridCell[] = [finish];
      const visitedStart = new Set<GridCell>([start]);
      const visitedEnd = new Set<GridCell>([finish]);
      const parentStart = new Map<GridCell, GridCell | null>([[start, null]]);
      const parentEnd = new Map<GridCell, GridCell | null>([[finish, null]]);
      let meetingNode: GridCell | null = null;

      while (qStart.length > 0 && qEnd.length > 0 && !meetingNode) {
        // Expand 1 step from Start
        const sCurr = qStart.shift()!;
        visitedNodesInOrder.push(sCurr);
        if (visitedEnd.has(sCurr)) {
          meetingNode = sCurr;
          break;
        }
        for (const n of getOpenNeighbors(sCurr, newGrid)) {
          if (!visitedStart.has(n)) {
            visitedStart.add(n);
            parentStart.set(n, sCurr);
            qStart.push(n);
            if (visitedEnd.has(n)) {
              meetingNode = n;
              visitedNodesInOrder.push(n);
              break;
            }
          }
        }
        if (meetingNode) break;

        // Expand 1 step from Finish
        const eCurr = qEnd.shift()!;
        visitedNodesInOrder.push(eCurr);
        if (visitedStart.has(eCurr)) {
          meetingNode = eCurr;
          break;
        }
        for (const n of getOpenNeighbors(eCurr, newGrid)) {
          if (!visitedEnd.has(n)) {
            visitedEnd.add(n);
            parentEnd.set(n, eCurr);
            qEnd.push(n);
            if (visitedStart.has(n)) {
              meetingNode = n;
              visitedNodesInOrder.push(n);
              break;
            }
          }
        }
      }

      if (meetingNode) {
        const pathLeft: GridCell[] = [];
        let c: GridCell | null = meetingNode;
        while (c) {
          pathLeft.unshift(c);
          c = parentStart.get(c) || null;
        }
        const pathRight: GridCell[] = [];
        let c2: GridCell | null = parentEnd.get(meetingNode) || null;
        while (c2) {
          pathRight.push(c2);
          c2 = parentEnd.get(c2) || null;
        }
        explicitPath = [...pathLeft, ...pathRight];
      } else {
        explicitPath = [];
      }
    } else if (algorithm === 'dfs') {
      const stack = [start];
      while (stack.length) {
        const current = stack.pop()!;
        if (current.isVisited) continue;
        current.isVisited = true;
        visitedNodesInOrder.push(current);
        if (current === finish) break;
        for (const n of getNeighbors(current, newGrid)) {
          n.previousNode = current;
          stack.push(n);
        }
      }
    }

    const totalVisited = visitedNodesInOrder.length;

    for (let i = 0; i <= totalVisited; i++) {
      if (i === totalVisited) {
        const t = window.setTimeout(() => {
          if (explicitPath !== null) {
            animatePathList(explicitPath, totalVisited);
          } else {
            const path: GridCell[] = [];
            let curr: GridCell | null = finish;
            while (curr !== null) {
              path.unshift(curr);
              curr = curr.previousNode;
            }
            const reachable = path[0] === start;
            animatePathList(reachable ? path : [], totalVisited);
          }
        }, speed * i);
        timeoutsRef.current.push(t);
        return;
      }

      const t = window.setTimeout(() => {
        const node = visitedNodesInOrder[i];
        setStats(prev => ({ ...prev, visited: i + 1 }));
        if (node.type !== 'start' && node.type !== 'finish') {
          updateNodeState(node.row, node.col, 'visited');
        }
      }, speed * i);
      timeoutsRef.current.push(t);
    }
  };

  const generateMaze = (mode: 'random' | 'recursive' = 'random') => {
    clearScheduledTimeouts();
    setIsRunning(false);
    setIsFinished(false);
    setStats({ visited: 0, length: 0 });

    const { rows, cols } = dimensions;
    const baseGrid: GridCell[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: GridCell[] = [];
      for (let c = 0; c < cols; c++) {
        row.push(createNode(r, c, startNode, finishNode));
      }
      baseGrid.push(row);
    }

    if (mode === 'random') {
      setGrid(baseGrid.map((row, r) => row.map((node, c) => {
        if (Math.random() < 0.3 && !(r === startNode.row && c === startNode.col) && !(r === finishNode.row && c === finishNode.col)) {
          return { ...node, type: 'wall' };
        }
        return node;
      })));
      return;
    }

    // Recursive Division Maze
    const setWall = (r: number, c: number) => {
      if ((r === startNode.row && c === startNode.col) || (r === finishNode.row && c === finishNode.col)) return;
      if (baseGrid[r]?.[c]) baseGrid[r][c].type = 'wall';
    };

    // Border walls
    for (let r = 0; r < rows; r++) { setWall(r, 0); setWall(r, cols - 1); }
    for (let c = 0; c < cols; c++) { setWall(0, c); setWall(rows - 1, c); }

    const divide = (rStart: number, rEnd: number, cStart: number, cEnd: number, orientation: 'H' | 'V') => {
      if (rEnd - rStart < 2 || cEnd - cStart < 2) return;

      const horizontal = orientation === 'H';
      if (horizontal) {
        const possibleRows: number[] = [];
        for (let r = rStart + 1; r <= rEnd - 1; r += 2) possibleRows.push(r);
        if (possibleRows.length === 0) return;
        const wallRow = possibleRows[Math.floor(Math.random() * possibleRows.length)];

        const possibleCols: number[] = [];
        for (let c = cStart; c <= cEnd; c += 2) possibleCols.push(c);
        const passageCol = possibleCols[Math.floor(Math.random() * possibleCols.length)];

        for (let c = cStart; c <= cEnd; c++) {
          if (c !== passageCol) setWall(wallRow, c);
        }

        const nextH = (wallRow - 1 - rStart) > (cEnd - cStart) ? 'H' : 'V';
        divide(rStart, wallRow - 1, cStart, cEnd, nextH);
        const nextH2 = (rEnd - (wallRow + 1)) > (cEnd - cStart) ? 'H' : 'V';
        divide(wallRow + 1, rEnd, cStart, cEnd, nextH2);
      } else {
        const possibleCols: number[] = [];
        for (let c = cStart + 1; c <= cEnd - 1; c += 2) possibleCols.push(c);
        if (possibleCols.length === 0) return;
        const wallCol = possibleCols[Math.floor(Math.random() * possibleCols.length)];

        const possibleRows: number[] = [];
        for (let r = rStart; r <= rEnd; r += 2) possibleRows.push(r);
        const passageRow = possibleRows[Math.floor(Math.random() * possibleRows.length)];

        for (let r = rStart; r <= rEnd; r++) {
          if (r !== passageRow) setWall(r, wallCol);
        }

        const nextL = (rEnd - rStart) > (wallCol - 1 - cStart) ? 'H' : 'V';
        divide(rStart, rEnd, cStart, wallCol - 1, nextL);
        const nextR = (rEnd - rStart) > (cEnd - (wallCol + 1)) ? 'H' : 'V';
        divide(rStart, rEnd, wallCol + 1, cEnd, nextR);
      }
    };

    divide(1, rows - 2, 1, cols - 2, rows > cols ? 'H' : 'V');
    setGrid(baseGrid);
  };

  return {
    grid,
    dimensions,
    isRunning,
    isFinished,
    stats,
    algorithm,
    speed,
    setAlgorithm,
    setSpeed,
    handleMouseDown,
    handleMouseEnter,
    handleMouseUp,
    runAlgorithm,
    resetGrid,
    generateMaze
  };
};
