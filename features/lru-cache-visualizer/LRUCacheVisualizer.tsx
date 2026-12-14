import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Gauge, Plus, Search, PlayCircle, Trash2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../shared/components/Button';
import { Header } from '../../shared/components/Header';
import { ConceptWindow } from '../../shared/components/ConceptWindow';
import { MobileLandscapeAlert } from '../../shared/components/MobileLandscapeAlert';
import { CONCEPTS } from '../../shared/constants';
import { useSound } from '../../shared/context/SoundContext';

interface CacheEntry {
  key: string;
  value: string;
  freq: number;
  lastUsed: number;
}

type CachePolicy = 'LRU' | 'LFU';

export const LRUCacheVisualizer: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [policy, setPolicy] = useState<CachePolicy>('LRU');
  const [capacity, setCapacity] = useState(4);
  const [entries, setEntries] = useState<CacheEntry[]>([]);
  const [keyInput, setKeyInput] = useState('');
  const [valInput, setValInput] = useState('');
  const [highlightedKey, setHighlightedKey] = useState<string | null>(null);
  const [evictedKey, setEvictedKey] = useState<string | null>(null);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [tick, setTick] = useState(1);
  const [message, setMessage] = useState('Cache Ready. Use Put(key, val) or Get(key).');
  const [isConceptOpen, setIsConceptOpen] = useState(false);

  const { play } = useSound();
  const conceptData = CONCEPTS['lru-cache'];

  const handlePut = (kRaw?: string, vRaw?: string) => {
    const k = (kRaw ?? keyInput).trim();
    const v = (vRaw ?? valInput).trim() || k;
    if (!k) return;

    const nextTick = tick + 1;
    setTick(nextTick);
    setEvictedKey(null);

    const existingIdx = entries.findIndex(e => e.key === k);
    if (existingIdx !== -1) {
      const updated = { ...entries[existingIdx], value: v, freq: entries[existingIdx].freq + 1, lastUsed: nextTick };
      const rest = entries.filter(e => e.key !== k);
      setEntries([updated, ...rest]);
      setHighlightedKey(k);
      setMessage(`PUT(${k}, ${v}): Updated existing entry and moved to MRU head.`);
      play('insert');
    } else {
      let nextEntries = [...entries];
      if (nextEntries.length >= capacity) {
        let victimIdx = nextEntries.length - 1;
        if (policy === 'LFU') {
          let minFreq = Infinity;
          let oldestTick = Infinity;
          nextEntries.forEach((e, idx) => {
            if (e.freq < minFreq || (e.freq === minFreq && e.lastUsed < oldestTick)) {
              minFreq = e.freq;
              oldestTick = e.lastUsed;
              victimIdx = idx;
            }
          });
        }
        const victim = nextEntries[victimIdx];
        nextEntries.splice(victimIdx, 1);
        setEvictedKey(victim.key);
        setMessage(`Cache full! Evicted ${policy === 'LRU' ? 'LRU' : 'LFU'} key "${victim.key}", inserted "${k}: ${v}".`);
        play('delete');
      } else {
        setMessage(`PUT(${k}, ${v}): Inserted at MRU head.`);
        play('insert');
      }
      setEntries([{ key: k, value: v, freq: 1, lastUsed: nextTick }, ...nextEntries]);
      setHighlightedKey(k);
    }

    if (kRaw === undefined) {
      setKeyInput('');
      setValInput('');
    }
  };

  const handleGet = (kRaw?: string) => {
    const k = (kRaw ?? keyInput).trim();
    if (!k) return;

    const nextTick = tick + 1;
    setTick(nextTick);
    setEvictedKey(null);

    const existing = entries.find(e => e.key === k);
    if (!existing) {
      setMisses(m => m + 1);
      setHighlightedKey(null);
      setMessage(`GET(${k}): CACHE MISS (-1).`);
      play('error');
      return;
    }

    setHits(h => h + 1);
    const updated: CacheEntry = { ...existing, freq: existing.freq + 1, lastUsed: nextTick };
    const rest = entries.filter(e => e.key !== k);
    setEntries([updated, ...rest]);
    setHighlightedKey(k);
    setMessage(`GET(${k}) -> "${existing.value}" (CACHE HIT! Moved to Head, freq=${updated.freq}).`);
    play('success');
  };

  const reset = () => {
    setEntries([]);
    setHighlightedKey(null);
    setEvictedKey(null);
    setHits(0);
    setMisses(0);
    setMessage('Cache cleared.');
  };

  const runDemo = () => {
    reset();
    let localEntries: CacheEntry[] = [];
    let t = 10;
    const ops: { type: 'put' | 'get'; k: string; v?: string }[] = [
      { type: 'put', k: 'A', v: '100' },
      { type: 'put', k: 'B', v: '200' },
      { type: 'put', k: 'C', v: '300' },
      { type: 'get', k: 'A' },
      { type: 'put', k: 'D', v: '400' },
      { type: 'put', k: 'E', v: '500' }
    ];
    localEntries = [];
    setTimeout(() => {
      ops.forEach((op, idx) => {
        setTimeout(() => {
          t += 1;
          if (op.type === 'put') {
            const exists = localEntries.find(e => e.key === op.k);
            if (exists) {
              localEntries = [{ ...exists, value: op.v!, freq: exists.freq + 1, lastUsed: t }, ...localEntries.filter(e => e.key !== op.k)];
            } else {
              if (localEntries.length >= capacity) {
                const victim = policy === 'LFU'
                  ? [...localEntries].sort((a, b) => a.freq - b.freq || a.lastUsed - b.lastUsed)[0]
                  : localEntries[localEntries.length - 1];
                localEntries = localEntries.filter(e => e.key !== victim.key);
                setEvictedKey(victim.key);
                setMessage(`Demo PUT(${op.k}, ${op.v}) evicted "${victim.key}"`);
              } else {
                setMessage(`Demo PUT(${op.k}, ${op.v})`);
              }
              localEntries = [{ key: op.k, value: op.v!, freq: 1, lastUsed: t }, ...localEntries];
            }
            setEntries([...localEntries]);
            setHighlightedKey(op.k);
            play('insert');
          } else {
            const found = localEntries.find(e => e.key === op.k);
            if (found) {
              localEntries = [{ ...found, freq: found.freq + 1, lastUsed: t }, ...localEntries.filter(e => e.key !== op.k)];
              setEntries([...localEntries]);
              setHits(h => h + 1);
              setHighlightedKey(op.k);
              setMessage(`Demo GET(${op.k}) HIT -> promoted to MRU head`);
              play('success');
            }
          }
        }, idx * 750);
      });
    }, 50);
  };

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
              <Gauge className="w-5 h-5 text-[#00f5ff]" />
              <h1 className="text-xl sm:text-2xl font-black uppercase">
                {policy} <span className="text-[#00f5ff]">Cache</span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono uppercase">
              <span className="text-green-400">Hits: <strong>{hits}</strong></span>
              <span className="text-red-400">Misses: <strong>{misses}</strong></span>
              <span>Size: <strong className="text-[#00f5ff]">{entries.length}/{capacity}</strong></span>
            </div>
            <Button size="sm" variant="secondary" onClick={runDemo}>
              <PlayCircle className="w-4 h-4 mr-2" /> Demo Sequence
            </Button>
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
          {/* Controls */}
          <div className="bg-gray-800 p-5 rounded-2xl border border-gray-700 grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
            <div className="flex items-center gap-3">
              <div className="flex bg-gray-900 rounded-xl p-1 border border-white/5">
                {(['LRU', 'LFU'] as CachePolicy[]).map(p => (
                  <button
                    key={p}
                    onClick={() => { setPolicy(p); reset(); }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase ${
                      policy === p ? 'bg-[#00f5ff] text-black' : 'text-white/40 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-gray-400">Cap:</span>
                <input
                  type="number"
                  min={2}
                  max={6}
                  value={capacity}
                  onChange={(e) => { setCapacity(Math.max(2, Math.min(6, Number(e.target.value)))); reset(); }}
                  className="w-14 bg-gray-900 border border-gray-600 rounded-lg px-2 py-1.5 text-sm text-center"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Key (e.g. A)"
                maxLength={6}
                className="flex-1 min-w-0 bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white outline-none"
              />
              <input
                type="text"
                value={valInput}
                onChange={(e) => setValInput(e.target.value)}
                placeholder="Val (e.g. 42)"
                maxLength={8}
                className="flex-1 min-w-0 bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2 justify-end">
              <Button size="sm" onClick={() => handlePut()} disabled={!keyInput.trim()}>
                <Plus className="w-4 h-4 mr-1" /> Put
              </Button>
              <Button size="sm" variant="secondary" onClick={() => handleGet()} disabled={!keyInput.trim()}>
                <Search className="w-4 h-4 mr-1" /> Get
              </Button>
              <Button size="sm" variant="outline" onClick={reset} className="text-red-400">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Message */}
          <div className="text-center">
            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-brand-dark border border-white/10 text-xs font-mono text-[#00f5ff]">
              <span>{message}</span>
              {evictedKey && (
                <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">
                  Evicted: {evictedKey}
                </span>
              )}
            </div>
          </div>

          {/* Doubly Linked List + Hash Map Visual */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Doubly Linked List */}
            <div className="lg:col-span-2 glass-card rounded-3xl p-6 border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-widest text-[#00f5ff]">
                  Doubly Linked List (MRU Head → Eviction Tail)
                </span>
                <span className="text-[10px] font-mono text-white/40">O(1) Move / Evict</span>
              </div>

              {entries.length === 0 ? (
                <div className="h-52 flex items-center justify-center text-xs uppercase tracking-widest text-white/30 font-bold">
                  Cache is empty — Put keys or run Demo Sequence
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 py-6">
                  <AnimatePresence>
                    {entries.map((entry, idx) => {
                      const isHot = entry.key === highlightedKey;
                      return (
                        <React.Fragment key={entry.key}>
                          <motion.div
                            layout
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.7, opacity: 0 }}
                            className={`px-4 py-3 rounded-2xl border-2 min-w-[110px] text-center relative transition-all ${
                              isHot
                                ? 'bg-[#00f5ff]/15 border-[#00f5ff] shadow-[0_0_25px_rgba(0,245,255,0.25)]'
                                : 'bg-gray-900 border-gray-700'
                            }`}
                          >
                            {idx === 0 && (
                              <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#00f5ff] text-black text-[8px] font-black uppercase">
                                MRU
                              </span>
                            )}
                            {idx === entries.length - 1 && entries.length > 1 && (
                              <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-orange-500 text-black text-[8px] font-black uppercase">
                                {policy === 'LRU' ? 'LRU' : 'TAIL'}
                              </span>
                            )}
                            <div className="text-[10px] font-mono text-white/40">key: {entry.key}</div>
                            <div className="text-lg font-black font-mono text-white">{entry.value}</div>
                            <div className="text-[10px] font-mono text-[#00f5ff]/80 mt-0.5">freq: {entry.freq}</div>
                          </motion.div>
                          {idx < entries.length - 1 && (
                            <ArrowRight className="w-4 h-4 text-white/25 shrink-0" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Hash Map Index */}
            <div className="glass-card rounded-3xl p-6 border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-widest text-[#00f5ff]">Hash Map O(1) Index</span>
                <span className="text-[10px] font-mono text-white/40">{entries.length} keys</span>
              </div>
              <div className="space-y-2">
                {entries.map((entry) => (
                  <div
                    key={entry.key}
                    className={`flex items-center justify-between px-4 py-2.5 rounded-xl border font-mono text-xs ${
                      entry.key === highlightedKey
                        ? 'bg-[#00f5ff]/10 border-[#00f5ff]/40 text-[#00f5ff]'
                        : 'bg-gray-900 border-gray-800 text-white/75'
                    }`}
                  >
                    <span>map["{entry.key}"]</span>
                    <span>→ Node({entry.value})</span>
                  </div>
                ))}
                {entries.length === 0 && (
                  <div className="text-xs text-white/30 italic py-8 text-center">No map entries</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConceptWindow
        isOpen={isConceptOpen}
        onClose={() => setIsConceptOpen(false)}
        title={`${policy} Cache`}
        concept={conceptData.concept}
        pseudocode={conceptData.pseudocode}
      />
    </div>
  );
};
