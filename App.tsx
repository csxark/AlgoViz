import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { ViewType } from './shared/types';
import { ErrorBoundary } from './shared/components/ErrorBoundary';
import { Loader2 } from 'lucide-react';
import { SoundProvider } from './shared/context/SoundContext';
import { NavigationProvider, NavigateOptions } from './shared/context/NavigationContext';
import { CommandPalette } from './shared/components/CommandPalette';
import { PageTransition } from './shared/components/PageTransition';
import { AnimatePresence } from 'framer-motion';

// Lazy load pages and visualizers
const LandingPage = lazy(() => import('./features/landing/LandingPage'));
const VisualizersPage = lazy(() => import('./features/visualizers/VisualizersPage'));
const LearningPathsPage = lazy(() => import('./features/learning-paths/LearningPathsPage'));
const DocumentationPage = lazy(() => import('./features/documentation/DocumentationPage'));

const TreeVisualizer = lazy(() => import('./features/tree-visualizer/TreeVisualizer').then(module => ({ default: module.TreeVisualizer })));
const LinkedListVisualizer = lazy(() => import('./features/linked-list/LinkedListVisualizer').then(module => ({ default: module.LinkedListVisualizer })));
const StackVisualizer = lazy(() => import('./features/stack-visualizer/StackVisualizer').then(module => ({ default: module.StackVisualizer })));
const QueueVisualizer = lazy(() => import('./features/queue-visualizer/QueueVisualizer').then(module => ({ default: module.QueueVisualizer })));
const GraphVisualizer = lazy(() => import('./features/graph-visualizer/GraphVisualizer').then(module => ({ default: module.GraphVisualizer })));
const HashTableVisualizer = lazy(() => import('./features/hash-table-visualizer/HashTableVisualizer').then(module => ({ default: module.HashTableVisualizer })));
const HeapVisualizer = lazy(() => import('./features/heap-visualizer/HeapVisualizer').then(module => ({ default: module.HeapVisualizer })));
const TrieVisualizer = lazy(() => import('./features/trie-visualizer/TrieVisualizer').then(module => ({ default: module.TrieVisualizer })));
const SortingVisualizer = lazy(() => import('./features/sorting-visualizer/SortingVisualizer').then(module => ({ default: module.SortingVisualizer })));
const AVLVisualizer = lazy(() => import('./features/avl-tree-visualizer/AVLVisualizer').then(module => ({ default: module.AVLVisualizer })));
const MatrixVisualizer = lazy(() => import('./features/matrix-visualizer/MatrixVisualizer').then(module => ({ default: module.MatrixVisualizer })));
const SegmentTreeVisualizer = lazy(() => import('./features/segment-tree-visualizer/SegmentTreeVisualizer').then(module => ({ default: module.SegmentTreeVisualizer })));
const DPVisualizer = lazy(() => import('./features/dp-visualizer/DPVisualizer').then(module => ({ default: module.DPVisualizer })));
const PathfindingVisualizer = lazy(() => import('./features/pathfinding-visualizer/PathfindingVisualizer').then(module => ({ default: module.PathfindingVisualizer })));
const ConvexHullVisualizer = lazy(() => import('./features/convex-hull-visualizer/ConvexHullVisualizer').then(module => ({ default: module.ConvexHullVisualizer })));
const BinarySearchVisualizer = lazy(() => import('./features/binary-search/BinarySearchVisualizer').then(module => ({ default: module.BinarySearchVisualizer })));
const RedBlackTreeVisualizer = lazy(() => import('./features/red-black-tree-visualizer/RedBlackTreeVisualizer').then(module => ({ default: module.RedBlackTreeVisualizer })));
const BTreeVisualizer = lazy(() => import('./features/b-tree-visualizer/BTreeVisualizer').then(module => ({ default: module.BTreeVisualizer })));
const SplayTreeVisualizer = lazy(() => import('./features/splay-tree-visualizer/SplayTreeVisualizer').then(module => ({ default: module.SplayTreeVisualizer })));
const FenwickTreeVisualizer = lazy(() => import('./features/fenwick-tree-visualizer/FenwickTreeVisualizer').then(module => ({ default: module.FenwickTreeVisualizer })));
const UnionFindVisualizer = lazy(() => import('./features/union-find-visualizer/UnionFindVisualizer').then(module => ({ default: module.UnionFindVisualizer })));
const LRUCacheVisualizer = lazy(() => import('./features/lru-cache-visualizer/LRUCacheVisualizer').then(module => ({ default: module.LRUCacheVisualizer })));
const SlidingWindowVisualizer = lazy(() => import('./features/sliding-window-visualizer/SlidingWindowVisualizer').then(module => ({ default: module.SlidingWindowVisualizer })));

const VALID_VIEWS: Set<string> = new Set([
  'landing', 'visualizers', 'learning-paths', 'about', 'documentation', 'patterns',
  'binary-tree', 'linked-list', 'stack', 'queue', 'graph', 'hash-table', 'heap',
  'trie', 'sorting', 'avl-tree', 'red-black-tree', 'b-tree', 'splay-tree',
  'fenwick-tree', 'union-find', 'lru-cache', 'sliding-window', 'matrix',
  'segment-tree', 'dp', 'pathfinding', 'convex-hull', 'binary-search'
]);

