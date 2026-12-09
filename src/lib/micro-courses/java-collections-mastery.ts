import { CourseModule, CourseProblem, MicroCourse } from './types';

export const JAVA_COLLECTIONS_MODULES: CourseModule[] = [
  {
    id: 'jc-lists',
    order: 1,
    title: 'Java Special: ArrayList, List & Collections Functions',
    iterationFocus: 'Master add, removeIf, subList, Collections.rotate/reverse/frequency/binarySearch, LinkedHashSet & custom Comparators',
    problemCount: 16,
  },
  {
    id: 'jc-hashmap',
    order: 2,
    title: 'Java Special: HashMap, LinkedHashMap & TreeMap Functions',
    iterationFocus: 'Master getOrDefault, putIfAbsent, merge, computeIfAbsent, entrySet sort, LinkedHashMap & TreeMap floorKey',
    problemCount: 16,
  },
];

export const JAVA_COLLECTIONS_PROBLEMS: CourseProblem[] = [
  // TRACK 1: Java Lists & Collections Functions (1 - 16)
  {
    id: 'jc-1', order: 1, slug: 'mc-jc-list-insert', title: 'ArrayList.add(index, val): Insert Into Dynamic List', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'List.add(index, element) Shifting',
    description: 'Insert val at 0-based index (clamped to [0, nums.length]) and return the updated list as an array.',
    examples: [
      { input: 'nums = [10,20,30,40], index = 2, val = 99', output: '[10,20,99,30,40]' },
      { input: 'nums = [1,2], index = 0, val = 5', output: '[5,1,2]' },
      { input: 'nums = [], index = 0, val = 7', output: '[7]' },
    ],
    constraints: ['0 <= nums.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] insertAtListIndex(int[] nums, int index, int val) {\n        // Java Collections focus: new ArrayList<>(), list.add(index, val)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-2', order: 2, slug: 'mc-jc-list-remove-all', title: 'List.removeIf(): Filter Out Target Value', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'Collection.removeIf(Predicate)',
    description: 'Remove all occurrences equal to target from nums preserving relative order of remaining elements.',
    examples: [
      { input: 'nums = [3,2,2,3], target = 3', output: '[2,2]' },
      { input: 'nums = [1,2,3], target = 4', output: '[1,2,3]' },
      { input: 'nums = [5,5,5], target = 5', output: '[]' },
    ],
    constraints: ['0 <= nums.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] removeValueFromList(int[] nums, int target) {\n        // Java Collections focus: list.removeIf(x -> x == target)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-3', order: 3, slug: 'mc-jc-collections-reverse-sub', title: 'Collections.reverse(subList): Reverse Sub-Range [l..r]', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'Collections.reverse(list.subList(l, r + 1))',
    description: 'Reverse elements in inclusive index range [left, right] and return the resulting array.',
    examples: [
      { input: 'nums = [1,2,3,4,5], left = 1, right = 3', output: '[1,4,3,2,5]' },
      { input: 'nums = [10,20,30], left = 0, right = 2', output: '[30,20,10]' },
      { input: 'nums = [7,8,9], left = 1, right = 1', output: '[7,8,9]' },
    ],
    constraints: ['0 <= left <= right < nums.length'],
    starterCode: {
      java: `class Solution {\n    public int[] reverseSublistRange(int[] nums, int left, int right) {\n        // Java Collections focus: Collections.reverse(list.subList(left, right + 1))\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-4', order: 4, slug: 'mc-jc-collections-rotate', title: 'Collections.rotate(list, k): Cyclic Right Shift', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'Collections.rotate(list, distance)',
    description: 'Rotate nums to the right by k steps (negative k rotates left) using cyclic list rotation.',
    examples: [
      { input: 'nums = [1,2,3,4,5], k = 2', output: '[4,5,1,2,3]' },
      { input: 'nums = [1,2,3,4,5], k = -1', output: '[2,3,4,5,1]' },
      { input: 'nums = [], k = 3', output: '[]' },
    ],
    constraints: ['-10^4 <= k <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] rotateListCollections(int[] nums, int k) {\n        // Java Collections focus: Collections.rotate(list, k)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-5', order: 5, slug: 'mc-jc-collections-freq-max', title: 'Collections.frequency(): Mode With Tie-Break Smallest', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'Collections.frequency(list, val)',
    description: 'Return the element appearing most frequently in non-empty nums; break ties by smallest numerical value.',
    examples: [
      { input: 'nums = [1,3,2,3,2,4]', output: '2' },
      { input: 'nums = [5,5,1,5,1]', output: '5' },
      { input: 'nums = [-2,-2,-1,-1]', output: '-2' },
    ],
    constraints: ['1 <= nums.length <= 5000'],
    starterCode: {
      java: `class Solution {\n    public int mostFrequentSmallestCollections(int[] nums) {\n        // Java Collections focus: Collections.frequency & Collections.min\n        return 0;\n    }\n}`,
    },
  },
  {
    id: 'jc-6', order: 6, slug: 'mc-jc-list-sublist-window', title: 'List.subList(): Sliding K-Element Window Sums', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'list.subList(i, i + k) Slice Iteration',
    description: 'Return an array of sums of each contiguous window of size k (empty if k > nums.length).',
    examples: [
      { input: 'nums = [1,2,3,4,5], k = 3', output: '[6,9,12]' },
      { input: 'nums = [4,4,4], k = 1', output: '[4,4,4]' },
      { input: 'nums = [1,2], k = 5', output: '[]' },
    ],
    constraints: ['1 <= k <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] subListWindowSums(int[] nums, int k) {\n        // Java Collections focus: list.subList(i, i + k)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-7', order: 7, slug: 'mc-jc-list-index-span', title: 'indexOf() & lastIndexOf(): First-to-Last Span', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'List.indexOf + List.lastIndexOf',
    description: 'Return lastIndexOf(target) - indexOf(target) in nums, or -1 if target does not appear.',
    examples: [
      { input: 'nums = [4,2,7,2,9,2], target = 2', output: '4' },
      { input: 'nums = [1,5,9], target = 5', output: '0' },
      { input: 'nums = [1,2,3], target = 8', output: '-1' },
    ],
    constraints: ['0 <= nums.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int firstLastIndexSpanList(int[] nums, int target) {\n        // Java Collections focus: list.indexOf(target) and list.lastIndexOf(target)\n        return -1;\n    }\n}`,
    },
  },
  {
    id: 'jc-8', order: 8, slug: 'mc-jc-linkedhashset-dedup', title: 'LinkedHashSet from List: Deduplicate Preserving Order', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'new ArrayList<>(new LinkedHashSet<>(list))',
    description: 'Remove duplicate numbers while strictly preserving each element’s first appearance order.',
    examples: [
      { input: 'nums = [3,1,3,2,1,4]', output: '[3,1,2,4]' },
      { input: 'nums = [7,7,7]', output: '[7]' },
      { input: 'nums = []', output: '[]' },
    ],
    constraints: ['0 <= nums.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] dedupPreserveOrderList(int[] nums) {\n        // Java Collections focus: new LinkedHashSet<>(list)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-9', order: 9, slug: 'mc-jc-sort-by-digit-sum', title: 'Collections.sort(Comparator): Sort by Digit Sum', difficulty: 'Medium',
    moduleId: 'jc-lists', iterationTag: 'Comparator.comparingInt(...).thenComparingInt(...)',
    description: 'Sort non-negative integers by ascending sum of decimal digits; break ties by smaller integer value.',
    examples: [
      { input: 'nums = [12,9,10,3,21]', output: '[10,3,12,21,9]' },
      { input: 'nums = [99,18,0]', output: '[0,18,99]' },
      { input: 'nums = [5]', output: '[5]' },
    ],
    constraints: ['0 <= nums[i] <= 10^6'],
    starterCode: {
      java: `class Solution {\n    public int[] sortByDigitSumComparator(int[] nums) {\n        // Java Collections focus: list.sort(Comparator.comparingInt(digitSum).thenComparingInt(x -> x))\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-10', order: 10, slug: 'mc-jc-collections-bsearch', title: 'Collections.binarySearch(): Lower-Bound Index With Duplicates', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'Collections.binarySearch + Leftmost Clamp',
    description: 'Given sorted ascending nums (possibly with duplicates), return the smallest index where target appears or can be inserted.',
    examples: [
      { input: 'nums = [1,2,2,2,5], target = 2', output: '1' },
      { input: 'nums = [1,3,5,6], target = 4', output: '2' },
      { input: 'nums = [1,3,5], target = 9', output: '3' },
    ],
    constraints: ['0 <= nums.length <= 10^4', 'nums sorted ascending'],
    starterCode: {
      java: `class Solution {\n    public int lowerBoundInsertList(int[] nums, int target) {\n        // Java Collections focus: Collections.binarySearch(list, target)\n        return 0;\n    }\n}`,
    },
  },
  {
    id: 'jc-11', order: 11, slug: 'mc-jc-list-retain-unique', title: 'List.retainAll() + LinkedHashSet: Ordered Common Unique', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'setA.retainAll(setB) Order Preserved',
    description: 'Return distinct integers present in both a and b, ordered by their first appearance in a.',
    examples: [
      { input: 'a = [4,1,2,1,9], b = [9,2,7,9]', output: '[2,9]' },
      { input: 'a = [5,3,8], b = [1,2]', output: '[]' },
      { input: 'a = [7,7], b = [7]', output: '[7]' },
    ],
    constraints: ['0 <= a.length, b.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] retainCommonOrderedList(int[] a, int[] b) {\n        // Java Collections focus: Set<Integer> keep = new LinkedHashSet<>(); keep.retainAll(...)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-12', order: 12, slug: 'mc-jc-nested-pascal', title: 'Nested List<List<Integer>>: Generate Pascal Triangle', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'List<List<Integer>> Row-by-Row Builder',
    description: 'Build first numRows rows of Pascal’s triangle as a jagged 2D array.',
    examples: [
      { input: 'numRows = 4', output: '[[1],[1,1],[1,2,1],[1,3,3,1]]' },
      { input: 'numRows = 1', output: '[[1]]' },
      { input: 'numRows = 0', output: '[]' },
    ],
    constraints: ['0 <= numRows <= 20'],
    starterCode: {
      java: `class Solution {\n    public int[][] generatePascalRows2D(int numRows) {\n        // Java Collections focus: List<List<Integer>> rows = new ArrayList<>();\n        return new int[0][0];\n    }\n}`,
    },
  },
  {
    id: 'jc-13', order: 13, slug: 'mc-jc-chunk-list', title: 'Partition ArrayList Into Fixed-Size Chunks', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'Step-by-Size subList(i, min(n, i + size))',
    description: 'Split nums into contiguous chunks of length size (last chunk may be shorter).',
    examples: [
      { input: 'nums = [1,2,3,4,5], size = 2', output: '[[1,2],[3,4],[5]]' },
      { input: 'nums = [1,2,3,4], size = 2', output: '[[1,2],[3,4]]' },
      { input: 'nums = [], size = 3', output: '[]' },
    ],
    constraints: ['1 <= size <= 100'],
    starterCode: {
      java: `class Solution {\n    public int[][] partitionListIntoChunks(int[] nums, int size) {\n        // Java Collections focus: List<List<Integer>> + list.subList(i, end)\n        return new int[0][0];\n    }\n}`,
    },
  },
  {
    id: 'jc-14', order: 14, slug: 'mc-jc-list-swap-zeros', title: 'Collections.nCopies(): Partition Non-Zeros Before Zeros', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'Filter + Collections.nCopies Zero Padding',
    description: 'Move all 0s to the end while keeping relative order of all non-zero elements.',
    examples: [
      { input: 'nums = [0,1,0,3,12]', output: '[1,3,12,0,0]' },
      { input: 'nums = [0,0,0]', output: '[0,0,0]' },
      { input: 'nums = [4,5,6]', output: '[4,5,6]' },
    ],
    constraints: ['0 <= nums.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] moveZerosViaListPartition(int[] nums) {\n        // Java Collections focus: addAll(Collections.nCopies(zeroCount, 0))\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-15', order: 15, slug: 'mc-jc-list-replace-all', title: 'List.replaceAll(UnaryOperator): Parity Transform', difficulty: 'Easy',
    moduleId: 'jc-lists', iterationTag: 'list.replaceAll(x -> even ? x/2 : 3x+1)',
    description: 'Replace every even integer x with x/2 (integer division toward 0 via Math.floorDiv or /2 for positives; here nums >= 0) and odd integer x with 3*x + 1.',
    examples: [
      { input: 'nums = [4,3,8,1]', output: '[2,10,4,4]' },
      { input: 'nums = [0,2,5]', output: '[0,1,16]' },
      { input: 'nums = []', output: '[]' },
    ],
    constraints: ['0 <= nums[i] <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] transformEvenOddList(int[] nums) {\n        // Java Collections focus: list.replaceAll(x -> x % 2 == 0 ? x / 2 : 3 * x + 1)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-16', order: 16, slug: 'mc-jc-sort-strings-len', title: 'Comparator Sort Indices: Sort Words by Length Then Alpha', difficulty: 'Medium',
    moduleId: 'jc-lists', iterationTag: 'Sort Index List [0..n-1] With String Comparator',
    description: 'Return the original indices [0..words.length-1] sorted by word length ascending, then lexicographically ascending, then smaller original index.',
    examples: [
      { input: 'words = ["banana","pie","apple","be"]', output: '[3,1,2,0]' },
      { input: 'words = ["b","a","c"]', output: '[1,0,2]' },
      { input: 'words = ["hi"]', output: '[0]' },
    ],
    constraints: ['1 <= words.length <= 1000'],
    starterCode: {
      java: `class Solution {\n    public int[] sortWordsByLengthIndices(String[] words) {\n        // Java Collections focus: indices.sort((i, j) -> ... words[i].compareTo(words[j]))\n        return new int[0];\n    }\n}`,
    },
  },

  // TRACK 2: Java HashMap, LinkedHashMap & TreeMap Functions (17 - 32)
  {
    id: 'jc-17', order: 17, slug: 'mc-jc-map-get-or-default', title: 'HashMap.getOrDefault(): Query Element Frequencies', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'map.put(x, map.getOrDefault(x, 0) + 1)',
    description: 'Build a frequency map from nums and return counts for each value in queries (0 if missing).',
    examples: [
      { input: 'nums = [1,2,2,3,2], queries = [2,1,5]', output: '[3,1,0]' },
      { input: 'nums = [], queries = [1,2]', output: '[0,0]' },
      { input: 'nums = [4,4,4], queries = [4]', output: '[3]' },
    ],
    constraints: ['0 <= nums.length, queries.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] frequencyCountsForQueries(int[] nums, int[] queries) {\n        // Java Collections focus: Map<Integer, Integer> freq = new HashMap<>(); getOrDefault\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-18', order: 18, slug: 'mc-jc-map-put-if-absent', title: 'HashMap.putIfAbsent(): First Seen Index Queries', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'map.putIfAbsent(nums[i], i)',
    description: 'Record first occurrence index of each integer in nums and answer queries[j] (-1 if absent).',
    examples: [
      { input: 'nums = [5,3,5,9,3], queries = [5,3,9,1]', output: '[0,1,3,-1]' },
      { input: 'nums = [7], queries = [7,8]', output: '[0,-1]' },
      { input: 'nums = [], queries = [0]', output: '[-1]' },
    ],
    constraints: ['0 <= nums.length, queries.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] firstIndexMapQueries(int[] nums, int[] queries) {\n        // Java Collections focus: map.putIfAbsent(nums[i], i)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-19', order: 19, slug: 'mc-jc-map-merge-diff', title: 'HashMap.merge(): Sorted Symmetric Difference', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'map.merge(x, mask, (oldV, newV) -> oldV | newV)',
    description: 'Return distinct integers present in exactly one of array a or array b (not both), sorted ascending.',
    examples: [
      { input: 'a = [1,2,3,2], b = [2,4,5]', output: '[1,3,4,5]' },
      { input: 'a = [1,2], b = [2,1]', output: '[]' },
      { input: 'a = [], b = [3,1]', output: '[1,3]' },
    ],
    constraints: ['0 <= a.length, b.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] symmetricDiffArraysMap(int[] a, int[] b) {\n        // Java Collections focus: map.merge(x, bitMask, (u, v) -> u | v)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-20', order: 20, slug: 'mc-jc-map-compute-mod', title: 'HashMap.computeIfAbsent(): Group by Non-Negative Modulo M', difficulty: 'Medium',
    moduleId: 'jc-hashmap', iterationTag: 'map.computeIfAbsent(key, k -> new ArrayList<>()).add(x)',
    description: 'Group elements of nums into m buckets by ((x % m) + m) % m, returning only non-empty buckets ordered by remainder ascending.',
    examples: [
      { input: 'nums = [1,4,2,7,6,3], m = 3', output: '[[6,3],[1,4,7],[2]]' },
      { input: 'nums = [-1,2,-4], m = 3', output: '[[-1,2,-4]]' },
      { input: 'nums = [], m = 2', output: '[]' },
    ],
    constraints: ['1 <= m <= 1000'],
    starterCode: {
      java: `class Solution {\n    public int[][] groupByModBucketSorted(int[] nums, int m) {\n        // Java Collections focus: map.computeIfAbsent(rem, k -> new ArrayList<>()).add(x)\n        return new int[0][0];\n    }\n}`,
    },
  },
  {
    id: 'jc-21', order: 21, slug: 'mc-jc-map-compute-words', title: 'computeIfAbsent(): Group Words by Length (Sorted Buckets)', difficulty: 'Medium',
    moduleId: 'jc-hashmap', iterationTag: 'computeIfAbsent(len, k -> new ArrayList<>())',
    description: 'Group words by equal string length; sort words alphabetically inside each group (any group order accepted).',
    examples: [
      { input: 'words = ["cat","do","dog","hi","a"]', output: '[["a"],["do","hi"],["cat","dog"]]' },
      { input: 'words = ["x"]', output: '[["x"]]' },
      { input: 'words = ["bb","aa"]', output: '[["aa","bb"]]' },
    ],
    constraints: ['1 <= words.length <= 2000'],
    starterCode: {
      java: `class Solution {\n    public String[][] groupWordsByLengthBuckets(String[] words) {\n        // Java Collections focus: map.computeIfAbsent(w.length(), k -> new ArrayList<>()).add(w)\n        return new String[0][0];\n    }\n}`,
    },
  },
  {
    id: 'jc-22', order: 22, slug: 'mc-jc-map-entryset-sort', title: 'map.entrySet() Sort: Decreasing Frequency, Value Asc', difficulty: 'Medium',
    moduleId: 'jc-hashmap', iterationTag: 'List<Map.Entry<Integer,Integer>> Comparator',
    description: 'Reorder nums so higher frequency elements appear first; break equal frequency ties by smaller value first.',
    examples: [
      { input: 'nums = [2,3,1,3,2]', output: '[2,2,3,3,1]' },
      { input: 'nums = [1,1,2,2,3]', output: '[1,1,2,2,3]' },
      { input: 'nums = [5]', output: '[5]' },
    ],
    constraints: ['0 <= nums.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] sortByFreqDescValAscMap(int[] nums) {\n        // Java Collections focus: sort new ArrayList<>(freq.entrySet())\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-23', order: 23, slug: 'mc-jc-map-key-val-size', title: 'keySet() & values(): Merged Unique Frequency Check', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'map.keySet().size() == new HashSet<>(map.values()).size()',
    description: 'Combine all integers from a and b into one frequency map and return true if every distinct value has a unique frequency.',
    examples: [
      { input: 'a = [1,2], b = [2,3,3,3]', output: 'true' },
      { input: 'a = [1,2], b = [1,2]', output: 'false' },
      { input: 'a = [], b = [9]', output: 'true' },
    ],
    constraints: ['0 <= a.length, b.length <= 5000'],
    starterCode: {
      java: `class Solution {\n    public boolean hasDistinctKeyAndValueCounts(int[] a, int[] b) {\n        // Java Collections focus: map.keySet().size() == new HashSet<>(map.values()).size()\n        return false;\n    }\n}`,
    },
  },
  {
    id: 'jc-24', order: 24, slug: 'mc-jc-map-remove-pairs', title: 'HashMap.remove(): Count Unpaired Elements', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'Toggle Presence: remove(x) / put(x, true)',
    description: 'Traverse nums canceling equal pairs on the fly; return how many unmatched single elements remain.',
    examples: [
      { input: 'nums = [1,2,1,3,2,4]', output: '2' },
      { input: 'nums = [5,5,5,5]', output: '0' },
      { input: 'nums = [7,7,7]', output: '1' },
    ],
    constraints: ['0 <= nums.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int remainingAfterEqualPairCancel(int[] nums) {\n        // Java Collections focus: if (map.containsKey(x)) map.remove(x); else map.put(x, 1);\n        return 0;\n    }\n}`,
    },
  },
  {
    id: 'jc-25', order: 25, slug: 'mc-jc-map-replace-all', title: 'entrySet().removeIf(): Keys Reaching Min Frequency', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'map.entrySet().removeIf(e -> e.getValue() < minFreq)',
    description: 'Return sorted ascending array of distinct integers appearing at least minFreq times in nums.',
    examples: [
      { input: 'nums = [3,1,3,2,3,1,4], minFreq = 2', output: '[1,3]' },
      { input: 'nums = [5,6,7], minFreq = 2', output: '[]' },
      { input: 'nums = [2,2,2], minFreq = 1', output: '[2]' },
    ],
    constraints: ['1 <= minFreq <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] filterByMinFreqSortedKeys(int[] nums, int minFreq) {\n        // Java Collections focus: freq.entrySet().removeIf(e -> e.getValue() < minFreq)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-26', order: 26, slug: 'mc-jc-map-contains-diff', title: 'containsKey() Dual Probe: Pairs With Abs Diff K', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'map.getOrDefault(x - k, 0) + map.getOrDefault(x + k, 0)',
    description: 'Count pairs (i, j) with i < j and abs(nums[i] - nums[j]) == k (k >= 0).',
    examples: [
      { input: 'nums = [1,7,5,9,2,12,3], k = 2', output: '4' },
      { input: 'nums = [1,1,1], k = 0', output: '3' },
      { input: 'nums = [10,20], k = 5', output: '0' },
    ],
    constraints: ['0 <= k <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int countOrderedPairsWithDiff(int[] nums, int k) {\n        // Java Collections focus: handle k == 0 and k > 0 using HashMap.getOrDefault\n        return 0;\n    }\n}`,
    },
  },
  {
    id: 'jc-27', order: 27, slug: 'mc-jc-linkedhashmap-unique', title: 'LinkedHashMap: First Non-Repeating Integer', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'Insertion-Ordered LinkedHashMap Entry Scan',
    description: 'Return the first integer in nums that appears exactly once, or -1 if none.',
    examples: [
      { input: 'nums = [9,4,9,6,7,4]', output: '6' },
      { input: 'nums = [1,1,2,2]', output: '-1' },
      { input: 'nums = [42]', output: '42' },
    ],
    constraints: ['0 <= nums.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int firstNonRepeatingInArray(int[] nums) {\n        // Java Collections focus: Map<Integer, Integer> map = new LinkedHashMap<>();\n        return -1;\n    }\n}`,
    },
  },
  {
    id: 'jc-28', order: 28, slug: 'mc-jc-linkedhashmap-recent', title: 'LinkedHashMap Recency Cache: Most Recent K Unique', difficulty: 'Medium',
    moduleId: 'jc-hashmap', iterationTag: 'remove(x) + put(x) Moves Entry to Tail',
    description: 'Process integers in stream left-to-right (updating recency if seen again) and return the k most recently seen distinct values, newest first.',
    examples: [
      { input: 'stream = [1,2,3,1,4,2], k = 3', output: '[2,4,1]' },
      { input: 'stream = [5,5,5], k = 2', output: '[5]' },
      { input: 'stream = [1,2,3], k = 0', output: '[]' },
    ],
    constraints: ['0 <= k <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] mostRecentKUniqueStream(int[] stream, int k) {\n        // Java Collections focus: LinkedHashSet or LinkedHashMap remove+put\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-29', order: 29, slug: 'mc-jc-treemap-floor-query', title: 'TreeMap.floorKey(): Nearest <= Query Lookup', difficulty: 'Medium',
    moduleId: 'jc-hashmap', iterationTag: 'NavigableMap<Integer, Integer> floorKey(q)',
    description: 'Given candidate keys, for each query q return the greatest element in keys that is <= q, or -1 if none exists.',
    examples: [
      { input: 'keys = [10,25,40,60], queries = [5,25,39,100]', output: '[-1,25,25,60]' },
      { input: 'keys = [3,8,1], queries = [2,8]', output: '[1,8]' },
      { input: 'keys = [], queries = [10]', output: '[-1]' },
    ],
    constraints: ['0 <= keys.length, queries.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] floorKeyQueriesTreeMap(int[] keys, int[] queries) {\n        // Java Collections focus: TreeSet<Integer> / TreeMap.floorKey(q)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-30', order: 30, slug: 'mc-jc-treemap-ranks', title: 'TreeMap(reverseOrder()): Dense Score Ranks', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'new TreeMap<>(Collections.reverseOrder())',
    description: 'Assign 1-based dense rank to each score (highest unique score = 1, second highest unique = 2, ...). Return ranks aligned to scores.',
    examples: [
      { input: 'scores = [50,80,50,100,20]', output: '[3,2,3,1,4]' },
      { input: 'scores = [10,10]', output: '[1,1]' },
      { input: 'scores = [1,2,3]', output: '[3,2,1]' },
    ],
    constraints: ['0 <= scores.length <= 10^4'],
    starterCode: {
      java: `class Solution {\n    public int[] denseRanksViaTreeMap(int[] scores) {\n        // Java Collections focus: TreeMap<Integer, Integer> map = new TreeMap<>(Collections.reverseOrder());\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-31', order: 31, slug: 'mc-jc-map-merge-tx', title: 'HashMap.merge(user, delta, Integer::sum): Net Balances', difficulty: 'Easy',
    moduleId: 'jc-hashmap', iterationTag: 'balances.merge(users[i], deltas[i], Integer::sum)',
    description: 'Apply signed deltas[i] to users[i], then return final balances for each user in queries (0 if absent).',
    examples: [
      { input: 'users = ["alice","bob","alice"], deltas = [10,5,-3], queries = ["alice","bob","eve"]', output: '[7,5,0]' },
      { input: 'users = ["x"], deltas = [100], queries = ["x"]', output: '[100]' },
      { input: 'users = [], deltas = [], queries = ["a"]', output: '[0]' },
    ],
    constraints: ['users.length == deltas.length'],
    starterCode: {
      java: `class Solution {\n    public int[] netBalanceAfterTransactions(String[] users, int[] deltas, String[] queries) {\n        // Java Collections focus: map.merge(users[i], deltas[i], Integer::sum)\n        return new int[0];\n    }\n}`,
    },
  },
  {
    id: 'jc-32', order: 32, slug: 'mc-jc-map-equals-window', title: 'HashMap.equals(): Count Permutation Windows', difficulty: 'Medium',
    moduleId: 'jc-hashmap', iterationTag: 'winMap.equals(targetMap) Map Equality Check',
    description: 'Count substrings of s with length p.length whose character frequencies exactly match p.',
    examples: [
      { input: 's = "cbaebabacd", p = "abc"', output: '2' },
      { input: 's = "abab", p = "ab"', output: '3' },
      { input: 's = "a", p = "ab"', output: '0' },
    ],
    constraints: ['1 <= s.length, p.length <= 3 * 10^4'],
    starterCode: {
      java: `class Solution {\n    public int countEqualFreqWindows(String s, String p) {\n        // Java Collections focus: if (windowMap.equals(targetMap)) count++;\n        return 0;\n    }\n}`,
    },
  },
];

export const JAVA_COLLECTIONS_COURSE: MicroCourse = {
  id: 'java-collections-special',
  slug: 'java-special-lists-hashmap',
  title: 'Java Special: Lists & HashMap Functions',
  subtitle:
    '32 focused coding drills mastering ArrayList, List, Collections helpers, HashMap, LinkedHashMap & TreeMap.',
  kind: 'java-special',
  subCourseId: 'data-structures',
  subCourseTitle: 'Data Structures',
  totalProblems: JAVA_COLLECTIONS_PROBLEMS.length,
  modules: JAVA_COLLECTIONS_MODULES,
  problems: JAVA_COLLECTIONS_PROBLEMS,
};
