import type { CourseModule, CourseProblem, MicroCourse } from './types';

export const STRINGS_MODULES: CourseModule[] = [
  {
    id: 'str-scans',
    order: 1,
    title: 'Character Scans, Palindromes & Frequency',
    iterationFocus: 'ASCII indexing, frequency arrays, palindrome checks & bijection character maps',
    problemCount: 8,
  },
  {
    id: 'str-pointers-windows',
    order: 2,
    title: 'Two Pointers & Sliding Windows on Strings',
    iterationFocus: 'In-place pointer swaps, variable unique-char windows, minimum covering window & RLE passes',
    problemCount: 8,
  },
  {
    id: 'str-prefix-patterns',
    order: 3,
    title: 'Prefixes, Subsequences & KMP Patterns',
    iterationFocus: 'Multi-string prefix scanning, rotation doubling, Roman conversion & KMP LPS tables',
    problemCount: 8,
  },
  {
    id: 'str-parsing-arithmetic',
    order: 4,
    title: 'Parsing, Big-Number String Math & Expansion',
    iterationFocus: 'Overflow-safe atoi, arbitrary-precision add/multiply, version tokenizing & expand-from-center',
    problemCount: 8,
  },
  {
    id: 'str-grouping-dp',
    order: 5,
    title: 'Hashing, Groupings & 2D String DP',
    iterationFocus: 'Canonical sorting keys, frequency tie-breaking, decode DP, Levenshtein edit distance & wildcard DP',
    problemCount: 8,
  },
];

