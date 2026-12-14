
import { Network, Link2, Layers, ListEnd, Share2, Hash, Triangle, Zap, Brain, Globe, Briefcase, Code2, Cpu, BarChart, GitMerge, BarChart3, Scale, Grid3x3, Split, Table2, Navigation, Hexagon, Search, FileText, GitBranch, Binary, Boxes, Workflow, Gauge, PanelsLeftRight, Sparkles } from 'lucide-react';
import { DataStructure, NavItem, ViewType } from './types';

export const ANIMATION_CONFIG = {
  duration: {
    fast: 0.15,
    medium: 0.5,
    slow: 0.8
  },
  easing: {
    spring: { type: 'spring', stiffness: 260, damping: 20 },
    easeInOut: [0.4, 0, 0.2, 1]
  }
};

export const DATA_STRUCTURES: DataStructure[] = [
  {
    id: 'binary-search',
    title: 'Binary Search',
    description: 'Master Divide and Conquer with Standard Binary Search, Lower/Upper Bound, Jump Search, and Linear comparison.',
    icon: Search
  },
  {
    id: 'convex-hull',
    title: 'Convex Hull',
    description: 'Visualize geometric algorithms like Graham Scan, Jarvis March, and Monotone Chain to enclose a set of points.',
    icon: Hexagon
  },
  {
    id: 'pathfinding',
    title: 'Pathfinding',
    description: 'Visualize Dijkstra, A*, Greedy Best-First, Bidirectional BFS, and DFS with Recursive Division maze generation.',
    icon: Navigation
  },
  {
    id: 'dp',
    title: 'Dynamic Programming',
    description: 'Visualize LCS, 0/1 Knapsack, Fibonacci, Edit Distance, and Coin Change with recurrence dependencies & backtracking.',
    icon: Table2
  },
  {
    id: 'segment-tree',
    title: 'Segment Tree',
    description: 'Efficiently query ranges and update values using a hierarchical tree structure with lazy propagation.',
    icon: Split
  },
  {
    id: 'matrix',
    title: 'Matrix Operations',
    description: 'Visualize 2D array algorithms: Spiral, Wave, Diagonal Traversal, Rotation, Transpose, Set Zeros, and Staircase Search.',
    icon: Grid3x3
  },
  {
    id: 'avl-tree',
    title: 'AVL Tree',
    description: 'Master self-balancing BSTs with LL, RR, LR, RL rotations, search, and side-by-side unbalanced BST comparison.',
    icon: Scale
  },
  {
    id: 'red-black-tree',
    title: 'Red-Black Tree',
    description: 'Visualize balanced BST invariants with Red/Black coloring, uncle recoloring, and automatic rotations.',
    icon: GitBranch
  },
  {
    id: 'b-tree',
    title: 'B-Tree (2-3-4)',
    description: 'Explore multi-way balanced search trees used in databases and filesystems with dynamic node splitting.',
    icon: Boxes
  },
  {
    id: 'splay-tree',
    title: 'Splay Tree',
    description: 'Self-adjusting BST that splays recently accessed nodes to the root using zig, zag, zig-zig, and zig-zag rotations.',
    icon: Sparkles
  },
  {
    id: 'fenwick-tree',
    title: 'Fenwick Tree (BIT)',
    description: 'Compute prefix sums and point updates in O(log n) using bitwise least-significant-bit index jumps.',
    icon: Binary
  },
  {
    id: 'union-find',
    title: 'Disjoint Set (DSU)',
    description: 'Visualize dynamic connectivity forests with Union by Rank and Path Compression in near O(1) time.',
    icon: Workflow
  },
  {
    id: 'lru-cache',
    title: 'LRU / LFU Cache',
    description: 'Combine a Hash Map and Doubly Linked List for O(1) cache lookups, hits, misses, and evictions.',
    icon: Gauge
  },
  {
    id: 'sliding-window',
    title: 'Sliding Window & Monotonic Stack',
    description: 'Master subarray window expansion/shrinking and monotonic stack next-greater-element scans.',
    icon: PanelsLeftRight
  },
  {
    id: 'sorting',
    title: 'Sorting Algorithms',
    description: 'Compare Bubble, Selection, Insertion, Merge, Quick, Heap, Shell, and Radix Sort in real-time races.',
    icon: BarChart3
  },
  {
    id: 'binary-tree',
    title: 'Binary Tree',
    description: 'Explore BST insertion, deletion, search, and animated Inorder, Preorder, Postorder, and Level-Order traversals.',
    icon: Network
  },
  {
    id: 'linked-list',
    title: 'Linked List',
    description: 'Visualize pointer manipulation for insertion, deletion, reversal, search, and fast/slow middle-node detection.',
    icon: Link2
  },
  {
    id: 'stack',
    title: 'Stack',
    description: 'Understand the LIFO (Last In, First Out) principle with push, pop, peek, and browser history simulations.',
    icon: Layers
  },
  {
    id: 'queue',
    title: 'Queue',
    description: 'Master Simple, Circular, and Priority Queues (FIFO) for scheduling, buffering, and real-world workflows.',
    icon: ListEnd
  },
  {
    id: 'hash-table',
    title: 'Hash Table',
    description: 'Learn key-value hashing with Chaining, Linear & Quadratic Probing, deletion, and dynamic rehashing.',
    icon: Hash
  },
  {
    id: 'heap',
    title: 'Min/Max Heap',
    description: 'Visualize priority queues, heapify, extract root, and animated Heap Sort using complete binary trees.',
    icon: Triangle
  },
  {
    id: 'graph',
    title: 'Graph Algorithms',
    description: 'Navigate networks with BFS, DFS, Dijkstra shortest path, and Prim’s & Kruskal’s Minimum Spanning Tree.',
    icon: Share2
  },
  {
    id: 'trie',
    title: 'Trie (Prefix Tree)',
    description: 'Efficiently store and retrieve keys in a dataset of strings. Essential for autocomplete systems.',
    icon: GitMerge
  }
];

