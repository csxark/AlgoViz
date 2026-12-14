import { useState, useCallback, useRef, useEffect } from 'react';
import { sleep } from '../../../shared/utils/time';
import { useSound } from '../../../shared/context/SoundContext';

export const useFenwickTree = () => {
  const [arr, setArr] = useState<number[]>([]);
  const [bit, setBit] = useState<number[]>([]);
  const [activeIndices, setActiveIndices] = useState<number[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState('Fenwick Tree (BIT) Ready');
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [speed, setSpeed] = useState(650);

  const arrRef = useRef<number[]>([]);
  const bitRef = useRef<number[]>([]);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const isMounted = useRef(true);
  const runIdRef = useRef(0);
  const { play } = useSound();

  const wait = async (runId: number) => {
    await sleep(speedRef.current);
    if (!isMounted.current || runIdRef.current !== runId) throw new Error('Cancelled');
  };

  const buildFromArray = useCallback((values: number[]) => {
    runIdRef.current++;
    const n = values.length;
    const nextBit = new Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) {
      let idx = i + 1;
      while (idx <= n) {
        nextBit[idx] += values[i];
        idx += idx & -idx;
      }
    }
    arrRef.current = [...values];
    bitRef.current = [...nextBit];
    setArr([...values]);
    setBit([...nextBit]);
    setActiveIndices([]);
    setIsBusy(false);
    setLastResult(null);
    setMessage(`Built BIT for ${n} elements in O(n log n).`);
  }, []);

  useEffect(() => {
    isMounted.current = true;
    buildFromArray([3, 2, -1, 6, 5, 4, -3, 3]);
    return () => {
      isMounted.current = false;
      runIdRef.current++;
    };
  }, [buildFromArray]);

  const generateRandom = useCallback((size = 8) => {
    const vals = Array.from({ length: size }, () => Math.floor(Math.random() * 15) + 1);
    buildFromArray(vals);
  }, [buildFromArray]);

  const pointAdd = async (zeroIdx: number, delta: number) => {
    if (isBusy) return;
    const n = arrRef.current.length;
    if (zeroIdx < 0 || zeroIdx >= n) return;
    const runId = ++runIdRef.current;
    setIsBusy(true);
    setLastResult(null);

    try {
      const nextArr = [...arrRef.current];
      nextArr[zeroIdx] += delta;
      arrRef.current = nextArr;
      setArr(nextArr);

      const nextBit = [...bitRef.current];
      let idx = zeroIdx + 1;
      const visited: number[] = [];

      setMessage(`Updating arr[${zeroIdx}] by ${delta >= 0 ? `+${delta}` : delta} (BIT index ${idx})`);
      await wait(runId);

      while (idx <= n) {
        visited.push(idx);
        setActiveIndices([...visited]);
        nextBit[idx] += delta;
        bitRef.current = [...nextBit];
        setBit([...nextBit]);
        const lsb = idx & -idx;
        setMessage(`bit[${idx}] += ${delta} -> next idx = ${idx} + (${idx} & -${idx} = ${lsb}) = ${idx + lsb}`);
        play('pop');
        await wait(runId);
        idx += lsb;
      }

      setMessage(`Point Update Complete!`);
      play('success');
    } catch (e) {}

    setActiveIndices([]);
    setIsBusy(false);
  };

  const prefixSumAnimated = async (oneIdx: number, runId: number): Promise<number> => {
    let idx = oneIdx;
    let sum = 0;
    const visited: number[] = [];
    while (idx > 0) {
      visited.push(idx);
      setActiveIndices([...visited]);
      sum += bitRef.current[idx];
      const lsb = idx & -idx;
      setMessage(`sum += bit[${idx}] (${bitRef.current[idx]}) = ${sum}; next = ${idx} - ${lsb}`);
      play('click');
      await wait(runId);
      idx -= lsb;
    }
    return sum;
  };

  const queryRange = async (l: number, r: number) => {
    if (isBusy) return;
    const n = arrRef.current.length;
    const safeL = Math.max(0, Math.min(l, n - 1));
    const safeR = Math.max(safeL, Math.min(r, n - 1));
    const runId = ++runIdRef.current;
    setIsBusy(true);
    setLastResult(null);

    try {
      setMessage(`Querying prefixSum(${safeR + 1})...`);
      const sumR = await prefixSumAnimated(safeR + 1, runId);
      let sumL = 0;
      if (safeL > 0) {
        setMessage(`Querying prefixSum(${safeL}) to subtract...`);
        await wait(runId);
        sumL = await prefixSumAnimated(safeL, runId);
      }
      const ans = sumR - sumL;
      setLastResult(`Sum[${safeL}..${safeR}] = ${sumR}${safeL > 0 ? ` - ${sumL}` : ''} = ${ans}`);
      setMessage(`Range Sum [${safeL}, ${safeR}] = ${ans}`);
      play('success');
    } catch (e) {}

    setActiveIndices([]);
    setIsBusy(false);
  };

  return {
    arr,
    bit,
    activeIndices,
    isBusy,
    message,
    lastResult,
    speed,
    setSpeed,
    generateRandom,
    pointAdd,
    queryRange
  };
};
