import type { CourseModule, CourseProblem, MicroCourse } from './types';

export const TREES_MODULES: CourseModule[] = [
  {
    id: 'tree-dfs-basics',
    order: 1,
    title: 'DFS Traversals, Depth & Structural Checks',
    iterationFocus: 'Preorder/inorder/postorder traversals, max/min depth, symmetry, equivalence & mirror inversion',
    problemCount: 8,
  },
  {
    id: 'tree-bfs-views',
    order: 2,
    title: 'Queue BFS, Level Views & Aggregations',
    iterationFocus: 'Level-by-level FIFO queues, zigzag alternating push, right-side view & root-leaf digit sums',
    problemCount: 8,
  },
  {
    id: 'tree-paths-diameter',
    order: 3,
    title: 'Height Balance, Diameter, Paths & Subtrees',
    iterationFocus: 'Bottom-up height/diameter pair return, backtracking path sums, max gain & preorder flattening',
    problemCount: 8,
  },
  {
    id: 'tree-bst',
    order: 4,
    title: 'Binary Search Tree (BST) Search & Mutations',
    iterationFocus: 'BST pruning search, range validation bounds, k-th inorder order, LCA split & successor deletion',
    problemCount: 8,
  },
  {
    id: 'tree-construction-lca',
    order: 5,
    title: 'LCA, Array-Tree Construction & Tree DP',
    iterationFocus: 'Build tree from array traversals, parent-graph BFS burn time, subtree DP & width counting',
    problemCount: 8,
  },
];

