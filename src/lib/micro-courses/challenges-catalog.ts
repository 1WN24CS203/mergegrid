import type { MicroCourse } from './types';

export const CHALLENGE_1_LINEAR_COURSE: MicroCourse = {
  id: 'course-challenge-1',
  slug: 'challenge-1-linear-foundations',
  title: 'Coding Challenge I: Arrays + Searching + Strings',
  subtitle: 'Checkpoint challenge fusing Array scans, Binary Search, and String manipulation across 10 multi-concept problems.',
  kind: 'challenge',
  topicsCovered: ['Arrays', 'Searching', 'Strings'],
  totalProblems: 10,
  modules: [
    {
      id: 'ch1-cross-essentials',
      order: 1,
      title: 'Cross-Topic Essentials (Arrays + Searching + Strings)',
      iterationFocus: 'Circular letter search, label last-index partitioning, two-pass string distances & time gaps',
      problemCount: 5,
    },
    {
      id: 'ch1-timed-bosses',
      order: 2,
      title: 'Multi-Pattern Challenge Bosses',
      iterationFocus: 'Frequency ordering, anagram window counts, sparse binary search & greedy adjacent palindrome swaps',
      problemCount: 5,
    },
  ],
  problems: [
    {
      id: 'ch1-01', order: 1, slug: 'mc-ch1-smallest-letter', title: 'Find Smallest Letter Greater Than Target', difficulty: 'Easy',
      moduleId: 'ch1-cross-essentials', iterationTag: 'Sorted Char Array Upper-Bound Binary Search',
      description: 'Given sorted single-char strings array letters and target, return smallest character strictly lexicographically greater than target, wrapping to letters[0] if none.',
      examples: [
        { input: 'letters = ["c","f","j"], target = "a"', output: '"c"' },
        { input: 'letters = ["c","f","j"], target = "c"', output: '"f"' },
        { input: 'letters = ["x","x","y","y"], target = "z"', output: '"x"' },
      ],
      constraints: ['2 <= letters.length <= 10^4'],
    },
    {
      id: 'ch1-02', order: 2, slug: 'mc-ch1-partition-labels', title: 'Partition Labels Into Maximum Disjoint Parts', difficulty: 'Medium',
      moduleId: 'ch1-cross-essentials', iterationTag: 'Char Last-Index Array + Greedy Interval Stretch',
      description: 'Partition lowercase string s into as many parts as possible so each letter appears in at most one part, returning an array of part lengths.',
      examples: [
        { input: 's = "ababcbacadefegdehijhklij"', output: '[9,7,8]' },
        { input: 's = "eccbbbbdec"', output: '[10]' },
        { input: 's = "abc"', output: '[1,1,1]' },
      ],
      constraints: ['1 <= s.length <= 500'],
    },
    {
      id: 'ch1-03', order: 3, slug: 'mc-ch1-shortest-char-dist', title: 'Shortest Distance to Target Character', difficulty: 'Easy',
      moduleId: 'ch1-cross-essentials', iterationTag: 'Forward + Reverse Two-Pass Array Sweep on String',
      description: 'Return an integer array of size s.length where ans[i] is shortest distance from index i to character c in s.',
      examples: [
        { input: 's = "loveleetcode", c = "e"', output: '[3,2,1,0,1,0,0,1,2,2,1,0]' },
        { input: 's = "aaab", c = "b"', output: '[3,2,1,0]' },
        { input: 's = "baaa", c = "b"', output: '[0,1,2,3]' },
      ],
      constraints: ['1 <= s.length <= 10^4', 'c occurs at least once in s'],
    },
    {
      id: 'ch1-04', order: 4, slug: 'mc-ch1-max-removable', title: 'Maximum Removable Characters Binary Search', difficulty: 'Medium',
      moduleId: 'ch1-cross-essentials', iterationTag: 'Binary Search on Answer + Subsequence Verify',
      description: 'Given s, subsequence p, and removable index array, return max k so after marking first k indices of removable removed, p remains a subsequence of s.',
      examples: [
        { input: 's = "abcacb", p = "ab", removable = [3,1,0]', output: '2' },
        { input: 's = "abcbddddd", p = "abcd", removable = [3,2,1,4,5,6]', output: '1' },
        { input: 's = "abcab", p = "abc", removable = [0,1,2,3,4]', output: '0' },
      ],
      constraints: ['1 <= p.length <= s.length <= 10^5'],
    },
    {
      id: 'ch1-05', order: 5, slug: 'mc-ch1-min-time-diff', title: 'Minimum Circular Time Difference', difficulty: 'Medium',
      moduleId: 'ch1-cross-essentials', iterationTag: 'HH:MM Parsing + Bucket/Sorted Circular Gap',
      description: 'Given "HH:MM" 24-hour strings in timePoints, return minimum minutes difference between any two clock times across midnight wraparound.',
      examples: [
        { input: 'timePoints = ["23:59","00:00"]', output: '1' },
        { input: 'timePoints = ["00:00","23:59","00:00"]', output: '0' },
        { input: 'timePoints = ["01:01","02:01","03:00"]', output: '59' },
      ],
      constraints: ['2 <= timePoints.length <= 2 * 10^4'],
    },
    {
      id: 'ch1-06', order: 6, slug: 'mc-ch1-custom-sort-str', title: 'Custom Sort String (Lex Tie-Break Remaining)', difficulty: 'Medium',
      moduleId: 'ch1-timed-bosses', iterationTag: 'Frequency Array Reconstruct + Alphabet Tail',
      description: 'Permute string s so characters present in order follow order’s exact relative sequence; append all remaining characters sorted ascending lexicographically.',
      examples: [
        { input: 'order = "cba", s = "abcd"', output: '"cbad"' },
        { input: 'order = "bcafg", s = "abcd"', output: '"bcad"' },
        { input: 'order = "zyx", s = "xyz"', output: '"zyx"' },
      ],
      constraints: ['1 <= order.length <= 26', '1 <= s.length <= 200'],
    },
    {
      id: 'ch1-07', order: 7, slug: 'mc-ch1-find-anagrams-indices', title: 'Find All Anagram Start Indices in String', difficulty: 'Medium',
      moduleId: 'ch1-timed-bosses', iterationTag: '26-Int Sliding Frequency Window Over String',
      description: 'Return an ascending integer array of all starting indices of p’s anagrams inside s.',
      examples: [
        { input: 's = "cbaebabacd", p = "abc"', output: '[0,6]' },
        { input: 's = "abab", p = "ab"', output: '[0,1,2]' },
        { input: 's = "aaa", p = "aa"', output: '[0,1]' },
      ],
      constraints: ['1 <= s.length, p.length <= 3 * 10^4'],
    },
    {
      id: 'ch1-08', order: 8, slug: 'mc-ch1-longest-word-del', title: 'Longest Word in Dictionary Through Deletion', difficulty: 'Medium',
      moduleId: 'ch1-timed-bosses', iterationTag: 'Subsequence Match + Length/Lexicographical Max',
      description: 'Return longest word in dictionary formable by deleting characters of s (break ties by smallest lexicographical string; return "" if none).',
      examples: [
        { input: 's = "abpcplea", dictionary = ["ale","apple","monkey","plea"]', output: '"apple"' },
        { input: 's = "abpcplea", dictionary = ["a","b","c"]', output: '"a"' },
        { input: 's = "bab", dictionary = ["ba","ab","a","b"]', output: '"ab"' },
      ],
      constraints: ['1 <= dictionary.length <= 1000'],
    },
    {
      id: 'ch1-09', order: 9, slug: 'mc-ch1-sparse-string-search', title: 'Sparse Sorted String Array Search', difficulty: 'Medium',
      moduleId: 'ch1-timed-bosses', iterationTag: 'Midpoint Empty-String Expansion Binary Search',
      description: 'Given a sorted string array interspersed with empty "" strings, find index of target string (or -1) by expanding mid outward past "".',
      examples: [
        { input: 'words = ["at","","","","ball","","","car","","","dad","",""], target = "ball"', output: '4' },
        { input: 'words = ["at","","","","ball","","","car","","","dad","",""], target = "ta"', output: '-1' },
        { input: 'words = ["a","","b","","c"], target = "c"', output: '4' },
      ],
      constraints: ['1 <= words.length <= 10^4'],
    },
    {
      id: 'ch1-10', order: 10, slug: 'mc-ch1-min-adj-swaps-pal', title: 'Minimum Adjacent Swaps to Make Palindrome', difficulty: 'Hard',
      moduleId: 'ch1-timed-bosses', iterationTag: 'Two-Pointer Greedy Char Shifting',
      description: 'Given a string s guaranteed rearrangeable into a palindrome, return the minimum number of adjacent character swaps needed to make it a palindrome.',
      examples: [
        { input: 's = "aabb"', output: '2' },
        { input: 's = "letelt"', output: '2' },
        { input: 's = "racecar"', output: '0' },
      ],
      constraints: ['1 <= s.length <= 2000'],
    },
  ],
};