export const CONCEPTS: Record<string, { concept: string; pseudocode: string }> = {
  'binary-search': {
    concept: 'Finds a target in a sorted array by halving the search space each step. Required: Sorted data.',
    pseudocode: `while low <= high:
  mid = (low + high) / 2
  if arr[mid] == target: return mid
  if arr[mid] < target: low = mid + 1
  else: high = mid - 1`
  },
  'stack': {
    concept: 'A Last-In, First-Out (LIFO) structure. Operations occur only at the top.',
    pseudocode: `class Stack:
  push(val): arr.add(val)
  pop(): return arr.removeLast()
  peek(): return arr.last()`
  },
  'queue': {
    concept: 'A First-In, First-Out (FIFO) structure. Insertion at rear, removal at front.',
    pseudocode: `class Queue:
  enqueue(val): arr.push(val)
  dequeue(): return arr.shift()
  front(): return arr[0]`
  },
  'linked-list': {
    concept: 'A linear collection of nodes where each node points to the next, allowing O(1) insertion.',
    pseudocode: `function reverse(head):
  prev = null, curr = head
  while curr:
    next = curr.next
    curr.next = prev
    prev = curr
    curr = next
  return prev`
  },
  'binary-tree': {
    concept: 'A hierarchical structure where each node has at most two children.',
    pseudocode: `function insert(root, val):
  if !root: return Node(val)
  if val < root.val: 
    root.left = insert(root.left, val)
  else: 
    root.right = insert(root.right, val)
  return root`
  },
  'avl-tree': {
    concept: 'A self-balancing BST where the height difference of subtrees is at most 1.',
    pseudocode: `if balanceFactor > 1:
  if val < left.val: 
    return rightRotate(y)
  else:
    y.left = leftRotate(y.left)
    return rightRotate(y)`
  },
  'sorting': {
    concept: 'Bubble Sort: Repeatedly steps through the list, compares adjacent elements and swaps them.',
    pseudocode: `for i from 0 to n-1:
  for j from 0 to n-i-1:
    if arr[j] > arr[j+1]:
      swap(arr[j], arr[j+1])`
  },
  'graph': {
    concept: 'BFS uses a queue to explore neighbors layer by layer from a starting node.',
    pseudocode: `queue.push(start)
while !queue.isEmpty():
  u = queue.pop()
  for v in adj[u]:
    if !visited[v]:
      visited[v] = true
      queue.push(v)`
  },
  'hash-table': {
    concept: 'Maps keys to indices using a hash function. Collisions are handled via chaining or probing.',
    pseudocode: `function put(key, val):
  index = hash(key) % size
  bucket = table[index]
  for pair in bucket:
    if pair.key == key: pair.val = val; return
  bucket.add(key, val)`
  },
  'heap': {
    concept: 'A complete binary tree where the root is always the min/max element.',
    pseudocode: `function bubbleUp(i):
  parent = (i-1)/2
  if arr[i] < arr[parent]:
    swap(i, parent)
    bubbleUp(parent)`
  },
  'trie': {
    concept: 'A prefix tree used for efficient string retrieval and autocomplete.',
    pseudocode: `function insert(word):
  node = root
  for char in word:
    if !node.children[char]:
      node.children[char] = Node()
    node = node.children[char]
  node.isEnd = true`
  },
  'segment-tree': {
    concept: 'A tree for storing intervals. Allows range queries and updates in O(log n).',
    pseudocode: `function query(node, L, R):
  if range inside [L, R]: return tree[node]
  if range outside: return 0
  return query(left) + query(right)`
  },
  'matrix': {
    concept: 'Spiral Traversal: Iterates through a 2D array in a spiral clockwise direction.',
    pseudocode: `while top <= bottom and left <= right:
  // Move Right, then Down, 
  // then Left, then Up
  // Update boundary pointers`
  },
  'dp': {
    concept: 'LCS: Finds the longest sequence common to two strings using a 2D table.',
    pseudocode: `if s1[i] == s2[j]:
  dp[i][j] = 1 + dp[i-1][j-1]
else:
  dp[i][j] = max(dp[i-1][j], dp[i][j-1])`
  },
  'pathfinding': {
    concept: 'Dijkstra: Finds the shortest path in a graph with non-negative edge weights.',
    pseudocode: `dist[start] = 0
pq.push(0, start)
while !pq.isEmpty():
  u = pq.pop()
  for v in neighbors[u]:
    if dist[u] + w < dist[v]:
      dist[v] = dist[u] + w
      pq.push(dist[v], v)`
  },
  'convex-hull': {
    concept: 'Graham Scan: Finds the smallest convex polygon containing all points.',
    pseudocode: `sort points by polar angle
stack.push(p1, p2)
for i from 3 to n:
  while crossProduct(next, top, p[i]) <= 0:
    stack.pop()
  stack.push(p[i])`
  },
  'red-black-tree': {
    concept: 'A Red-Black Tree is a self-balancing BST where every node is Red or Black, the root is Black, no two Reds are adjacent, and every root-to-leaf path has equal black-height.',
    pseudocode: `insert(z) as RED
while z.parent is RED:
  if uncle is RED:
    parent = BLACK; uncle = BLACK; grandparent = RED
    z = grandparent
  else:
    if z is inner child: rotate(parent)
    parent = BLACK; grandparent = RED
    rotate(grandparent)
root = BLACK`
  },
  'b-tree': {
    concept: 'A B-Tree (Order 4 / 2-3-4 Tree) keeps all leaves at the same depth by storing multiple sorted keys per node and splitting full nodes upward.',
    pseudocode: `if root is full (3 keys):
  newRoot = Node(); newRoot.children[0] = root
  splitChild(newRoot, 0)
insertNonFull(curr, key)`
  },
  'fenwick-tree': {
    concept: 'A Fenwick Tree (Binary Indexed Tree) maintains cumulative prefix sums in an array where each index i stores a range of length (i & -i).',
    pseudocode: `update(i, delta):
  while i <= n:
    bit[i] += delta
    i += (i & -i)

query(i):
  sum = 0
  while i > 0:
    sum += bit[i]
    i -= (i & -i)
  return sum`
  },
  'union-find': {
    concept: 'Disjoint Set Union tracks non-overlapping sets using parent trees. Path Compression flattens trees during find(), while Union by Rank keeps trees shallow.',
    pseudocode: `find(x):
  if parent[x] != x:
    parent[x] = find(parent[x]) // Path Compression
  return parent[x]

union(a, b):
  ra = find(a); rb = find(b)
  attach smaller rank tree under larger rank`
  },
  'splay-tree': {
    concept: 'A Splay Tree is a self-adjusting BST where every access (search/insert) rotates the target node to the root via Zig, Zig-Zig, and Zig-Zag steps for amortized O(log n) performance.',
    pseudocode: `splay(x):
  while x.parent != null:
    if x.parent.parent == null: zig(x)
    elif sameSide(x, x.parent): zigZig(x)
    else: zigZag(x)`
  },
  'lru-cache': {
    concept: 'LRU Cache combines a Hash Map for O(1) key lookup with a Doubly Linked List ordered by recency so least-recently-used entries are evicted in O(1).',
    pseudocode: `get(key):
  if key not in map: return -1
  moveToHead(map[key])
  return map[key].val

put(key, val):
  if key in map: update & moveToHead
  else:
    if size == cap: evictTail()
    insertAtHead(key, val)`
  },
  'sliding-window': {
    concept: 'Sliding Window maintains a dynamic [left..right] range in O(n), while Monotonic Stack keeps indices in strictly increasing/decreasing order for next-greater queries.',
    pseudocode: `for right from 0 to n-1:
  add(arr[right])
  while invalid():
    remove(arr[left]); left++
  best = max(best, right - left + 1)`
  }
};

