import type { CourseModule, CourseProblem, MicroCourse } from './types';

export const GRAPHS_MODULES: CourseModule[] = [
  {
    id: 'graph-traversal-components',
    order: 1,
    title: 'Adjacency, Traversals & Connected Components',
    iterationFocus: 'Degree checks, adjacency-list DFS/BFS, 2D flood fill, islands & connected component counting',
    problemCount: 8,
  },
  {
    id: 'graph-cycles-bipartite',
    order: 2,
    title: 'Cycles, Bipartite Coloring & Reachability',
    iterationFocus: '2-coloring BFS/DFS, parent-tracked cycle detection, boundary flood escape & directed edge flips',
    problemCount: 8,
  },
  {
    id: 'graph-topo-dag',
    order: 3,
    title: 'Topological Sort & DAG Dependencies',
    iterationFocus: 'Kahn indegree queue ordering, min-heap lex order, cycle exclusion, MHT leaf trimming & DAG DP',
    problemCount: 8,
  },
  {
    id: 'graph-shortest-paths',
    order: 4,
    title: 'Shortest Paths (Dijkstra, Bellman-Ford, Floyd, 0-1 BFS)',
    iterationFocus: 'Min-heap Dijkstra, K-hop Bellman-Ford, binary-search/minimax paths, 0-1 deque BFS & all-pairs Floyd',
    problemCount: 8,
  },
  {
    id: 'graph-dsu-mst',
    order: 5,
    title: 'Union-Find (DSU), Spanning Trees & Bridges',
    iterationFocus: 'Path compression + rank DSU, Kruskal MST, Tarjan bridge detection & component merging',
    problemCount: 8,
  },
];