export const CHALLENGE_2_STACK_QUEUE_COURSE: MicroCourse = {
  id: 'course-challenge-2',
  slug: 'challenge-2-stack-queue-fusion',
  title: 'Coding Challenge II: Linear + Stack + Queue Fusion',
  subtitle: '10 cross-topic boss problems merging Arrays, Searching, Strings, Monotonic Stacks & Deques/BFS.',
  kind: 'challenge',
  topicsCovered: ['Arrays', 'Searching', 'Strings', 'HashMap', 'Java Lists/Maps', 'Stack', 'Queue'],
  totalProblems: 10,
  modules: [
    {
      id: 'ch2-stack-array-fusion',
      order: 1,
      title: 'Monotonic Stack, Strings & Two-Pointer Hybrids',
      iterationFocus: 'Line visibility stacks, expanding k-center bounds, unsorted subrange bounds & nested string reversal',
      problemCount: 5,
    },
    {
      id: 'ch2-queue-search-bosses',
      order: 2,
      title: 'BFS Locks, Monotonic Deques & Prefix Challenges',
      iterationFocus: '4-dial string BFS, dual window arrays, robot max-deque budget & dual stack range differences',
      problemCount: 5,
    },
  ],
  problems: [
    {
      id: 'ch2-01', order: 1, slug: 'mc-ch2-visible-queue', title: 'Number of Visible People in a Queue', difficulty: 'Hard',
      moduleId: 'ch2-stack-array-fusion', iterationTag: 'Reverse Monotonic Stack Over Queue',
      description: 'Person i can see person j > i if everyone between is shorter than min(h[i], h[j]). Return how many people each person can see to their right.',
      examples: [
        { input: 'heights = [10,6,8,5,11,9]', output: '[3,1,2,1,1,0]' },
        { input: 'heights = [5,1,2,3,10]', output: '[4,1,1,1,0]' },
        { input: 'heights = [9]', output: '[0]' },
      ],
      constraints: ['1 <= heights.length <= 10^5'],
    },
    {
      id: 'ch2-02', order: 2, slug: 'mc-ch2-good-subarray-score', title: 'Maximum Score of Good Subarray Spanning K', difficulty: 'Hard',
      moduleId: 'ch2-stack-array-fusion', iterationTag: 'Anchor-K Greedy Two-Pointer Histogram',
      description: 'Score of subarray [i..j] (i <= k <= j) is min(nums[i..j]) * (j - i + 1). Return the maximum good subarray score.',
      examples: [
        { input: 'nums = [1,4,3,7,4,5], k = 3', output: '15' },
        { input: 'nums = [5,5,4,5,4,1,1,1], k = 0', output: '20' },
        { input: 'nums = [10], k = 0', output: '10' },
      ],
      constraints: ['1 <= nums.length <= 10^5'],
    },
    {
      id: 'ch2-03', order: 3, slug: 'mc-ch2-unsorted-subarray', title: 'Shortest Unsorted Continuous Subarray', difficulty: 'Medium',
      moduleId: 'ch2-stack-array-fusion', iterationTag: 'Left/Right Monotonic Violation Scan',
      description: 'Return minimum subarray length such that sorting only that subarray makes the entire array ascending.',
      examples: [
        { input: 'nums = [2,6,4,8,10,9,15]', output: '5' },
        { input: 'nums = [1,2,3,4]', output: '0' },
        { input: 'nums = [1]', output: '0' },
      ],
      constraints: ['1 <= nums.length <= 10^4'],
    },
    {
      id: 'ch2-04', order: 4, slug: 'mc-ch2-reverse-parens-sub', title: 'Reverse Substrings Between Each Pair of Parentheses', difficulty: 'Medium',
      moduleId: 'ch2-stack-array-fusion', iterationTag: 'Stack Bracket Jump / Nested Reversal',
      description: 'Reverse strings inside each matched parentheses pair from innermost outward and return final string without brackets.',
      examples: [
        { input: 's = "(abcd)"', output: '"dcba"' },
        { input: 's = "(u(love)i)"', output: '"iloveu"' },
        { input: 's = "(ed(et(oc))el)"', output: '"leetcode"' },
      ],
      constraints: ['0 <= s.length <= 2000'],
    },
    {
      id: 'ch2-05', order: 5, slug: 'mc-ch2-open-lock-bfs', title: 'Open Combination Lock (String BFS)', difficulty: 'Medium',
      moduleId: 'ch2-queue-search-bosses', iterationTag: '4-Wheel Digit State Queue BFS',
      description: 'Starting at "0000" avoiding deadends, return minimum single-digit cyclic wheel turns to reach target, or -1 if locked.',
      examples: [
        { input: 'deadends = ["0201","0101","0102","1212","2002"], target = "0202"', output: '6' },
        { input: 'deadends = ["8888"], target = "0009"', output: '1' },
        { input: 'deadends = ["8887","8889","8878","8898","8788","8988","7888","9888"], target = "8888"', output: '-1' },
      ],
      constraints: ['deadends[i].length == 4'],
    },
    {
      id: 'ch2-06', order: 6, slug: 'mc-ch2-two-non-overlap-max', title: 'Maximum Sum of Two Non-Overlapping Subarrays', difficulty: 'Medium',
      moduleId: 'ch2-queue-search-bosses', iterationTag: 'Prefix-Best Window + Dual Order Pass',
      description: 'Return maximum sum of elements in two non-overlapping contiguous subarrays of lengths firstLen and secondLen.',
      examples: [
        { input: 'nums = [0,6,5,2,2,5,1,9,4], firstLen = 1, secondLen = 2', output: '20' },
        { input: 'nums = [3,8,1,3,2,1,8,9,0], firstLen = 3, secondLen = 2', output: '29' },
        { input: 'nums = [2,1,5,6,0,9,5,0,3,8], firstLen = 4, secondLen = 3', output: '31' },
      ],
      constraints: ['firstLen + secondLen <= nums.length <= 1000'],
    },
    {
      id: 'ch2-07', order: 7, slug: 'mc-ch2-max-robots-budget', title: 'Maximum Consecutive Robots Within Budget', difficulty: 'Hard',
      moduleId: 'ch2-queue-search-bosses', iterationTag: 'Monotonic Max Deque + Window Sum Sliding Window',
      description: 'Running k consecutive robots [i..j] costs max(chargeTimes[i..j]) + k * sum(runningCosts[i..j]). Return max k with cost <= budget.',
      examples: [
        { input: 'chargeTimes = [3,6,1,3,4], runningCosts = [2,1,3,4,5], budget = 25', output: '3' },
        { input: 'chargeTimes = [11,12,19], runningCosts = [10,8,7], budget = 19', output: '0' },
        { input: 'chargeTimes = [1,2,3], runningCosts = [1,1,1], budget = 12', output: '3' },
      ],
      constraints: ['1 <= n <= 5 * 10^4'],
    },
    {
      id: 'ch2-08', order: 8, slug: 'mc-ch2-min-ops-reduce-x', title: 'Minimum Ends Removal Operations to Reduce X to Zero', difficulty: 'Medium',
      moduleId: 'ch2-queue-search-bosses', iterationTag: 'Complementary Target Sliding Window (total - x)',
      description: 'Remove elements only from left or right end subtracting from x. Return minimum operations to hit x == 0, or -1.',
      examples: [
        { input: 'nums = [1,1,4,2,3], x = 5', output: '2' },
        { input: 'nums = [5,6,7,8,9], x = 4', output: '-1' },
        { input: 'nums = [3,2,20,1,1,3], x = 10', output: '5' },
      ],
      constraints: ['1 <= nums.length <= 10^5'],
    },
    {
      id: 'ch2-09', order: 9, slug: 'mc-ch2-max-chunks-sorted', title: 'Max Chunks To Make Permutation Sorted', difficulty: 'Medium',
      moduleId: 'ch2-stack-array-fusion', iterationTag: 'Prefix Max == Index Partition Cut',
      description: 'Given permutation arr of [0..n-1], split into max chunks such that sorting each chunk individually sorts the whole array.',
      examples: [
        { input: 'arr = [4,3,2,1,0]', output: '1' },
        { input: 'arr = [1,0,2,3,4]', output: '4' },
        { input: 'arr = [0,1,2,3]', output: '4' },
      ],
      constraints: ['1 <= arr.length <= 10^4'],
    },
    {
      id: 'ch2-10', order: 10, slug: 'mc-ch2-subarray-ranges-sum', title: 'Sum of Subarray Ranges (Max - Min)', difficulty: 'Medium',
      moduleId: 'ch2-queue-search-bosses', iterationTag: 'Dual Max/Min Monotonic Stack Contributions',
      description: 'Return the sum of (largest - smallest) across every contiguous subarray of nums.',
      examples: [
        { input: 'nums = [1,2,3]', output: '4' },
        { input: 'nums = [1,3,3]', output: '4' },
        { input: 'nums = [4,-2,-3,4,1]', output: '59' },
      ],
      constraints: ['1 <= nums.length <= 1000'],
    },
  ],
};

