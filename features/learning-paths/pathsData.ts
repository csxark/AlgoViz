import { ViewType } from '../../shared/types';

export interface LearningStep {
  id: string;
  title: string;
  summary: string;
  view: ViewType;
  docId?: ViewType;
  patternId?: string;
}

export interface LearningTrack {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Interview Prep';
  estimatedHours: string;
  steps: LearningStep[];
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'foundations',
    title: 'Foundations & Linear Structures',
    subtitle: 'Build rock-solid intuition for memory layout, LIFO/FIFO buffers, pointer manipulation, searching, and sorting.',
    difficulty: 'Beginner',
    estimatedHours: '4–6 hrs',
    steps: [
      {
        id: 'f-stack',
        title: 'Linear Stack (LIFO)',
        summary: 'Master push, pop, peek, overflow/underflow, and browser-history call stacks.',
        view: 'stack',
        docId: 'stack',
        patternId: 'monotonic-stack'
      },
      {
        id: 'f-queue',
        title: 'Queue, Circular Buffer & Priority Queue',
        summary: 'Compare FIFO queues, wrap-around circular ring buffers, and priority scheduling.',
        view: 'queue',
        docId: 'queue',
        patternId: 'tree-bfs-dfs'
      },
      {
        id: 'f-linked-list',
        title: 'Singly Linked List & Pointers',
        summary: 'Practice head/tail insertion, in-place reversal, and Fast & Slow middle detection.',
        view: 'linked-list',
        docId: 'linked-list',
        patternId: 'fast-slow'
      },
      {
        id: 'f-binary-search',
        title: 'Binary Search, Bounds & Jump Search',
        summary: 'Halve search spaces in O(log n) and master Lower/Upper Bound vs Linear/Jump Search.',
        view: 'binary-search',
        docId: 'binary-search',
        patternId: 'binary-search-answer'
      },
      {
        id: 'f-sorting',
        title: 'Sorting Algorithms & Race Arena',
        summary: 'Compare O(n²) vs O(n log n) vs Radix/Shell Sort side-by-side in real-time races.',
        view: 'sorting',
        docId: 'sorting',
        patternId: 'merge-intervals'
      },
      {
        id: 'f-hash-table',
        title: 'Hash Tables & Collision Resolution',
        summary: 'Explore Chaining, Linear/Quadratic Probing, Load Factor, and Dynamic Rehashing.',
        view: 'hash-table',
        docId: 'hash-table',
        patternId: 'sliding-window'
      }
    ]
  },
  {
    id: 'trees-heaps',
    title: 'Trees, Heaps & Range Queries',
    subtitle: 'Go from basic BST traversals to self-balancing AVL, Red-Black, B-Trees, Splay Trees, and O(log n) range structures.',
    difficulty: 'Intermediate',
    estimatedHours: '6–8 hrs',
    steps: [
      {
        id: 't-bst',
        title: 'Binary Search Tree & Traversals',
        summary: 'Visualize BST insert, delete, search, and Inorder/Preorder/Postorder/Level-Order BFS.',
        view: 'binary-tree',
        docId: 'binary-tree',
        patternId: 'tree-bfs-dfs'
      },
      {
        id: 't-avl',
        title: 'AVL Tree & Rotation Balancing',
        summary: 'Watch LL, RR, LR, and RL rotations keep height logarithmic vs skewed BSTs.',
        view: 'avl-tree',
        docId: 'avl-tree',
        patternId: 'tree-bfs-dfs'
      },
      {
        id: 't-rb',
        title: 'Red-Black Tree Invariants',
        summary: 'Understand Red-Uncle recoloring and rotations that power std::map and TreeMap.',
        view: 'red-black-tree',
        docId: 'red-black-tree',
        patternId: 'tree-bfs-dfs'
      },
      {
        id: 't-btree',
        title: 'B-Tree (2-3-4 Multi-Way Tree)',
        summary: 'See how database engines store multiple keys per node and split full nodes upward.',
        view: 'b-tree',
        docId: 'b-tree'
      },
      {
        id: 't-splay',
        title: 'Splay Tree (Self-Adjusting BST)',
        summary: 'Watch Zig, Zig-Zig, and Zig-Zag rotations bring hot keys to the root.',
        view: 'splay-tree',
        docId: 'splay-tree'
      },
      {
        id: 't-heap',
        title: 'Min/Max Binary Heap & Heap Sort',
        summary: 'Master heapify up/down, O(n) bottom-up build, and priority extraction.',
        view: 'heap',
        docId: 'heap',
        patternId: 'top-k-heaps'
      },
      {
        id: 't-trie',
        title: 'Trie (Prefix Tree) & Wildcards',
        summary: 'Build autocomplete dictionaries with prefix DFS, deletion, and wildcard queries.',
        view: 'trie',
        docId: 'trie',
        patternId: 'backtracking'
      },
      {
        id: 't-seg-bit',
        title: 'Segment Tree & Fenwick Tree (BIT)',
        summary: 'Compare lazy-propagated Segment Trees with bitwise i & -i Fenwick prefix sums.',
        view: 'fenwick-tree',
        docId: 'fenwick-tree',
        patternId: 'prefix-sum'
      }
    ]
  },
  {
    id: 'graphs-dp',
    title: 'Graphs, Pathfinding & Optimization',
    subtitle: 'Master network traversals, shortest paths, spanning trees, DSU forests, 2D matrices, and Dynamic Programming.',
    difficulty: 'Advanced',
    estimatedHours: '6–9 hrs',
    steps: [
      {
        id: 'g-graph',
        title: 'Graph BFS, DFS, Shortest Paths & MST',
        summary: 'Explore directed/undirected graphs, Dijkstra, Bellman-Ford, Topological Sort, Prim & Kruskal.',
        view: 'graph',
        docId: 'graph',
        patternId: 'topo-union-find'
      },
      {
        id: 'g-pathfinding',
        title: 'Grid Pathfinding & Maze Lab',
        summary: 'Compare Dijkstra, A*, Greedy Best-First, Bidirectional BFS, and DFS on Recursive Mazes.',
        view: 'pathfinding',
        docId: 'pathfinding',
        patternId: 'topo-union-find'
      },
      {
        id: 'g-dsu',
        title: 'Disjoint Set Union (Union-Find)',
        summary: 'Visualize Union by Rank and Path Compression flattening trees to near O(1).',
        view: 'union-find',
        docId: 'union-find',
        patternId: 'topo-union-find'
      },
      {
        id: 'g-matrix',
        title: '2D Matrix Traversals & Rotations',
        summary: 'Animate Spiral, Wave, Diagonal Zig-Zag, In-place 90° Rotation, Transpose, and Staircase Search.',
        view: 'matrix',
        docId: 'matrix',
        patternId: 'prefix-sum'
      },
      {
        id: 'g-dp',
        title: 'Dynamic Programming & Backtracking',
        summary: 'Step through LCS, 0/1 Knapsack, Edit Distance, Coin Change, and Fibonacci tables.',
        view: 'dp',
        docId: 'dp',
        patternId: 'dp-patterns'
      },
      {
        id: 'g-hull',
        title: 'Computational Geometry: Convex Hull',
        summary: 'Compare Graham Scan, Jarvis March, and Monotone Chain cross-product turns.',
        view: 'convex-hull',
        docId: 'convex-hull'
      }
    ]
  },
  {
    id: 'interview-sprint',
    title: 'FAANG / LeetCode Interview Sprint',
    subtitle: 'High-frequency coding interview patterns paired directly with interactive AlgoViz labs and template snippets.',
    difficulty: 'Interview Prep',
    estimatedHours: '8–10 hrs',
    steps: [
      {
        id: 'i-sliding',
        title: 'Sliding Window & Two Pointers',
        summary: 'Master variable/fixed subarray windows and opposite-direction two-pointer scans.',
        view: 'sliding-window',
        docId: 'sliding-window',
        patternId: 'sliding-window'
      },
      {
        id: 'i-lru',
        title: 'LRU / LFU Cache Design',
        summary: 'Implement O(1) cache eviction combining Hash Map and Doubly Linked List.',
        view: 'lru-cache',
        docId: 'lru-cache',
        patternId: 'sliding-window'
      },
      {
        id: 'i-fast-slow',
        title: 'Fast & Slow Pointers (Cycle & Middle)',
        summary: 'Use Floyd’s Tortoise & Hare pointers on Linked Lists in O(1) space.',
        view: 'linked-list',
        docId: 'linked-list',
        patternId: 'fast-slow'
      },
      {
        id: 'i-bsearch',
        title: 'Binary Search on Answer',
        summary: 'Translate monotonic feasibility predicates into O(log M) binary search.',
        view: 'binary-search',
        docId: 'binary-search',
        patternId: 'binary-search-answer'
      },
      {
        id: 'i-topk',
        title: "Top 'K' Elements & Priority Queues",
        summary: 'Maintain size-K heaps for streaming medians and Kth largest queries.',
        view: 'heap',
        docId: 'heap',
        patternId: 'top-k-heaps'
      },
      {
        id: 'i-topo',
        title: 'Topological Sort & Union-Find',
        summary: 'Solve Course Schedule, Redundant Connection, and connected components.',
        view: 'union-find',
        docId: 'union-find',
        patternId: 'topo-union-find'
      },
      {
        id: 'i-dp',
        title: '1D & 2D Dynamic Programming',
        summary: 'Recognize Coin Change, Knapsack, LCS, and Edit Distance state transitions.',
        view: 'dp',
        docId: 'dp',
        patternId: 'dp-patterns'
      }
    ]
  }
];