export const GRAPHS_PROBLEMS: CourseProblem[] = [
  // TRACK 1
  {
    id: 'grp-01', order: 1, slug: 'mc-grp-town-judge', title: 'Find the Town Judge', difficulty: 'Easy',
    moduleId: 'graph-traversal-components', iterationTag: 'In-Degree vs Out-Degree Balance',
    description: 'Among n people labeled 1..n, find the town judge who trusts nobody (out-degree = 0) and is trusted by everyone else (in-degree = n - 1), or return -1.',
    examples: [
      { input: 'n = 2, trust = [[1,2]]', output: '2' },
      { input: 'n = 3, trust = [[1,3],[2,3]]', output: '3' },
      { input: 'n = 3, trust = [[1,3],[2,3],[3,1]]', output: '-1' },
    ],
    constraints: ['1 <= n <= 1000'],
  },
  {
    id: 'grp-02', order: 2, slug: 'mc-grp-star-center', title: 'Find Center of Star Graph', difficulty: 'Easy',
    moduleId: 'graph-traversal-components', iterationTag: 'O(1) First-Two-Edge Common Vertex',
    description: 'Given undirected edges forming a valid star graph of n vertices, return its center node.',
    examples: [
      { input: 'edges = [[1,2],[2,3],[4,2]]', output: '2' },
      { input: 'edges = [[1,2],[5,1],[1,3],[1,4]]', output: '1' },
      { input: 'edges = [[3,4],[4,1],[2,4]]', output: '4' },
    ],
    constraints: ['3 <= n <= 10^5'],
  },
  {
    id: 'grp-03', order: 3, slug: 'mc-grp-valid-path', title: 'Find If Path Exists in Undirected Graph', difficulty: 'Easy',
    moduleId: 'graph-traversal-components', iterationTag: 'Adjacency Build + BFS/DFS Reachability',
    description: 'Given n vertices (0..n-1) and undirected edges, return true if there exists a valid path from source to destination.',
    examples: [
      { input: 'n = 3, edges = [[0,1],[1,2],[2,0]], source = 0, destination = 2', output: 'true' },
      { input: 'n = 6, edges = [[0,1],[0,2],[3,5],[5,4],[4,3]], source = 0, destination = 5', output: 'false' },
      { input: 'n = 1, edges = [], source = 0, destination = 0', output: 'true' },
    ],
    constraints: ['1 <= n <= 2 * 10^5'],
  },
  {
    id: 'grp-04', order: 4, slug: 'mc-grp-provinces', title: 'Number of Provinces (Adjacency Matrix DFS)', difficulty: 'Medium',
    moduleId: 'graph-traversal-components', iterationTag: 'Component Count Over Adjacency Matrix',
    description: 'Given n x n matrix isConnected where isConnected[i][j] = 1 indicates direct connection, return the number of connected provinces.',
    examples: [
      { input: 'isConnected = [[1,1,0],[1,1,0],[0,0,1]]', output: '2' },
      { input: 'isConnected = [[1,0,0],[0,1,0],[0,0,1]]', output: '3' },
      { input: 'isConnected = [[1,1],[1,1]]', output: '1' },
    ],
    constraints: ['1 <= n <= 200'],
  },
  {
    id: 'grp-05', order: 5, slug: 'mc-grp-islands', title: 'Number of Islands (Char Grid)', difficulty: 'Medium',
    moduleId: 'graph-traversal-components', iterationTag: '4-Direction Grid Flood-Sink DFS/BFS',
    description: 'Given an m x n char grid ("1"=land, "0"=water), return the number of 4-directionally connected islands.',
    examples: [
      { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', output: '1' },
      { input: 'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', output: '3' },
      { input: 'grid = [["0","0"],["0","0"]]', output: '0' },
    ],
    constraints: ['1 <= m, n <= 300'],
  },
  {
    id: 'grp-06', order: 6, slug: 'mc-grp-flood-fill', title: 'Flood Fill Image Matrix', difficulty: 'Easy',
    moduleId: 'graph-traversal-components', iterationTag: 'Original-Color Guarded Grid Traversal',
    description: 'Starting at (sr, sc), flood fill all 4-connected cells matching image[sr][sc] with the new color and return the modified matrix.',
    examples: [
      { input: 'image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2', output: '[[2,2,2],[2,2,0],[2,0,1]]' },
      { input: 'image = [[0,0,0],[0,0,0]], sr = 0, sc = 0, color = 0', output: '[[0,0,0],[0,0,0]]' },
      { input: 'image = [[0,0,0],[0,1,1]], sr = 1, sc = 1, color = 5', output: '[[0,0,0],[0,5,5]]' },
    ],
    constraints: ['1 <= rows, cols <= 50'],
  },
  {
    id: 'grp-07', order: 7, slug: 'mc-grp-max-area-island', title: 'Max Area of an Island', difficulty: 'Medium',
    moduleId: 'graph-traversal-components', iterationTag: 'Component Size Aggregator DFS',
    description: 'Given binary grid where 1=land and 0=water, return the maximum area (cell count) of any 4-connected island.',
    examples: [
      { input: 'grid = [[0,0,1,0,0],[0,0,1,0,0],[0,1,1,0,0],[0,0,0,1,1]]', output: '4' },
      { input: 'grid = [[0,0,0,0]]', output: '0' },
      { input: 'grid = [[1,1],[1,1]]', output: '4' },
    ],
    constraints: ['1 <= rows, cols <= 50'],
  },
  {
    id: 'grp-08', order: 8, slug: 'mc-grp-keys-rooms', title: 'Keys and Rooms Reachability', difficulty: 'Medium',
    moduleId: 'graph-traversal-components', iterationTag: 'Single-Source Reachable Count Check',
    description: 'Start unlocked in room 0. rooms[i] holds keys to unlock other rooms. Return true if all n rooms can be visited.',
    examples: [
      { input: 'rooms = [[1],[2],[3],[]]', output: 'true' },
      { input: 'rooms = [[1,3],[3,0,1],[2],[0]]', output: 'false' },
      { input: 'rooms = [[]]', output: 'true' },
    ],
    constraints: ['1 <= rooms.length <= 1000'],
  },

  // TRACK 2
  {
    id: 'grp-09', order: 9, slug: 'mc-grp-bipartite', title: 'Is Graph Bipartite?', difficulty: 'Medium',
    moduleId: 'graph-cycles-bipartite', iterationTag: '2-Color Alternating Graph Check',
    description: 'Given undirected adjacency list graph, return true if vertices can be partitioned into 2 sets with no intra-set edges.',
    examples: [
      { input: 'graph = [[1,2,3],[0,2],[0,1,3],[0,2]]', output: 'false' },
      { input: 'graph = [[1,3],[0,2],[1,3],[0,2]]', output: 'true' },
      { input: 'graph = [[1],[0],[3],[2]]', output: 'true' },
    ],
    constraints: ['1 <= graph.length <= 100'],
  },
  {
    id: 'grp-10', order: 10, slug: 'mc-grp-possible-bipartition', title: 'Possible Bipartition (1..N Dislikes)', difficulty: 'Medium',
    moduleId: 'graph-cycles-bipartition', iterationTag: 'Edge List -> 2-Color Conflict Graph',
    description: 'Given n people (1..n) and dislike pairs [a, b], return true if they can be split into two conflict-free groups.',
    examples: [
      { input: 'n = 4, dislikes = [[1,2],[1,3],[2,4]]', output: 'true' },
      { input: 'n = 3, dislikes = [[1,2],[1,3],[2,3]]', output: 'false' },
      { input: 'n = 5, dislikes = [[1,2],[2,3],[3,4],[4,5],[1,5]]', output: 'false' },
    ],
    constraints: ['1 <= n <= 2000'],
  },
  {
    id: 'grp-11', order: 11, slug: 'mc-grp-undirected-cycle', title: 'Detect Cycle in Undirected Graph', difficulty: 'Easy',
    moduleId: 'graph-cycles-bipartite', iterationTag: 'Parent-Tracked DFS / DSU Cycle Check',
    description: 'Given n vertices (0..n-1) and undirected simple edges, return true if the graph contains any cycle.',
    examples: [
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3],[3,0]]', output: 'true' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3]]', output: 'false' },
      { input: 'n = 5, edges = [[0,1],[2,3],[3,4],[4,2]]', output: 'true' },
    ],
    constraints: ['1 <= n <= 10^4'],
  },
  {
    id: 'grp-12', order: 12, slug: 'mc-grp-count-enclaves', title: 'Number of Enclaves (Trapped Land Cells)', difficulty: 'Medium',
    moduleId: 'graph-cycles-bipartite', iterationTag: 'Border-Flood Escape Elimination',
    description: 'Return count of 1 (land) cells in grid from which you cannot walk off the grid boundary.',
    examples: [
      { input: 'grid = [[0,0,0,0],[1,0,1,0],[0,1,1,0],[0,0,0,0]]', output: '3' },
      { input: 'grid = [[0,1,1,0],[0,0,1,0],[0,0,1,0],[0,0,0,0]]', output: '0' },
      { input: 'grid = [[0,0,0],[0,1,0],[0,0,0]]', output: '1' },
    ],
    constraints: ['1 <= rows, cols <= 500'],
  },
  {
    id: 'grp-13', order: 13, slug: 'mc-grp-closed-islands', title: 'Number of Closed Islands (0 Surrounded by 1)', difficulty: 'Medium',
    moduleId: 'graph-cycles-bipartite', iterationTag: 'Boolean Border-Touch Flood Fill',
    description: 'In grid where 0=land and 1=water, return the number of 0-islands completely enclosed by 1s without touching any grid border.',
    examples: [
      { input: 'grid = [[1,1,1,1,1,1,1,0],[1,0,0,0,0,1,1,0],[1,0,1,0,1,1,1,0],[1,0,0,0,0,1,0,1],[1,1,1,1,1,1,1,0]]', output: '2' },
      { input: 'grid = [[0,0,1,0,0],[0,1,0,1,0],[0,1,1,1,0]]', output: '1' },
      { input: 'grid = [[1,1,1],[1,0,1],[1,1,1]]', output: '1' },
    ],
    constraints: ['1 <= rows, cols <= 100'],
  },
  {
    id: 'grp-14', order: 14, slug: 'mc-grp-count-sub-islands', title: 'Count Sub-Islands Across Dual Grids', difficulty: 'Medium',
    moduleId: 'graph-cycles-bipartite', iterationTag: 'Synchronized Overlay Flood Check',
    description: 'An island in grid2 is a sub-island if every cell of it is also 1 (land) in grid1. Return total sub-islands in grid2.',
    examples: [
      { input: 'grid1 = [[1,1,1,0,0],[0,1,1,1,1],[0,0,0,0,0],[1,0,0,0,0],[1,1,0,1,1]], grid2 = [[1,1,1,0,0],[0,0,1,1,1],[0,1,0,0,0],[1,0,1,1,0],[0,1,0,1,0]]', output: '3' },
      { input: 'grid1 = [[1,1],[1,0]], grid2 = [[1,1],[1,1]]', output: '0' },
      { input: 'grid1 = [[1,1],[1,1]], grid2 = [[1,0],[0,1]]', output: '2' },
    ],
    constraints: ['1 <= rows, cols <= 500'],
  },
  {
    id: 'grp-15', order: 15, slug: 'mc-grp-reorder-routes', title: 'Reorder Routes So All Paths Reach City 0', difficulty: 'Medium',
    moduleId: 'graph-cycles-bipartite', iterationTag: 'Weighted (+/-1) Undirected Tree Walk',
    description: 'Given directed tree connections [u, v], return minimum edges to reverse so every city 0..n-1 can travel to city 0.',
    examples: [
      { input: 'n = 6, connections = [[0,1],[1,3],[2,3],[4,0],[4,5]]', output: '3' },
      { input: 'n = 5, connections = [[1,0],[1,2],[3,2],[3,4]]', output: '2' },
      { input: 'n = 3, connections = [[1,0],[2,0]]', output: '0' },
    ],
    constraints: ['2 <= n <= 5 * 10^4'],
  },
  {
    id: 'grp-16', order: 16, slug: 'mc-grp-max-detonation', title: 'Detonate Maximum Bombs (Directed Blast Graph)', difficulty: 'Medium',
    moduleId: 'graph-cycles-bipartite', iterationTag: 'Euclidean Distance Directed Graph + Max DFS',
    description: 'Each bomb [x, y, r] triggers bombs within Euclidean radius r. Return max bombs detonated by triggering a single initial bomb.',
    examples: [
      { input: 'bombs = [[2,1,3],[6,1,4]]', output: '2' },
      { input: 'bombs = [[1,1,5],[10,10,5]]', output: '1' },
      { input: 'bombs = [[1,2,3],[2,3,1],[3,4,2],[4,5,3],[5,6,4]]', output: '5' },
    ],
    constraints: ['1 <= bombs.length <= 100'],
  },

  // TRACK 3
  {
    id: 'grp-17', order: 17, slug: 'mc-grp-course-schedule-i', title: 'Course Schedule I (DAG Cycle Check)', difficulty: 'Medium',
    moduleId: 'graph-topo-dag', iterationTag: 'Kahn Indegree Queue / 3-Color Cycle DFS',
    description: 'Pair [a, b] means you must finish course b before a. Return true if all numCourses (0..n-1) can be finished.',
    examples: [
      { input: 'numCourses = 2, prerequisites = [[1,0]]', output: 'true' },
      { input: 'numCourses = 2, prerequisites = [[1,0],[0,1]]', output: 'false' },
      { input: 'numCourses = 4, prerequisites = [[1,0],[2,1],[3,2]]', output: 'true' },
    ],
    constraints: ['1 <= numCourses <= 2000'],
  },
  {
    id: 'grp-18', order: 18, slug: 'mc-grp-course-schedule-ii', title: 'Course Schedule II (Lexicographical Topo Order)', difficulty: 'Medium',
    moduleId: 'graph-topo-dag', iterationTag: 'Min-Heap / Sorted Kahn Topological Sort',
    description: 'Return the lexicographically smallest valid course order finishing all numCourses, or [] if a cycle makes it impossible.',
    examples: [
      { input: 'numCourses = 2, prerequisites = [[1,0]]', output: '[0,1]' },
      { input: 'numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]', output: '[0,1,2,3]' },
      { input: 'numCourses = 2, prerequisites = [[1,0],[0,1]]', output: '[]' },
    ],
    constraints: ['1 <= numCourses <= 2000'],
  },
  {
    id: 'grp-19', order: 19, slug: 'mc-grp-safe-states', title: 'Find Eventual Safe States', difficulty: 'Medium',
    moduleId: 'graph-topo-dag', iterationTag: 'Reverse Graph Kahn / 3-State Safe DFS',
    description: 'Return a sorted ascending array of all nodes i from which every directed path terminates cleanly without entering a cycle.',
    examples: [
      { input: 'graph = [[1,2],[2,3],[5],[0],[5],[],[]]', output: '[2,4,5,6]' },
      { input: 'graph = [[1,2,3,4],[1,2],[3,4],[0,4],[]]', output: '[4]' },
      { input: 'graph = [[],[0],[1]]', output: '[0,1,2]' },
    ],
    constraints: ['1 <= graph.length <= 10^4'],
  },
  {
    id: 'grp-20', order: 20, slug: 'mc-grp-course-schedule-iv', title: 'Course Schedule IV (Transitive Prerequisites)', difficulty: 'Medium',
    moduleId: 'graph-topo-dag', iterationTag: 'DAG Reachability Propagation',
    description: 'Given prerequisites [a, b] (a must precede b) and queries [u, v], return an int array of 1 (true) or 0 (false) whether u is a direct or indirect prerequisite of v.',
    examples: [
      { input: 'numCourses = 2, prerequisites = [[1,0]], queries = [[0,1],[1,0]]', output: '[0,1]' },
      { input: 'numCourses = 2, prerequisites = [], queries = [[1,0],[0,1]]', output: '[0,0]' },
      { input: 'numCourses = 3, prerequisites = [[1,2],[1,0],[2,0]], queries = [[1,0],[1,2]]', output: '[1,1]' },
    ],
    constraints: ['1 <= numCourses <= 100'],
  },
  {
    id: 'grp-21', order: 21, slug: 'mc-grp-min-height-trees', title: 'Minimum Height Trees (Centroid Leaves Peel)', difficulty: 'Medium',
    moduleId: 'graph-topo-dag', iterationTag: 'Layer-by-Layer Leaf Trimming Queue',
    description: 'Given an undirected tree of n vertices, return all root labels maximizing balance (minimizing height) in any order.',
    examples: [
      { input: 'n = 4, edges = [[1,0],[1,2],[1,3]]', output: '[1]' },
      { input: 'n = 6, edges = [[3,0],[3,1],[3,2],[3,4],[5,4]]', output: '[3,4]' },
      { input: 'n = 1, edges = []', output: '[0]' },
    ],
    constraints: ['1 <= n <= 2 * 10^4'],
  },
  {
    id: 'grp-22', order: 22, slug: 'mc-grp-parallel-courses', title: 'Parallel Courses (Minimum Semesters)', difficulty: 'Medium',
    moduleId: 'graph-topo-dag', iterationTag: 'Level-Wise Kahn Longest DAG Chain',
    description: 'Given 1..n courses and prerequisites [prev, next] with unlimited courses per semester, return minimum semesters to complete all courses, or -1 if cyclic.',
    examples: [
      { input: 'n = 3, relations = [[1,3],[2,3]]', output: '2' },
      { input: 'n = 3, relations = [[1,2],[2,3],[3,1]]', output: '-1' },
      { input: 'n = 4, relations = [[1,2],[2,3],[3,4]]', output: '4' },
    ],
    constraints: ['1 <= n <= 5000'],
  },
  {
    id: 'grp-23', order: 23, slug: 'mc-grp-loud-rich', title: 'Loud and Rich (Memoized DAG DFS)', difficulty: 'Medium',
    moduleId: 'graph-topo-dag', iterationTag: 'Richer-Neighbor Quietest Propagation',
    description: 'richer[i] = [a, b] means person a has more money than b. Return answer[x] = least quiet person having >= money as x.',
    examples: [
      { input: 'richer = [[1,0],[2,1],[3,1],[3,7],[4,3],[5,3],[6,3]], quiet = [3,2,5,4,6,1,7,0]', output: '[5,5,2,5,4,5,6,7]' },
      { input: 'richer = [], quiet = [0]', output: '[0]' },
      { input: 'richer = [[0,1],[1,2]], quiet = [2,1,0]', output: '[0,1,2]' },
    ],
    constraints: ['1 <= quiet.length <= 500'],
  },
  {
    id: 'grp-24', order: 24, slug: 'mc-grp-longest-inc-path', title: 'Longest Increasing Path in Matrix (Grid DAG)', difficulty: 'Hard',
    moduleId: 'graph-topo-dag', iterationTag: 'Memoized DAG DFS Over Strictly Ascending Neighbors',
    description: 'Return the length of the longest strictly increasing 4-directional path in integer matrix.',
    examples: [
      { input: 'matrix = [[9,9,4],[6,6,8],[2,1,1]]', output: '4' },
      { input: 'matrix = [[3,4,5],[3,2,6],[2,2,1]]', output: '4' },
      { input: 'matrix = [[1]]', output: '1' },
    ],
    constraints: ['1 <= rows, cols <= 200'],
  },

  // TRACK 4
  {
    id: 'grp-25', order: 25, slug: 'mc-grp-network-delay', title: 'Network Delay Time (Dijkstra)', difficulty: 'Medium',
    moduleId: 'graph-shortest-paths', iterationTag: 'Min-Heap Single-Source Weighted Shortest Path',
    description: 'Given directed weighted edges [u, v, w], n nodes (1..n), and source k, return time for all nodes to receive signal, or -1 if unreachable.',
    examples: [
      { input: 'times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2', output: '2' },
      { input: 'times = [[1,2,1]], n = 2, k = 1', output: '1' },
      { input: 'times = [[1,2,1]], n = 2, k = 2', output: '-1' },
    ],
    constraints: ['1 <= n <= 100'],
  },
  {
    id: 'grp-26', order: 26, slug: 'mc-grp-cheapest-flights-k', title: 'Cheapest Flights Within K Stops (Bellman-Ford)', difficulty: 'Medium',
    moduleId: 'graph-shortest-paths', iterationTag: 'K+1 Layer Edge Relaxation / BFS',
    description: 'Find the minimum flight price from src to dst with at most k intermediate stops, or -1 if none.',
    examples: [
      { input: 'n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1', output: '700' },
      { input: 'n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 1', output: '200' },
      { input: 'n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 0', output: '500' },
    ],
    constraints: ['1 <= n <= 100'],
  },
  {
    id: 'grp-27', order: 27, slug: 'mc-grp-min-effort-path', title: 'Path With Minimum Effort (Minimax Dijkstra)', difficulty: 'Medium',
    moduleId: 'graph-shortest-paths', iterationTag: 'Bottleneck Edge Max-Abs-Diff Dijkstra',
    description: 'Move 4-directionally from (0,0) to (m-1,n-1). Path effort is max |h[a] - h[b]| along edges. Return minimum effort.',
    examples: [
      { input: 'heights = [[1,2,2],[3,8,2],[5,3,5]]', output: '2' },
      { input: 'heights = [[1,2,3],[3,8,4],[5,3,5]]', output: '1' },
      { input: 'heights = [[1,2,1,1,1],[1,2,1,2,1],[1,2,1,2,1],[1,2,1,2,1],[1,1,1,2,1]]', output: '0' },
    ],
    constraints: ['1 <= rows, cols <= 100'],
  },
  {
    id: 'grp-28', order: 28, slug: 'mc-grp-swim-rising-water', title: 'Swim in Rising Water (Priority Queue)', difficulty: 'Hard',
    moduleId: 'graph-shortest-paths', iterationTag: 'Min-Heap Peak Cell Elevation Path',
    description: 'At time t water covers cells <= t. Return least time t to swim 4-directionally from (0,0) to (n-1,n-1).',
    examples: [
      { input: 'grid = [[0,2],[1,3]]', output: '3' },
      { input: 'grid = [[0,1,2,3,4],[24,23,22,21,5],[12,13,14,15,16],[11,17,18,19,20],[10,9,8,7,6]]', output: '16' },
      { input: 'grid = [[3,2],[0,1]]', output: '3' },
    ],
    constraints: ['1 <= n <= 50'],
  },
  {
    id: 'grp-29', order: 29, slug: 'mc-grp-min-cost-valid-path', title: 'Min Cost to Make Valid Grid Path (0-1 BFS)', difficulty: 'Hard',
    moduleId: 'graph-shortest-paths', iterationTag: 'Deque 0-1 BFS Over Arrow Costs',
    description: 'Grid values 1(right), 2(left), 3(down), 4(up) give free arrow direction (cost 0); changing an arrow costs 1. Return min cost from (0,0) to (m-1,n-1).',
    examples: [
      { input: 'grid = [[1,1,1,1],[2,2,2,2],[1,1,1,1],[2,2,2,2]]', output: '3' },
      { input: 'grid = [[1,1,3],[3,2,2],[1,1,4]]', output: '0' },
      { input: 'grid = [[1,2],[4,3]]', output: '1' },
    ],
    constraints: ['1 <= rows, cols <= 100'],
  },
  {
    id: 'grp-30', order: 30, slug: 'mc-grp-city-threshold', title: 'City With Fewest Reachable Neighbors (Floyd-Warshall)', difficulty: 'Medium',
    moduleId: 'graph-shortest-paths', iterationTag: 'All-Pairs Shortest Path Matrix',
    description: 'Find city i with smallest count of other cities within distanceThreshold (break ties by returning largest city index i).',
    examples: [
      { input: 'n = 4, edges = [[0,1,3],[1,2,1],[1,3,4],[2,3,1]], distanceThreshold = 4', output: '3' },
      { input: 'n = 5, edges = [[0,1,2],[0,4,8],[1,2,3],[1,4,2],[2,3,1],[3,4,1]], distanceThreshold = 2', output: '0' },
      { input: 'n = 2, edges = [[0,1,5]], distanceThreshold = 3', output: '1' },
    ],
    constraints: ['2 <= n <= 100'],
  },
  {
    id: 'grp-31', order: 31, slug: 'mc-grp-alternating-paths', title: 'Shortest Path With Alternating Edge Colors', difficulty: 'Medium',
    moduleId: 'graph-shortest-paths', iterationTag: 'State-Expanded BFS (Node, LastColor)',
    description: 'Return shortest directed path length from 0 to each node i such that consecutive edges alternate red and blue (-1 if unreachable).',
    examples: [
      { input: 'n = 3, redEdges = [[0,1],[1,2]], blueEdges = []', output: '[0,1,-1]' },
      { input: 'n = 3, redEdges = [[0,1]], blueEdges = [[2,1]]', output: '[0,1,-1]' },
      { input: 'n = 3, redEdges = [[0,1]], blueEdges = [[1,2]]', output: '[0,1,2]' },
    ],
    constraints: ['1 <= n <= 100'],
  },
  {
    id: 'grp-32', order: 32, slug: 'mc-grp-min-obstacle-removal', title: 'Minimum Obstacle Removal to Reach Corner', difficulty: 'Hard',
    moduleId: 'graph-shortest-paths', iterationTag: '0-1 Deque BFS (Empty=0, Wall=1)',
    description: 'In m x n binary grid (0=empty, 1=obstacle), move 4-directionally from (0,0) to (m-1,n-1). Return minimum obstacles to remove (including endpoints if 1).',
    examples: [
      { input: 'grid = [[0,1,1],[1,1,0],[1,1,0]]', output: '2' },
      { input: 'grid = [[0,1,0,0,0],[0,1,0,1,0],[0,0,0,1,0]]', output: '0' },
      { input: 'grid = [[0,1],[1,0]]', output: '1' },
    ],
    constraints: ['1 <= m * n <= 10^5'],
  },

  // TRACK 5
  {
    id: 'grp-33', order: 33, slug: 'mc-grp-redundant-connection', title: 'Redundant Connection (Last Cycle Edge via DSU)', difficulty: 'Medium',
    moduleId: 'graph-dsu-mst', iterationTag: 'Union-Find First Same-Set Edge',
    description: 'Given a tree of 1..n nodes plus one extra edge, return the edge from edges that can be removed to restore a tree (last such edge if multiple).',
    examples: [
      { input: 'edges = [[1,2],[1,3],[2,3]]', output: '[2,3]' },
      { input: 'edges = [[1,2],[2,3],[3,4],[1,4],[1,5]]', output: '[1,4]' },
      { input: 'edges = [[1,3],[2,3],[1,2]]', output: '[1,2]' },
    ],
    constraints: ['3 <= edges.length <= 1000'],
  },
  {
    id: 'grp-34', order: 34, slug: 'mc-grp-make-connected', title: 'Operations to Make Network Connected', difficulty: 'Medium',
    moduleId: 'graph-dsu-mst', iterationTag: 'DSU Component Count & Spare Edges Check',
    description: 'Given n computers (0..n-1) and cables, you may move redundant cables to connect disconnected components. Return minimum moves or -1.',
    examples: [
      { input: 'n = 4, connections = [[0,1],[0,2],[1,2]]', output: '1' },
      { input: 'n = 6, connections = [[0,1],[0,2],[0,3],[1,2],[1,3]]', output: '2' },
      { input: 'n = 6, connections = [[0,1],[0,2],[0,3],[1,2]]', output: '-1' },
    ],
    constraints: ['1 <= n <= 10^5'],
  },
  {
    id: 'grp-35', order: 35, slug: 'mc-grp-equations-sat', title: 'Satisfiability of Equality Equations', difficulty: 'Medium',
    moduleId: 'graph-dsu-mst', iterationTag: 'Union-Find "==" Pass Then "!=" Verify',
    description: 'Given equations "x==y" or "x!=y" over lowercase variables a..z, return true if all equations can hold simultaneously.',
    examples: [
      { input: 'equations = ["a==b","b!=a"]', output: 'false' },
      { input: 'equations = ["b==a","a==b"]', output: 'true' },
      { input: 'equations = ["a==b","b==c","a!=c"]', output: 'false' },
    ],
    constraints: ['1 <= equations.length <= 500'],
  },
  {
    id: 'grp-36', order: 36, slug: 'mc-grp-min-cost-points', title: 'Min Cost to Connect All Points (Manhattan MST)', difficulty: 'Medium',
    moduleId: 'graph-dsu-mst', iterationTag: "Prim's Dense MST / Kruskal Edge Sort",
    description: 'Given 2D coordinates points[i] = [xi, yi], return minimum Manhattan total cost |x1-x2| + |y1-y2| to connect all points into a spanning tree.',
    examples: [
      { input: 'points = [[0,0],[2,2],[3,10],[5,2],[7,0]]', output: '20' },
      { input: 'points = [[3,12],[-2,5],[-4,1]]', output: '18' },
      { input: 'points = [[0,0]]', output: '0' },
    ],
    constraints: ['1 <= points.length <= 1000'],
  },
  {
    id: 'grp-37', order: 37, slug: 'mc-grp-critical-bridges', title: 'Count Critical Connections (Tarjan Bridges)', difficulty: 'Hard',
    moduleId: 'graph-dsu-mst', iterationTag: 'Tarjan Discovery Time & Low-Link DFS',
    description: 'Return total count of critical edges (bridges) whose removal disconnects part of the undirected network.',
    examples: [
      { input: 'n = 4, connections = [[0,1],[1,2],[2,0],[1,3]]', output: '1' },
      { input: 'n = 2, connections = [[0,1]]', output: '1' },
      { input: 'n = 3, connections = [[0,1],[1,2],[2,0]]', output: '0' },
    ],
    constraints: ['2 <= n <= 10^5'],
  },
  {
    id: 'grp-38', order: 38, slug: 'mc-grp-remove-stones', title: 'Most Stones Removed With Same Row or Column', difficulty: 'Medium',
    moduleId: 'graph-dsu-mst', iterationTag: 'Row/Col Bipartite DSU Components',
    description: 'You can remove a stone if it shares a row or column with another remaining stone. Return maximum stones removable.',
    examples: [
      { input: 'stones = [[0,0],[0,1],[1,0],[1,2],[2,1],[2,2]]', output: '5' },
      { input: 'stones = [[0,0],[0,2],[1,1],[2,0],[2,2]]', output: '3' },
      { input: 'stones = [[0,0]]', output: '0' },
    ],
    constraints: ['1 <= stones.length <= 1000'],
  },
  {
    id: 'grp-39', order: 39, slug: 'mc-grp-large-island', title: 'Making A Large Island (Flip At Most One 0)', difficulty: 'Hard',
    moduleId: 'graph-dsu-mst', iterationTag: 'Island ID Tagging + 0-Neighbor Component Sum',
    description: 'Flip at most one 0 to 1 in n x n binary grid and return the largest possible 4-connected island area.',
    examples: [
      { input: 'grid = [[1,0],[0,1]]', output: '3' },
      { input: 'grid = [[1,1],[1,0]]', output: '4' },
      { input: 'grid = [[1,1],[1,1]]', output: '4' },
    ],
    constraints: ['1 <= n <= 500'],
  },
  {
    id: 'grp-40', order: 40, slug: 'mc-grp-kruskal-mst-weight', title: 'Minimum Spanning Tree Weight (Kruskal DSU)', difficulty: 'Easy',
    moduleId: 'graph-dsu-mst', iterationTag: 'Sorted Weight Kruskal Union-Find',
    description: 'Given n nodes (0..n-1) and weighted undirected edges [u, v, w], return minimum total MST weight, or -1 if disconnected.',
    examples: [
      { input: 'n = 4, edges = [[0,1,10],[0,2,6],[0,3,5],[1,3,15],[2,3,4]]', output: '19' },
      { input: 'n = 3, edges = [[0,1,5],[1,2,3],[0,2,1]]', output: '4' },
      { input: 'n = 4, edges = [[0,1,1],[2,3,2]]', output: '-1' },
    ],
    constraints: ['1 <= n <= 10^4'],
  },
];

export const GRAPHS_MASTERY_COURSE: MicroCourse = {
  id: 'course-graphs-mastery',
  slug: 'graphs-mastery',
  title: 'Graphs Mastery: Root to Advanced',
  subtitle: 'Zero theory filler — 40 graph problems spanning flood fill, bipartite & cycles, topological sort, Dijkstra/0-1 BFS, DSU & MST.',
  kind: 'series',
  totalProblems: GRAPHS_PROBLEMS.length,
  modules: GRAPHS_MODULES,
  problems: GRAPHS_PROBLEMS,
};
