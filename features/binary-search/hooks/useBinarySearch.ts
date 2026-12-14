import { useState, useCallback, useRef, useEffect } from 'react';
import { SearchStep, ArrayElement, SearchAlgorithm } from '../types';
import { sleep } from '../../../shared/utils/time';
import { useSound } from '../../../shared/context/SoundContext';

const INITIAL_SIZE = 15;

export const useBinarySearch = () => {
  const [array, setArray] = useState<ArrayElement[]>([]);
  const [algorithm, setAlgorithm] = useState<SearchAlgorithm>('binary');
  const [step, setStep] = useState<SearchStep>({
    low: -1,
    high: -1,
    mid: null,
    message: 'Initialize a target to search.',
    found: false,
    notFound: false,
    comparisons: 0
  });
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(800);

  const isMounted = useRef(true);
  const runIdRef = useRef(0);
  const { play } = useSound();

  useEffect(() => {
    isMounted.current = true;
    generateArray();
    return () => {
      isMounted.current = false;
      runIdRef.current++;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const generateArray = useCallback((size: number = INITIAL_SIZE, allowDuplicates = false) => {
    runIdRef.current++;
    const raw = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 5)
      .sort((a, b) => a - b);

    const vals = allowDuplicates ? raw : Array.from(new Set(raw)).sort((a, b) => a - b);

    setArray(vals.map((v, i) => ({ id: `el-${i}-${Date.now()}`, value: v })));
    setStep({
      low: -1,
      high: -1,
      mid: null,
      message: allowDuplicates ? 'Sorted array with duplicates generated.' : 'New sorted array generated.',
      found: false,
      notFound: false,
      comparisons: 0
    });
    setIsRunning(false);
  }, []);

  const setCustomArray = useCallback((values: number[]) => {
    if (values.length === 0) return;
    runIdRef.current++;
    const sorted = [...values].sort((a, b) => a - b).slice(0, 24);
    setArray(sorted.map((v, i) => ({ id: `el-${i}-${Date.now()}`, value: v })));
    setStep({
      low: -1,
      high: -1,
      mid: null,
      message: `Loaded custom sorted array (${sorted.length} items).`,
      found: false,
      notFound: false,
      comparisons: 0
    });
    setIsRunning(false);
  }, []);

  const runSearch = async (targetValue: number) => {
    if (isRunning || array.length === 0) return;
    const runId = ++runIdRef.current;
    const active = () => isMounted.current && runIdRef.current === runId;

    setIsRunning(true);
    let comparisons = 0;

    if (algorithm === 'linear') {
      setStep({ low: 0, high: array.length - 1, mid: null, message: `Linear Search for ${targetValue}...`, found: false, notFound: false, comparisons });
      await sleep(speed / 2);
      if (!active()) return;

      for (let i = 0; i < array.length; i++) {
        comparisons++;
        setStep({ low: i, high: array.length - 1, mid: i, message: `Checking index ${i} (${array[i].value})...`, found: false, notFound: false, comparisons });
        play('click');
        await sleep(speed * 0.65);
        if (!active()) return;

        if (array[i].value === targetValue) {
          setStep({ low: i, high: i, mid: i, message: `Found ${targetValue} at index ${i} in ${comparisons} comparisons!`, found: true, notFound: false, comparisons });
          play('success');
          setIsRunning(false);
          return;
        }
      }

      setStep({ low: array.length - 1, high: array.length - 1, mid: null, message: `${targetValue} not found (${comparisons} comparisons).`, found: false, notFound: true, comparisons });
      play('error');
      setIsRunning(false);
      return;
    }

    if (algorithm === 'jump') {
      const n = array.length;
      const blockSize = Math.max(1, Math.floor(Math.sqrt(n)));
      let prev = 0;
      let stepIdx = blockSize;

      setStep({ low: 0, high: Math.min(stepIdx, n) - 1, mid: null, message: `Jump Search (block size √${n} = ${blockSize})`, found: false, notFound: false, comparisons });
      await sleep(speed);
      if (!active()) return;

      while (prev < n && array[Math.min(stepIdx, n) - 1].value < targetValue) {
        comparisons++;
        const probe = Math.min(stepIdx, n) - 1;
        setStep({ low: prev, high: probe, mid: probe, message: `${array[probe].value} < ${targetValue}, jumping forward by ${blockSize}`, found: false, notFound: false, comparisons });
        play('click');
        await sleep(speed);
        if (!active()) return;

        prev = stepIdx;
        stepIdx += blockSize;
        if (prev >= n) {
          setStep({ low: n - 1, high: n - 1, mid: null, message: `${targetValue} not found.`, found: false, notFound: true, comparisons });
          play('error');
          setIsRunning(false);
          return;
        }
      }

      const end = Math.min(stepIdx, n) - 1;
      for (let i = prev; i <= end; i++) {
        comparisons++;
        setStep({ low: prev, high: end, mid: i, message: `Linear scan in block [${prev}, ${end}]: checking index ${i}`, found: false, notFound: false, comparisons });
        play('click');
        await sleep(speed * 0.8);
        if (!active()) return;

        if (array[i].value === targetValue) {
          setStep({ low: i, high: i, mid: i, message: `Found ${targetValue} at index ${i} in ${comparisons} comparisons!`, found: true, notFound: false, comparisons });
          play('success');
          setIsRunning(false);
          return;
        }
      }

      setStep({ low: prev, high: end, mid: null, message: `${targetValue} not found in block.`, found: false, notFound: true, comparisons });
      play('error');
      setIsRunning(false);
      return;
    }

    if (algorithm === 'lower_bound' || algorithm === 'upper_bound') {
      const isLower = algorithm === 'lower_bound';
      let low = 0;
      let high = array.length;
      let ans = array.length;

      setStep({ low: 0, high: array.length - 1, mid: null, message: `${isLower ? 'Lower Bound (first ≥' : 'Upper Bound (first >'} ${targetValue})`, found: false, notFound: false, comparisons });
      await sleep(speed);
      if (!active()) return;

      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        comparisons++;
        setStep({ low, high: Math.min(high, array.length - 1), mid, message: `Checking mid=${mid} (${array[mid].value})`, found: false, notFound: false, comparisons });
        play('click');
        await sleep(speed);
        if (!active()) return;

        const cond = isLower ? array[mid].value >= targetValue : array[mid].value > targetValue;
        if (cond) {
          ans = mid;
          setStep({ low, high: Math.min(high, array.length - 1), mid, message: `${array[mid].value} ${isLower ? '≥' : '>'} ${targetValue}. Candidate = ${mid}, searching left.`, found: false, notFound: false, comparisons });
          high = mid;
        } else {
          setStep({ low, high: Math.min(high, array.length - 1), mid, message: `${array[mid].value} ${isLower ? '<' : '≤'} ${targetValue}. Searching right.`, found: false, notFound: false, comparisons });
          low = mid + 1;
        }
        await sleep(speed * 0.7);
        if (!active()) return;
      }

      if (ans < array.length) {
        setStep({ low: ans, high: ans, mid: ans, message: `${isLower ? 'Lower' : 'Upper'} Bound is index ${ans} (value ${array[ans].value})`, found: true, notFound: false, comparisons });
        play('success');
      } else {
        setStep({ low: array.length - 1, high: array.length - 1, mid: null, message: `All elements are ${isLower ? '<' : '≤'} ${targetValue} (index = ${array.length}).`, found: false, notFound: true, comparisons });
        play('error');
      }
      setIsRunning(false);
      return;
    }

    // Standard Binary Search
    let low = 0;
    let high = array.length - 1;

    setStep({ low, high, mid: null, message: `Searching for ${targetValue}. Range: [${low}, ${high}]`, found: false, notFound: false, comparisons });
    await sleep(speed);
    if (!active()) return;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      comparisons++;

      setStep({ low, high, mid, message: `Checking middle element at index ${mid}...`, found: false, notFound: false, comparisons });
      play('click');
      await sleep(speed);
      if (!active()) return;

      if (array[mid].value === targetValue) {
        setStep({ low, high, mid, message: `Found ${targetValue} at index ${mid} (${comparisons} comparisons)!`, found: true, notFound: false, comparisons });
        play('success');
        setIsRunning(false);
        return;
      }

      if (array[mid].value < targetValue) {
        setStep({ low, high, mid, message: `${array[mid].value} < ${targetValue}. Discarding left half.`, found: false, notFound: false, comparisons });
        await sleep(speed);
        if (!active()) return;
        low = mid + 1;
      } else {
        setStep({ low, high, mid, message: `${array[mid].value} > ${targetValue}. Discarding right half.`, found: false, notFound: false, comparisons });
        await sleep(speed);
        if (!active()) return;
        high = mid - 1;
      }

      if (low <= high) {
        setStep({ low, high, mid: null, message: `Updating range to [${low}, ${high}]`, found: false, notFound: false, comparisons });
        await sleep(speed / 2);
        if (!active()) return;
      }
    }

    setStep({ low, high, mid: null, message: `${targetValue} not found (${comparisons} comparisons).`, found: false, notFound: true, comparisons });
    play('error');
    setIsRunning(false);
  };

  const reset = () => {
    runIdRef.current++;
    setIsRunning(false);
    setStep({
      low: -1,
      high: -1,
      mid: null,
      message: 'Ready.',
      found: false,
      notFound: false,
      comparisons: 0
    });
  };

  return {
    array,
    algorithm,
    setAlgorithm,
    step,
    isRunning,
    speed,
    setSpeed,
    generateArray,
    setCustomArray,
    runSearch,
    reset
  };
};