export const CHALLENGE_3_LINEAR_GAUNTLET_COURSE: MicroCourse = {
  id: 'course-challenge-3',
  slug: 'challenge-3-linear-gauntlet',
  title: 'Coding Challenge III: Linear DSA Gauntlet (Arrays -> Lists)',
  subtitle: '10 cumulative problems bridging Linked Lists with Arrays, Binary Search, Strings, Stacks & Queues (including LRU Cache!).',
  kind: 'challenge',
  topicsCovered: ['Arrays', 'Searching', 'Strings', 'HashMap', 'Stack', 'Queue', 'Linked List'],
  totalProblems: 10,
  modules: [
    {
      id: 'ch3-list-hybrids',
      order: 1,
      title: 'Linked List + Stack, Array & Search Hybrids',
      iterationFocus: 'Even-group reversal, binary-search array-list match, "abc" stack reduction & forward plus-one carry',
      problemCount: 5,
    },
    {
      id: 'ch3-gauntlet-bosses',
      order: 2,
      title: 'Gauntlet Bosses & LRU Cache Engine',
      iterationFocus: 'Next permutation, multi-round monotonic steps, prefix-sum counting & full O(1) LRU Cache ops',
      problemCount: 5,
    },
  ],
  problems: [
    {
      id: 'ch3-01', order: 1, slug: 'mc-ch3-reverse-even-groups', title: 'Reverse Nodes in Even-Length Natural Groups', difficulty: 'Medium',
      moduleId: 'ch3-list-hybrids', iterationTag: 'Increasing Group Length (1,2,3...) + Conditional Flip',
      description: 'Assign nodes into sequential groups of max lengths 1, 2, 3... Reverse ONLY groups whose actual node count is even.',
      examples: [
        { input: 'head = [5,2,6,3,9,1,7,3,8,4]', output: '[5,6,2,3,9,1,4,8,3,7]' },
        { input: 'head = [1,1,0,6]', output: '[1,0,1,6]' },
        { input: 'head = [1,1,0,6,5]', output: '[1,0,1,5,6]' },
      ],
      constraints: ['1 <= nodes <= 10^5'],
    },
    {
      id: 'ch3-02', order: 2, slug: 'mc-ch3-array-list-intersect', title: 'Sorted Unique Common Elements of Array & Linked List', difficulty: 'Easy',
      moduleId: 'ch3-list-hybrids', iterationTag: 'Array Sort + Binary Search While Scanning List',
      description: 'Given integer array nums and linked list head, return an ascending sorted array of unique integers appearing in BOTH structures.',
      examples: [
        { input: 'nums = [9,4,1,4], head = [4,9,5,1]', output: '[1,4,9]' },
        { input: 'nums = [1,2,3], head = [4,5,6]', output: '[]' },
        { input: 'nums = [2,2,2], head = [2,2]', output: '[2]' },
      ],
      constraints: ['0 <= nums.length, nodes <= 10^4'],
    },
    {
      id: 'ch3-03', order: 3, slug: 'mc-ch3-next-permutation', title: 'Next Lexicographical Array Permutation', difficulty: 'Medium',
      moduleId: 'ch3-gauntlet-bosses', iterationTag: 'Reverse Pivot Dip + Ceiling Binary Swap + Reverse Tail',
      description: 'Rearrange nums into the lexicographically next greater permutation in-place (wrapping to smallest ascending order if largest).',
      examples: [
        { input: 'nums = [1,2,3]', output: '[1,3,2]' },
        { input: 'nums = [3,2,1]', output: '[1,2,3]' },
        { input: 'nums = [1,1,5]', output: '[1,5,1]' },
      ],
      constraints: ['1 <= nums.length <= 100'],
    },
    {
      id: 'ch3-04', order: 4, slug: 'mc-ch3-valid-abc-subst', title: 'Check Word Valid After "abc" Insertions', difficulty: 'Medium',
      moduleId: 'ch3-list-hybrids', iterationTag: '3-Char Stack Collapse ("a"+"b"+"c")',
      description: 'Return true if string s can be built starting from "" by repeatedly inserting "abc" at any position.',
      examples: [
        { input: 's = "aabcbc"', output: 'true' },
        { input: 's = "abcabcababcc"', output: 'true' },
        { input: 's = "abccba"', output: 'false' },
      ],
      constraints: ['1 <= s.length <= 2 * 10^4'],
    },
    {
      id: 'ch3-05', order: 5, slug: 'mc-ch3-steps-non-decreasing', title: 'Steps to Make Array Non-Decreasing', difficulty: 'Medium',
      moduleId: 'ch3-gauntlet-bosses', iterationTag: 'Monotonic Stack Survival Rounds DP',
      description: 'In each step, simultaneously remove all elements nums[i] where nums[i - 1] > nums[i]. Return steps until array becomes non-decreasing.',
      examples: [
        { input: 'nums = [5,3,4,4,7,3,6,11,8,5,11]', output: '3' },
        { input: 'nums = [4,5,7,7,13]', output: '0' },
        { input: 'nums = [10,1,2,3,4,5,6,1,2,3]', output: '6' },
      ],
      constraints: ['1 <= nums.length <= 10^5'],
    },
    {
      id: 'ch3-06', order: 6, slug: 'mc-ch3-next-greater-i', title: 'Next Greater Element I (Array + Stack Map)', difficulty: 'Easy',
      moduleId: 'ch3-list-hybrids', iterationTag: 'Decreasing Stack Precompute + Subset Query',
      description: 'nums1 is a subset of distinct nums2. For each element in nums1, return the next strictly greater element in nums2 (or -1).',
      examples: [
        { input: 'nums1 = [4,1,2], nums2 = [1,3,4,2]', output: '[-1,3,-1]' },
        { input: 'nums1 = [2,4], nums2 = [1,2,3,4]', output: '[3,-1]' },
        { input: 'nums1 = [1,3], nums2 = [4,3,2,1]', output: '[-1,-1]' },
      ],
      constraints: ['1 <= nums1.length <= nums2.length <= 1000'],
    },
    {
      id: 'ch3-07', order: 7, slug: 'mc-ch3-add-one-list', title: 'Plus One to Linked List Integer', difficulty: 'Medium',
      moduleId: 'ch3-list-hybrids', iterationTag: 'Rightmost Non-9 Anchor + Zero-Cascade',
      description: 'A non-negative integer is stored most-significant-first in head. Add 1 and return the updated linked list.',
      examples: [
        { input: 'head = [1,2,3]', output: '[1,2,4]' },
        { input: 'head = [9,9,9]', output: '[1,0,0,0]' },
        { input: 'head = [0]', output: '[1]' },
      ],
      constraints: ['1 <= nodes <= 100'],
    },
    {
      id: 'ch3-08', order: 8, slug: 'mc-ch3-max-distinct-k-window', title: 'Maximum Sum of Distinct Subarrays With Length K', difficulty: 'Medium',
      moduleId: 'ch3-gauntlet-bosses', iterationTag: 'Fixed-K Window + Duplicate Frequency Guard',
      description: 'Return max subarray sum among length-k contiguous subarrays whose elements are all distinct, or 0 if none exists.',
      examples: [
        { input: 'nums = [1,5,4,2,9,9,9], k = 3', output: '15' },
        { input: 'nums = [4,4,4], k = 3', output: '0' },
        { input: 'nums = [9,9,9,1,2,3], k = 3', output: '12' },
      ],
      constraints: ['1 <= k <= nums.length <= 10^5'],
    },
    {
      id: 'ch3-09', order: 9, slug: 'mc-ch3-subarray-sum-equals-k', title: 'Subarray Sum Equals K (Negative Values Allowed)', difficulty: 'Medium',
      moduleId: 'ch3-gauntlet-bosses', iterationTag: 'Prefix Sum Hash Frequency Count',
      description: 'Return total number of non-empty contiguous subarrays in nums whose sum equals k.',
      examples: [
        { input: 'nums = [1,1,1], k = 2', output: '2' },
        { input: 'nums = [1,2,3], k = 3', output: '2' },
        { input: 'nums = [1,-1,0], k = 0', output: '3' },
      ],
      constraints: ['1 <= nums.length <= 2 * 10^4'],
    },
    {
      id: 'ch3-10', order: 10, slug: 'mc-ch3-lru-cache-sim', title: 'LRU Cache Operations Simulator (Doubly Linked List)', difficulty: 'Hard',
      moduleId: 'ch3-gauntlet-bosses', iterationTag: 'Doubly Linked List Nodes + O(1) Key Map',
      description: 'Simulate LRU Cache of size capacity processing ops: [1, key, val] = put(key, val); [2, key] = get(key) (returns value or -1, appended to result array).',
      examples: [
        { input: 'capacity = 2, ops = [[1,1,1],[1,2,2],[2,1],[1,3,3],[2,2],[1,4,4],[2,1],[2,3],[2,4]]', output: '[1,-1,-1,3,4]' },
        { input: 'capacity = 1, ops = [[1,2,1],[2,2],[1,3,2],[2,2],[2,3]]', output: '[1,-1,2]' },
        { input: 'capacity = 2, ops = [[2,5],[1,5,10],[2,5]]', output: '[-1,10]' },
      ],
      constraints: ['1 <= capacity <= 3000'],
    },
  ],
};

