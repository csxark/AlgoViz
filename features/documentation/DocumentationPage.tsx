import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import cLang from 'react-syntax-highlighter/dist/esm/languages/prism/c';
import cppLang from 'react-syntax-highlighter/dist/esm/languages/prism/cpp';
import javaLang from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import pythonLang from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Header } from '../../shared/components/Header';
import { ViewType } from '../../shared/types';
import { DATA_STRUCTURES } from '../../shared/constants';
import { DOC_DB, DocContent, Language } from './data';
import { LEETCODE_PATTERNS } from './patternsData';
import { Button } from '../../shared/components/Button';
import { useNavigation } from '../../shared/context/NavigationContext';

SyntaxHighlighter.registerLanguage('c', cLang);
SyntaxHighlighter.registerLanguage('cpp', cppLang);
SyntaxHighlighter.registerLanguage('java', javaLang);
SyntaxHighlighter.registerLanguage('python', pythonLang);
import {
  Terminal,
  Search,
  Code2,
  BookOpen,
  Clock,
  Database,
  ArrowRight,
  Menu,
  X,
  Zap,
  Info,
  Copy,
  Check,
  Sparkles,
  CheckCircle2,
  Trophy
} from 'lucide-react';

// Fallback if data is missing for a specific ID
const getDocContent = (id: ViewType): DocContent => DOC_DB[id] || {
  id,
  title: DATA_STRUCTURES.find(ds => ds.id === id)?.title || 'Neural Protocol',
  theory: 'Technical analysis for this infrastructure protocol is currently being indexed by the AlgoViz core neural net.',
  operations: ['Protocol Scanning...'],
  complexity: { time: ' Pending ', space: ' Pending ' },
  snippets: [{ language: 'python', code: '# Protocol snippet loading...' }]
};

interface DocumentationPageProps {
  onNavigate: (view: ViewType) => void;
  initialSection?: 'ds' | 'patterns';
}