export const VIEW_TO_PATTERN_MAP: Partial<Record<ViewType, string>> = {
  'binary-search': 'binary-search-answer',
  'linked-list': 'in-place-reversal',
  'stack': 'monotonic-stack',
  'queue': 'monotonic-queue',
  'hash-table': 'sliding-window',
  'lru-cache': 'design-structures',
  'sliding-window': 'sliding-window',
  'binary-tree': 'tree-bfs-dfs',
  'avl-tree': 'tree-bfs-dfs',
  'red-black-tree': 'tree-bfs-dfs',
  'b-tree': 'tree-bfs-dfs',
  'splay-tree': 'tree-bfs-dfs',
  'heap': 'k-way-merge',
  'trie': 'trie-prefix',
  'segment-tree': 'prefix-sum',
  'fenwick-tree': 'bit-manipulation',
  'graph': 'shortest-path',
  'union-find': 'topo-union-find',
  'sorting': 'cyclic-sort',
  'dp': 'dp-patterns',
  'pathfinding': 'shortest-path',
  'matrix': 'matrix-islands',
  'convex-hull': 'greedy-sweep',
};

export const ALGORITHM_CONCEPTS: Record<string, { concept: string; pseudocode: string }> = {
  'sorting:bubble': CONCEPTS['sorting'],
  'sorting:selection': {
    concept: 'Selection Sort: Repeatedly finds the minimum element from the unsorted region and swaps it to the front.',
    pseudocode: `for i from 0 to n-1:
  minIdx = i
  for j from i+1 to n-1:
    if arr[j] < arr[minIdx]: minIdx = j
  swap(arr[i], arr[minIdx])`
  },
  'sorting:insertion': {
    concept: 'Insertion Sort: Builds the sorted array one item at a time by shifting larger elements right.',
    pseudocode: `for i from 1 to n-1:
  key = arr[i], j = i - 1
  while j >= 0 and arr[j] > key:
    arr[j+1] = arr[j]; j--
  arr[j+1] = key`
  },
  'sorting:merge': {
    concept: 'Merge Sort: Divide-and-conquer algorithm that splits the array in half, sorts each half, and merges them in O(n log n).',
    pseudocode: `function mergeSort(l, r):
  if l >= r: return
  mid = (l + r) / 2
  mergeSort(l, mid); mergeSort(mid+1, r)
  merge(l, mid, r)`
  },
  'sorting:quick': {
    concept: 'Quick Sort: Partitions elements around a pivot so smaller items precede it and larger items follow it.',
    pseudocode: `function quickSort(low, high):
  if low < high:
    p = partition(low, high)
    quickSort(low, p - 1)
    quickSort(p + 1, high)`
  },
  'sorting:heap': {
    concept: 'Heap Sort: Converts the array into a max-heap and repeatedly extracts the maximum element to the end.',
    pseudocode: `buildMaxHeap(arr)
for i from n-1 down to 1:
  swap(arr[0], arr[i])
  heapify(arr, i, 0)`
  },
  'sorting:shell': {
    concept: 'Shell Sort: Generalizes insertion sort by comparing elements separated by a shrinking gap sequence.',
    pseudocode: `for gap = n/2; gap > 0; gap /= 2:
  for i = gap to n-1:
    temp = arr[i], j = i
    while j >= gap and arr[j-gap] > temp:
      arr[j] = arr[j-gap]; j -= gap
    arr[j] = temp`
  },
  'sorting:radix': {
    concept: 'Radix Sort (LSD): Non-comparative integer sort that groups numbers digit by digit from least to most significant.',
    pseudocode: `for exp = 1; maxVal / exp > 0; exp *= 10:
  countingSortByDigit(arr, exp)`
  },
  'pathfinding:dijkstra': CONCEPTS['pathfinding'],
  'pathfinding:astar': {
    concept: 'A* Search: Uses f(n) = g(n) + h(n) (path cost + Manhattan heuristic) to find shortest paths faster than Dijkstra.',
    pseudocode: `f[start] = h(start, goal)
while openSet not empty:
  curr = min fScore in openSet
  if curr == goal: return path
  for neighbor in curr.neighbors:
    tentativeG = g[curr] + 1
    if tentativeG < g[neighbor]:
      g[neighbor] = tentativeG
      f[neighbor] = tentativeG + h(neighbor, goal)`
  },
  'pathfinding:greedy': {
    concept: 'Greedy Best-First: Expands the node closest to the target according to heuristic h(n). Fast, but not guaranteed shortest.',
    pseudocode: `openSet.push(h(start, goal), start)
while openSet not empty:
  curr = min h(n) in openSet
  if curr == goal: return path
  for n in curr.neighbors:
    if !visited[n]: openSet.push(h(n, goal), n)`
  },
  'pathfinding:bfs': CONCEPTS['graph'],
  'pathfinding:dfs': {
    concept: 'Depth-First Search: Explores as deep as possible along each branch before backtracking. Does not guarantee shortest path.',
    pseudocode: `stack.push(start)
while !stack.isEmpty():
  u = stack.pop()
  if !visited[u]:
    visited[u] = true
    for v in neighbors[u]: stack.push(v)`
  },
  'pathfinding:bidirectional': {
    concept: 'Bidirectional BFS: Runs two simultaneous breadth-first searches from Start and Finish until their frontiers meet.',
    pseudocode: `qStart.push(start); qEnd.push(goal)
while qStart and qEnd non-empty:
  expand one layer from qStart
  if intersection found: reconstruct path
  expand one layer from qEnd
  if intersection found: reconstruct path`
  },
  'graph:bfs': CONCEPTS['graph'],
  'graph:dfs': {
    concept: 'DFS explores a graph branch-by-branch using a stack (or recursion) before backtracking.',
    pseudocode: `stack.push(start)
while !stack.isEmpty():
  u = stack.pop()
  if !visited[u]:
    visited[u] = true
    for v in adj[u]: stack.push(v)`
  },
  'graph:dijkstra': CONCEPTS['pathfinding'],
  'graph:prim': {
    concept: 'Prim’s Algorithm: Grows a Minimum Spanning Tree (MST) from a starting vertex by always picking the cheapest edge to an unvisited node.',
    pseudocode: `mstSet = {start}
while mstSet.size < V:
  pick min-weight edge (u, v) with u in mstSet, v not in mstSet
  add v to mstSet, add (u, v) to MST`
  },
  'graph:kruskal': {
    concept: 'Kruskal’s Algorithm: Sorts all edges by weight and adds each edge that does not form a cycle using Union-Find.',
    pseudocode: `sort edges ascending by weight
for (u, v, w) in edges:
  if find(u) != find(v):
    union(u, v)
    add (u, v) to MST`
  },
  'graph:bellman-ford': {
    concept: 'Bellman-Ford relaxes every edge V-1 times to find shortest paths (supporting negative weights) and detects negative cycles.',
    pseudocode: `dist[start] = 0
repeat V - 1 times:
  for (u, v, w) in edges:
    if dist[u] + w < dist[v]:
      dist[v] = dist[u] + w`
  },
  'graph:toposort': {
    concept: 'Kahn’s Topological Sort orders a DAG by repeatedly removing nodes with in-degree 0 using a queue.',
    pseudocode: `enqueue all nodes with indegree == 0
while queue not empty:
  u = queue.pop(); order.push(u)
  for v in adj[u]:
    if --indegree[v] == 0: queue.push(v)`
  },
  'graph:cycle': {
    concept: 'Cycle Detection uses 3-color DFS (White/Gray/Black) on directed graphs and Union-Find on undirected graphs.',
    pseudocode: `dfs(u):
  color[u] = GRAY
  for v in adj[u]:
    if color[v] == GRAY: return CYCLE
    if color[v] == WHITE: dfs(v)
  color[u] = BLACK`
  },
  'dp:lcs': CONCEPTS['dp'],
  'dp:knapsack': {
    concept: '0/1 Knapsack: Maximizes total value within capacity W where each item can be taken at most once.',
    pseudocode: `if wt[i-1] <= w:
  dp[i][w] = max(val[i-1] + dp[i-1][w-wt[i-1]], dp[i-1][w])
else:
  dp[i][w] = dp[i-1][w]`
  },
  'dp:fibonacci': {
    concept: 'Fibonacci (Tabulation): Solves overlapping subproblems bottom-up in O(n) time.',
    pseudocode: `dp[0] = 0; dp[1] = 1
for i from 2 to n:
  dp[i] = dp[i-1] + dp[i-2]`
  },
  'dp:edit_distance': {
    concept: 'Edit Distance (Levenshtein): Minimum insertions, deletions, or substitutions to transform s1 into s2.',
    pseudocode: `if s1[i-1] == s2[j-1]:
  dp[i][j] = dp[i-1][j-1]
else:
  dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])`
  },
  'dp:coin_change': {
    concept: 'Coin Change (Min Coins): Finds the fewest coins needed to form a target amount.',
    pseudocode: `dp[0] = 0; dp[1..amount] = Infinity
for a from 1 to amount:
  for c in coins:
    if c <= a: dp[a] = min(dp[a], 1 + dp[a - c])`
  }
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', view: 'landing' },
  { label: 'Visualizers', view: 'visualizers' },
  { label: 'Learning Paths', view: 'learning-paths' },
  { label: 'LeetCode Patterns', view: 'patterns' },
  { label: 'Documentation', view: 'documentation' },
];