const parseHashRoute = (): { view: ViewType; id: string | null } => {
  if (typeof window === 'undefined') return { view: 'landing', id: null };
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { view: 'landing', id: null };
  const [pathPart, queryPart] = raw.split('?');
  const view = VALID_VIEWS.has(pathPart) ? (pathPart as ViewType) : 'landing';
  const params = new URLSearchParams(queryPart || '');
  return { view, id: params.get('id') };
};

const LoadingFallback = () => (
  <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="w-8 h-8 text-[#00f5ff] animate-spin" />
      <span className="text-white/40 text-[10px] font-black uppercase tracking-widest">Protocol Syncing...</span>
    </div>
  </div>
);

const App: React.FC = () => {
  const initial = parseHashRoute();
  const [currentView, setCurrentView] = useState<ViewType>(initial.view);
  const [routeParamId, setRouteParamId] = useState<string | null>(initial.id);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  const navigate = useCallback((view: ViewType, options?: NavigateOptions) => {
    const paramId = options?.id ?? null;
    setCurrentView(view);
    setRouteParamId(paramId);

    const nextHash = view === 'landing'
      ? '#/'
      : paramId
        ? `#/${view}?id=${encodeURIComponent(paramId)}`
        : `#/${view}`;

    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setCurrentView(parsed.view);
      setRouteParamId(parsed.id);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const backToVisualizers = () => navigate('visualizers');

  const renderView = () => {
    switch (currentView) {
      case 'visualizers':
        return <VisualizersPage onNavigate={(v) => navigate(v)} />;
      case 'learning-paths':
        return <LearningPathsPage />;
      case 'documentation':
        return <DocumentationPage onNavigate={(v) => navigate(v)} initialSection="ds" />;
      case 'patterns':
        return <DocumentationPage onNavigate={(v) => navigate(v)} initialSection="patterns" />;
      case 'binary-tree':
        return <TreeVisualizer onBack={backToVisualizers} />;
      case 'linked-list':
        return <LinkedListVisualizer onBack={backToVisualizers} />;
      case 'stack':
        return <StackVisualizer onBack={backToVisualizers} />;
      case 'queue':
        return <QueueVisualizer onBack={backToVisualizers} />;
      case 'graph':
        return <GraphVisualizer onBack={backToVisualizers} />;
      case 'hash-table':
        return <HashTableVisualizer onBack={backToVisualizers} />;
      case 'heap':
        return <HeapVisualizer onBack={backToVisualizers} />;
      case 'trie':
        return <TrieVisualizer onBack={backToVisualizers} />;
      case 'sorting':
        return <SortingVisualizer onBack={backToVisualizers} />;
      case 'avl-tree':
        return <AVLVisualizer onBack={backToVisualizers} />;
      case 'red-black-tree':
        return <RedBlackTreeVisualizer onBack={backToVisualizers} />;
      case 'b-tree':
        return <BTreeVisualizer onBack={backToVisualizers} />;
      case 'splay-tree':
        return <SplayTreeVisualizer onBack={backToVisualizers} />;
      case 'fenwick-tree':
        return <FenwickTreeVisualizer onBack={backToVisualizers} />;
      case 'union-find':
        return <UnionFindVisualizer onBack={backToVisualizers} />;
      case 'lru-cache':
        return <LRUCacheVisualizer onBack={backToVisualizers} />;
      case 'sliding-window':
        return <SlidingWindowVisualizer onBack={backToVisualizers} />;
      case 'matrix':
        return <MatrixVisualizer onBack={backToVisualizers} />;
      case 'segment-tree':
        return <SegmentTreeVisualizer onBack={backToVisualizers} />;
      case 'dp':
        return <DPVisualizer onBack={backToVisualizers} />;
      case 'pathfinding':
        return <PathfindingVisualizer onBack={backToVisualizers} />;
      case 'convex-hull':
        return <ConvexHullVisualizer onBack={backToVisualizers} />;
      case 'binary-search':
        return <BinarySearchVisualizer onBack={backToVisualizers} />;
      case 'landing':
      default:
        return <LandingPage onNavigate={(v) => navigate(v)} />;
    }
  };

  return (
    <ErrorBoundary>
      <SoundProvider>
        <NavigationProvider
          currentView={currentView}
          routeParamId={routeParamId}
          navigate={navigate}
          openCommandPalette={() => setIsPaletteOpen(true)}
        >
          <Suspense fallback={<LoadingFallback />}>
            <AnimatePresence mode="wait">
              <PageTransition key={currentView}>
                {renderView()}
              </PageTransition>
            </AnimatePresence>
          </Suspense>
          <CommandPalette
            isOpen={isPaletteOpen}
            onClose={() => setIsPaletteOpen(false)}
            onNavigate={(v) => navigate(v)}
            currentView={currentView}
          />
        </NavigationProvider>
      </SoundProvider>
    </ErrorBoundary>
  );
};

export default App;