export const STRINGS_PROBLEMS: CourseProblem[] = [
  // TRACK 1
  {
    id: 'str-01', order: 1, slug: 'mc-str-reverse', title: 'Reverse a String', difficulty: 'Easy',
    moduleId: 'str-scans', iterationTag: 'Symmetric Two-Pointer Swap',
    description: 'Given a string s, return a new string with all characters in reverse order.',
    examples: [
      { input: 's = "mergegrid"', output: '"dirgegrem"' },
      { input: 's = "hello"', output: '"olleh"' },
      { input: 's = "a"', output: '"a"' },
    ],
    constraints: ['0 <= s.length <= 10^5'],
  },
  {
    id: 'str-02', order: 2, slug: 'mc-str-palindrome', title: 'Exact String Palindrome Check', difficulty: 'Easy',
    moduleId: 'str-scans', iterationTag: 'Opposing Char Comparison',
    description: 'Given a string s, return true if s reads the exact same forwards and backwards (case-sensitive), otherwise false.',
    examples: [
      { input: 's = "racecar"', output: 'true' },
      { input: 's = "hello"', output: 'false' },
      { input: 's = "a"', output: 'true' },
    ],
    constraints: ['0 <= s.length <= 10^5'],
  },
  {
    id: 'str-03', order: 3, slug: 'mc-str-valid-palindrome', title: 'Valid Alphanumeric Palindrome', difficulty: 'Easy',
    moduleId: 'str-scans', iterationTag: 'Filtered Lowercase Pointer Squeeze',
    description: 'After converting uppercase letters to lowercase and ignoring all non-alphanumeric characters, return true if s is a palindrome.',
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: 'true' },
      { input: 's = "race a car"', output: 'false' },
      { input: 's = " "', output: 'true' },
    ],
    constraints: ['1 <= s.length <= 2 * 10^5'],
  },
  {
    id: 'str-04', order: 4, slug: 'mc-str-count-vowels', title: 'Count Vowels (Case-Insensitive)', difficulty: 'Easy',
    moduleId: 'str-scans', iterationTag: 'Character Membership Scan',
    description: 'Return the total count of vowel characters (a, e, i, o, u in upper or lower case) inside string s.',
    examples: [
      { input: 's = "education"', output: '5' },
      { input: 's = "Rhythm"', output: '0' },
      { input: 's = "AEIOUaeiou"', output: '10' },
    ],
    constraints: ['0 <= s.length <= 10^5'],
  },
  {
    id: 'str-05', order: 5, slug: 'mc-str-first-unique', title: 'First Unique Character Index', difficulty: 'Easy',
    moduleId: 'str-scans', iterationTag: '26-Slot Frequency Table + First-Pass Scan',
    description: 'Given a lowercase string s, find the first non-repeating character and return its 0-based index, or -1 if none exists.',
    examples: [
      { input: 's = "leetcode"', output: '0' },
      { input: 's = "loveleetcode"', output: '2' },
      { input: 's = "aabb"', output: '-1' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
  },
  {
    id: 'str-06', order: 6, slug: 'mc-str-anagram', title: 'Valid Anagram Check', difficulty: 'Easy',
    moduleId: 'str-scans', iterationTag: 'Dual Frequency Balance Count',
    description: 'Given two strings s and t, return true if t is an anagram of s, and false otherwise.',
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: 'true' },
      { input: 's = "rat", t = "car"', output: 'false' },
      { input: 's = "listen", t = "silent"', output: 'true' },
    ],
    constraints: ['0 <= s.length, t.length <= 5 * 10^4'],
  },
  {
    id: 'str-07', order: 7, slug: 'mc-str-isomorphic', title: 'Isomorphic Strings', difficulty: 'Easy',
    moduleId: 'str-scans', iterationTag: 'Bidirectional Character Mapping',
    description: 'Two strings s and t are isomorphic if characters in s can be mapped one-to-one (bijectively) preserving order to form t. Return true or false.',
    examples: [
      { input: 's = "egg", t = "add"', output: 'true' },
      { input: 's = "foo", t = "bar"', output: 'false' },
      { input: 's = "paper", t = "title"', output: 'true' },
    ],
    constraints: ['1 <= s.length <= 5 * 10^4'],
  },
  {
    id: 'str-08', order: 8, slug: 'mc-str-pangram-check', title: 'Check If Sentence Is Pangram', difficulty: 'Easy',
    moduleId: 'str-scans', iterationTag: '26-Bitmask / Alphabet Presence Scan',
    description: 'Return true if lowercase string sentence contains every letter from "a" to "z" at least once, otherwise false.',
    examples: [
      { input: 'sentence = "thequickbrownfoxjumpsoverthelazydog"', output: 'true' },
      { input: 'sentence = "mergegrid"', output: 'false' },
      { input: 'sentence = "abcdefghijklmnopqrstuvwxyz"', output: 'true' },
    ],
    constraints: ['0 <= sentence.length <= 10^4'],
  },

  // TRACK 2
  {
    id: 'str-09', order: 9, slug: 'mc-str-reverse-vowels', title: 'Reverse Vowels Only', difficulty: 'Easy',
    moduleId: 'str-pointers-windows', iterationTag: 'Selective Vowel Two Pointers',
    description: 'Given a string s, reverse only all vowels (a, e, i, o, u case-insensitive) while keeping consonants and symbols in place.',
    examples: [
      { input: 's = "hello"', output: '"holle"' },
      { input: 's = "leetcode"', output: '"leotcede"' },
      { input: 's = "IceCreAm"', output: '"AceCreIm"' },
    ],
    constraints: ['0 <= s.length <= 3 * 10^5'],
  },
  {
    id: 'str-10', order: 10, slug: 'mc-str-reverse-words', title: 'Reverse Words in a String', difficulty: 'Medium',
    moduleId: 'str-pointers-windows', iterationTag: 'Token Trim & Word-Level Reverse',
    description: 'Reverse the order of words in s separated by one or more spaces, returning words joined by a single space with no leading/trailing spaces.',
    examples: [
      { input: 's = "the sky is blue"', output: '"blue is sky the"' },
      { input: 's = "  hello world  "', output: '"world hello"' },
      { input: 's = "a good   example"', output: '"example good a"' },
    ],
    constraints: ['1 <= s.length <= 10^4'],
  },
  {
    id: 'str-11', order: 11, slug: 'mc-str-valid-palindrome-ii', title: 'Valid Palindrome After At Most 1 Deletion', difficulty: 'Easy',
    moduleId: 'str-pointers-windows', iterationTag: 'Mismatch Branching Two Pointers',
    description: 'Return true if s can become a palindrome after deleting at most one character.',
    examples: [
      { input: 's = "aba"', output: 'true' },
      { input: 's = "abca"', output: 'true' },
      { input: 's = "abc"', output: 'false' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
  },
  {
    id: 'str-12', order: 12, slug: 'mc-str-longest-unique-sub', title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium',
    moduleId: 'str-pointers-windows', iterationTag: 'Last-Seen Jump Sliding Window',
    description: 'Given a string s, find the length of the longest contiguous substring containing no duplicate characters.',
    examples: [
      { input: 's = "abcabcbb"', output: '3' },
      { input: 's = "bbbbb"', output: '1' },
      { input: 's = "pwwkew"', output: '3' },
    ],
    constraints: ['0 <= s.length <= 5 * 10^4'],
  },
  {
    id: 'str-13', order: 13, slug: 'mc-str-char-replacement', title: 'Longest Repeating Character Replacement', difficulty: 'Medium',
    moduleId: 'str-pointers-windows', iterationTag: 'Max-Freq Budget Sliding Window',
    description: 'You may replace at most k characters in uppercase string s. Return the length of the longest substring containing the same letter after replacements.',
    examples: [
      { input: 's = "ABAB", k = 2', output: '4' },
      { input: 's = "AABABBA", k = 1', output: '4' },
      { input: 's = "AAAA", k = 0', output: '4' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
  },
  {
    id: 'str-14', order: 14, slug: 'mc-str-permutation-in-str', title: 'Permutation Inclusion in String', difficulty: 'Medium',
    moduleId: 'str-pointers-windows', iterationTag: 'Fixed-Length Frequency Match Window',
    description: 'Given two lowercase strings s1 and s2, return true if s2 contains any permutation of s1 as a contiguous substring.',
    examples: [
      { input: 's1 = "ab", s2 = "eidbaooo"', output: 'true' },
      { input: 's1 = "ab", s2 = "eidboaoo"', output: 'false' },
      { input: 's1 = "adc", s2 = "dcda"', output: 'true' },
    ],
    constraints: ['1 <= s1.length, s2.length <= 10^4'],
  },
  {
    id: 'str-15', order: 15, slug: 'mc-str-min-window', title: 'Minimum Window Substring', difficulty: 'Hard',
    moduleId: 'str-pointers-windows', iterationTag: 'Contracting Need-Count Window',
    description: 'Return the shortest contiguous substring of s covering every character of t (including duplicates), or "" if no such window exists.',
    examples: [
      { input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"' },
      { input: 's = "a", t = "a"', output: '"a"' },
      { input: 's = "a", t = "aa"', output: '""' },
    ],
    constraints: ['1 <= s.length, t.length <= 10^5'],
  },
  {
    id: 'str-16', order: 16, slug: 'mc-str-compress', title: 'Run-Length Encode String', difficulty: 'Easy',
    moduleId: 'str-pointers-windows', iterationTag: 'Consecutive Run Grouping Loop',
    description: 'Encode each maximal run of identical consecutive characters in s as "<char><count>" (e.g. "aaabbc" -> "a3b2c1").',
    examples: [
      { input: 's = "aaabbc"', output: '"a3b2c1"' },
      { input: 's = "abcd"', output: '"a1b1c1d1"' },
      { input: 's = "zzzzz"', output: '"z5"' },
    ],
    constraints: ['0 <= s.length <= 10^4'],
  },

  // TRACK 3
  {
    id: 'str-17', order: 17, slug: 'mc-str-lcp', title: 'Longest Common Prefix', difficulty: 'Easy',
    moduleId: 'str-prefix-patterns', iterationTag: 'Vertical Column / First-Last Sort Prefix',
    description: 'Find the longest common prefix string shared by all strings in array strs, returning "" if none exists.',
    examples: [
      { input: 'strs = ["flower","flow","flight"]', output: '"fl"' },
      { input: 'strs = ["dog","racecar","car"]', output: '""' },
      { input: 'strs = ["interspecies","interstellar","interstate"]', output: '"inters"' },
    ],
    constraints: ['1 <= strs.length <= 200'],
  },
  {
    id: 'str-18', order: 18, slug: 'mc-str-first-match', title: 'First Substring Occurrence Index (strStr)', difficulty: 'Easy',
    moduleId: 'str-prefix-patterns', iterationTag: 'KMP / Exact Pattern Scan',
    description: 'Return the 0-based index of the first occurrence of needle in haystack, or -1 if needle is not part of haystack.',
    examples: [
      { input: 'haystack = "sadbutsad", needle = "sad"', output: '0' },
      { input: 'haystack = "leetcode", needle = "leeto"', output: '-1' },
      { input: 'haystack = "mississippi", needle = "issip"', output: '4' },
    ],
    constraints: ['1 <= haystack.length, needle.length <= 10^4'],
  },
  {
    id: 'str-19', order: 19, slug: 'mc-str-is-subsequence', title: 'Is Subsequence', difficulty: 'Easy',
    moduleId: 'str-prefix-patterns', iterationTag: 'Dual-String Greedy Pointer Match',
    description: 'Return true if s is a subsequence of t (characters appear in relative order, not necessarily contiguously).',
    examples: [
      { input: 's = "abc", t = "ahbgdc"', output: 'true' },
      { input: 's = "axc", t = "ahbgdc"', output: 'false' },
      { input: 's = "", t = "ahbgdc"', output: 'true' },
    ],
    constraints: ['0 <= s.length <= 100', '0 <= t.length <= 10^4'],
  },
  {
    id: 'str-20', order: 20, slug: 'mc-str-repeated-sub', title: 'Repeated Substring Pattern', difficulty: 'Easy',
    moduleId: 'str-prefix-patterns', iterationTag: 'Doubled String Rotation / KMP Period Check',
    description: 'Return true if s can be constructed by concatenating multiple (>= 2) copies of a non-empty substring.',
    examples: [
      { input: 's = "abab"', output: 'true' },
      { input: 's = "aba"', output: 'false' },
      { input: 's = "abcabcabcabc"', output: 'true' },
    ],
    constraints: ['1 <= s.length <= 10^4'],
  },
  {
    id: 'str-21', order: 21, slug: 'mc-str-rotate-match', title: 'Rotate String Check', difficulty: 'Easy',
    moduleId: 'str-prefix-patterns', iterationTag: 'Cyclic Concatenation Contains Check',
    description: 'Return true if goal can be obtained by shifting characters of s cyclically any number of positions.',
    examples: [
      { input: 's = "abcde", goal = "cdeab"', output: 'true' },
      { input: 's = "abcde", goal = "abced"', output: 'false' },
      { input: 's = "aa", goal = "aa"', output: 'true' },
    ],
    constraints: ['0 <= s.length, goal.length <= 1000'],
  },
  {
    id: 'str-22', order: 22, slug: 'mc-str-roman-to-int', title: 'Roman Numeral to Integer', difficulty: 'Easy',
    moduleId: 'str-prefix-patterns', iterationTag: 'Lookahead Sign-Flip Symbol Scan',
    description: 'Convert a valid Roman numeral string s (in [1, 3999]) into an integer.',
    examples: [
      { input: 's = "III"', output: '3' },
      { input: 's = "LVIII"', output: '58' },
      { input: 's = "MCMXCIV"', output: '1994' },
    ],
    constraints: ['1 <= s.length <= 15'],
  },
  {
    id: 'str-23', order: 23, slug: 'mc-str-int-to-roman', title: 'Integer to Roman Numeral', difficulty: 'Medium',
    moduleId: 'str-prefix-patterns', iterationTag: 'Descending Greedy Denominator Table',
    description: 'Convert integer num (1 <= num <= 3999) into its canonical Roman numeral string representation.',
    examples: [
      { input: 'num = 3749', output: '"MMMDCCXLIX"' },
      { input: 'num = 58', output: '"LVIII"' },
      { input: 'num = 1994', output: '"MCMXCIV"' },
    ],
    constraints: ['1 <= num <= 3999'],
  },
  {
    id: 'str-24', order: 24, slug: 'mc-str-longest-happy-prefix', title: 'Longest Happy Prefix (KMP LPS)', difficulty: 'Hard',
    moduleId: 'str-prefix-patterns', iterationTag: 'KMP Failure Function Array',
    description: 'Return the longest non-empty proper prefix of s which is also a suffix of s, or "" if none exists.',
    examples: [
      { input: 's = "level"', output: '"l"' },
      { input: 's = "ababab"', output: '"abab"' },
      { input: 's = "leetcode"', output: '""' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
  },

  // TRACK 4
  {
    id: 'str-25', order: 25, slug: 'mc-str-atoi', title: 'String to 32-Bit Signed Integer (atoi)', difficulty: 'Medium',
    moduleId: 'str-parsing-arithmetic', iterationTag: 'Whitespace, Sign & Overflow State Machine',
    description: 'Skip leading spaces, read optional +/- sign, convert contiguous digits stopping at non-digits, and clamp to [-2^31, 2^31 - 1].',
    examples: [
      { input: 's = "42"', output: '42' },
      { input: 's = "   -042"', output: '-42' },
      { input: 's = "1337c0d3"', output: '1337' },
    ],
    constraints: ['0 <= s.length <= 200'],
  },
  {
    id: 'str-26', order: 26, slug: 'mc-str-add-binary', title: 'Add Binary Strings', difficulty: 'Easy',
    moduleId: 'str-parsing-arithmetic', iterationTag: 'Right-to-Left Carry Addition',
    description: 'Given two binary strings a and b, return their sum as a binary string.',
    examples: [
      { input: 'a = "11", b = "1"', output: '"100"' },
      { input: 'a = "1010", b = "1011"', output: '"10101"' },
      { input: 'a = "0", b = "0"', output: '"0"' },
    ],
    constraints: ['1 <= a.length, b.length <= 10^4'],
  },
  {
    id: 'str-27', order: 27, slug: 'mc-str-add-strings', title: 'Add Non-Negative Decimal Strings', difficulty: 'Easy',
    moduleId: 'str-parsing-arithmetic', iterationTag: 'Digit-by-Digit Carry Simulation',
    description: 'Add two arbitrarily large non-negative integers represented as strings num1 and num2 without built-in big-int libraries.',
    examples: [
      { input: 'num1 = "11", num2 = "123"', output: '"134"' },
      { input: 'num1 = "456", num2 = "77"', output: '"533"' },
      { input: 'num1 = "0", num2 = "0"', output: '"0"' },
    ],
    constraints: ['1 <= num1.length, num2.length <= 10^4'],
  },
  {
    id: 'str-28', order: 28, slug: 'mc-str-multiply-strings', title: 'Multiply Large Numeric Strings', difficulty: 'Medium',
    moduleId: 'str-parsing-arithmetic', iterationTag: 'Grade-School Index Product Array (i + j)',
    description: 'Return the product of two non-negative integers num1 and num2 represented as strings.',
    examples: [
      { input: 'num1 = "2", num2 = "3"', output: '"6"' },
      { input: 'num1 = "123", num2 = "456"', output: '"56088"' },
      { input: 'num1 = "999", num2 = "0"', output: '"0"' },
    ],
    constraints: ['1 <= num1.length, num2.length <= 200'],
  },
  {
    id: 'str-29', order: 29, slug: 'mc-str-compare-version', title: 'Compare Version Numbers', difficulty: 'Medium',
    moduleId: 'str-parsing-arithmetic', iterationTag: 'Dual-Cursor Dot Segment Parser',
    description: 'Compare two dot-separated version strings version1 and version2 ignoring leading zeros and missing trailing revisions (.0). Return -1, 1, or 0.',
    examples: [
      { input: 'version1 = "1.2", version2 = "1.10"', output: '-1' },
      { input: 'version1 = "1.01", version2 = "1.001"', output: '0' },
      { input: 'version1 = "1.0", version2 = "1.0.0.0"', output: '0' },
    ],
    constraints: ['1 <= version1.length, version2.length <= 500'],
  },
  {
    id: 'str-30', order: 30, slug: 'mc-str-count-and-say', title: 'Count and Say Sequence', difficulty: 'Medium',
    moduleId: 'str-parsing-arithmetic', iterationTag: 'Iterative RLE String Construction',
    description: 'Starting with countAndSay(1) = "1", return the n-th term by run-length describing the previous term.',
    examples: [
      { input: 'n = 1', output: '"1"' },
      { input: 'n = 4', output: '"1211"' },
      { input: 'n = 5', output: '"111221"' },
    ],
    constraints: ['1 <= n <= 30'],
  },
  {
    id: 'str-31', order: 31, slug: 'mc-str-zigzag', title: 'Zigzag Row Conversion', difficulty: 'Medium',
    moduleId: 'str-parsing-arithmetic', iterationTag: 'Bounce Direction Row-Buffer Fill',
    description: 'Write string s in a vertical zigzag pattern across numRows rows and read row-by-row from top to bottom.',
    examples: [
      { input: 's = "PAYPALISHIRING", numRows = 3', output: '"PAHNAPLSIIGYIR"' },
      { input: 's = "PAYPALISHIRING", numRows = 4', output: '"PINALSIGYAHRPI"' },
      { input: 's = "A", numRows = 1', output: '"A"' },
    ],
    constraints: ['1 <= s.length <= 1000', '1 <= numRows <= 1000'],
  },
  {
    id: 'str-32', order: 32, slug: 'mc-str-longest-palindromic', title: 'Longest Palindromic Substring', difficulty: 'Medium',
    moduleId: 'str-parsing-arithmetic', iterationTag: 'Odd/Even Center Expansion',
    description: 'Given a string s with a unique longest palindrome, return the longest palindromic substring in s.',
    examples: [
      { input: 's = "cbbd"', output: '"bb"' },
      { input: 's = "abracecarz"', output: '"racecar"' },
      { input: 's = "x"', output: '"x"' },
    ],
    constraints: ['1 <= s.length <= 1000'],
  },

  // TRACK 5
  {
    id: 'str-33', order: 33, slug: 'mc-str-sort-freq', title: 'Sort Characters By Frequency', difficulty: 'Medium',
    moduleId: 'str-grouping-dp', iterationTag: 'Frequency Descending + ASCII Tie-Break',
    description: 'Sort characters of s in decreasing order of frequency. Break frequency ties with smaller ASCII character first.',
    examples: [
      { input: 's = "tree"', output: '"eert"' },
      { input: 's = "cccaaa"', output: '"aaaccc"' },
      { input: 's = "Aabb"', output: '"bbAa"' },
    ],
    constraints: ['1 <= s.length <= 5 * 10^4'],
  },
  {
    id: 'str-34', order: 34, slug: 'mc-str-word-pattern', title: 'Word Pattern Bijection', difficulty: 'Easy',
    moduleId: 'str-grouping-dp', iterationTag: 'Char <-> Word Bijective Map',
    description: 'Return true if string s of space-separated words follows the exact same one-to-one pattern as characters in pattern.',
    examples: [
      { input: 'pattern = "abba", s = "dog cat cat dog"', output: 'true' },
      { input: 'pattern = "abba", s = "dog cat cat fish"', output: 'false' },
      { input: 'pattern = "aaaa", s = "dog cat cat dog"', output: 'false' },
    ],
    constraints: ['1 <= pattern.length <= 300'],
  },
  {
    id: 'str-35', order: 35, slug: 'mc-str-group-anagrams', title: 'Group Anagrams', difficulty: 'Medium',
    moduleId: 'str-grouping-dp', iterationTag: 'Canonical Signature Hash Grouping',
    description: 'Given an array of strings strs, group the anagrams together in any order.',
    examples: [
      { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]' },
      { input: 'strs = [""]', output: '[[""]]' },
      { input: 'strs = ["a"]', output: '[["a"]]' },
    ],
    constraints: ['1 <= strs.length <= 10^4'],
  },
  {
    id: 'str-36', order: 36, slug: 'mc-str-palindromic-substrings', title: 'Count All Palindromic Substrings', difficulty: 'Medium',
    moduleId: 'str-grouping-dp', iterationTag: 'Dual-Center Expansion Counter',
    description: 'Return the total count of non-empty palindromic substrings (same text at different indices counts separately).',
    examples: [
      { input: 's = "abc"', output: '3' },
      { input: 's = "aaa"', output: '6' },
      { input: 's = "aba"', output: '4' },
    ],
    constraints: ['1 <= s.length <= 1000'],
  },
  {
    id: 'str-37', order: 37, slug: 'mc-str-decode-ways', title: 'Decode Ways (1..26 Mapping DP)', difficulty: 'Medium',
    moduleId: 'str-grouping-dp', iterationTag: '1D Digit-Pair Prefix DP',
    description: 'Given numeric string s ("1"->"A" ... "26"->"Z"), return the total number of valid ways to decode it.',
    examples: [
      { input: 's = "12"', output: '2' },
      { input: 's = "226"', output: '3' },
      { input: 's = "06"', output: '0' },
    ],
    constraints: ['1 <= s.length <= 100'],
  },
  {
    id: 'str-38', order: 38, slug: 'mc-str-edit-distance', title: 'Edit Distance (Levenshtein)', difficulty: 'Hard',
    moduleId: 'str-grouping-dp', iterationTag: '2D Insert/Delete/Replace DP Grid',
    description: 'Return the minimum number of character insertions, deletions, or replacements required to transform word1 into word2.',
    examples: [
      { input: 'word1 = "horse", word2 = "ros"', output: '3' },
      { input: 'word1 = "intention", word2 = "execution"', output: '5' },
      { input: 'word1 = "", word2 = "abc"', output: '3' },
    ],
    constraints: ['0 <= word1.length, word2.length <= 500'],
  },
  {
    id: 'str-39', order: 39, slug: 'mc-str-min-insertions-pal', title: 'Minimum Insertions to Make Palindrome', difficulty: 'Hard',
    moduleId: 'str-grouping-dp', iterationTag: 'Interval Length - LPS DP',
    description: 'Return the minimum number of single-character insertions anywhere in s required to turn s into a palindrome.',
    examples: [
      { input: 's = "zzazz"', output: '0' },
      { input: 's = "mbadm"', output: '2' },
      { input: 's = "leetcode"', output: '5' },
    ],
    constraints: ['1 <= s.length <= 500'],
  },
  {
    id: 'str-40', order: 40, slug: 'mc-str-wildcard-match', title: 'Wildcard Pattern Matching (? and *)', difficulty: 'Hard',
    moduleId: 'str-grouping-dp', iterationTag: '2D DP / Greedy Star Backtrack',
    description: 'Implement wildcard matching where "?" matches any single char and "*" matches any sequence (including empty). Whole string s must match p.',
    examples: [
      { input: 's = "aa", p = "a"', output: 'false' },
      { input: 's = "aa", p = "*"', output: 'true' },
      { input: 's = "cb", p = "?a"', output: 'false' },
    ],
    constraints: ['0 <= s.length, p.length <= 2000'],
  },
];

export const STRINGS_MASTERY_COURSE: MicroCourse = {
  id: 'course-strings-mastery',
  slug: 'strings-mastery',
  title: 'Strings Mastery: Root to Advanced',
  subtitle: 'Zero theory filler — 40 progressive string problems from basic character scans to KMP prefixes, big-number parsing, and 2D edit distance.',
  kind: 'series',
  totalProblems: STRINGS_PROBLEMS.length,
  modules: STRINGS_MODULES,
  problems: STRINGS_PROBLEMS,
};