export const DocumentationPage: React.FC<DocumentationPageProps> = ({ onNavigate, initialSection = 'ds' }) => {
  const { routeParamId, navigate } = useNavigation();
  const [section, setSection] = useState<'ds' | 'patterns'>(initialSection);
  const [selectedId, setSelectedId] = useState<ViewType>('binary-search');
  const [selectedPatternId, setSelectedPatternId] = useState<string>(LEETCODE_PATTERNS[0].id);
  const [activeLang, setActiveLang] = useState<Language>('python');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (!routeParamId) return;
    if (initialSection === 'patterns') {
      if (LEETCODE_PATTERNS.some(p => p.id === routeParamId)) {
        setSelectedPatternId(routeParamId);
      }
    } else if (DATA_STRUCTURES.some(d => d.id === routeParamId)) {
      setSelectedId(routeParamId as ViewType);
    }
  }, [routeParamId, initialSection]);

  const currentDoc = getDocContent(selectedId);
  const currentPattern = LEETCODE_PATTERNS.find(p => p.id === selectedPatternId) || LEETCODE_PATTERNS[0];

  const filteredDS = DATA_STRUCTURES.filter(ds =>
    ds.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredPatterns = LEETCODE_PATTERNS.filter(
    p =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.problems.some(prob => prob.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const selectProtocol = (id: ViewType) => {
    setSelectedId(id);
    setIsSidebarOpen(false);
    setCopied(false);
  };

  const selectPattern = (id: string) => {
    setSelectedPatternId(id);
    setIsSidebarOpen(false);
    setCopied(false);
  };

  const activeSnippets = section === 'ds' ? currentDoc.snippets : currentPattern.snippets;

  const handleCopy = () => {
    const code = activeSnippets.find(s => s.language === activeLang)?.code;
    if (code) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#FEFCFB] flex flex-col">
      <Header onNavigate={onNavigate} />

      <div className="flex-1 flex pt-24 h-screen overflow-hidden relative">
        {/* Mobile Toggle */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="lg:hidden fixed bottom-6 left-6 z-50 p-4 bg-[#00f5ff] text-black rounded-full shadow-2xl hover:scale-110 transition-transform"
        >
          {isSidebarOpen ? <X /> : <Menu />}
        </button>

        {/* Sidebar: Protocol / Pattern Manifest */}
        <aside
          className={`
          fixed inset-y-0 left-0 z-40 w-80 bg-[#0a0a0a] border-r border-white/5 transition-transform duration-300 transform
           ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:relative lg:translate-x-0 flex flex-col shrink-0
        `}
        >
          <div className="p-5 border-b border-white/5 pt-28 lg:pt-5 space-y-4">
            {/* Section Switcher */}
            <div className="grid grid-cols-2 gap-1.5 bg-white/[0.03] p-1 rounded-xl border border-white/10">
              <button
                onClick={() => { setSection('ds'); setCopied(false); }}
                className={`py-2 px-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                  section === 'ds'
                    ? 'bg-[#00f5ff] text-black shadow-[0_0_15px_rgba(0,245,255,0.3)]'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Structures
              </button>
              <button
                onClick={() => { setSection('patterns'); setCopied(false); }}
                className={`py-2 px-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                  section === 'patterns'
                    ? 'bg-[#00f5ff] text-black shadow-[0_0_15px_rgba(0,245,255,0.3)]'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> LC Patterns
              </button>
            </div>

            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00f5ff]/50" />
              <input
                type="text"
                placeholder={section === 'ds' ? 'Find Protocol...' : 'Find Pattern or Problem...'}
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-bold uppercase focus:outline-none focus:ring-1 focus:ring-[#00f5ff]/50 transition-all placeholder:text-white/20"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-1">
            {section === 'ds'
              ? filteredDS.map(ds => (
                  <button
                    key={ds.id}
                    onClick={() => selectProtocol(ds.id)}
                    className={`w-full text-left p-4 rounded-2xl transition-all group flex items-center space-x-3 ${
                      selectedId === ds.id ? 'bg-[#00f5ff]/10 border border-[#00f5ff]/30' : 'hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <ds.icon className={`w-4 h-4 shrink-0 ${selectedId === ds.id ? 'text-[#00f5ff]' : 'text-white/40 group-hover:text-white/70'}`} />
                    <span className={`text-[10px] font-black uppercase tracking-[0.18em] ${selectedId === ds.id ? 'text-[#00f5ff]' : 'text-white/70 group-hover:text-white'}`}>
                      {ds.title}
                    </span>
                  </button>
                ))
              : filteredPatterns.map(p => (
                  <button
                    key={p.id}
                    onClick={() => selectPattern(p.id)}
                    className={`w-full text-left p-3.5 rounded-2xl transition-all group flex flex-col gap-1 ${
                      selectedPatternId === p.id ? 'bg-[#00f5ff]/10 border border-[#00f5ff]/30' : 'hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <span className={`text-[10px] font-black uppercase tracking-[0.15em] ${selectedPatternId === p.id ? 'text-[#00f5ff]' : 'text-white/80 group-hover:text-white'}`}>
                      {p.title}
                    </span>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-white/35">
                      {p.category} • {p.problems.length} LC
                    </span>
                  </button>
                ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-[#0a0a0a] custom-scrollbar p-6 lg:p-12 relative">
          {section === 'ds' ? (
            <div className="max-w-4xl mx-auto space-y-8 lg:space-y-12 pb-24">
              <header className="space-y-4">
                <div className="flex items-center space-x-2 text-[#00f5ff]">
                  <Terminal className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em]">Core Neural Index</span>
                </div>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <h1 className="text-4xl lg:text-7xl font-black uppercase tracking-tighter leading-none">
                    {currentDoc.title}
                  </h1>
                  <div className="flex flex-wrap gap-3 shrink-0">
                    <Button size="sm" variant="primary" onClick={() => onNavigate(selectedId)}>
                      Initialize Lab <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => navigate('learning-paths')}>
                      Learning Paths
                    </Button>
                  </div>
                </div>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
                <div className="glass-card-accent p-6 lg:p-8 rounded-2xl border-[#00f5ff]/20 hover:border-[#00f5ff]/40 transition-colors">
                  <div className="flex items-center space-x-3 mb-4 opacity-50">
                    <Clock className="w-4 h-4 text-[#00f5ff]" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Time Analysis</span>
                  </div>
                  <div className="text-2xl lg:text-3xl font-black font-mono text-[#00f5ff]">{currentDoc.complexity.time}</div>
                </div>
                <div className="glass-card-accent p-6 lg:p-8 rounded-2xl border-[#00f5ff]/20 hover:border-[#00f5ff]/40 transition-colors">
                  <div className="flex items-center space-x-3 mb-4 opacity-50">
                    <Database className="w-4 h-4 text-[#00f5ff]" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Space Index</span>
                  </div>
                  <div className="text-2xl lg:text-3xl font-black font-mono text-[#00f5ff]">{currentDoc.complexity.space}</div>
                </div>
              </div>

              <section className="space-y-4">
                <div className="flex items-center space-x-2 text-[#00f5ff]">
                  <BookOpen className="w-4 h-4" />
                  <h2 className="text-[10px] font-black uppercase tracking-[0.3em]">Theoretical Protocol</h2>
                </div>
                <p className="text-lg text-white/60 leading-relaxed font-medium max-w-3xl">{currentDoc.theory}</p>
              </section>

              <section className="space-y-4">
                <div className="flex items-center space-x-2 text-[#00f5ff]">
                  <Zap className="w-4 h-4" />
                  <h2 className="text-[10px] font-black uppercase tracking-[0.3em]">Primary Operations</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentDoc.operations.map((op, i) => (
                    <span key={i} className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:bg-white/10 transition-colors cursor-default">
                      {op}
                    </span>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center space-x-2 text-[#00f5ff]">
                  <Code2 className="w-4 h-4" />
                  <h2 className="text-[10px] font-black uppercase tracking-[0.3em]">Code Implementation</h2>
                </div>

                <div className="glass-card rounded-[1.5rem] lg:rounded-[2.5rem] border-white/5 overflow-hidden shadow-2xl bg-[#050505]">
                  <div className="flex bg-white/[0.02] border-b border-white/5 overflow-x-auto custom-scrollbar">
                    {(['c', 'cpp', 'java', 'python'] as Language[]).map(lang => (
                      <button
                        key={lang}
                        onClick={() => setActiveLang(lang)}
                        className={`px-6 lg:px-8 py-4 lg:py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative shrink-0 ${
                          activeLang === lang ? 'text-[#00f5ff] bg-white/5' : 'text-white/30 hover:text-white/60 hover:bg-white/[0.02]'
                        }`}
                      >
                        {lang === 'cpp' ? 'C++' : lang.toUpperCase()}
                        {activeLang === lang && (
                          <motion.div layoutId="langUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00f5ff] shadow-[0_0_10px_#00f5ff]" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="relative group">
                    <div className="absolute right-4 top-4 z-10">
                      <button
                        onClick={handleCopy}
                        className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg transition-all backdrop-blur-sm group-hover:opacity-100 opacity-0"
                        title="Copy Code"
                      >
                        {copied ? <Check className="w-4 h-4 text-[#00f5ff]" /> : <Copy className="w-4 h-4 text-white/50" />}
                      </button>
                    </div>

                    <div className="text-xs lg:text-sm leading-relaxed overflow-x-auto custom-scrollbar">
                      <SyntaxHighlighter
                        language={activeLang}
                        style={vscDarkPlus}
                        customStyle={{
                          background: 'transparent',
                          margin: 0,
                          padding: '2.5rem',
                          fontFamily: "'JetBrains Mono', monospace",
                        }}
                        showLineNumbers={true}
                        lineNumberStyle={{ minWidth: '3em', paddingRight: '1em', color: '#333', textAlign: 'right' }}
                        wrapLines={true}
                      >
                        {currentDoc.snippets.find(s => s.language === activeLang)?.code || ''}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                </div>
              </section>

              <div className="pt-12 border-t border-white/5 flex items-center space-x-4 opacity-20 hover:opacity-40 transition-opacity">
                <Info className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Documentation Ref: ALGO-VIZ-2025-INDEX</span>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-8 lg:space-y-12 pb-24">
              <header className="space-y-4">
                <div className="flex items-center space-x-2 text-[#00f5ff]">
                  <Sparkles className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em]">LeetCode Interview Pattern • {currentPattern.category}</span>
                </div>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <h1 className="text-4xl lg:text-6xl font-black uppercase tracking-tighter leading-none">
                    {currentPattern.title}
                  </h1>
                  {currentPattern.relatedView && (
                    <Button size="sm" variant="primary" onClick={() => onNavigate(currentPattern.relatedView!)}>
                      Open Related Lab <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  )}
                </div>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
                <div className="glass-card-accent p-6 lg:p-8 rounded-2xl border-[#00f5ff]/20">
                  <div className="flex items-center space-x-3 mb-4 opacity-50">
                    <Clock className="w-4 h-4 text-[#00f5ff]" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Typical Time</span>
                  </div>
                  <div className="text-2xl font-black font-mono text-[#00f5ff]">{currentPattern.complexity.time}</div>
                </div>
                <div className="glass-card-accent p-6 lg:p-8 rounded-2xl border-[#00f5ff]/20">
                  <div className="flex items-center space-x-3 mb-4 opacity-50">
                    <Database className="w-4 h-4 text-[#00f5ff]" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Typical Space</span>
                  </div>
                  <div className="text-2xl font-black font-mono text-[#00f5ff]">{currentPattern.complexity.space}</div>
                </div>
              </div>

              <section className="space-y-4">
                <div className="flex items-center space-x-2 text-[#00f5ff]">
                  <BookOpen className="w-4 h-4" />
                  <h2 className="text-[10px] font-black uppercase tracking-[0.3em]">Pattern Strategy</h2>
                </div>
                <p className="text-lg text-white/70 leading-relaxed font-medium max-w-3xl">{currentPattern.summary}</p>
              </section>

              <section className="space-y-4">
                <div className="flex items-center space-x-2 text-[#00f5ff]">
                  <CheckCircle2 className="w-4 h-4" />
                  <h2 className="text-[10px] font-black uppercase tracking-[0.3em]">When to Use (Recognition Signals)</h2>
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  {currentPattern.whenToUse.map((cue, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                      <span className="text-[#00f5ff] font-mono text-xs font-black mt-0.5">0{idx + 1}</span>
                      <span className="text-sm text-white/75">{cue}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center space-x-2 text-[#00f5ff]">
                  <Trophy className="w-4 h-4" />
                  <h2 className="text-[10px] font-black uppercase tracking-[0.3em]">Famous LeetCode Problems</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentPattern.problems.map((prob) => {
                    const diffColor =
                      prob.difficulty === 'Easy'
                        ? 'text-green-400 bg-green-500/10 border-green-500/30'
                        : prob.difficulty === 'Medium'
                          ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30'
                          : 'text-red-400 bg-red-500/10 border-red-500/30';
                    return (
                      <div key={prob.lc} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono text-[#00f5ff]/70 block">LC #{prob.lc}</span>
                          <span className="text-sm font-bold text-white truncate block">{prob.name}</span>
                        </div>
                        <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase shrink-0 ${diffColor}`}>
                          {prob.difficulty}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center space-x-2 text-[#00f5ff]">
                  <Code2 className="w-4 h-4" />
                  <h2 className="text-[10px] font-black uppercase tracking-[0.3em]">Pattern Template Code</h2>
                </div>

                <div className="glass-card rounded-[1.5rem] lg:rounded-[2.5rem] border-white/5 overflow-hidden shadow-2xl bg-[#050505]">
                  <div className="flex bg-white/[0.02] border-b border-white/5 overflow-x-auto custom-scrollbar">
                    {(['c', 'cpp', 'java', 'python'] as Language[]).map(lang => (
                      <button
                        key={lang}
                        onClick={() => setActiveLang(lang)}
                        className={`px-6 lg:px-8 py-4 lg:py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative shrink-0 ${
                          activeLang === lang ? 'text-[#00f5ff] bg-white/5' : 'text-white/30 hover:text-white/60 hover:bg-white/[0.02]'
                        }`}
                      >
                        {lang === 'cpp' ? 'C++' : lang.toUpperCase()}
                        {activeLang === lang && (
                          <motion.div layoutId="patternLangUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00f5ff] shadow-[0_0_10px_#00f5ff]" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="relative group">
                    <div className="absolute right-4 top-4 z-10">
                      <button
                        onClick={handleCopy}
                        className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg transition-all backdrop-blur-sm group-hover:opacity-100 opacity-0"
                        title="Copy Code"
                      >
                        {copied ? <Check className="w-4 h-4 text-[#00f5ff]" /> : <Copy className="w-4 h-4 text-white/50" />}
                      </button>
                    </div>

                    <div className="text-xs lg:text-sm leading-relaxed overflow-x-auto custom-scrollbar">
                      <SyntaxHighlighter
                        language={activeLang}
                        style={vscDarkPlus}
                        customStyle={{
                          background: 'transparent',
                          margin: 0,
                          padding: '2.5rem',
                          fontFamily: "'JetBrains Mono', monospace",
                        }}
                        showLineNumbers={true}
                        lineNumberStyle={{ minWidth: '3em', paddingRight: '1em', color: '#333', textAlign: 'right' }}
                        wrapLines={true}
                      >
                        {currentPattern.snippets.find(s => s.language === activeLang)?.code || ''}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default DocumentationPage;
