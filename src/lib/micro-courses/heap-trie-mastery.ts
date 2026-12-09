import { CourseModule, CourseProblem, MicroCourse } from './types';

export const HEAP_TRIE_MODULES: CourseModule[] = [
  {
    id: 'ht-heap',
    order: 1,
    title: 'Heap & Priority Queue Mastery',
    iterationFocus: 'Min/Max heap k-th selection, greedy deadline/ladder heaps, k-way merge & CPU scheduling',
    problemCount: 12,
  },
  {
    id: 'ht-trie',
    order: 2,
    title: 'Trie (Prefix Tree) & Bitwise XOR Trie',
    iterationFocus: 'Character trie construction, shortest-root substitution, prefix sum maps & 31-bit XOR tries',
    problemCount: 12,
  },
];

export const HEAP_TRIE_PROBLEMS: CourseProblem[] = [
  // TRACK 1: Heap & Priority Queue (1 - 12)
  {
    id: 'ht-1', order: 1, slug: 'mc-ht-kth-largest', title: 'Kth Largest Element via Min-Heap', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Size-K Min-Heap Maintaining Top K',
    description: 'Return the k-th largest element in unsorted nums (in sorted descending order, not k-th distinct).',
    examples: [
      { input: 'nums = [3,2,1,5,6,4], k = 2', output: '5' },
      { input: 'nums = [3,2,3,1,2,4,5,5,6], k = 4', output: '4' },
      { input: 'nums = [1], k = 1', output: '1' },
    ],
    constraints: ['1 <= k <= nums.length <= 10^5'],
  },
  {
    id: 'ht-2', order: 2, slug: 'mc-ht-last-stone-weight', title: 'Last Stone Weight (Max-Heap Smash)', difficulty: 'Easy',
    moduleId: 'ht-heap', iterationTag: 'Max-Heap Two-Top Extraction Loop',
    description: 'Repeatedly smash the two heaviest stones x <= y (if equal both vanish, else push y - x). Return final weight or 0.',
    examples: [
      { input: 'stones = [2,7,4,1,8,1]', output: '1' },
      { input: 'stones = [1]', output: '1' },
      { input: 'stones = [5,5]', output: '0' },
    ],
    constraints: ['1 <= stones.length <= 1000'],
  },
  {
    id: 'ht-3', order: 3, slug: 'mc-ht-k-closest-points', title: 'K Closest Points to Origin', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Max-Heap Capped at K Squared Distances',
    description: 'Return any order of the k points closest to origin (0, 0) by Euclidean distance.',
    examples: [
      { input: 'points = [[1,3],[-2,2]], k = 1', output: '[[-2,2]]' },
      { input: 'points = [[3,3],[5,-1],[-2,4]], k = 2', output: '[[3,3],[-2,4]]' },
      { input: 'points = [[0,1],[1,0]], k = 2', output: '[[0,1],[1,0]]' },
    ],
    constraints: ['1 <= k <= points.length <= 10^4'],
  },
  {
    id: 'ht-4', order: 4, slug: 'mc-ht-nearly-sorted', title: 'Sort a K-Sorted (Nearly Sorted) Array', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Window Size (K+1) Min-Heap Emission',
    description: 'Each element in nums is at most k indices away from its sorted position. Sort nums in ascending order in O(n log k).',
    examples: [
      { input: 'nums = [6,5,3,2,8,10,9], k = 3', output: '[2,3,5,6,8,9,10]' },
      { input: 'nums = [1,4,5,2,3,6,7,8], k = 2', output: '[1,2,3,4,5,6,7,8]' },
      { input: 'nums = [3,2,1], k = 2', output: '[1,2,3]' },
    ],
    constraints: ['0 <= k < nums.length'],
  },
  {
    id: 'ht-5', order: 5, slug: 'mc-ht-connect-sticks', title: 'Minimum Cost to Connect Sticks', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Greedy Huffman-Style Min-Heap Merge',
    description: 'Connecting two sticks costs x + y. Return minimum total cost to combine all sticks into one.',
    examples: [
      { input: 'sticks = [2,4,3]', output: '14' },
      { input: 'sticks = [1,8,3,5]', output: '30' },
      { input: 'sticks = [5]', output: '0' },
    ],
    constraints: ['1 <= sticks.length <= 10^4'],
  },
  {
    id: 'ht-6', order: 6, slug: 'mc-ht-task-scheduler', title: 'Task Scheduler With Cooldown N', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Max-Heap + Cooldown Queue Simulation',
    description: 'Given task string of uppercase letters and cooldown n between identical tasks, return minimum CPU intervals needed.',
    examples: [
      { input: 'tasks = "AAABBB", n = 2', output: '8' },
      { input: 'tasks = "AAACBB", n = 1', output: '6' },
      { input: 'tasks = "AAABBB", n = 0', output: '6' },
    ],
    constraints: ['1 <= tasks.length <= 10^4', '0 <= n <= 100'],
  },
  {
    id: 'ht-7', order: 7, slug: 'mc-ht-reorganize-string', title: 'Can Reorganize String (No Equal Adjacent)', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Greedy Top-2 Character Max-Heap Check',
    description: 'Return true if characters of s can be rearranged so no two adjacent characters are identical.',
    examples: [
      { input: 's = "aab"', output: 'true' },
      { input: 's = "aaab"', output: 'false' },
      { input: 's = "vvvlo"', output: 'true' },
    ],
    constraints: ['1 <= s.length <= 5000'],
  },
  {
    id: 'ht-8', order: 8, slug: 'mc-ht-furthest-building', title: 'Furthest Building You Can Reach', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Reserve Ladders via Min-Heap of Largest Climbs',
    description: 'Move rightward across buildings using bricks (exact height diff) or ladders (1 climb each). Return furthest 0-based building index reachable.',
    examples: [
      { input: 'heights = [4,2,7,6,9,14,12], bricks = 5, ladders = 1', output: '4' },
      { input: 'heights = [4,12,2,7,3,18,20,3,19], bricks = 10, ladders = 2', output: '7' },
      { input: 'heights = [14,3,19,3], bricks = 17, ladders = 0', output: '3' },
    ],
    constraints: ['1 <= heights.length <= 10^5'],
  },
  {
    id: 'ht-9', order: 9, slug: 'mc-ht-meeting-rooms-ii', title: 'Minimum Meeting Rooms (Min End-Time Heap)', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Sort by Start + Min-Heap of Active End Times',
    description: 'Given [start, end] half-open intervals, return minimum simultaneous rooms required.',
    examples: [
      { input: 'intervals = [[0,30],[5,10],[15,20]]', output: '2' },
      { input: 'intervals = [[7,10],[2,4]]', output: '1' },
      { input: 'intervals = [[1,5],[5,10]]', output: '1' },
    ],
    constraints: ['0 <= intervals.length <= 10^4'],
  },
  {
    id: 'ht-10', order: 10, slug: 'mc-ht-merge-k-sorted-arr', title: 'Merge K Sorted Arrays Into One', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Min-Heap of (val, arrayIdx, elemIdx)',
    description: 'Merge k ascending sorted integer arrays into a single sorted ascending array.',
    examples: [
      { input: 'arrays = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' },
      { input: 'arrays = [[],[1],[0]]', output: '[0,1]' },
      { input: 'arrays = []', output: '[]' },
    ],
    constraints: ['Total elements <= 10^4'],
  },
  {
    id: 'ht-11', order: 11, slug: 'mc-ht-k-smallest-matrix', title: 'Kth Smallest Element in Sorted Matrix', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Row-Pointer Min-Heap K Extractions',
    description: 'Given n x n matrix where each row and column is sorted ascending, return the k-th smallest element.',
    examples: [
      { input: 'matrix = [[1,5,9],[10,11,13],[12,13,15]], k = 8', output: '13' },
      { input: 'matrix = [[-5]], k = 1', output: '-5' },
      { input: 'matrix = [[1,2],[1,3]], k = 2', output: '1' },
    ],
    constraints: ['1 <= k <= n*n'],
  },
  {
    id: 'ht-12', order: 12, slug: 'mc-ht-single-threaded-cpu', title: 'Single-Threaded CPU Task Order', difficulty: 'Medium',
    moduleId: 'ht-heap', iterationTag: 'Time-Ordered Arrival + Shortest-Job Min-Heap',
    description: 'Given tasks[i] = [enqueueTime, processingTime], CPU runs available shortest job (tie-break smaller index). Return execution index order.',
    examples: [
      { input: 'tasks = [[1,2],[2,4],[3,2],[4,1]]', output: '[0,2,3,1]' },
      { input: 'tasks = [[7,10],[7,12],[7,5],[7,4],[7,2]]', output: '[4,3,2,0,1]' },
      { input: 'tasks = [[5,2],[7,2]]', output: '[0,1]' },
    ],
    constraints: ['1 <= tasks.length <= 10^5'],
  },

  // TRACK 2: Trie (Prefix Tree) & Bitwise XOR Trie (13 - 24)
  {
    id: 'ht-13', order: 13, slug: 'mc-ht-prefix-count', title: 'Count Words With Given Prefix', difficulty: 'Easy',
    moduleId: 'ht-trie', iterationTag: 'Trie Prefix Counter Traversal',
    description: 'Return number of strings in words that have pref as a prefix.',
    examples: [
      { input: 'words = ["pay","attention","practice","attend"], pref = "at"', output: '2' },
      { input: 'words = ["leetcode","win","loops","success"], pref = "code"', output: '0' },
      { input: 'words = ["a","ab","abc"], pref = "a"', output: '3' },
    ],
    constraints: ['1 <= words.length <= 1000'],
  },
  {
    id: 'ht-14', order: 14, slug: 'mc-ht-trie-query-batch', title: 'Trie Exact Search vs Prefix Batch Check', difficulty: 'Medium',
    moduleId: 'ht-trie', iterationTag: 'TrieNode isEnd vs Path Existence Flag',
    description: 'Build a Trie from words. For each target in targets, output 1 if matched (exact word if isPrefixMode=false, prefix if isPrefixMode=true), else 0.',
    examples: [
      { input: 'words = ["apple","app"], targets = ["app","ap","apple","bat"], isPrefixMode = false', output: '[1,0,1,0]' },
      { input: 'words = ["apple"], targets = ["ap","app","b"], isPrefixMode = true', output: '[1,1,0]' },
      { input: 'words = ["go"], targets = ["g","go"], isPrefixMode = false', output: '[0,1]' },
    ],
    constraints: ['1 <= words.length, targets.length <= 1000'],
  },
  {
    id: 'ht-15', order: 15, slug: 'mc-ht-longest-common-prefix', title: 'Longest Common Prefix via Trie Branching', difficulty: 'Easy',
    moduleId: 'ht-trie', iterationTag: 'Walk Single-Child Non-Terminal Trie Spine',
    description: 'Return longest common prefix string shared by all strings in strs ("" if none).',
    examples: [
      { input: 'strs = ["flower","flow","flight"]', output: '"fl"' },
      { input: 'strs = ["dog","racecar","car"]', output: '""' },
      { input: 'strs = ["inter","internet","internal"]', output: '"inter"' },
    ],
    constraints: ['1 <= strs.length <= 200'],
  },
  {
    id: 'ht-16', order: 16, slug: 'mc-ht-replace-words-roots', title: 'Replace Words With Shortest Dictionary Root', difficulty: 'Medium',
    moduleId: 'ht-trie', iterationTag: 'Early-Stop Shortest Terminal Trie Match',
    description: 'Replace every word in sentenceWords by the shortest root prefix present in dictionary (keep unchanged if none), and join with single spaces.',
    examples: [
      { input: 'dictionary = ["cat","bat","rat"], sentenceWords = ["the","cattle","was","rattled","by","the","battery"]', output: '"the cat was rat by the bat"' },
      { input: 'dictionary = ["a","b","c"], sentenceWords = ["aadsfasf","absbs","bbab","cads"]', output: '"a a b c"' },
      { input: 'dictionary = ["pre"], sentenceWords = ["hello","world"]', output: '"hello world"' },
    ],
    constraints: ['1 <= dictionary.length <= 1000'],
  },
  {
    id: 'ht-17', order: 17, slug: 'mc-ht-longest-word-built', title: 'Longest Word Built One Letter at a Time', difficulty: 'Medium',
    moduleId: 'ht-trie', iterationTag: 'Trie DFS Along All-Terminal Nodes',
    description: 'Return longest word in words that can be built character-by-character from "" with every prefix also in words (lexicographically smallest on tie, or "").',
    examples: [
      { input: 'words = ["w","wo","wor","worl","world"]', output: '"world"' },
      { input: 'words = ["a","banana","app","appl","ap","apply","apple"]', output: '"apple"' },
      { input: 'words = ["abc"]', output: '""' },
    ],
    constraints: ['1 <= words.length <= 1000'],
  },
  {
    id: 'ht-18', order: 18, slug: 'mc-ht-map-sum-prefix', title: 'Map Sum Pairs (Overwrite Key + Prefix Sum)', difficulty: 'Medium',
    moduleId: 'ht-trie', iterationTag: 'Trie Prefix Subtree Value Aggregation',
    description: 'Insert key[i]=vals[i] (overwriting if key already exists), then return total value sum of keys sharing each prefix in prefixes.',
    examples: [
      { input: 'keys = ["apple","app","apple"], vals = [3,2,5], prefixes = ["ap","app","b"]', output: '[7,7,0]' },
      { input: 'keys = ["a","aa"], vals = [1,2], prefixes = ["a","aa"]', output: '[3,2]' },
      { input: 'keys = [], vals = [], prefixes = ["x"]', output: '[0]' },
    ],
    constraints: ['keys.length == vals.length'],
  },
  {
    id: 'ht-19', order: 19, slug: 'mc-ht-short-encoding', title: 'Short Encoding of Words (Suffix Trie Leaves)', difficulty: 'Medium',
    moduleId: 'ht-trie', iterationTag: 'Reversed-Word Trie Leaf Depth Sum',
    description: 'Deduplicate words; drop any word that is a suffix of another word, then return sum of (len + 1) for each remaining reference string.',
    examples: [
      { input: 'words = ["time","me","bell"]', output: '10' },
      { input: 'words = ["t"]', output: '2' },
      { input: 'words = ["time","time"]', output: '5' },
    ],
    constraints: ['1 <= words.length <= 2000'],
  },
  {
    id: 'ht-20', order: 20, slug: 'mc-ht-count-prefix-pairs', title: 'Batch Prefix Count Over Trie Dictionary', difficulty: 'Easy',
    moduleId: 'ht-trie', iterationTag: 'Prefix-Count Subtree Counter per Trie Node',
    description: 'Insert all strings of words (with multiplicity) into a Trie and return how many strings start with each query prefix.',
    examples: [
      { input: 'words = ["car","cat","cart","dog"], queries = ["ca","car","do","z"]', output: '[3,2,1,0]' },
      { input: 'words = ["aa","aa"], queries = ["a","aa"]', output: '[2,2]' },
      { input: 'words = ["hi"], queries = [""]', output: '[1]' },
    ],
    constraints: ['0 <= words.length, queries.length <= 1000'],
  },
  {
    id: 'ht-21', order: 21, slug: 'mc-ht-max-xor-pair', title: 'Maximum XOR of Two Numbers (Bitwise Trie)', difficulty: 'Hard',
    moduleId: 'ht-trie', iterationTag: '31-Bit Opposite-Branch Greedy Bit Trie',
    description: 'Return maximum value of nums[i] ^ nums[j] across any 0 <= i <= j < nums.length.',
    examples: [
      { input: 'nums = [3,10,5,25,2,8]', output: '28' },
      { input: 'nums = [14,70,53,83,49,91,36,80,92,51,66,70]', output: '127' },
      { input: 'nums = [0]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 2 * 10^4', '0 <= nums[i] <= 2^30'],
  },
  {
    id: 'ht-22', order: 22, slug: 'mc-ht-word-break-trie', title: 'Word Break Dictionary Segmentation', difficulty: 'Medium',
    moduleId: 'ht-trie', iterationTag: 'DP Prefix Transition Walk Over Trie',
    description: 'Return true if s can be segmented into a sequence of one or more dictionary words (reusable).',
    examples: [
      { input: 's = "leetcode", wordDict = ["leet","code"]', output: 'true' },
      { input: 's = "applepenapple", wordDict = ["apple","pen"]', output: 'true' },
      { input: 's = "catsandog", wordDict = ["cats","dog","sand","and","cat"]', output: 'false' },
    ],
    constraints: ['1 <= s.length <= 300'],
  },
  {
    id: 'ht-23', order: 23, slug: 'mc-ht-magic-one-typo', title: 'Magic Dictionary (Exact One-Character Typo)', difficulty: 'Medium',
    moduleId: 'ht-trie', iterationTag: 'Trie DFS Tracking Exactly 1 Mismatch',
    description: 'Build dictionary of strings; for each query word return 1 if changing exactly one character makes it equal a dictionary word, else 0.',
    examples: [
      { input: 'dictionary = ["hello","leetcode"], searchWords = ["hello","hhllo","hell","leetcoded"]', output: '[0,1,0,0]' },
      { input: 'dictionary = ["a","b"], searchWords = ["c","a","ab"]', output: '[1,1,0]' },
      { input: 'dictionary = ["abc"], searchWords = ["abd"]', output: '[1]' },
    ],
    constraints: ['1 <= dictionary.length, searchWords.length <= 100'],
  },
  {
    id: 'ht-24', order: 24, slug: 'mc-ht-distinct-trie-nodes', title: 'Count Distinct Non-Root Trie Nodes Built', difficulty: 'Easy',
    moduleId: 'ht-trie', iterationTag: 'Shared-Prefix Compression Node Counter',
    description: 'Insert all words into an initially single-root Trie and return total number of character edges/nodes allocated (excluding root).',
    examples: [
      { input: 'words = ["cat","car","dog"]', output: '7' },
      { input: 'words = ["ab","ab"]', output: '2' },
      { input: 'words = [""]', output: '0' },
    ],
    constraints: ['1 <= words.length <= 1000'],
  },
];

export const HEAP_TRIE_COURSE: MicroCourse = {
  id: 'heap-trie-mastery',
  slug: 'heap-priority-queue-trie-mastery',
  title: 'Heap, Priority Queue & Trie Mastery',
  subtitle:
    '24 essential heap selection, greedy scheduling, prefix trie, and bitwise XOR trie problems.',
  kind: 'series',
  subCourseId: 'data-structures',
  subCourseTitle: 'Data Structures',
  totalProblems: HEAP_TRIE_PROBLEMS.length,
  modules: HEAP_TRIE_MODULES,
  problems: HEAP_TRIE_PROBLEMS,
};