export const FEATURES = [
  {
    icon: Zap,
    title: 'Interactive Visualizations',
    desc: 'Don’t just read code. Watch algorithms execute step-by-step with smooth, high-frame-rate animations.'
  },
  {
    icon: Brain,
    title: 'AI Tutor Mode',
    desc: 'Stuck? Ask our Gemini-powered AI tutor for instant hints, complexity analysis, and code explanations.'
  },
  {
    icon: Globe,
    title: 'Real-World Examples',
    desc: 'Understand how data structures power the software you use daily, from browser history to social networks.'
  },
  {
    icon: Briefcase,
    title: 'Interview Ready',
    desc: 'Master the patterns and fundamental concepts needed to ace technical interviews at top tech companies.'
  }
];

export const TECH_STACK = [
  { name: 'React 18', category: 'Frontend' },
  { name: 'TypeScript', category: 'Language' },
  { name: 'Framer Motion', category: 'Animation' },
  { name: 'Gemini 3 Pro', category: 'AI Model' },
  { name: 'Tailwind CSS', category: 'Styling' },
  { name: 'GSAP', category: 'Effects' }
];

export const STATS = [
  { value: '23+', label: 'Data Structures & Labs' },
  { value: '22', label: 'LeetCode Patterns' },
  { value: '4', label: 'Guided Learning Paths' },
];
