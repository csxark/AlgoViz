import { ViewType } from '../../shared/types';
import { Language, CodeSnippet } from './data';

export interface LeetCodeProblemRef {
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  lc: number;
}

export interface PatternDoc {
  id: string;
  title: string;
  category: string;
  summary: string;
  whenToUse: string[];
  complexity: {
    time: string;
    space: string;
  };
  problems: LeetCodeProblemRef[];
  relatedView?: ViewType;
  snippets: CodeSnippet[];
}

export const LEETCODE_PATTERNS: PatternDoc[] = [
  {
    id: 'two-pointers',
    title: 'Two Pointers',
    category: 'Arrays & Strings',
    summary: 'Uses two indices moving toward each other or in the same direction to process pairs or partitions in linear O(n) time without extra space.',
    whenToUse: [
      'Sorted array pair/triplet sum problems (Two Sum II, 3Sum)',
      'In-place partitioning or deduplication',
      'Palindrome validation or trapping/container problems'
    ],
    complexity: { time: 'O(n)', space: 'O(1)' },
    relatedView: 'binary-search',
    problems: [
      { lc: 167, name: 'Two Sum II - Input Array Is Sorted', difficulty: 'Medium' },
      { lc: 15, name: '3Sum', difficulty: 'Medium' },
      { lc: 11, name: 'Container With Most Water', difficulty: 'Medium' },
      { lc: 42, name: 'Trapping Rain Water', difficulty: 'Hard' }
    ],
    snippets: [
      {
        language: 'python',
        code: `def two_sum_sorted(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        s = nums[left] + nums[right]
        if s == target:
            return [left, right]
        if s < target:
            left += 1
        else:
            right -= 1
    return []`
      },
      {
        language: 'cpp',
        code: `vector<int> twoSumSorted(vector<int>& nums, int target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l < r) {
        int s = nums[l] + nums[r];
        if (s == target) return {l, r};
        if (s < target) l++;
        else r--;
    }
    return {};
}`
      },
      {
        language: 'java',
        code: `public int[] twoSumSorted(int[] nums, int target) {
    int l = 0, r = nums.length - 1;
    while (l < r) {
        int sum = nums[l] + nums[r];
        if (sum == target) return new int[]{l, r};
        if (sum < target) l++;
        else r--;
    }
    return new int[]{};
}`
      },
      {
        language: 'c',
        code: `int twoSumSorted(int* nums, int n, int target, int* outL, int* outR) {
    int l = 0, r = n - 1;
    while (l < r) {
        int sum = nums[l] + nums[r];
        if (sum == target) { *outL = l; *outR = r; return 1; }
        if (sum < target) l++;
        else r--;
    }
    return 0;
}`
      }
    ]
  },
  {
    id: 'sliding-window',
    title: 'Sliding Window',
    category: 'Arrays & Strings',
    summary: 'Maintains a dynamic contiguous subarray or substring [left..right], expanding right and shrinking left whenever a constraint is violated.',
    whenToUse: [
      'Longest or shortest contiguous subarray/substring with a condition',
      'Fixed-size window averages, maxes, or anagram checks',
      'At-most-K distinct characters or sum <= K problems'
    ],
    complexity: { time: 'O(n)', space: 'O(k)' },
    relatedView: 'hash-table',
    problems: [
      { lc: 3, name: 'Longest Substring Without Repeating Characters', difficulty: 'Medium' },
      { lc: 76, name: 'Minimum Window Substring', difficulty: 'Hard' },
      { lc: 424, name: 'Longest Repeating Character Replacement', difficulty: 'Medium' },
      { lc: 209, name: 'Minimum Size Subarray Sum', difficulty: 'Medium' }
    ],
    snippets: [
      {
        language: 'python',
        code: `def length_of_longest_substring(s: str) -> int:
    seen = set()
    left = ans = 0
    for right, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[left])
            left += 1
        seen.add(ch)
        ans = max(ans, right - left + 1)
    return ans`
      },
      {
        language: 'cpp',
        code: `int lengthOfLongestSubstring(string s) {
    unordered_set<char> seen;
    int left = 0, ans = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        while (seen.count(s[right])) {
            seen.erase(s[left++]);
        }
        seen.insert(s[right]);
        ans = max(ans, right - left + 1);
    }
    return ans;
}`
      },
      {
        language: 'java',
        code: `public int lengthOfLongestSubstring(String s) {
    Set<Character> seen = new HashSet<>();
    int left = 0, ans = 0;
    for (int right = 0; right < s.length(); right++) {
        while (seen.contains(s.charAt(right))) {
            seen.remove(s.charAt(left++));
        }
        seen.add(s.charAt(right));
        ans = Math.max(ans, right - left + 1);
    }
    return ans;
}`
      },
      {
        language: 'c',
        code: `int lengthOfLongestSubstring(const char* s) {
    int freq[256] = {0}, left = 0, ans = 0;
    for (int right = 0; s[right]; right++) {
        freq[(unsigned char)s[right]]++;
        while (freq[(unsigned char)s[right]] > 1) {
            freq[(unsigned char)s[left++]]--;
        }
        int len = right - left + 1;
        if (len > ans) ans = len;
    }
    return ans;
}`
      }
    ]
  },
  {
    id: 'fast-slow',
    title: 'Fast & Slow Pointers',
    category: 'Linked Lists & Cycles',
    summary: 'Floyd’s Tortoise and Hare technique advances one pointer by 1 step and another by 2 steps to detect cycles or find midpoints in O(1) space.',
    whenToUse: [
      'Detecting cycles or cycle entry nodes in a Linked List',
      'Finding the middle node of a Linked List in a single pass',
      'Happy Number or sequence cycle detection'
    ],
    complexity: { time: 'O(n)', space: 'O(1)' },
    relatedView: 'linked-list',
    problems: [
      { lc: 141, name: 'Linked List Cycle', difficulty: 'Easy' },
      { lc: 142, name: 'Linked List Cycle II', difficulty: 'Medium' },
      { lc: 876, name: 'Middle of the Linked List', difficulty: 'Easy' },
      { lc: 287, name: 'Find the Duplicate Number', difficulty: 'Medium' }
    ],
    snippets: [
      {
        language: 'python',
        code: `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            return True
    return False`
      },
      {
        language: 'cpp',
        code: `bool hasCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}`
      },
      {
        language: 'java',
        code: `public boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}`
      },
      {
        language: 'c',
        code: `int hasCycle(struct ListNode* head) {
    struct ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return 1;
    }
    return 0;
}`
      }
    ]
  },
  {
    id: 'binary-search-answer',
    title: 'Binary Search on Answer',
    category: 'Search & Monotonicity',
    summary: 'Searches over a monotonic solution space [low, high] using a feasibility predicate feasible(mid) to find the minimum or maximum valid answer.',
    whenToUse: [
      'Minimize the maximum / maximize the minimum problems',
      'Rotated sorted arrays or Lower/Upper Bound queries',
      'Capacity / speed / allocation thresholds (Koko Eating Bananas)'
    ],
    complexity: { time: 'O(n log M)', space: 'O(1)' },
    relatedView: 'binary-search',
    problems: [
      { lc: 875, name: 'Koko Eating Bananas', difficulty: 'Medium' },
      { lc: 33, name: 'Search in Rotated Sorted Array', difficulty: 'Medium' },
      { lc: 1011, name: 'Capacity To Ship Packages Within D Days', difficulty: 'Medium' },
      { lc: 4, name: 'Median of Two Sorted Arrays', difficulty: 'Hard' }
    ],
    snippets: [
      {
        language: 'python',
        code: `def min_eating_speed(piles, h):
    def can_finish(k):
        return sum((p + k - 1) // k for p in piles) <= h

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if can_finish(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`
      },
      {
        language: 'cpp',
        code: `int minEatingSpeed(vector<int>& piles, int h) {
    int lo = 1, hi = *max_element(piles.begin(), piles.end());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`
      },
      {
        language: 'java',
        code: `public int minEatingSpeed(int[] piles, int h) {
    int lo = 1, hi = 0;
    for (int p : piles) hi = Math.max(hi, p);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`
      },
      {
        language: 'c',
        code: `int minEatingSpeed(int* piles, int n, int h) {
    int lo = 1, hi = 1;
    for (int i = 0; i < n; i++) if (piles[i] > hi) hi = piles[i];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long hours = 0;
        for (int i = 0; i < n; i++) hours += (piles[i] + mid - 1) / mid;
        if (hours <= h) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`
      }
    ]
  },
  {
    id: 'monotonic-stack',
    title: 'Monotonic Stack',
    category: 'Stacks & Queues',
    summary: 'Maintains elements in strictly increasing or decreasing order inside a stack to answer Next Greater/Smaller Element queries in O(n) amortized time.',
    whenToUse: [
      'Next Greater Element / Daily Temperatures',
      'Largest Rectangle in Histogram',
      'Stock Span and visibility problems'
    ],
    complexity: { time: 'O(n)', space: 'O(n)' },
    relatedView: 'stack',
    problems: [
      { lc: 739, name: 'Daily Temperatures', difficulty: 'Medium' },
      { lc: 496, name: 'Next Greater Element I', difficulty: 'Easy' },
      { lc: 84, name: 'Largest Rectangle in Histogram', difficulty: 'Hard' },
      { lc: 901, name: 'Online Stock Span', difficulty: 'Medium' }
    ],
    snippets: [
      {
        language: 'python',
        code: `def daily_temperatures(temps):
    ans = [0] * len(temps)
    stack = []  # indices of decreasing temperatures
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            prev = stack.pop()
            ans[prev] = i - prev
        stack.append(i)
    return ans`
      },
      {
        language: 'cpp',
        code: `vector<int> dailyTemperatures(vector<int>& temps) {
    vector<int> ans(temps.size(), 0);
    stack<int> st;
    for (int i = 0; i < (int)temps.size(); i++) {
        while (!st.empty() && temps[st.top()] < temps[i]) {
            int prev = st.top(); st.pop();
            ans[prev] = i - prev;
        }
        st.push(i);
    }
    return ans;
}`
      },
      {
        language: 'java',
        code: `public int[] dailyTemperatures(int[] temps) {
    int[] ans = new int[temps.length];
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < temps.length; i++) {
        while (!st.isEmpty() && temps[st.peek()] < temps[i]) {
            int prev = st.pop();
            ans[prev] = i - prev;
        }
        st.push(i);
    }
    return ans;
}`
      },
      {
        language: 'c',
        code: `void dailyTemperatures(int* temps, int n, int* ans) {
    int stack[n], top = -1;
    for (int i = 0; i < n; i++) {
        ans[i] = 0;
        while (top >= 0 && temps[stack[top]] < temps[i]) {
            int prev = stack[top--];
            ans[prev] = i - prev;
        }
        stack[++top] = i;
    }
}`
      }
    ]
  },
  {
    id: 'prefix-sum',
    title: 'Prefix Sum & BIT',
    category: 'Arrays & Range Queries',
    summary: 'Precomputes cumulative sums (or Fenwick/Segment Trees for mutable arrays) so any range sum query [L..R] resolves in O(1) or O(log n).',
    whenToUse: [
      'Subarray Sum Equals K (Prefix Sum + HashMap)',
      '2D Matrix region sum queries',
      'Mutable range sums (Fenwick Tree / Segment Tree)'
    ],
    complexity: { time: 'O(n) build, O(1)/O(log n) query', space: 'O(n)' },
    relatedView: 'fenwick-tree',
    problems: [
      { lc: 560, name: 'Subarray Sum Equals K', difficulty: 'Medium' },
      { lc: 307, name: 'Range Sum Query - Mutable', difficulty: 'Medium' },
      { lc: 238, name: 'Product of Array Except Self', difficulty: 'Medium' },
      { lc: 525, name: 'Contiguous Array', difficulty: 'Medium' }
    ],
    snippets: [
      {
        language: 'python',
        code: `def subarray_sum(nums, k):
    count = {0: 1}
    prefix = ans = 0
    for x in nums:
        prefix += x
        ans += count.get(prefix - k, 0)
        count[prefix] = count.get(prefix, 0) + 1
    return ans`
      },
      {
        language: 'cpp',
        code: `int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> count{{0, 1}};
    int prefix = 0, ans = 0;
    for (int x : nums) {
        prefix += x;
        if (count.count(prefix - k)) ans += count[prefix - k];
        count[prefix]++;
    }
    return ans;
}`
      },
      {
        language: 'java',
        code: `public int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    count.put(0, 1);
    int prefix = 0, ans = 0;
    for (int x : nums) {
        prefix += x;
        ans += count.getOrDefault(prefix - k, 0);
        count.put(prefix, count.getOrDefault(prefix, 0) + 1);
    }
    return ans;
}`
      },
      {
        language: 'c',
        code: `void buildPrefix(int* nums, int n, int* pref) {
    pref[0] = 0;
    for (int i = 0; i < n; i++) {
        pref[i + 1] = pref[i] + nums[i];
    }
}
// rangeSum(l, r) = pref[r + 1] - pref[l]`
      }
    ]
  },
  {
    id: 'tree-bfs-dfs',
    title: 'Tree BFS & DFS',
    category: 'Trees',
    summary: 'Traverses hierarchical trees level-by-level (BFS queue) for shortest depth/views, or recursively (DFS) for paths, diameters, and subtrees.',
    whenToUse: [
      'Level-order traversal, Zigzag order, Right Side View',
      'Max Depth, Diameter, Path Sum, Lowest Common Ancestor',
      'BST validation and Kth smallest element (Inorder)'
    ],
    complexity: { time: 'O(n)', space: 'O(h) DFS / O(w) BFS' },
    relatedView: 'binary-tree',
    problems: [
      { lc: 102, name: 'Binary Tree Level Order Traversal', difficulty: 'Medium' },
      { lc: 236, name: 'Lowest Common Ancestor of a Binary Tree', difficulty: 'Medium' },
      { lc: 124, name: 'Binary Tree Maximum Path Sum', difficulty: 'Hard' },
      { lc: 98, name: 'Validate Binary Search Tree', difficulty: 'Medium' }
    ],
    snippets: [
      {
        language: 'python',
        code: `from collections import deque

def level_order(root):
    if not root: return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res`
      },
      {
        language: 'cpp',
        code: `vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        vector<int> level;
        while (sz--) {
            auto node = q.front(); q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        res.push_back(level);
    }
    return res;
}`
      },
      {
        language: 'java',
        code: `public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Queue<TreeNode> q = new LinkedList<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int sz = q.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < sz; i++) {
            TreeNode node = q.poll();
            level.add(node.val);
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
        res.add(level);
    }
    return res;
}`
      },
      {
        language: 'c',
        code: `int maxDepth(struct TreeNode* root) {
    if (!root) return 0;
    int l = maxDepth(root->left);
    int r = maxDepth(root->right);
    return 1 + (l > r ? l : r);
}`
      }
    ]
  },
  {
    id: 'topo-union-find',
    title: 'Topological Sort & Union-Find',
    category: 'Graphs',
    summary: 'Orders dependency DAGs via Kahn’s in-degree BFS, or tracks dynamic connected components and cycles with Union-Find.',
    whenToUse: [
      'Course prerequisites, build order, Alien Dictionary (DAG)',
      'Dynamic connectivity, Number of Connected Components, Redundant Connection',
      'Minimum Spanning Tree (Kruskal’s Algorithm)'
    ],
    complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    relatedView: 'union-find',
    problems: [
      { lc: 207, name: 'Course Schedule', difficulty: 'Medium' },
      { lc: 210, name: 'Course Schedule II', difficulty: 'Medium' },
      { lc: 684, name: 'Redundant Connection', difficulty: 'Medium' },
      { lc: 200, name: 'Number of Islands', difficulty: 'Medium' }
    ],
    snippets: [
      {
        language: 'python',
        code: `from collections import deque

def topo_sort(n, edges):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque([i for i in range(n) if indeg[i] == 0])
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []`
      },
      {
        language: 'cpp',
        code: `vector<int> topoSort(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0), order;
    for (auto& e : edges) { adj[e[0]].push_back(e[1]); indeg[e[1]]++; }
    queue<int> q;
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.push(i);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return order.size() == n ? order : vector<int>{};
}`
      },
      {
        language: 'java',
        code: `public int[] topoSort(int n, int[][] edges) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    int[] indeg = new int[n];
    for (int[] e : edges) { adj.get(e[0]).add(e[1]); indeg[e[1]]++; }
    Queue<Integer> q = new LinkedList<>();
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
    int[] res = new int[n]; int idx = 0;
    while (!q.isEmpty()) {
        int u = q.poll(); res[idx++] = u;
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return idx == n ? res : new int[0];
}`
      },
      {
        language: 'c',
        code: `int find(int* parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}
int unite(int* parent, int a, int b) {
    int ra = find(parent, a), rb = find(parent, b);
    if (ra == rb) return 0;
    parent[rb] = ra;
    return 1;
}`
      }
    ]
  },
  {
    id: 'backtracking',
    title: 'Backtracking',
    category: 'Recursion & Search',
    summary: 'Explores decision trees incrementally: choose a candidate, recurse deeper, and undo (pop) the choice to explore remaining branches.',
    whenToUse: [
      'Subsets, Permutations, Combination Sum',
      'Constraint satisfaction (N-Queens, Sudoku Solver)',
      'Word Search on 2D grids'
    ],
    complexity: { time: 'O(2^n) or O(n!)', space: 'O(n) recursion stack' },
    relatedView: 'trie',
    problems: [
      { lc: 78, name: 'Subsets', difficulty: 'Medium' },
      { lc: 46, name: 'Permutations', difficulty: 'Medium' },
      { lc: 39, name: 'Combination Sum', difficulty: 'Medium' },
      { lc: 51, name: 'N-Queens', difficulty: 'Hard' }
    ],
    snippets: [
      {
        language: 'python',
        code: `def subsets(nums):
    res, path = [], []
    def dfs(idx):
        res.append(path[:])
        for i in range(idx, len(nums)):
            path.append(nums[i])
            dfs(i + 1)
            path.pop()
    dfs(0)
    return res`
      },
      {
        language: 'cpp',
        code: `void dfs(int idx, vector<int>& nums, vector<int>& path, vector<vector<int>>& res) {
    res.push_back(path);
    for (int i = idx; i < (int)nums.size(); i++) {
        path.push_back(nums[i]);
        dfs(i + 1, nums, path, res);
        path.pop_back();
    }
}`
      },
      {
        language: 'java',
        code: `void dfs(int idx, int[] nums, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = idx; i < nums.length; i++) {
        path.add(nums[i]);
        dfs(i + 1, nums, path, res);
        path.remove(path.size() - 1);
    }
}`
      },
      {
        language: 'c',
        code: `void subsets(int* nums, int n, int idx, int* path, int len) {
    // process current subset path[0..len-1]
    for (int i = idx; i < n; i++) {
        path[len] = nums[i];
        subsets(nums, n, i + 1, path, len + 1);
    }
}`
      }
    ]
  },
  {
    id: 'dp-patterns',
    title: 'Dynamic Programming Patterns',
    category: 'Optimization',
    summary: 'Breaks overlapping subproblems into state transitions: 1D DP (House Robber, Coin Change), 2D String DP (LCS, Edit Distance), and 0/1 Knapsack.',
    whenToUse: [
      'Count ways / min cost / max profit over choices',
      'String matching & alignment (LCS, Edit Distance)',
      'Subset / partition sum & unbounded/0-1 knapsack'
    ],
    complexity: { time: 'O(n) to O(n*m)', space: 'O(n) to O(n*m)' },
    relatedView: 'dp',
    problems: [
      { lc: 322, name: 'Coin Change', difficulty: 'Medium' },
      { lc: 1143, name: 'Longest Common Subsequence', difficulty: 'Medium' },
      { lc: 72, name: 'Edit Distance', difficulty: 'Medium' },
      { lc: 198, name: 'House Robber', difficulty: 'Medium' }
    ],
    snippets: [
      {
        language: 'python',
        code: `def coin_change(coins, amount):
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], 1 + dp[a - c])
    return dp[amount] if dp[amount] != float('inf') else -1`
      },
      {
        language: 'cpp',
        code: `int coinChange(vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a) dp[a] = min(dp[a], 1 + dp[a - c]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`
      },
      {
        language: 'java',
        code: `public int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`
      },
      {
        language: 'c',
        code: `int coinChange(int* coins, int n, int amount) {
    int dp[amount + 1];
    for (int i = 0; i <= amount; i++) dp[i] = amount + 1;
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int i = 0; i < n; i++) {
            if (coins[i] <= a && 1 + dp[a - coins[i]] < dp[a])
                dp[a] = 1 + dp[a - coins[i]];
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`
      }
    ]
  },
  {
    id: 'top-k-heaps',
    title: "Top 'K' Elements / Two Heaps",
    category: 'Heaps & Priority Queues',
    summary: 'Uses a Min-Heap of size K to keep the K largest elements in O(n log k), or a Max-Heap + Min-Heap pair to track streaming medians.',
    whenToUse: [
      'Kth Largest / K Most Frequent / K Closest Points',
      'Find Median from Data Stream (Two Heaps)',
      'Merge K Sorted Lists'
    ],
    complexity: { time: 'O(n log k)', space: 'O(k)' },
    relatedView: 'heap',
    problems: [
      { lc: 215, name: 'Kth Largest Element in an Array', difficulty: 'Medium' },
      { lc: 347, name: 'Top K Frequent Elements', difficulty: 'Medium' },
      { lc: 295, name: 'Find Median from Data Stream', difficulty: 'Hard' },
      { lc: 23, name: 'Merge k Sorted Lists', difficulty: 'Hard' }
    ],
    snippets: [
      {
        language: 'python',
        code: `import heapq

def kth_largest(nums, k):
    min_heap = []
    for x in nums:
        heapq.heappush(min_heap, x)
        if len(min_heap) > k:
            heapq.heappop(min_heap)
    return min_heap[0]`
      },
      {
        language: 'cpp',
        code: `int findKthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : nums) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
    }
    return pq.top();
}`
      },
      {
        language: 'java',
        code: `public int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int x : nums) {
        pq.offer(x);
        if (pq.size() > k) pq.poll();
    }
    return pq.peek();
}`
      },
      {
        language: 'c',
        code: `// Use a Min-Heap of size K:
// 1. Push first K elements into heap
// 2. For each remaining x > heap[0], replace heap[0] = x and heapifyDown(0)
// 3. Answer is heap[0]`
      }
    ]
  },
  {
    id: 'merge-intervals',
    title: 'Merge Intervals',
    category: 'Sorting & Greedy',
    summary: 'Sorts intervals by start time and merges overlapping ranges whenever curr.start <= prev.end, powering scheduling and sweep-line solutions.',
    whenToUse: [
      'Merging or inserting overlapping time intervals',
      'Minimum meeting rooms required',
      'Non-overlapping interval removal (sort by end time)'
    ],
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    relatedView: 'sorting',
    problems: [
      { lc: 56, name: 'Merge Intervals', difficulty: 'Medium' },
      { lc: 57, name: 'Insert Interval', difficulty: 'Medium' },
      { lc: 435, name: 'Non-overlapping Intervals', difficulty: 'Medium' },
      { lc: 253, name: 'Meeting Rooms II', difficulty: 'Medium' }
    ],
    snippets: [
      {
        language: 'python',
        code: `def merge_intervals(intervals):
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`
      },
      {
        language: 'cpp',
        code: `vector<vector<int>> merge(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> merged;
    for (auto& iv : intervals) {
        if (merged.empty() || iv[0] > merged.back()[1]) {
            merged.push_back(iv);
        } else {
            merged.back()[1] = max(merged.back()[1], iv[1]);
        }
    }
    return merged;
}`
      },
      {
        language: 'java',
        code: `public int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> merged = new ArrayList<>();
    for (int[] iv : intervals) {
        if (merged.isEmpty() || iv[0] > merged.get(merged.size() - 1)[1]) {
            merged.add(iv);
        } else {
            merged.get(merged.size() - 1)[1] = Math.max(merged.get(merged.size() - 1)[1], iv[1]);
        }
    }
    return merged.toArray(new int[0][]);
}`
      },
      {
        language: 'c',
        code: `// Sort intervals by start ascending (qsort),
// then iterate: if iv[i].start <= out[k].end,
// out[k].end = max(out[k].end, iv[i].end), else append iv[i].`
      }
    ]
  }
];