export const TREES_PROBLEMS: CourseProblem[] = [
  // TRACK 1
  {
    id: 'tree-01', order: 1, slug: 'mc-tree-preorder', title: 'Binary Tree Preorder Traversal', difficulty: 'Easy',
    moduleId: 'tree-dfs-basics', iterationTag: 'Root -> Left -> Right DFS',
    description: 'Return the preorder traversal (root, left, right) values of a binary tree.',
    examples: [
      { input: 'root = [1,null,2,3]', output: '[1,2,3]' },
      { input: 'root = [1,2,3,4,5,null,8,null,null,6,7,9]', output: '[1,2,4,5,6,7,3,8,9]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 100'],
  },
  {
    id: 'tree-02', order: 2, slug: 'mc-tree-inorder', title: 'Binary Tree Inorder Traversal', difficulty: 'Easy',
    moduleId: 'tree-dfs-basics', iterationTag: 'Left -> Root -> Right DFS / Explicit Stack',
    description: 'Return the inorder traversal (left, root, right) values of a binary tree.',
    examples: [
      { input: 'root = [1,null,2,3]', output: '[1,3,2]' },
      { input: 'root = [1,2,3,4,5]', output: '[4,2,5,1,3]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 100'],
  },
  {
    id: 'tree-03', order: 3, slug: 'mc-tree-postorder', title: 'Binary Tree Postorder Traversal', difficulty: 'Easy',
    moduleId: 'tree-dfs-basics', iterationTag: 'Left -> Right -> Root Bottom-Up DFS',
    description: 'Return the postorder traversal (left, right, root) values of a binary tree.',
    examples: [
      { input: 'root = [1,null,2,3]', output: '[3,2,1]' },
      { input: 'root = [1,2,3,4,5]', output: '[4,5,2,3,1]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 100'],
  },
  {
    id: 'tree-04', order: 4, slug: 'mc-tree-max-depth', title: 'Maximum Depth of Binary Tree', difficulty: 'Easy',
    moduleId: 'tree-dfs-basics', iterationTag: 'Bottom-Up Subtree Height Max',
    description: 'Return the number of nodes along the longest root-to-leaf path.',
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '3' },
      { input: 'root = [1,null,2]', output: '2' },
      { input: 'root = []', output: '0' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'tree-05', order: 5, slug: 'mc-tree-min-depth', title: 'Minimum Depth of Binary Tree', difficulty: 'Easy',
    moduleId: 'tree-dfs-basics', iterationTag: 'Shortest Root-to-Leaf Depth',
    description: 'Return the number of nodes along the shortest path from root down to the nearest leaf node (both children null).',
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '2' },
      { input: 'root = [2,null,3,null,4,null,5,null,6]', output: '5' },
      { input: 'root = []', output: '0' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'tree-06', order: 6, slug: 'mc-tree-same-tree', title: 'Same Tree Comparison', difficulty: 'Easy',
    moduleId: 'tree-dfs-basics', iterationTag: 'Dual-Cursor Lockstep Tree DFS',
    description: 'Given roots of two binary trees p and q, return true if structurally identical with equal node values.',
    examples: [
      { input: 'p = [1,2,3], q = [1,2,3]', output: 'true' },
      { input: 'p = [1,2], q = [1,null,2]', output: 'false' },
      { input: 'p = [1,2,1], q = [1,1,2]', output: 'false' },
    ],
    constraints: ['0 <= nodes <= 100'],
  },
  {
    id: 'tree-07', order: 7, slug: 'mc-tree-symmetric', title: 'Symmetric Mirror Tree Check', difficulty: 'Easy',
    moduleId: 'tree-dfs-basics', iterationTag: 'Opposing Child Pair Recursion',
    description: 'Return true if binary tree root is a mirror reflection of itself around its center.',
    examples: [
      { input: 'root = [1,2,2,3,4,4,3]', output: 'true' },
      { input: 'root = [1,2,2,null,3,null,3]', output: 'false' },
      { input: 'root = [1]', output: 'true' },
    ],
    constraints: ['0 <= nodes <= 1000'],
  },
  {
    id: 'tree-08', order: 8, slug: 'mc-tree-invert', title: 'Invert / Mirror Binary Tree', difficulty: 'Easy',
    moduleId: 'tree-dfs-basics', iterationTag: 'Recursive Left-Right Pointer Swap',
    description: 'Invert the binary tree by swapping left and right subtrees of every node and return root.',
    examples: [
      { input: 'root = [4,2,7,1,3,6,9]', output: '[4,7,2,9,6,3,1]' },
      { input: 'root = [2,1,3]', output: '[2,3,1]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 100'],
  },

  // TRACK 2
  {
    id: 'tree-09', order: 9, slug: 'mc-tree-level-order', title: 'Binary Tree Level Order Traversal', difficulty: 'Medium',
    moduleId: 'tree-bfs-views', iterationTag: 'Queue Size-Snapshotted BFS Levels',
    description: 'Return the level order traversal (left-to-right per level) as a 2D array.',
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' },
      { input: 'root = [1]', output: '[[1]]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 2000'],
  },
  {
    id: 'tree-10', order: 10, slug: 'mc-tree-zigzag', title: 'Binary Tree Zigzag Level Order', difficulty: 'Medium',
    moduleId: 'tree-bfs-views', iterationTag: 'Alternating Left/Right Level BFS',
    description: 'Return level order traversal alternating left-to-right and right-to-left on consecutive levels.',
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[20,9],[15,7]]' },
      { input: 'root = [1]', output: '[[1]]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 2000'],
  },
  {
    id: 'tree-11', order: 11, slug: 'mc-tree-right-side-view', title: 'Binary Tree Right Side View', difficulty: 'Medium',
    moduleId: 'tree-bfs-views', iterationTag: 'Last-Node-Per-Level BFS / Right-First DFS',
    description: 'Return the values of the nodes visible when standing on the right side of the tree from top to bottom.',
    examples: [
      { input: 'root = [1,2,3,null,5,null,4]', output: '[1,3,4]' },
      { input: 'root = [1,null,3]', output: '[1,3]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 100'],
  },
  {
    id: 'tree-12', order: 12, slug: 'mc-tree-largest-in-row', title: 'Find Largest Value in Each Tree Row', difficulty: 'Medium',
    moduleId: 'tree-bfs-views', iterationTag: 'Level-Wise Running Max BFS',
    description: 'Return an array of the maximum node value in each depth level of the binary tree.',
    examples: [
      { input: 'root = [1,3,2,5,3,null,9]', output: '[1,3,9]' },
      { input: 'root = [1,2,3]', output: '[1,3]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'tree-13', order: 13, slug: 'mc-tree-bottom-left', title: 'Find Bottom Left Tree Value', difficulty: 'Medium',
    moduleId: 'tree-bfs-views', iterationTag: 'Right-to-Left BFS Final Node / Deepest Left',
    description: 'Return the leftmost value in the deepest row of non-empty binary tree root.',
    examples: [
      { input: 'root = [2,1,3]', output: '1' },
      { input: 'root = [1,2,3,4,null,5,6,null,null,7]', output: '7' },
      { input: 'root = [9]', output: '9' },
    ],
    constraints: ['1 <= nodes <= 10^4'],
  },
  {
    id: 'tree-14', order: 14, slug: 'mc-tree-max-level-sum', title: 'Level With Maximum Sum (1-Indexed)', difficulty: 'Medium',
    moduleId: 'tree-bfs-views', iterationTag: 'Level-Sum Argmax Tracking',
    description: 'Return the smallest 1-indexed depth level x such that the sum of node values at level x is maximized.',
    examples: [
      { input: 'root = [1,7,0,7,-8,null,null]', output: '2' },
      { input: 'root = [989,null,10250,98693,-89388,null,null,null,-32127]', output: '2' },
      { input: 'root = [5]', output: '1' },
    ],
    constraints: ['1 <= nodes <= 10^4'],
  },
  {
    id: 'tree-15', order: 15, slug: 'mc-tree-sum-root-leaf', title: 'Sum Root to Leaf Numbers', difficulty: 'Medium',
    moduleId: 'tree-bfs-views', iterationTag: 'Top-Down Digit Carry (cur * 10 + val)',
    description: 'Each root-to-leaf path forms a multi-digit number. Return the total sum of all root-to-leaf numbers.',
    examples: [
      { input: 'root = [1,2,3]', output: '25' },
      { input: 'root = [4,9,0,5,1]', output: '1026' },
      { input: 'root = [7]', output: '7' },
    ],
    constraints: ['1 <= nodes <= 1000', '0 <= node.val <= 9'],
  },
  {
    id: 'tree-16', order: 16, slug: 'mc-tree-sum-left-leaves', title: 'Sum of All Left Leaves', difficulty: 'Easy',
    moduleId: 'tree-bfs-views', iterationTag: 'Parent-Flagged Leaf Summation',
    description: 'Return the sum of values of all leaf nodes that are left children of their parent.',
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '24' },
      { input: 'root = [1]', output: '0' },
      { input: 'root = [1,2,3,4,5]', output: '4' },
    ],
    constraints: ['0 <= nodes <= 1000'],
  },

  // TRACK 3
  {
    id: 'tree-17', order: 17, slug: 'mc-tree-balanced', title: 'Check Height-Balanced Binary Tree', difficulty: 'Easy',
    moduleId: 'tree-paths-diameter', iterationTag: 'Postorder Sentinel (-1) Balance Check',
    description: 'Return true if at every node the left and right subtree heights differ by at most 1.',
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: 'true' },
      { input: 'root = [1,2,2,3,3,null,null,4,4]', output: 'false' },
      { input: 'root = []', output: 'true' },
    ],
    constraints: ['0 <= nodes <= 5000'],
  },
  {
    id: 'tree-18', order: 18, slug: 'mc-tree-diameter', title: 'Diameter of Binary Tree (Edge Count)', difficulty: 'Easy',
    moduleId: 'tree-paths-diameter', iterationTag: 'Bottom-Up LeftH + RightH Peak',
    description: 'Return the length (edge count) of the longest path between any two nodes in the tree.',
    examples: [
      { input: 'root = [1,2,3,4,5]', output: '3' },
      { input: 'root = [1,2]', output: '1' },
      { input: 'root = [1]', output: '0' },
    ],
    constraints: ['1 <= nodes <= 10^4'],
  },
  {
    id: 'tree-19', order: 19, slug: 'mc-tree-has-path-sum', title: 'Root-to-Leaf Path Sum Check', difficulty: 'Easy',
    moduleId: 'tree-paths-diameter', iterationTag: 'Top-Down Remaining Sum DFS',
    description: 'Return true if the tree has any root-to-leaf path whose node values add up to targetSum.',
    examples: [
      { input: 'root = [5,4,8,11,null,13,4,7,2,null,null,null,1], targetSum = 22', output: 'true' },
      { input: 'root = [1,2,3], targetSum = 5', output: 'false' },
      { input: 'root = [], targetSum = 0', output: 'false' },
    ],
    constraints: ['0 <= nodes <= 5000'],
  },
  {
    id: 'tree-20', order: 20, slug: 'mc-tree-path-sum-ii', title: 'All Root-to-Leaf Path Sums', difficulty: 'Medium',
    moduleId: 'tree-paths-diameter', iterationTag: 'Preorder Backtracking Path Collector',
    description: 'Return all root-to-leaf paths (in left-to-right preorder) where path sum equals targetSum.',
    examples: [
      { input: 'root = [5,4,8,11,null,13,4,7,2,null,null,5,1], targetSum = 22', output: '[[5,4,11,2],[5,8,4,5]]' },
      { input: 'root = [1,2,3], targetSum = 5', output: '[]' },
      { input: 'root = [1,2], targetSum = 3', output: '[[1,2]]' },
    ],
    constraints: ['0 <= nodes <= 5000'],
  },
  {
    id: 'tree-21', order: 21, slug: 'mc-tree-max-path-sum', title: 'Binary Tree Maximum Path Sum', difficulty: 'Hard',
    moduleId: 'tree-paths-diameter', iterationTag: 'Max Branch Return vs Cross-Node Bridge',
    description: 'Return the maximum sum of any non-empty valid node sequence path (may start and end at any nodes).',
    examples: [
      { input: 'root = [1,2,3]', output: '6' },
      { input: 'root = [-10,9,20,null,null,15,7]', output: '42' },
      { input: 'root = [-3]', output: '-3' },
    ],
    constraints: ['1 <= nodes <= 3 * 10^4'],
  },
  {
    id: 'tree-22', order: 22, slug: 'mc-tree-good-nodes', title: 'Count Good Nodes in Binary Tree', difficulty: 'Medium',
    moduleId: 'tree-paths-diameter', iterationTag: 'Path Prefix-Maximum Carry DFS',
    description: 'A node X is good if no node on the path from root to X has a value strictly greater than X.val. Return count of good nodes.',
    examples: [
      { input: 'root = [3,1,4,3,null,1,5]', output: '4' },
      { input: 'root = [3,3,null,4,2]', output: '3' },
      { input: 'root = [1]', output: '1' },
    ],
    constraints: ['1 <= nodes <= 10^5'],
  },
  {
    id: 'tree-23', order: 23, slug: 'mc-tree-subtree', title: 'Subtree of Another Tree', difficulty: 'Easy',
    moduleId: 'tree-paths-diameter', iterationTag: 'Candidate Root + Structural Match',
    description: 'Return true if there is a node in root whose subtree is structurally identical with equal values to subRoot.',
    examples: [
      { input: 'root = [3,4,5,1,2], subRoot = [4,1,2]', output: 'true' },
      { input: 'root = [3,4,5,1,2,null,null,null,null,0], subRoot = [4,1,2]', output: 'false' },
      { input: 'root = [1], subRoot = [1]', output: 'true' },
    ],
    constraints: ['1 <= nodes <= 2000'],
  },
  {
    id: 'tree-24', order: 24, slug: 'mc-tree-flatten-preorder', title: 'Flatten Binary Tree to Right-Skewed List', difficulty: 'Medium',
    moduleId: 'tree-paths-diameter', iterationTag: 'Morris Predecessor Rewiring / Reverse Postorder',
    description: 'Flatten binary tree in-place into right-child chain matching preorder traversal (all left pointers set to null). Return root.',
    examples: [
      { input: 'root = [1,2,5,3,4,null,6]', output: '[1,null,2,null,3,null,4,null,5,null,6]' },
      { input: 'root = []', output: '[]' },
      { input: 'root = [0]', output: '[0]' },
    ],
    constraints: ['0 <= nodes <= 2000'],
  },

  // TRACK 4: BST
  {
    id: 'tree-25', order: 25, slug: 'mc-tree-bst-search', title: 'Search in a Binary Search Tree', difficulty: 'Easy',
    moduleId: 'tree-bst', iterationTag: 'Directional BST Value Pruning',
    description: 'Find node in BST whose value equals val and return the subtree rooted at that node (or null if absent).',
    examples: [
      { input: 'root = [4,2,7,1,3], val = 2', output: '[2,1,3]' },
      { input: 'root = [4,2,7,1,3], val = 5', output: '[]' },
      { input: 'root = [10,5,15], val = 15', output: '[15]' },
    ],
    constraints: ['0 <= nodes <= 5000'],
  },
  {
    id: 'tree-26', order: 26, slug: 'mc-tree-validate-bst', title: 'Validate Binary Search Tree', difficulty: 'Medium',
    moduleId: 'tree-bst', iterationTag: 'Lower/Upper Bound Interval Inheritance',
    description: 'Return true if every node satisfies strict BST ordering (left subtree strictly smaller, right subtree strictly greater).',
    examples: [
      { input: 'root = [2,1,3]', output: 'true' },
      { input: 'root = [5,1,4,null,null,3,6]', output: 'false' },
      { input: 'root = [5,4,6,null,null,3,7]', output: 'false' },
    ],
    constraints: ['1 <= nodes <= 10^4'],
  },
  {
    id: 'tree-27', order: 27, slug: 'mc-tree-kth-smallest-bst', title: 'K-th Smallest Element in a BST', difficulty: 'Medium',
    moduleId: 'tree-bst', iterationTag: 'Early-Exit Inorder Counter',
    description: 'Given a valid BST root and 1-indexed k, return the k-th smallest node value.',
    examples: [
      { input: 'root = [3,1,4,null,2], k = 1', output: '1' },
      { input: 'root = [5,3,6,2,4,null,null,1], k = 3', output: '3' },
      { input: 'root = [4,2,6,1,3,5,7], k = 5', output: '5' },
    ],
    constraints: ['1 <= k <= nodes <= 10^4'],
  },
  {
    id: 'tree-28', order: 28, slug: 'mc-tree-lca-bst', title: 'Lowest Common Ancestor of a BST', difficulty: 'Medium',
    moduleId: 'tree-bst', iterationTag: 'BST Split-Point Walk',
    description: 'Given a BST with distinct values and two existing values p and q, return the value of their lowest common ancestor.',
    examples: [
      { input: 'root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8', output: '6' },
      { input: 'root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4', output: '2' },
      { input: 'root = [2,1], p = 2, q = 1', output: '2' },
    ],
    constraints: ['2 <= nodes <= 10^5'],
  },
  {
    id: 'tree-29', order: 29, slug: 'mc-tree-min-abs-diff-bst', title: 'Minimum Absolute Difference in BST', difficulty: 'Easy',
    moduleId: 'tree-bst', iterationTag: 'Inorder Adjacent Pair Min Gap',
    description: 'Return the minimum absolute difference between values of any two distinct nodes in the BST.',
    examples: [
      { input: 'root = [4,2,6,1,3]', output: '1' },
      { input: 'root = [1,0,48,null,null,12,49]', output: '1' },
      { input: 'root = [10,5,20]', output: '5' },
    ],
    constraints: ['2 <= nodes <= 10^4'],
  },
  {
    id: 'tree-30', order: 30, slug: 'mc-tree-insert-bst', title: 'Insert into a Binary Search Tree', difficulty: 'Medium',
    moduleId: 'tree-bst', iterationTag: 'Leaf-Slot Iterative BST Descent',
    description: 'Insert val (guaranteed distinct from existing BST values) as a new leaf into the BST and return root.',
    examples: [
      { input: 'root = [4,2,7,1,3], val = 5', output: '[4,2,7,1,3,5]' },
      { input: 'root = [], val = 5', output: '[5]' },
      { input: 'root = [10,5,15], val = 2', output: '[10,5,15,2]' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'tree-31', order: 31, slug: 'mc-tree-delete-bst', title: 'Delete Node in a BST (Inorder Successor)', difficulty: 'Medium',
    moduleId: 'tree-bst', iterationTag: 'BST Delete With Right-Min Successor Replacement',
    description: 'Delete node with value key from BST. When deleting a node having both children, replace its value with its inorder successor (minimum of right subtree) and delete that successor.',
    examples: [
      { input: 'root = [5,3,6,2,4,null,7], key = 3', output: '[5,4,6,2,null,null,7]' },
      { input: 'root = [5,3,6,2,4,null,7], key = 0', output: '[5,3,6,2,4,null,7]' },
      { input: 'root = [], key = 0', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'tree-32', order: 32, slug: 'mc-tree-sorted-arr-to-bst', title: 'Convert Sorted Array to Height-Balanced BST', difficulty: 'Easy',
    moduleId: 'tree-bst', iterationTag: 'Binary-Search Divide & Build (Left-Mid)',
    description: 'Convert ascending array nums into a height-balanced BST by always selecting mid = floor((left + right) / 2) as the root for [left..right].',
    examples: [
      { input: 'nums = [-10,-3,0,5,9]', output: '[0,-10,5,null,-3,null,9]' },
      { input: 'nums = [1,3]', output: '[1,null,3]' },
      { input: 'nums = [1,2,3,4,5,6,7]', output: '[4,2,6,1,3,5,7]' },
    ],
    constraints: ['1 <= nums.length <= 10^4'],
  },

  // TRACK 5
  {
    id: 'tree-33', order: 33, slug: 'mc-tree-lca-bt', title: 'Lowest Common Ancestor of Binary Tree', difficulty: 'Medium',
    moduleId: 'tree-construction-lca', iterationTag: 'Postorder Left/Right Match Propagation',
    description: 'Given binary tree with unique node values and two target values p and q present in root, return their lowest common ancestor value.',
    examples: [
      { input: 'root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1', output: '3' },
      { input: 'root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 4', output: '5' },
      { input: 'root = [1,2], p = 1, q = 2', output: '1' },
    ],
    constraints: ['2 <= nodes <= 10^5'],
  },
  {
    id: 'tree-34', order: 34, slug: 'mc-tree-build-pre-in', title: 'Construct Tree From Preorder & Inorder Arrays', difficulty: 'Medium',
    moduleId: 'tree-construction-lca', iterationTag: 'Root Index Split Across Two Arrays',
    description: 'Reconstruct and return the unique binary tree given distinct preorder and inorder traversal arrays.',
    examples: [
      { input: 'preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]', output: '[3,9,20,null,null,15,7]' },
      { input: 'preorder = [-1], inorder = [-1]', output: '[-1]' },
      { input: 'preorder = [1,2,3], inorder = [2,1,3]', output: '[1,2,3]' },
    ],
    constraints: ['1 <= length <= 3000'],
  },
  {
    id: 'tree-35', order: 35, slug: 'mc-tree-build-in-post', title: 'Construct Tree From Inorder & Postorder Arrays', difficulty: 'Medium',
    moduleId: 'tree-construction-lca', iterationTag: 'Reverse-Root Index Partition',
    description: 'Reconstruct and return the unique binary tree given distinct inorder and postorder traversal arrays.',
    examples: [
      { input: 'inorder = [9,3,15,20,7], postorder = [9,15,7,20,3]', output: '[3,9,20,null,null,15,7]' },
      { input: 'inorder = [-1], postorder = [-1]', output: '[-1]' },
      { input: 'inorder = [2,1,3], postorder = [2,3,1]', output: '[1,2,3]' },
    ],
    constraints: ['1 <= length <= 3000'],
  },
  {
    id: 'tree-36', order: 36, slug: 'mc-tree-count-complete', title: 'Count Complete Tree Nodes (< O(n))', difficulty: 'Medium',
    moduleId: 'tree-construction-lca', iterationTag: 'Leftmost vs Rightmost Spine Height Match',
    description: 'Given a complete binary tree, count total nodes in faster than O(n) using perfect-subtree shortcut 2^h - 1.',
    examples: [
      { input: 'root = [1,2,3,4,5,6]', output: '6' },
      { input: 'root = []', output: '0' },
      { input: 'root = [1]', output: '1' },
    ],
    constraints: ['0 <= nodes <= 5 * 10^4'],
  },
  {
    id: 'tree-37', order: 37, slug: 'mc-tree-burn-time', title: 'Time to Infect/Burn Entire Binary Tree From Start', difficulty: 'Medium',
    moduleId: 'tree-construction-lca', iterationTag: 'Parent-Pointer Build + Multi-Edge Queue BFS',
    description: 'Infection spreads 1 step per minute along parent and child edges starting from node start (distinct values). Return total minutes until all nodes are infected.',
    examples: [
      { input: 'root = [1,5,3,null,4,10,6,9,2], start = 3', output: '4' },
      { input: 'root = [1], start = 1', output: '0' },
      { input: 'root = [1,2,3,4,null,null,5], start = 4', output: '4' },
    ],
    constraints: ['1 <= nodes <= 10^5'],
  },
  {
    id: 'tree-38', order: 38, slug: 'mc-tree-max-ancestor-diff', title: 'Maximum Difference Between Node & Ancestor', difficulty: 'Medium',
    moduleId: 'tree-construction-lca', iterationTag: 'Root-to-Leaf Min/Max Range Propagation',
    description: 'Find the maximum |a.val - b.val| where a is an ancestor of b.',
    examples: [
      { input: 'root = [8,3,10,1,6,null,14,null,null,4,7,13]', output: '7' },
      { input: 'root = [1,null,2,null,0,3]', output: '3' },
      { input: 'root = [5,5]', output: '0' },
    ],
    constraints: ['2 <= nodes <= 5000'],
  },
  {
    id: 'tree-39', order: 39, slug: 'mc-tree-house-robber-iii', title: 'House Robber III (Tree Independent Set DP)', difficulty: 'Medium',
    moduleId: 'tree-construction-lca', iterationTag: 'Postorder [Rob, Skip] Dual State DP',
    description: 'Thief cannot rob directly parent-child connected nodes. Return maximum total money extractable from the binary tree.',
    examples: [
      { input: 'root = [3,2,3,null,3,null,1]', output: '7' },
      { input: 'root = [3,4,5,1,3,null,1]', output: '9' },
      { input: 'root = [4,1,null,2,null,3]', output: '7' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'tree-40', order: 40, slug: 'mc-tree-max-width', title: 'Maximum Nodes on Any Single Level', difficulty: 'Easy',
    moduleId: 'tree-construction-lca', iterationTag: 'Level-Count Queue Peak Scan',
    description: 'Return the maximum number of non-null nodes present on any single level of the binary tree.',
    examples: [
      { input: 'root = [1,3,2,5,3,null,9]', output: '3' },
      { input: 'root = [1,2,3,4,5,6,7]', output: '4' },
      { input: 'root = [1]', output: '1' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
];

export const TREES_MASTERY_COURSE: MicroCourse = {
  id: 'course-trees-mastery',
  slug: 'trees-mastery',
  title: 'Trees & BST Mastery: Root to Advanced',
  subtitle: 'Zero theory filler — 40 binary tree & BST problems teaching DFS, queue BFS, path DP, LCA & array-to-tree reconstruction.',
  kind: 'series',
  totalProblems: TREES_PROBLEMS.length,
  modules: TREES_MODULES,
  problems: TREES_PROBLEMS,
};