export const CHALLENGE_4_FINAL_BOSS_COURSE: MicroCourse = {
  id: 'course-challenge-4',
  slug: 'challenge-4-final-boss',
  title: 'Final Challenge IV: Complete DSA Synthesis (Arrays -> Graphs)',
  subtitle: '10 capstone problems fusing Arrays, Searching, Strings, Stacks, Queues, Linked Lists, Trees & Graphs.',
  kind: 'challenge',
  topicsCovered: ['Arrays', 'Searching', 'Strings', 'HashMap', 'Stack', 'Queue', 'Linked List', 'Trees', 'Heap & Trie', 'Graphs'],
  totalProblems: 10,
  modules: [
    {
      id: 'ch4-tree-string-graph',
      order: 1,
      title: 'Word Graphs, List-to-BST & Stack-Tree Synthesis',
      iterationFocus: 'String transformation BFS, fast/slow list -> BST, preorder BST stack check & tree rerooting',
      problemCount: 5,
    },
    {
      id: 'ch4-grand-synthesis',
      order: 2,
      title: 'Grand Synthesis Bosses (Arrays to Graphs)',
      iterationFocus: 'Dual-ocean matrix BFS, 3D state shortest path, BST recovery & sorted-query DSU grid expansion',
      problemCount: 5,
    },
  ],
  problems: [
    {
      id: 'ch4-01', order: 1, slug: 'mc-ch4-word-ladder', title: 'Word Ladder Shortest Transformation', difficulty: 'Hard',
      moduleId: 'ch4-tree-string-graph', iterationTag: 'String 1-Char Wildcard Graph Queue BFS',
      description: 'Transform beginWord to endWord changing one character at a time using words from wordList. Return word count in shortest sequence, or 0.',
      examples: [
        { input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]', output: '5' },
        { input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log"]', output: '0' },
        { input: 'beginWord = "a", endWord = "c", wordList = ["a","b","c"]', output: '2' },
      ],
      constraints: ['1 <= beginWord.length <= 10'],
    },
    {
      id: 'ch4-02', order: 2, slug: 'mc-ch4-min-genetic-mutation', title: 'Minimum Genetic Mutation Steps', difficulty: 'Medium',
      moduleId: 'ch4-tree-string-graph', iterationTag: '8-Char DNA State BFS Graph',
      description: 'Return fewest single-base (A,C,G,T) mutations turning startGene into endGene where every intermediate exists in bank, or -1.',
      examples: [
        { input: 'startGene = "AACCGGTT", endGene = "AACCGGTA", bank = ["AACCGGTA"]', output: '1' },
        { input: 'startGene = "AACCGGTT", endGene = "AAACGGTA", bank = ["AACCGGTA","AACCGCTA","AAACGGTA"]', output: '2' },
        { input: 'startGene = "AAAAACCC", endGene = "AACCCCCC", bank = ["AAAACCCC","AAACCCCC","AACCCCCC"]', output: '3' },
      ],
      constraints: ['startGene.length == 8'],
    },
    {
      id: 'ch4-03', order: 3, slug: 'mc-ch4-sorted-list-to-bst', title: 'Convert Sorted Linked List to Height-Balanced BST', difficulty: 'Medium',
      moduleId: 'ch4-tree-string-graph', iterationTag: 'Slow/Fast Tortoise Upper-Mid Split -> BST',
      description: 'Build a height-balanced BST from sorted linked list head picking the slow/fast upper-middle node (floor(n / 2) 0-indexed) as each subtree root.',
      examples: [
        { input: 'head = [-10,-3,0,5,9]', output: '[0,-3,9,-10,null,5]' },
        { input: 'head = []', output: '[]' },
        { input: 'head = [1,3]', output: '[3,1]' },
      ],
      constraints: ['0 <= nodes <= 2 * 10^4'],
    },
    {
      id: 'ch4-04', order: 4, slug: 'mc-ch4-sum-distances-tree', title: 'Sum of Distances in Undirected Tree (Rerooting DP)', difficulty: 'Hard',
      moduleId: 'ch4-tree-string-graph', iterationTag: 'Subtree Count Postorder + Reroot Preorder DP',
      description: 'Given undirected tree of n vertices (0..n-1), return array ans where ans[i] equals total edges sum from vertex i to all other vertices.',
      examples: [
        { input: 'n = 6, edges = [[0,1],[0,2],[2,3],[2,4],[2,5]]', output: '[8,12,6,10,10,10]' },
        { input: 'n = 1, edges = []', output: '[0]' },
        { input: 'n = 2, edges = [[1,0]]', output: '[1,1]' },
      ],
      constraints: ['1 <= n <= 3 * 10^4'],
    },
    {
      id: 'ch4-05', order: 5, slug: 'mc-ch4-verify-preorder-bst', title: 'Verify Preorder Sequence in BST (Monotonic Stack)', difficulty: 'Medium',
      moduleId: 'ch4-tree-string-graph', iterationTag: 'Monotonic Stack Lower-Bound Check on Array',
      description: 'Return true if distinct integer array preorder is a valid preorder traversal of some Binary Search Tree.',
      examples: [
        { input: 'preorder = [5,2,1,3,6]', output: 'true' },
        { input: 'preorder = [5,2,6,1,3]', output: 'false' },
        { input: 'preorder = [1]', output: 'true' },
      ],
      constraints: ['1 <= preorder.length <= 10^4'],
    },
    {
      id: 'ch4-06', order: 6, slug: 'mc-ch4-pacific-atlantic', title: 'Pacific Atlantic Water Flow Matrix', difficulty: 'Medium',
      moduleId: 'ch4-grand-synthesis', iterationTag: 'Reverse Border-Flood Dual Ocean Intersection',
      description: 'Water flows 4-directionally onto equal or lower height cells. Return all [r, c] cells able to flow to both Pacific (top/left) and Atlantic (bottom/right).',
      examples: [
        { input: 'heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]', output: '[[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]' },
        { input: 'heights = [[1]]', output: '[[0,0]]' },
        { input: 'heights = [[1,2],[2,1]]', output: '[[0,1],[1,0]]' },
      ],
      constraints: ['1 <= rows, cols <= 200'],
    },
    {
      id: 'ch4-07', order: 7, slug: 'mc-ch4-shortest-path-k-obs', title: 'Shortest Path in Grid With K Obstacle Eliminations', difficulty: 'Hard',
      moduleId: 'ch4-grand-synthesis', iterationTag: '3D State (r, c, remK) Shortest Path Queue BFS',
      description: 'Return fewest 4-direction steps from (0,0) to (m-1,n-1) eliminating at most k obstacle cells (1s), or -1 if impossible.',
      examples: [
        { input: 'grid = [[0,0,0],[1,1,0],[0,0,0],[0,1,1],[0,0,0]], k = 1', output: '6' },
        { input: 'grid = [[0,1,1],[1,1,1],[1,0,0]], k = 1', output: '-1' },
        { input: 'grid = [[0,1,0],[0,1,0],[0,1,0]], k = 0', output: '-1' },
      ],
      constraints: ['1 <= m, n <= 40'],
    },
    {
      id: 'ch4-08', order: 8, slug: 'mc-ch4-recover-bst', title: 'Recover Binary Search Tree (2 Swapped Nodes)', difficulty: 'Medium',
      moduleId: 'ch4-grand-synthesis', iterationTag: 'Inorder Traversal Inversion Detection + Swap',
      description: 'Exactly two nodes in BST root were swapped by mistake. Restore the valid BST structure by swapping their values back and return root.',
      examples: [
        { input: 'root = [1,3,null,null,2]', output: '[3,1,null,null,2]' },
        { input: 'root = [3,1,4,null,null,2]', output: '[2,1,4,null,null,3]' },
        { input: 'root = [2,3,1]', output: '[2,1,3]' },
      ],
      constraints: ['2 <= nodes <= 1000'],
    },
    {
      id: 'ch4-09', order: 9, slug: 'mc-ch4-max-points-queries', title: 'Maximum Number of Points From Grid Queries', difficulty: 'Hard',
      moduleId: 'ch4-grand-synthesis', iterationTag: 'Sorted Queries + Expanding Min-Heap Frontier',
      description: 'For each query q, start at (0,0) and visit 4-adjacent cells strictly less than q. Return count of reachable distinct cells per query.',
      examples: [
        { input: 'grid = [[1,2,3],[2,5,7],[3,5,1]], queries = [5,6,2]', output: '[5,8,1]' },
        { input: 'grid = [[5,2,1],[1,1,2]], queries = [3]', output: '[0]' },
        { input: 'grid = [[1,4],[2,3]], queries = [2,5]', output: '[1,4]' },
      ],
      constraints: ['1 <= m * n <= 10^5'],
    },
    {
      id: 'ch4-10', order: 10, slug: 'mc-ch4-alien-order-check', title: 'Verifying an Alien Dictionary Order', difficulty: 'Easy',
      moduleId: 'ch4-grand-synthesis', iterationTag: 'Rank Lookup Array + Adjacent String Pair Compare',
      description: 'Given strings words and custom 26-letter alphabet order, return true if words are sorted lexicographically under that alien alphabet.',
      examples: [
        { input: 'words = ["hello","leetcode"], order = "hlabcdefgijkmnopqrstuvwxyz"', output: 'true' },
        { input: 'words = ["word","world","row"], order = "worldabcefghijkmnpqstuvxyz"', output: 'false' },
        { input: 'words = ["apple","app"], order = "abcdefghijklmnopqrstuvwxyz"', output: 'false' },
      ],
      constraints: ['1 <= words.length <= 100', 'order.length == 26'],
    },
  ],
};

export const CHALLENGES_COURSES: MicroCourse[] = [
  CHALLENGE_1_LINEAR_COURSE,
  CHALLENGE_2_STACK_QUEUE_COURSE,
  CHALLENGE_3_LINEAR_GAUNTLET_COURSE,
  CHALLENGE_4_FINAL_BOSS_COURSE,
];
