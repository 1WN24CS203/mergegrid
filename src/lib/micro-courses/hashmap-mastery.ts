import { CourseModule, CourseProblem, MicroCourse } from './types';

export const HASHMAP_MODULES: CourseModule[] = [
  {
    id: 'hm-lookup',
    order: 1,
    title: 'Direct Hashing & Frequency Lookup',
    iterationFocus: 'Single-pass HashSet membership, complement index maps & character frequency tables',
    problemCount: 10,
  },
  {
    id: 'hm-prefix-sum',
    order: 2,
    title: 'Prefix Sum + HashMap Pattern',
    iterationFocus: 'Track running sums, remainders, and vowel-parity bitmasks in O(n) via first/count maps',
    problemCount: 10,
  },
  {
    id: 'hm-bijection-bucket',
    order: 3,
    title: 'Grouping, Bijection & Bucket Hashing',
    iterationFocus: 'Canonical key normalization, dual-map bijections, wall-edge counts & bucket sort',
    problemCount: 10,
  },
  {
    id: 'hm-stateful',
    order: 4,
    title: 'Consecutive Chains, Pair Maps & Multisets',
    iterationFocus: 'Four-sum split hashing, modular pair counting, greedy multiset straights & sequence starts',
    problemCount: 10,
  },
];

export const HASHMAP_PROBLEMS: CourseProblem[] = [
  // TRACK 1: Direct Hashing & Frequency Lookup (1 - 10)
  {
    id: 'hm-1', order: 1, slug: 'mc-hm-two-sum-indices', title: 'Two Sum via Complement HashMap', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'Single-Pass value -> index HashMap',
    description: 'Given integer array nums and target, return indices [i, j] (i < j) of the unique pair adding to target in O(n).',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
      { input: 'nums = [3,3], target = 6', output: '[0,1]' },
    ],
    constraints: ['2 <= nums.length <= 10^4', 'Exactly one valid solution exists'],
  },
  {
    id: 'hm-2', order: 2, slug: 'mc-hm-contains-nearby-dup', title: 'Contains Duplicate Within Distance K', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'Last-Seen Index HashMap Check',
    description: 'Return true if there exist distinct indices i and j such that nums[i] == nums[j] and abs(i - j) <= k.',
    examples: [
      { input: 'nums = [1,2,3,1], k = 3', output: 'true' },
      { input: 'nums = [1,0,1,1], k = 1', output: 'true' },
      { input: 'nums = [1,2,3,1,2,3], k = 2', output: 'false' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '0 <= k <= 10^5'],
  },
  {
    id: 'hm-3', order: 3, slug: 'mc-hm-majority-element', title: 'Majority Element (> n/2 Frequency)', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'Frequency Map Threshold Query',
    description: 'Return the element appearing strictly more than floor(n / 2) times.',
    examples: [
      { input: 'nums = [3,2,3]', output: '3' },
      { input: 'nums = [2,2,1,1,1,2,2]', output: '2' },
      { input: 'nums = [5]', output: '5' },
    ],
    constraints: ['1 <= nums.length <= 5 * 10^4', 'Majority element always exists'],
  },
  {
    id: 'hm-4', order: 4, slug: 'mc-hm-intersection-unique', title: 'Unique Intersection of Two Arrays', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'HashSet Intersection Filter',
    description: 'Return an array of unique integers present in both nums1 and nums2 (in any order).',
    examples: [
      { input: 'nums1 = [1,2,2,1], nums2 = [2,2]', output: '[2]' },
      { input: 'nums1 = [4,9,5], nums2 = [9,4,9,8,4]', output: '[4,9]' },
      { input: 'nums1 = [1,3], nums2 = [2,4]', output: '[]' },
    ],
    constraints: ['0 <= nums1.length, nums2.length <= 1000'],
  },
  {
    id: 'hm-5', order: 5, slug: 'mc-hm-intersection-freq', title: 'Intersection of Two Arrays With Multiplicity', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'Decrementing Frequency Map',
    description: 'Return common elements between nums1 and nums2, appearing as many times as minimum frequency in both (any order).',
    examples: [
      { input: 'nums1 = [1,2,2,1], nums2 = [2,2]', output: '[2,2]' },
      { input: 'nums1 = [4,9,5], nums2 = [9,4,9,8,4]', output: '[4,9]' },
      { input: 'nums1 = [1,1,2], nums2 = [1,2,2]', output: '[1,2]' },
    ],
    constraints: ['1 <= nums1.length, nums2.length <= 1000'],
  },
  {
    id: 'hm-6', order: 6, slug: 'mc-hm-unique-occurrences', title: 'Unique Number of Occurrences', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'Value-to-Count Map + Count HashSet',
    description: 'Return true if the frequency of every distinct value in arr is unique.',
    examples: [
      { input: 'arr = [1,2,2,1,1,3]', output: 'true' },
      { input: 'arr = [1,2]', output: 'false' },
      { input: 'arr = [-3,0,1,-3,1,1,1,-3,10,0]', output: 'true' },
    ],
    constraints: ['1 <= arr.length <= 1000'],
  },
  {
    id: 'hm-7', order: 7, slug: 'mc-hm-happy-number-cycle', title: 'Happy Number Cycle Detection', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'Visited State HashSet Cycle Guard',
    description: 'Repeatedly replace n with the sum of squares of its digits until it equals 1 (return true) or enters an endless cycle (return false).',
    examples: [
      { input: 'n = 19', output: 'true' },
      { input: 'n = 2', output: 'false' },
      { input: 'n = 1', output: 'true' },
    ],
    constraints: ['1 <= n <= 2^31 - 1'],
  },
  {
    id: 'hm-8', order: 8, slug: 'mc-hm-ransom-note-freq', title: 'Ransom Note Letter Budget', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'Character Inventory HashMap',
    description: 'Return true if ransomNote can be constructed using each character of magazine at most once.',
    examples: [
      { input: 'ransomNote = "a", magazine = "b"', output: 'false' },
      { input: 'ransomNote = "aa", magazine = "ab"', output: 'false' },
      { input: 'ransomNote = "aa", magazine = "aab"', output: 'true' },
    ],
    constraints: ['1 <= ransomNote.length, magazine.length <= 10^5'],
  },
  {
    id: 'hm-9', order: 9, slug: 'mc-hm-disappeared-nums', title: 'Find All Numbers Disappeared (1..n)', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'HashSet Complement Scan 1..n',
    description: 'Given nums of length n with values in [1, n], return all integers in [1, n] absent from nums in ascending order.',
    examples: [
      { input: 'nums = [4,3,2,7,8,2,3,1]', output: '[5,6]' },
      { input: 'nums = [1,1]', output: '[2]' },
      { input: 'nums = [1,2,3]', output: '[]' },
    ],
    constraints: ['1 <= n <= 10^5'],
  },
  {
    id: 'hm-10', order: 10, slug: 'mc-hm-jewels-in-stones', title: 'Jewels and Stones Set Count', difficulty: 'Easy',
    moduleId: 'hm-lookup', iterationTag: 'O(1) Char Set Containment Count',
    description: 'Count how many characters in stones also belong to the distinct jewel characters in jewels.',
    examples: [
      { input: 'jewels = "aA", stones = "aAAbbbb"', output: '3' },
      { input: 'jewels = "z", stones = "ZZ"', output: '0' },
      { input: 'jewels = "bcd", stones = "cba"', output: '2' },
    ],
    constraints: ['1 <= jewels.length, stones.length <= 50'],
  },

  // TRACK 2: Prefix Sum + HashMap Pattern (11 - 20)
  {
    id: 'hm-11', order: 11, slug: 'mc-hm-longest-subarray-k', title: 'Longest Subarray With Sum K (With Negatives)', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: 'Earliest-Index Prefix Sum HashMap',
    description: 'Return maximum length of a contiguous subarray summing to k when nums may contain negative, zero, and positive values.',
    examples: [
      { input: 'nums = [1,-1,5,-2,3], k = 3', output: '4' },
      { input: 'nums = [-2,-1,2,1], k = 1', output: '2' },
      { input: 'nums = [1,2,3], k = 10', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
  },
  {
    id: 'hm-12', order: 12, slug: 'mc-hm-contiguous-binary', title: 'Contiguous Array (Equal 0s and 1s)', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: 'Treat 0 as -1 + Earliest Prefix Map',
    description: 'Return maximum length of a contiguous subarray with an equal number of 0s and 1s.',
    examples: [
      { input: 'nums = [0,1]', output: '2' },
      { input: 'nums = [0,1,0]', output: '2' },
      { input: 'nums = [0,0,1,0,0,0,1,1]', output: '6' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums[i] is 0 or 1'],
  },
  {
    id: 'hm-13', order: 13, slug: 'mc-hm-continuous-mod-k', title: 'Continuous Subarray Sum Multiple of K', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: 'Earliest Remainder Map (Gap >= 2)',
    description: 'Return true if nums has a subarray of length at least 2 whose sum is a multiple of k.',
    examples: [
      { input: 'nums = [23,2,4,6,7], k = 6', output: 'true' },
      { input: 'nums = [23,2,6,4,7], k = 6', output: 'true' },
      { input: 'nums = [23,2,6,4,7], k = 13', output: 'false' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '1 <= k <= 2 * 10^5'],
  },
  {
    id: 'hm-14', order: 14, slug: 'mc-hm-subarrays-div-k', title: 'Subarray Sums Divisible by K', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: 'Normalized Positive Mod Frequency Map',
    description: 'Count non-empty contiguous subarrays whose element sum is divisible by k.',
    examples: [
      { input: 'nums = [4,5,0,-2,-3,1], k = 5', output: '7' },
      { input: 'nums = [5], k = 9', output: '0' },
      { input: 'nums = [-1,2,9], k = 2', output: '2' },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4', '2 <= k <= 10^4'],
  },
  {
    id: 'hm-15', order: 15, slug: 'mc-hm-binary-subarrays-sum', title: 'Binary Subarrays With Sum Goal', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: 'Prefix Sum Count Lookup on Binary Array',
    description: 'Return total count of non-empty subarrays in binary array nums whose sum equals goal.',
    examples: [
      { input: 'nums = [1,0,1,0,1], goal = 2', output: '4' },
      { input: 'nums = [0,0,0,0,0], goal = 0', output: '15' },
      { input: 'nums = [1,1,1], goal = 4', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4'],
  },
  {
    id: 'hm-16', order: 16, slug: 'mc-hm-nice-odd-subarrays', title: 'Count Nice Subarrays (K Odd Numbers)', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: 'Odd-Parity Prefix Sum HashMap',
    description: 'Return count of contiguous subarrays containing exactly k odd integers.',
    examples: [
      { input: 'nums = [1,1,2,1,1], k = 3', output: '2' },
      { input: 'nums = [2,4,6], k = 1', output: '0' },
      { input: 'nums = [2,2,2,1,2,2,1,2,2,2], k = 2', output: '16' },
    ],
    constraints: ['1 <= nums.length <= 5 * 10^4'],
  },
  {
    id: 'hm-17', order: 17, slug: 'mc-hm-max-well-performing', title: 'Longest Well-Performing Interval', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: 'Signed Score Prefix Lookup (score - 1)',
    description: 'Return max subarray length where days with hours > 8 strictly outnumber days with hours <= 8.',
    examples: [
      { input: 'hours = [9,9,6,0,6,6,9]', output: '3' },
      { input: 'hours = [6,6,6]', output: '0' },
      { input: 'hours = [9,9,9]', output: '3' },
    ],
    constraints: ['1 <= hours.length <= 10^4'],
  },
  {
    id: 'hm-18', order: 18, slug: 'mc-hm-make-sum-div-p', title: 'Shortest Subarray Removal for Divisibility by P', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: 'Modular Complement Last-Index HashMap',
    description: 'Return smallest subarray length (cannot remove entire array) to erase so remaining sum is divisible by p, or -1.',
    examples: [
      { input: 'nums = [3,1,4,2], p = 6', output: '1' },
      { input: 'nums = [6,3,5,2], p = 9', output: '2' },
      { input: 'nums = [1,2,3], p = 3', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '1 <= p <= 10^9'],
  },
  {
    id: 'hm-19', order: 19, slug: 'mc-hm-count-zero-sum-subs', title: 'Count Zero-Sum Subarrays', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: 'Prefix Sum Collisions Combinatoric Count',
    description: 'Count all non-empty contiguous subarrays whose sum equals 0.',
    examples: [
      { input: 'nums = [0,0,5,5,0,0]', output: '6' },
      { input: 'nums = [6,-1,-3,4,-2,2,4,6,-12,-7]', output: '4' },
      { input: 'nums = [1,2,3]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
  },
  {
    id: 'hm-20', order: 20, slug: 'mc-hm-vowel-even-counts', title: 'Longest Substring With Even Vowel Counts', difficulty: 'Medium',
    moduleId: 'hm-prefix-sum', iterationTag: '5-Bit Vowel Parity State HashMap',
    description: 'Return maximum length of a substring where each vowel (a, e, i, o, u) appears an even number of times.',
    examples: [
      { input: 's = "eleetminicoworoep"', output: '13' },
      { input: 's = "leetcodeisgreat"', output: '5' },
      { input: 's = "bcbcbc"', output: '6' },
    ],
    constraints: ['1 <= s.length <= 5 * 10^5', 'Lowercase English letters'],
  },

  // TRACK 3: Grouping, Bijection & Bucket Hashing (21 - 30)
  {
    id: 'hm-21', order: 21, slug: 'mc-hm-group-anagrams', title: 'Group Anagrams Into Sorted Buckets', difficulty: 'Medium',
    moduleId: 'hm-bijection-bucket', iterationTag: 'Sorted Key / Signature Bucket Map',
    description: 'Group strings that are anagrams together. Sort words within each group alphabetically; groups may be in any order.',
    examples: [
      { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["ate","eat","tea"],["bat"],["nat","tan"]]' },
      { input: 'strs = [""]', output: '[[""]]' },
      { input: 'strs = ["a"]', output: '[["a"]]' },
    ],
    constraints: ['1 <= strs.length <= 10^4'],
  },
  {
    id: 'hm-22', order: 22, slug: 'mc-hm-isomorphic-strings', title: 'Isomorphic Strings Bijection', difficulty: 'Easy',
    moduleId: 'hm-bijection-bucket', iterationTag: 'Dual Forward/Reverse Char Map',
    description: 'Return true if characters of s can be bijectively replaced to obtain t preserving order.',
    examples: [
      { input: 's = "egg", t = "add"', output: 'true' },
      { input: 's = "foo", t = "bar"', output: 'false' },
      { input: 's = "paper", t = "title"', output: 'true' },
    ],
    constraints: ['s.length == t.length', '1 <= s.length <= 5 * 10^4'],
  },
  {
    id: 'hm-23', order: 23, slug: 'mc-hm-word-pattern', title: 'Word Pattern Bijection Check', difficulty: 'Easy',
    moduleId: 'hm-bijection-bucket', iterationTag: 'Char-to-Word + Word-to-Char Bijection',
    description: 'Given pattern string and words array, return true if there is a bijection between pattern[i] and words[i].',
    examples: [
      { input: 'pattern = "abba", words = ["dog","cat","cat","dog"]', output: 'true' },
      { input: 'pattern = "abba", words = ["dog","cat","cat","fish"]', output: 'false' },
      { input: 'pattern = "aaaa", words = ["dog","cat","cat","dog"]', output: 'false' },
    ],
    constraints: ['1 <= pattern.length <= 300'],
  },
  {
    id: 'hm-24', order: 24, slug: 'mc-hm-top-k-frequent', title: 'Top K Frequent Elements (Bucket Hash)', difficulty: 'Medium',
    moduleId: 'hm-bijection-bucket', iterationTag: 'Frequency Map -> Inverse Bucket Scan',
    description: 'Return any ordering of the k most frequent integers in nums.',
    examples: [
      { input: 'nums = [1,1,1,2,2,3], k = 2', output: '[1,2]' },
      { input: 'nums = [1], k = 1', output: '[1]' },
      { input: 'nums = [4,4,4,2,2,9,9,9,9], k = 2', output: '[9,4]' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'Answer is guaranteed unique'],
  },
  {
    id: 'hm-25', order: 25, slug: 'mc-hm-sort-chars-freq', title: 'Sort Characters by Frequency (Tie-Break Alpha)', difficulty: 'Medium',
    moduleId: 'hm-bijection-bucket', iterationTag: 'Frequency Map + Deterministic Comparator',
    description: 'Sort characters of s by decreasing frequency; if two characters have equal frequency, place the alphabetically smaller one first.',
    examples: [
      { input: 's = "tree"', output: '"eert"' },
      { input: 's = "cccaaa"', output: '"aaaccc"' },
      { input: 's = "Aabb"', output: '"bbAa"' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
  },
  {
    id: 'hm-26', order: 26, slug: 'mc-hm-bulls-and-cows', title: 'Bulls and Cows Digit Hash Hint', difficulty: 'Medium',
    moduleId: 'hm-bijection-bucket', iterationTag: 'Exact Match + Residue Digit Map',
    description: 'Return "<bulls>A<cows>B" where bulls match value & position and cows match value at different positions.',
    examples: [
      { input: 'secret = "1807", guess = "7810"', output: '"1A3B"' },
      { input: 'secret = "1123", guess = "0111"', output: '"1A1B"' },
      { input: 'secret = "1234", guess = "5678"', output: '"0A0B"' },
    ],
    constraints: ['secret.length == guess.length'],
  },
  {
    id: 'hm-27', order: 27, slug: 'mc-hm-brick-wall', title: 'Brick Wall Minimum Cut Edge Hash', difficulty: 'Medium',
    moduleId: 'hm-bijection-bucket', iterationTag: 'Prefix Seam Position Frequency Map',
    description: 'Given brick widths per row, return minimum number of crossed bricks by drawing a vertical line avoiding outer wall boundaries.',
    examples: [
      { input: 'wall = [[1,2,2,1],[3,1,2],[1,3,2],[2,4],[3,1,2],[1,3,1,1]]', output: '2' },
      { input: 'wall = [[1],[1],[1]]', output: '3' },
      { input: 'wall = [[2,2],[1,3],[3,1]]', output: '2' },
    ],
    constraints: ['1 <= wall.length <= 10^4'],
  },
  {
    id: 'hm-28', order: 28, slug: 'mc-hm-group-shifted-strings', title: 'Count Shift-Equivalence String Groups', difficulty: 'Medium',
    moduleId: 'hm-bijection-bucket', iterationTag: 'Relative Modulo-26 Difference Signature',
    description: 'Two strings belong to the same group if one can be cyclically shifted k times forward in the alphabet to form the other. Count distinct groups.',
    examples: [
      { input: 'strings = ["abc","bcd","acef","xyz","az","ba","a","z"]', output: '4' },
      { input: 'strings = ["a","b","c"]', output: '1' },
      { input: 'strings = ["ab","yz","cd","xa"]', output: '2' },
    ],
    constraints: ['1 <= strings.length <= 500'],
  },
  {
    id: 'hm-29', order: 29, slug: 'mc-hm-find-duplicate-num', title: 'Find All Repeated Elements (Hash Frequency)', difficulty: 'Easy',
    moduleId: 'hm-bijection-bucket', iterationTag: 'Set/Map Duplicate Emission Pass',
    description: 'Return all distinct integers appearing at least twice in nums (in any order).',
    examples: [
      { input: 'nums = [4,3,2,7,8,2,3,1]', output: '[2,3]' },
      { input: 'nums = [1,1,2]', output: '[1]' },
      { input: 'nums = [1,2,3]', output: '[]' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
  },
  {
    id: 'hm-30', order: 30, slug: 'mc-hm-min-index-sum', title: 'Minimum Index Sum of Two String Lists', difficulty: 'Easy',
    moduleId: 'hm-bijection-bucket', iterationTag: 'String -> Index Map Intersection Min',
    description: 'Return the smallest sum (i + j) where list1[i] == list2[j], or -1 if no common string exists.',
    examples: [
      { input: 'list1 = ["Shogun","Tapioca","KFC"], list2 = ["Piatti","The Grill","Shogun"]', output: '2' },
      { input: 'list1 = ["a","b"], list2 = ["b","a"]', output: '1' },
      { input: 'list1 = ["x"], list2 = ["y"]', output: '-1' },
    ],
    constraints: ['1 <= list1.length, list2.length <= 1000', 'Strings in each list are unique'],
  },

  // TRACK 4: Consecutive Chains, Pair Maps & Multisets (31 - 40)
  {
    id: 'hm-31', order: 31, slug: 'mc-hm-longest-consecutive', title: 'Longest Consecutive Integer Sequence', difficulty: 'Medium',
    moduleId: 'hm-stateful', iterationTag: 'HashSet Streak-Start Expansion O(n)',
    description: 'Given unsorted nums, return length of longest consecutive elements sequence in O(n) average time.',
    examples: [
      { input: 'nums = [100,4,200,1,3,2]', output: '4' },
      { input: 'nums = [0,3,7,2,5,8,4,6,0,1]', output: '9' },
      { input: 'nums = []', output: '0' },
    ],
    constraints: ['0 <= nums.length <= 10^5'],
  },
  {
    id: 'hm-32', order: 32, slug: 'mc-hm-four-sum-ii', title: '4Sum II (Split Two-Pair Sum Map)', difficulty: 'Medium',
    moduleId: 'hm-stateful', iterationTag: '2-Array Sum HashMap + Negated Probe',
    description: 'Count tuples (i, j, k, l) such that nums1[i] + nums2[j] + nums3[k] + nums4[l] == 0.',
    examples: [
      { input: 'nums1 = [1,2], nums2 = [-2,-1], nums3 = [-1,2], nums4 = [0,2]', output: '2' },
      { input: 'nums1 = [0], nums2 = [0], nums3 = [0], nums4 = [0]', output: '1' },
      { input: 'nums1 = [1], nums2 = [1], nums3 = [1], nums4 = [1]', output: '0' },
    ],
    constraints: ['1 <= n <= 200'],
  },
  {
    id: 'hm-33', order: 33, slug: 'mc-hm-pairs-div-60', title: 'Pairs of Songs Divisible by 60', difficulty: 'Medium',
    moduleId: 'hm-stateful', iterationTag: 'Modulo-60 Residue Frequency Map',
    description: 'Count pairs i < j where (time[i] + time[j]) % 60 == 0.',
    examples: [
      { input: 'time = [30,20,150,100,40]', output: '3' },
      { input: 'time = [60,60,60]', output: '3' },
      { input: 'time = [15,20]', output: '0' },
    ],
    constraints: ['1 <= time.length <= 6 * 10^4'],
  },
  {
    id: 'hm-34', order: 34, slug: 'mc-hm-max-k-sum-pairs', title: 'Max Number of K-Sum Pairs', difficulty: 'Medium',
    moduleId: 'hm-stateful', iterationTag: 'Available Partner Consumption Map',
    description: 'In each step pick two elements summing to k and remove them. Return max number of operations.',
    examples: [
      { input: 'nums = [1,2,3,4], k = 5', output: '2' },
      { input: 'nums = [3,1,3,4,3], k = 6', output: '1' },
      { input: 'nums = [2,2,2,2], k = 4', output: '2' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
  },
  {
    id: 'hm-35', order: 35, slug: 'mc-hm-count-diff-k-pairs', title: 'Count Pairs With Absolute Difference K', difficulty: 'Easy',
    moduleId: 'hm-stateful', iterationTag: 'Stream Map Query (x - k) + (x + k)',
    description: 'Count ordered index pairs (i, j) with i < j and abs(nums[i] - nums[j]) == k.',
    examples: [
      { input: 'nums = [1,2,2,1], k = 1', output: '4' },
      { input: 'nums = [1,3], k = 3', output: '0' },
      { input: 'nums = [3,2,1,5,4], k = 2', output: '3' },
    ],
    constraints: ['1 <= nums.length <= 2000', '1 <= k <= 100'],
  },
  {
    id: 'hm-36', order: 36, slug: 'mc-hm-tuple-same-product', title: 'Tuple With Same Product (8x Pairs)', difficulty: 'Medium',
    moduleId: 'hm-stateful', iterationTag: 'Distinct Product Frequency Combinatorics',
    description: 'Given distinct positive integers nums, count tuples (a,b,c,d) of 4 distinct indices where a*b == c*d.',
    examples: [
      { input: 'nums = [2,3,4,6]', output: '8' },
      { input: 'nums = [1,2,4,5,10]', output: '16' },
      { input: 'nums = [2,3,5,7]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 500', 'All elements distinct'],
  },
  {
    id: 'hm-37', order: 37, slug: 'mc-hm-hand-of-straights', title: 'Hand of Straights (Consecutive Groups)', difficulty: 'Medium',
    moduleId: 'hm-stateful', iterationTag: 'Sorted Keys + Multiset Count Greedy Peel',
    description: 'Return true if cards in hand can be rearranged into groups of size groupSize each consisting of consecutive integers.',
    examples: [
      { input: 'hand = [1,2,3,6,2,3,4,7,8], groupSize = 3', output: 'true' },
      { input: 'hand = [1,2,3,4,5], groupSize = 4', output: 'false' },
      { input: 'hand = [1,2,3], groupSize = 1', output: 'true' },
    ],
    constraints: ['1 <= hand.length <= 10^4'],
  },
  {
    id: 'hm-38', order: 38, slug: 'mc-hm-lonely-numbers', title: 'Find All Lonely Numbers in Array', difficulty: 'Medium',
    moduleId: 'hm-stateful', iterationTag: 'Frequency == 1 && No Adjacent Neighbors',
    description: 'A number x is lonely if it appears once and neither x-1 nor x+1 appears in nums. Return all lonely numbers (any order).',
    examples: [
      { input: 'nums = [10,6,5,8]', output: '[8,10]' },
      { input: 'nums = [1,3,5,3]', output: '[1,5]' },
      { input: 'nums = [1,2,3]', output: '[]' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
  },
  {
    id: 'hm-39', order: 39, slug: 'mc-hm-array-pairs-div-k', title: 'Check Array Pairs Divisible by K', difficulty: 'Medium',
    moduleId: 'hm-stateful', iterationTag: 'Normalized Remainder Pairing Validation',
    description: 'Given even-length arr, return true if elements can be paired such that every pair sum is divisible by k.',
    examples: [
      { input: 'arr = [1,2,3,4,5,10,6,7,8,9], k = 5', output: 'true' },
      { input: 'arr = [1,2,3,4,5,6], k = 7', output: 'true' },
      { input: 'arr = [1,2,3,4,5,6], k = 10', output: 'false' },
    ],
    constraints: ['arr.length is even'],
  },
  {
    id: 'hm-40', order: 40, slug: 'mc-hm-longest-harmonious', title: 'Longest Harmonious Subsequence', difficulty: 'Easy',
    moduleId: 'hm-stateful', iterationTag: 'Adjacent Key Frequency Sum Scan (k, k+1)',
    description: 'Return length of longest subsequence where max(sub) - min(sub) == 1 (or 0 if none).',
    examples: [
      { input: 'nums = [1,3,2,2,5,2,3,7]', output: '5' },
      { input: 'nums = [1,2,3,4]', output: '2' },
      { input: 'nums = [1,1,1,1]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 2 * 10^4'],
  },
];

export const HASHMAP_MASTERY_COURSE: MicroCourse = {
  id: 'hashmap-mastery',
  slug: 'hashmap-hashset-mastery',
  title: 'HashMap & HashSet Mastery',
  subtitle:
    '40 O(1) lookup, prefix-sum hashing, bijection grouping, and multiset pair problems.',
  kind: 'series',
  subCourseId: 'data-structures',
  subCourseTitle: 'Data Structures',
  totalProblems: HASHMAP_PROBLEMS.length,
  modules: HASHMAP_MODULES,
  problems: HASHMAP_PROBLEMS,
};

