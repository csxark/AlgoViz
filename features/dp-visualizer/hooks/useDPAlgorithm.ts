import { useState, useRef, useEffect } from 'react';
import { DPState, DPProblemType, CellState } from '../types';
import { sleep } from '../../../shared/utils/time';
import { useSound } from '../../../shared/context/SoundContext';

const KNAPSACK_ITEMS = [
  { id: 1, w: 2, v: 3 },
  { id: 2, w: 3, v: 4 },
  { id: 3, w: 4, v: 5 },
  { id: 4, w: 5, v: 8 }
];

export const useDPAlgorithm = () => {
  const [problem, setProblem] = useState<DPProblemType>('lcs');
  const [inputs, setInputs] = useState<Record<string, any>>({
    str1: 'ABC',
    str2: 'AC',
    capacity: 7,
    n: 6,
    items: KNAPSACK_ITEMS,
    coinsStr: '1, 3, 4',
    amount: 6
  });
  const [dpState, setDpState] = useState<DPState>({
    grid: [],
    rows: 0,
    cols: 0,
    rowLabels: [],
    colLabels: [],
    activeCell: null,
    message: 'Ready',
    result: null
  });

  const [playback, setPlayback] = useState({ isPlaying: false, speed: 1 });
  const [history, setHistory] = useState<DPState[]>([]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const timerRef = useRef<number | null>(null);
  const speedRef = useRef(playback.speed);
  speedRef.current = playback.speed;
  const isMounted = useRef(true);
  const runIdRef = useRef(0);
  const { play } = useSound();

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      runIdRef.current++;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const wait = async (runId: number) => {
    await sleep(800 / speedRef.current);
    if (!isMounted.current || runIdRef.current !== runId) throw new Error('Cancelled');
  };

  const runLCS = async (s1: string, s2: string, runId: number) => {
    const m = s1.length;
    const n = s2.length;
    const grid: CellState[][] = Array(m + 1).fill(null).map(() =>
      Array(n + 1).fill(null).map(() => ({ value: null, status: 'empty', dependencies: [] }))
    );

    const updateState = (msg: string, active: { r: number; c: number } | null) => {
      setDpState({
        grid: [...grid.map(row => [...row])],
        rows: m + 1,
        cols: n + 1,
        rowLabels: ['Ø', ...s1.split('')],
        colLabels: ['Ø', ...s2.split('')],
        activeCell: active,
        message: msg,
        result: null
      });
    };

    updateState('Initializing table...', null);
    await wait(runId);

    for (let i = 0; i <= m; i++) {
      for (let j = 0; j <= n; j++) {
        let val = 0;
        let deps: { r: number; c: number }[] = [];
        let msg = '';

        if (i === 0 || j === 0) {
          val = 0;
          msg = `Base case: dp[${i}][${j}] = 0`;
        } else if (s1[i - 1] === s2[j - 1]) {
          val = (grid[i - 1][j - 1].value as number) + 1;
          deps = [{ r: i - 1, c: j - 1 }];
          msg = `'${s1[i - 1]}' == '${s2[j - 1]}': Match! 1 + diagonal`;
        } else {
          const top = grid[i - 1][j].value as number;
          const left = grid[i][j - 1].value as number;
          val = Math.max(top, left);
          deps = top > left ? [{ r: i - 1, c: j }] : [{ r: i, c: j - 1 }];
          msg = `No match. Max(top: ${top}, left: ${left})`;
        }

        grid[i][j] = { value: val, status: 'computing', dependencies: deps };
        updateState(msg, { r: i, c: j });
        play('click');
        await wait(runId);
        grid[i][j].status = 'filled';
      }
    }

    updateState('Backtracking to find solution...', null);
    await wait(runId);
    let i = m, j = n, lcsStr = '';
    while (i > 0 && j > 0) {
      grid[i][j].status = 'path';
      updateState(`Checking dp[${i}][${j}]...`, { r: i, c: j });
      await wait(runId);
      if (s1[i - 1] === s2[j - 1]) {
        lcsStr = s1[i - 1] + lcsStr;
        i--; j--;
        play('success');
      } else if ((grid[i - 1][j].value as number) > (grid[i][j - 1].value as number)) {
        i--;
      } else {
        j--;
      }
    }
    if (grid[i] && grid[i][j]) grid[i][j].status = 'path';
    updateState(`LCS Found: "${lcsStr}"`, null);
    setDpState(prev => ({ ...prev, result: `LCS: "${lcsStr}" (len ${lcsStr.length})` }));
    setPlayback(p => ({ ...p, isPlaying: false }));
  };

  const runKnapsack = async (capacity: number, items: { id: number; w: number; v: number }[], runId: number) => {
    const n = items.length;
    const grid: CellState[][] = Array(n + 1).fill(null).map(() =>
      Array(capacity + 1).fill(null).map(() => ({ value: null, status: 'empty', dependencies: [] }))
    );

    const updateState = (msg: string, active: { r: number; c: number } | null) => {
      setDpState({
        grid: [...grid.map(row => [...row])],
        rows: n + 1,
        cols: capacity + 1,
        rowLabels: ['Ø', ...items.map((it) => `Itm ${it.id}`)],
        colLabels: Array.from({ length: capacity + 1 }, (_, k) => `${k}`),
        activeCell: active,
        message: msg,
        result: null
      });
    };

    updateState('Initializing Knapsack table...', null);
    await wait(runId);

    for (let i = 0; i <= n; i++) {
      for (let w = 0; w <= capacity; w++) {
        let val = 0;
        let deps: { r: number; c: number }[] = [];
        let msg = '';

        if (i === 0 || w === 0) {
          val = 0;
          msg = `Base case: dp[${i}][${w}] = 0`;
        } else {
          const item = items[i - 1];
          if (item.w <= w) {
            const includeVal = item.v + (grid[i - 1][w - item.w].value as number);
            const excludeVal = grid[i - 1][w].value as number;
            if (includeVal > excludeVal) {
              val = includeVal;
              deps = [{ r: i - 1, c: w - item.w }];
              msg = `Item ${i}: ${item.v} + dp[${i - 1}][${w - item.w}] > Exclude`;
            } else {
              val = excludeVal;
              deps = [{ r: i - 1, c: w }];
              msg = `Item ${i}: exclude is better`;
            }
          } else {
            val = grid[i - 1][w].value as number;
            deps = [{ r: i - 1, c: w }];
            msg = `Item ${i} too heavy (${item.w} > ${w}). Skip.`;
          }
        }

        grid[i][w] = { value: val, status: 'computing', dependencies: deps };
        updateState(msg, { r: i, c: w });
        play('click');
        await wait(runId);
        grid[i][w].status = 'filled';
      }
    }

    // Backtrack chosen items
    const picked: number[] = [];
    let wRem = capacity;
    for (let i = n; i > 0; i--) {
      grid[i][wRem].status = 'path';
      updateState(`Backtracking item ${i} at cap ${wRem}`, { r: i, c: wRem });
      await wait(runId);
      if (grid[i][wRem].value !== grid[i - 1][wRem].value) {
        picked.unshift(items[i - 1].id);
        wRem -= items[i - 1].w;
      }
    }
    grid[0][wRem].status = 'path';

    const maxVal = grid[n][capacity].value;
    play('success');
    updateState(`Max Value: ${maxVal} (Items: ${picked.length ? picked.map(id => `#${id}`).join(', ') : 'None'})`, null);
    setDpState(prev => ({ ...prev, result: `Max Value: ${maxVal} (${picked.length ? picked.map(id => `#${id}`).join(', ') : 'None'})` }));
    setPlayback(p => ({ ...p, isPlaying: false }));
  };

  const runFibonacci = async (n: number, runId: number) => {
    const safeN = Math.max(1, Math.min(n, 20));
    const grid: CellState[][] = [Array(safeN + 1).fill(null).map(() => ({ value: null, status: 'empty', dependencies: [] }))];
    const updateState = (msg: string, active: { r: number; c: number } | null) => {
      setDpState({
        grid: [...grid.map(row => [...row])],
        rows: 1,
        cols: safeN + 1,
        rowLabels: ['Fib'],
        colLabels: Array.from({ length: safeN + 1 }, (_, k) => `${k}`),
        activeCell: active,
        message: msg,
        result: null
      });
    };

    updateState('Calculating Fibonacci...', null);
    await wait(runId);

    for (let i = 0; i <= safeN; i++) {
      let val = 0, deps: { r: number; c: number }[] = [], msg = '';
      if (i <= 1) {
        val = i;
        msg = `Base case: Fib(${i}) = ${i}`;
      } else {
        const v1 = grid[0][i - 1].value as number;
        const v2 = grid[0][i - 2].value as number;
        val = v1 + v2;
        deps = [{ r: 0, c: i - 1 }, { r: 0, c: i - 2 }];
        msg = `Fib(${i}) = ${v1} + ${v2}`;
      }
      grid[0][i] = { value: val, status: 'computing', dependencies: deps };
      updateState(msg, { r: 0, c: i });
      play('click');
      await wait(runId);
      grid[0][i].status = 'filled';
    }
    grid[0][safeN].status = 'path';
    play('success');
    setDpState(prev => ({ ...prev, grid: [...grid.map(r => [...r])], activeCell: null, result: `Fib(${safeN}) = ${grid[0][safeN].value}` }));
    setPlayback(p => ({ ...p, isPlaying: false }));
  };

  const runEditDistance = async (s1: string, s2: string, runId: number) => {
    const m = s1.length;
    const n = s2.length;
    const grid: CellState[][] = Array(m + 1).fill(null).map(() =>
      Array(n + 1).fill(null).map(() => ({ value: null, status: 'empty', dependencies: [] }))
    );

    const updateState = (msg: string, active: { r: number; c: number } | null) => {
      setDpState({
        grid: [...grid.map(row => [...row])],
        rows: m + 1,
        cols: n + 1,
        rowLabels: ['Ø', ...s1.split('')],
        colLabels: ['Ø', ...s2.split('')],
        activeCell: active,
        message: msg,
        result: null
      });
    };

    updateState('Initializing Edit Distance table...', null);
    await wait(runId);

    for (let i = 0; i <= m; i++) {
      for (let j = 0; j <= n; j++) {
        let val = 0;
        let deps: { r: number; c: number }[] = [];
        let msg = '';

        if (i === 0) {
          val = j;
          deps = j > 0 ? [{ r: 0, c: j - 1 }] : [];
          msg = `Base case: insert ${j} chars -> ${j}`;
        } else if (j === 0) {
          val = i;
          deps = [{ r: i - 1, c: 0 }];
          msg = `Base case: delete ${i} chars -> ${i}`;
        } else if (s1[i - 1] === s2[j - 1]) {
          val = grid[i - 1][j - 1].value as number;
          deps = [{ r: i - 1, c: j - 1 }];
          msg = `'${s1[i - 1]}' == '${s2[j - 1]}': 0 cost, copy diagonal (${val})`;
        } else {
          const del = grid[i - 1][j].value as number;
          const ins = grid[i][j - 1].value as number;
          const sub = grid[i - 1][j - 1].value as number;
          val = 1 + Math.min(del, ins, sub);
          if (sub <= del && sub <= ins) deps = [{ r: i - 1, c: j - 1 }];
          else if (del <= ins) deps = [{ r: i - 1, c: j }];
          else deps = [{ r: i, c: j - 1 }];
          msg = `'${s1[i - 1]}' != '${s2[j - 1]}': 1 + min(del:${del}, ins:${ins}, sub:${sub}) = ${val}`;
        }

        grid[i][j] = { value: val, status: 'computing', dependencies: deps };
        updateState(msg, { r: i, c: j });
        play('click');
        await wait(runId);
        grid[i][j].status = 'filled';
      }
    }

    // Backtrack edit path
    let i = m, j = n;
    while (i > 0 || j > 0) {
      grid[i][j].status = 'path';
      updateState(`Backtracking dp[${i}][${j}]...`, { r: i, c: j });
      await wait(runId);
      if (i > 0 && j > 0 && s1[i - 1] === s2[j - 1]) {
        i--; j--;
      } else if (i > 0 && j > 0 && (grid[i][j].value as number) === (grid[i - 1][j - 1].value as number) + 1) {
        i--; j--;
      } else if (i > 0 && (grid[i][j].value as number) === (grid[i - 1][j].value as number) + 1) {
        i--;
      } else {
        j--;
      }
    }
    grid[0][0].status = 'path';

    const dist = grid[m][n].value;
    play('success');
    updateState(`Min Edit Distance: ${dist}`, null);
    setDpState(prev => ({ ...prev, result: `Min Edits: ${dist}` }));
    setPlayback(p => ({ ...p, isPlaying: false }));
  };

  const runCoinChange = async (coins: number[], amount: number, runId: number) => {
    const safeAmount = Math.max(1, Math.min(amount, 15));
    const safeCoins = coins.length > 0 ? coins : [1, 3, 4];
    const grid: CellState[][] = [
      Array(safeAmount + 1).fill(null).map(() => ({ value: null, status: 'empty', dependencies: [] }))
    ];
    const parentCoin = new Array<number>(safeAmount + 1).fill(-1);

    const updateState = (msg: string, active: { r: number; c: number } | null) => {
      setDpState({
        grid: [...grid.map(row => [...row])],
        rows: 1,
        cols: safeAmount + 1,
        rowLabels: ['Min'],
        colLabels: Array.from({ length: safeAmount + 1 }, (_, k) => `${k}`),
        activeCell: active,
        message: msg,
        result: null
      });
    };

    updateState(`Initializing Coin Change (coins: [${safeCoins.join(', ')}])...`, null);
    await wait(runId);

    grid[0][0] = { value: 0, status: 'filled', dependencies: [] };
    updateState('Base case: dp[0] = 0 coins', { r: 0, c: 0 });
    await wait(runId);

    const dp = new Array<number>(safeAmount + 1).fill(Infinity);
    dp[0] = 0;

    for (let a = 1; a <= safeAmount; a++) {
      const deps: { r: number; c: number }[] = [];
      for (const c of safeCoins) {
        if (c <= a && dp[a - c] !== Infinity) {
          deps.push({ r: 0, c: a - c });
          if (dp[a - c] + 1 < dp[a]) {
            dp[a] = dp[a - c] + 1;
            parentCoin[a] = c;
          }
        }
      }

      grid[0][a] = {
        value: dp[a] === Infinity ? '∞' : dp[a],
        status: 'computing',
        dependencies: deps
      };
      updateState(
        dp[a] === Infinity
          ? `Amount ${a}: unreachable with given coins`
          : `Amount ${a}: min ${dp[a]} coins (using coin ${parentCoin[a]})`,
        { r: 0, c: a }
      );
      play('click');
      await wait(runId);
      grid[0][a].status = 'filled';
    }

    if (dp[safeAmount] === Infinity) {
      play('error');
      updateState(`Cannot form amount ${safeAmount}`, null);
      setDpState(prev => ({ ...prev, result: `Impossible for ${safeAmount}` }));
    } else {
      const used: number[] = [];
      let cur = safeAmount;
      while (cur > 0 && parentCoin[cur] !== -1) {
        grid[0][cur].status = 'path';
        used.push(parentCoin[cur]);
        cur -= parentCoin[cur];
      }
      grid[0][0].status = 'path';
      play('success');
      updateState(`Min Coins: ${dp[safeAmount]} [${used.join(' + ')}]`, null);
      setDpState(prev => ({ ...prev, grid: [...grid.map(r => [...r])], activeCell: null, result: `Min Coins: ${dp[safeAmount]} [${used.join('+')}]` }));
    }
    setPlayback(p => ({ ...p, isPlaying: false }));
  };

  const startVisualization = async () => {
    if (playback.isPlaying) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setHistory([]);
    setHistoryIdx(0);
    const runId = ++runIdRef.current;
    setPlayback(p => ({ ...p, isPlaying: true }));
    try {
      if (problem === 'lcs') await runLCS(inputs.str1 || 'ABC', inputs.str2 || 'AC', runId);
      else if (problem === 'knapsack') await runKnapsack(Math.max(1, Math.min(inputs.capacity || 7, 12)), inputs.items, runId);
      else if (problem === 'fibonacci') await runFibonacci(inputs.n || 6, runId);
      else if (problem === 'edit_distance') await runEditDistance(inputs.str1 || 'CAT', inputs.str2 || 'CUT', runId);
      else if (problem === 'coin_change') {
        const parsedCoins = String(inputs.coinsStr || '1,3,4')
          .split(/[\s,]+/)
          .map(x => parseInt(x.trim(), 10))
          .filter(x => !isNaN(x) && x > 0);
        await runCoinChange(parsedCoins, inputs.amount || 6, runId);
      }
    } catch (e) {}
  };

  // Capture each dpState snapshot as it updates during execution
  useEffect(() => {
    if (dpState.grid.length > 0 && playback.isPlaying) {
      setHistory(prev => {
        const next = [...prev, dpState];
        setHistoryIdx(next.length - 1);
        return next;
      });
    }
  }, [dpState, playback.isPlaying]);

  const stepBackward = () => {
    if (playback.isPlaying || history.length === 0) return;
    setHistoryIdx(prev => {
      const next = Math.max(0, prev - 1);
      if (history[next]) setDpState(history[next]);
      return next;
    });
  };

  const stepForward = () => {
    if (playback.isPlaying || history.length === 0) return;
    setHistoryIdx(prev => {
      const next = Math.min(history.length - 1, prev + 1);
      if (history[next]) setDpState(history[next]);
      return next;
    });
  };

  const reset = () => {
    runIdRef.current++;
    if (timerRef.current) clearInterval(timerRef.current);
    setPlayback(p => ({ ...p, isPlaying: false }));
    setHistory([]);
    setHistoryIdx(0);
    setDpState(prev => ({ ...prev, grid: [], message: 'Reset', result: null, activeCell: null }));
  };

  return {
    dpState,
    playback,
    problem,
    inputs,
    hasHistory: history.length > 1 && !playback.isPlaying,
    historyIdx,
    totalHistory: history.length,
    stepBackward,
    stepForward,
    setProblem: (p: DPProblemType) => { setProblem(p); reset(); },
    setInputs,
    setPlayback,
    startVisualization,
    reset
  };
};
