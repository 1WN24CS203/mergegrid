import type { CourseModule, CourseProblem, MicroCourse } from './types';

export const STACK_MODULES: CourseModule[] = [
  {
    id: 'stk-parens-matching',
    order: 1,
    title: 'Parentheses Matching & Adjacent Reductions',
    iterationFocus: 'LIFO bracket cancellation, depth balancing, backspacing & k-group duplicate collapse',
    problemCount: 8,
  },
  {
    id: 'stk-expressions',
    order: 2,
    title: 'Expression Evaluation & Stack Simulation',
    iterationFocus: 'Postfix RPN evaluation, operator precedence, recursive brackets & state simulation',
    problemCount: 8,
  },
  {
    id: 'stk-monotonic',
    order: 3,
    title: 'Monotonic Stack Mastery',
    iterationFocus: 'Next greater/smaller bounds, stock spans, circular sweep, greedy digit pruning & 2D histogram stack',
    problemCount: 8,
  },
  {
    id: 'stk-advanced',
    order: 4,
    title: 'Nested Scopes & State-Machine Stacks',
    iterationFocus: 'Call-frame exclusive timing, fleet merging, lexicographical seen+last stack & slot counting',
    problemCount: 8,
  },
];

export const STACK_PROBLEMS: CourseProblem[] = [
  {
    id: 'stk-01', order: 1, slug: 'mc-stk-valid-parens', title: 'Valid Parentheses', difficulty: 'Easy',
    moduleId: 'stk-parens-matching', iterationTag: 'Bracket Pair Stack Match',
    description: 'Given string s containing (){}[], return true if every opener closes in matching nested LIFO order.',
    examples: [
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
      { input: 's = "([{}])"', output: 'true' },
    ],
    constraints: ['0 <= s.length <= 10^4'],
  },
  {
    id: 'stk-02', order: 2, slug: 'mc-stk-min-add-valid', title: 'Minimum Add to Make Parentheses Valid', difficulty: 'Medium',
    moduleId: 'stk-parens-matching', iterationTag: 'Unmatched Open/Close Balance Count',
    description: 'Return the minimum number of "(" or ")" insertions required to make string s balanced.',
    examples: [
      { input: 's = "())"', output: '1' },
      { input: 's = "((("', output: '3' },
      { input: 's = "()))(("', output: '4' },
    ],
    constraints: ['0 <= s.length <= 1000'],
  },
  {
    id: 'stk-03', order: 3, slug: 'mc-stk-outermost-parens', title: 'Remove Outermost Parentheses', difficulty: 'Easy',
    moduleId: 'stk-parens-matching', iterationTag: 'Depth > 0 Primitive Decomposition',
    description: 'Given a valid parentheses string s, remove the outermost parentheses of every primitive decomposition segment.',
    examples: [
      { input: 's = "(()())(())"', output: '"()()()"' },
      { input: 's = "(()())(())(()(()))"', output: '"()()()()(())"' },
      { input: 's = "()()"', output: '""' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
  },
  {
    id: 'stk-04', order: 4, slug: 'mc-stk-score-parens', title: 'Score of Balanced Parentheses', difficulty: 'Medium',
    moduleId: 'stk-parens-matching', iterationTag: 'Frame Accumulator Stack',
    description: 'Given balanced parentheses string s: "()" = 1, "AB" = A + B, "(A)" = 2 * A. Return total score.',
    examples: [
      { input: 's = "()"', output: '1' },
      { input: 's = "(())"', output: '2' },
      { input: 's = "()()"', output: '2' },
    ],
    constraints: ['2 <= s.length <= 50'],
  },
  {
    id: 'stk-05', order: 5, slug: 'mc-stk-backspace-compare', title: 'Backspace String Compare', difficulty: 'Easy',
    moduleId: 'stk-parens-matching', iterationTag: 'Char Stack / Reverse Skip Pointer',
    description: 'Given s and t where "#" means backspace, return true if both type into identical final text.',
    examples: [
      { input: 's = "ab#c", t = "ad#c"', output: 'true' },
      { input: 's = "ab##", t = "c#d#"', output: 'true' },
      { input: 's = "a#c", t = "b"', output: 'false' },
    ],
    constraints: ['1 <= s.length, t.length <= 200'],
  },
  {
    id: 'stk-06', order: 6, slug: 'mc-stk-remove-adj-dups', title: 'Remove All Adjacent Duplicates in String', difficulty: 'Easy',
    moduleId: 'stk-parens-matching', iterationTag: 'Top-of-Stack Pair Annihilation',
    description: 'Repeatedly remove adjacent identical character pairs until no adjacent equal characters remain.',
    examples: [
      { input: 's = "abbaca"', output: '"ca"' },
      { input: 's = "azxxzy"', output: '"ay"' },
      { input: 's = "aabbcc"', output: '""' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
  },
  {
    id: 'stk-07', order: 7, slug: 'mc-stk-remove-k-dups', title: 'Remove All Adjacent Duplicates II (Length K)', difficulty: 'Medium',
    moduleId: 'stk-parens-matching', iterationTag: 'Char + Run-Count Stack',
    description: 'Repeatedly delete groups of k adjacent identical characters until no more deletions can be made.',
    examples: [
      { input: 's = "abcd", k = 2', output: '"abcd"' },
      { input: 's = "deeedbbcccbdaa", k = 3', output: '"aa"' },
      { input: 's = "pbbcggttciiippooaais", k = 2', output: '"ps"' },
    ],
    constraints: ['1 <= s.length <= 10^5', '2 <= k <= 10^4'],
  },
  {
    id: 'stk-08', order: 8, slug: 'mc-stk-min-remove-valid', title: 'Minimum Remove to Make Valid Parentheses', difficulty: 'Medium',
    moduleId: 'stk-parens-matching', iterationTag: 'Index Stack + Tombstone Filtering',
    description: 'Remove the minimum number of parentheses ("(" or ")") so the resulting string is valid (preferring removing leftmost unmatched ")" and rightmost unmatched "(" via stack).',
    examples: [
      { input: 's = "a)b(c)d"', output: '"ab(c)d"' },
      { input: 's = "))(("', output: '""' },
      { input: 's = "(a(b(c)d)"', output: '"a(b(c)d)"' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
  },

  // TRACK 2
  {
    id: 'stk-09', order: 9, slug: 'mc-stk-eval-rpn', title: 'Evaluate Reverse Polish Notation', difficulty: 'Medium',
    moduleId: 'stk-expressions', iterationTag: 'Operand Stack Push/Apply (+,-,*,/)',
    description: 'Evaluate postfix arithmetic tokens (+, -, *, /, integer division truncating toward zero) using an operand stack.',
    examples: [
      { input: 'tokens = ["2","1","+","3","*"]', output: '9' },
      { input: 'tokens = ["4","13","5","/","+"]', output: '6' },
      { input: 'tokens = ["10","6","9","3","+","-11","*","/","*","17","+","5","+"]', output: '22' },
    ],
    constraints: ['1 <= tokens.length <= 10^4'],
  },
  {
    id: 'stk-10', order: 10, slug: 'mc-stk-basic-calc-ii', title: 'Basic Calculator II (+, -, *, /)', difficulty: 'Medium',
    moduleId: 'stk-expressions', iterationTag: 'Pending Operator Precedence Stack',
    description: 'Evaluate an arithmetic expression string containing non-negative integers, +, -, *, /, and spaces.',
    examples: [
      { input: 's = "3+2*2"', output: '7' },
      { input: 's = " 3/2 "', output: '1' },
      { input: 's = " 3+5 / 2 "', output: '5' },
    ],
    constraints: ['1 <= s.length <= 3 * 10^5'],
  },
  {
    id: 'stk-11', order: 11, slug: 'mc-stk-basic-calc-i', title: 'Basic Calculator With Parentheses (+, -, ())', difficulty: 'Hard',
    moduleId: 'stk-expressions', iterationTag: 'Sign & Running-Result Scope Stack',
    description: 'Evaluate a valid expression containing integers, +, -, unary -, "(", ")", and spaces.',
    examples: [
      { input: 's = "1 + 1"', output: '2' },
      { input: 's = " 2-1 + 2 "', output: '3' },
      { input: 's = "(1+(4+5+2)-3)+(6+8)"', output: '23' },
    ],
    constraints: ['1 <= s.length <= 3 * 10^5'],
  },
  {
    id: 'stk-12', order: 12, slug: 'mc-stk-decode-string', title: 'Decode Nested Repeat String (k[encoded])', difficulty: 'Medium',
    moduleId: 'stk-expressions', iterationTag: 'Count + String-Builder Dual Stack',
    description: 'Given encoded string following k[encoded_string] nesting rules, return the decoded string.',
    examples: [
      { input: 's = "3[a]2[bc]"', output: '"aaabcbc"' },
      { input: 's = "3[a2[c]]"', output: '"accaccacc"' },
      { input: 's = "2[abc]3[cd]ef"', output: '"abcabccdcdcdef"' },
    ],
    constraints: ['1 <= s.length <= 30'],
  },
  {
    id: 'stk-13', order: 13, slug: 'mc-stk-simplify-path', title: 'Simplify Canonical Unix Path', difficulty: 'Medium',
    moduleId: 'stk-expressions', iterationTag: 'Directory Segment Push/Pop Stack',
    description: 'Given Unix path string, handle "." (stay), ".." (pop parent), multiple "/" slashes, and return canonical single-slash path.',
    examples: [
      { input: 'path = "/home/"', output: '"/home"' },
      { input: 'path = "/home//foo/"', output: '"/home/foo"' },
      { input: 'path = "/home/user/Documents/../Pictures"', output: '"/home/user/Pictures"' },
    ],
    constraints: ['1 <= path.length <= 3000'],
  },
  {
    id: 'stk-14', order: 14, slug: 'mc-stk-asteroid-collision', title: 'Asteroid Collision Simulation', difficulty: 'Medium',
    moduleId: 'stk-expressions', iterationTag: 'Right-Moving vs Left-Moving Collision Loop',
    description: 'Positive asteroids move right, negative move left at equal speed. When opposing asteroids collide, the smaller explodes (equal size -> both explode). Return surviving array.',
    examples: [
      { input: 'asteroids = [5,10,-5]', output: '[5,10]' },
      { input: 'asteroids = [8,-8]', output: '[]' },
      { input: 'asteroids = [10,2,-5]', output: '[10]' },
    ],
    constraints: ['2 <= asteroids.length <= 10^4', 'asteroids[i] != 0'],
  },
  {
    id: 'stk-15', order: 15, slug: 'mc-stk-validate-sequences', title: 'Validate Stack Push/Pop Sequences', difficulty: 'Medium',
    moduleId: 'stk-expressions', iterationTag: 'Greedy Push-Then-Pop Simulation',
    description: 'Given distinct pushed and popped arrays, return true if popped could be obtained by push/pop operations on an initially empty stack.',
    examples: [
      { input: 'pushed = [1,2,3,4,5], popped = [4,5,3,2,1]', output: 'true' },
      { input: 'pushed = [1,2,3,4,5], popped = [4,3,5,1,2]', output: 'false' },
      { input: 'pushed = [1], popped = [1]', output: 'true' },
    ],
    constraints: ['1 <= pushed.length <= 1000'],
  },
  {
    id: 'stk-16', order: 16, slug: 'mc-stk-baseball-points', title: 'Score Simulation Stack (C, D, +)', difficulty: 'Easy',
    moduleId: 'stk-expressions', iterationTag: 'Record History Stack Operations',
    description: 'Process string operations: integer x (push), "+" (push sum of top 2), "D" (push double top), "C" (pop top). Return final sum.',
    examples: [
      { input: 'operations = ["5","2","C","D","+"]', output: '30' },
      { input: 'operations = ["5","-2","4","C","D","9","+","+"]', output: '27' },
      { input: 'operations = ["1","C"]', output: '0' },
    ],
    constraints: ['1 <= operations.length <= 1000'],
  },

  // TRACK 3
  {
    id: 'stk-17', order: 17, slug: 'mc-stk-daily-temps', title: 'Daily Temperatures (Days Until Warmer)', difficulty: 'Medium',
    moduleId: 'stk-monotonic', iterationTag: 'Monotonic Decreasing Index Stack',
    description: 'For each day i, return how many days you must wait after day i to get a strictly warmer temperature (or 0 if none).',
    examples: [
      { input: 'temperatures = [73,74,75,71,69,72,76,73]', output: '[1,1,4,2,1,1,0,0]' },
      { input: 'temperatures = [30,40,50,60]', output: '[1,1,1,0]' },
      { input: 'temperatures = [30,60,90]', output: '[1,1,0]' },
    ],
    constraints: ['1 <= temperatures.length <= 10^5'],
  },
  {
    id: 'stk-18', order: 18, slug: 'mc-stk-next-greater-circular', title: 'Next Greater Element II (Circular Array)', difficulty: 'Medium',
    moduleId: 'stk-monotonic', iterationTag: '2N Circular Modulo Stack Pass',
    description: 'Given circular integer array nums, return for every index i the first strictly greater number traversing circularly forward, or -1.',
    examples: [
      { input: 'nums = [1,2,1]', output: '[2,-1,2]' },
      { input: 'nums = [1,2,3,4,3]', output: '[2,3,4,-1,4]' },
      { input: 'nums = [5,4,3,2,1]', output: '[-1,5,5,5,5]' },
    ],
    constraints: ['1 <= nums.length <= 10^4'],
  },
  {
    id: 'stk-19', order: 19, slug: 'mc-stk-final-prices-discount', title: 'Final Prices With Next Smaller/Equal Discount', difficulty: 'Easy',
    moduleId: 'stk-monotonic', iterationTag: 'Monotonic Increasing Discount Stack',
    description: 'For item i, subtract the first j > i with prices[j] <= prices[i] as a discount. Return final prices array.',
    examples: [
      { input: 'prices = [8,4,6,2,3]', output: '[4,2,4,2,3]' },
      { input: 'prices = [1,2,3,4,5]', output: '[1,2,3,4,5]' },
      { input: 'prices = [10,1,1,6]', output: '[9,0,1,6]' },
    ],
    constraints: ['1 <= prices.length <= 500'],
  },
  {
    id: 'stk-20', order: 20, slug: 'mc-stk-stock-spans', title: 'Stock Span Array Calculation', difficulty: 'Medium',
    moduleId: 'stk-monotonic', iterationTag: 'Previous Strictly Greater Index Stack',
    description: 'For each day i, return the maximum consecutive backward days (including day i) where price <= prices[i].',
    examples: [
      { input: 'prices = [100,80,60,70,60,75,85]', output: '[1,1,1,2,1,4,6]' },
      { input: 'prices = [10,4,5,90,120,80]', output: '[1,1,2,4,5,1]' },
      { input: 'prices = [30,20,10]', output: '[1,1,1]' },
    ],
    constraints: ['1 <= prices.length <= 10^5'],
  },
  {
    id: 'stk-21', order: 21, slug: 'mc-stk-sum-subarray-mins', title: 'Sum of Subarray Minimums (Mod 10^9+7)', difficulty: 'Medium',
    moduleId: 'stk-monotonic', iterationTag: 'Left-Strict / Right-NonStrict Span Contribution',
    description: 'Return the sum of min(subarray) over every non-empty contiguous subarray of arr modulo 10^9 + 7.',
    examples: [
      { input: 'arr = [3,1,2,4]', output: '17' },
      { input: 'arr = [11,81,94,43,3]', output: '444' },
      { input: 'arr = [5]', output: '5' },
    ],
    constraints: ['1 <= arr.length <= 3 * 10^4'],
  },
  {
    id: 'stk-22', order: 22, slug: 'mc-stk-132-pattern', title: '132 Pattern Detection', difficulty: 'Medium',
    moduleId: 'stk-monotonic', iterationTag: 'Reverse Monotonic Stack Tracking "2"',
    description: 'Return true if there exist indices i < j < k such that nums[i] < nums[k] < nums[j].',
    examples: [
      { input: 'nums = [1,2,3,4]', output: 'false' },
      { input: 'nums = [3,1,4,2]', output: 'true' },
      { input: 'nums = [-1,3,2,0]', output: 'true' },
    ],
    constraints: ['1 <= nums.length <= 2 * 10^5'],
  },
  {
    id: 'stk-23', order: 23, slug: 'mc-stk-remove-k-digits', title: 'Remove K Digits for Smallest Integer', difficulty: 'Medium',
    moduleId: 'stk-monotonic', iterationTag: 'Greedy Monotonic Increasing Digit Stack',
    description: 'Remove k digits from numeric string num so the remaining integer string (without leading zeros) is as small as possible.',
    examples: [
      { input: 'num = "1432219", k = 3', output: '"1219"' },
      { input: 'num = "10200", k = 1', output: '"200"' },
      { input: 'num = "10", k = 2', output: '"0"' },
    ],
    constraints: ['1 <= k <= num.length <= 10^5'],
  },
  {
    id: 'stk-24', order: 24, slug: 'mc-stk-maximal-rectangle', title: 'Maximal Rectangle in 2D Char Matrix', difficulty: 'Hard',
    moduleId: 'stk-monotonic', iterationTag: 'Row-Wise Histogram + Monotonic Stack',
    description: 'Given an m x n binary char matrix of "0" and "1", find the area of the largest rectangle containing only "1"s.',
    examples: [
      { input: 'matrix = [["1","0","1","0","0"],["1","0","1","1","1"],["1","1","1","1","1"],["1","0","0","1","0"]]', output: '6' },
      { input: 'matrix = [["0"]]', output: '0' },
      { input: 'matrix = [["1"]]', output: '1' },
    ],
    constraints: ['1 <= rows, cols <= 200'],
  },

  // TRACK 4
  {
    id: 'stk-25', order: 25, slug: 'mc-stk-car-fleet', title: 'Car Fleet Arrival Count', difficulty: 'Medium',
    moduleId: 'stk-advanced', iterationTag: 'Descending Position + Arrival Time Stack',
    description: 'Cars start at position[i] moving at speed[i] toward target without passing faster/slower bottlenecks. Return total distinct car fleets reaching target.',
    examples: [
      { input: 'target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3]', output: '3' },
      { input: 'target = 10, position = [3], speed = [3]', output: '1' },
      { input: 'target = 100, position = [0,2,4], speed = [4,2,1]', output: '1' },
    ],
    constraints: ['1 <= position.length == speed.length <= 10^5'],
  },
  {
    id: 'stk-26', order: 26, slug: 'mc-stk-longest-valid-parens', title: 'Longest Valid Parentheses Substring', difficulty: 'Hard',
    moduleId: 'stk-advanced', iterationTag: 'Last-Unmatched Base Index Stack',
    description: 'Return the length of the longest contiguous well-formed parentheses substring in s.',
    examples: [
      { input: 's = "(()"', output: '2' },
      { input: 's = ")()())"', output: '4' },
      { input: 's = ""', output: '0' },
    ],
    constraints: ['0 <= s.length <= 3 * 10^4'],
  },
  {
    id: 'stk-27', order: 27, slug: 'mc-stk-smallest-subseq-distinct', title: 'Smallest Subsequence of Distinct Characters', difficulty: 'Medium',
    moduleId: 'stk-advanced', iterationTag: 'Monotonic Stack + Seen Set + Last-Index Check',
    description: 'Return the lexicographically smallest subsequence of s containing every distinct character of s once.',
    examples: [
      { input: 's = "bcabc"', output: '"abc"' },
      { input: 's = "cbacdcbc"', output: '"acdb"' },
      { input: 's = "aaa"', output: '"a"' },
    ],
    constraints: ['1 <= s.length <= 10^4'],
  },
  {
    id: 'stk-28', order: 28, slug: 'mc-stk-min-del-balanced-ab', title: 'Minimum Deletions to Balance "a...b"', difficulty: 'Medium',
    moduleId: 'stk-advanced', iterationTag: 'Cancellation Stack / Prefix-b Carry',
    description: 'Return minimum deletions so no "b" appears before any "a" in string s consisting of "a" and "b".',
    examples: [
      { input: 's = "aababbab"', output: '2' },
      { input: 's = "bbaaaaabb"', output: '2' },
      { input: 's = "aaabbb"', output: '0' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
  },
  {
    id: 'stk-29', order: 29, slug: 'mc-stk-exclusive-time', title: 'Exclusive Time of Call-Stack Functions', difficulty: 'Medium',
    moduleId: 'stk-advanced', iterationTag: 'Call-Frame ID Stack + Prev Timestamp',
    description: 'Given n single-threaded functions and "id:start|end:timestamp" logs, return each function’s exclusive execution time array.',
    examples: [
      { input: 'n = 2, logs = ["0:start:0","1:start:2","1:end:5","0:end:6"]', output: '[3,4]' },
      { input: 'n = 1, logs = ["0:start:0","0:start:2","0:end:5","0:start:6","0:end:6","0:end:7"]', output: '[8]' },
      { input: 'n = 2, logs = ["0:start:0","0:start:2","0:end:5","1:start:6","1:end:6","0:end:7"]', output: '[7,1]' },
    ],
    constraints: ['1 <= n <= 100', '1 <= logs.length <= 500'],
  },
  {
    id: 'stk-30', order: 30, slug: 'mc-stk-max-nesting-depth', title: 'Maximum Nesting Depth of Parentheses', difficulty: 'Easy',
    moduleId: 'stk-advanced', iterationTag: 'Stack Depth Peak Tracking',
    description: 'Return the maximum nesting depth of "(" and ")" inside valid parentheses expression string s.',
    examples: [
      { input: 's = "(1+(2*3)+((8)/4))+1"', output: '3' },
      { input: 's = "(1)+((2))+(((3)))"', output: '3' },
      { input: 's = "1+(2*3)/(2-1)"', output: '1' },
    ],
    constraints: ['1 <= s.length <= 100'],
  },
  {
    id: 'stk-31', order: 31, slug: 'mc-stk-verify-preorder-serial', title: 'Verify Preorder Serialization of Tree', difficulty: 'Medium',
    moduleId: 'stk-advanced', iterationTag: 'Leaf-Collapse Stack / Degree Slots',
    description: 'Given comma-separated preorder string with "#" nulls, verify whether it represents a valid binary tree serialization without reconstructing the tree.',
    examples: [
      { input: 'preorder = "9,3,4,#,#,1,#,#,2,#,6,#,#"', output: 'true' },
      { input: 'preorder = "1,#"', output: 'false' },
      { input: 'preorder = "9,#,#,1"', output: 'false' },
    ],
    constraints: ['1 <= preorder.length <= 10^4'],
  },
  {
    id: 'stk-32', order: 32, slug: 'mc-stk-min-swaps-balanced', title: 'Minimum Swaps to Balance Square Brackets', difficulty: 'Medium',
    moduleId: 'stk-advanced', iterationTag: 'Unmatched Bracket Peak Half-Ceil',
    description: 'Given even-length string s of equal "[" and "]", return minimum two-index swaps required to make s balanced.',
    examples: [
      { input: 's = "][]["', output: '1' },
      { input: 's = "]]][[["', output: '2' },
      { input: 's = "[]"', output: '0' },
    ],
    constraints: ['2 <= s.length <= 10^5'],
  },
];

export const STACK_MASTERY_COURSE: MicroCourse = {
  id: 'course-stack-mastery',
  slug: 'stack-mastery',
  title: 'Stack Mastery: Root to Advanced',
  subtitle: 'Zero theory filler — 32 stack problems spanning matching parentheses, RPN & calculators, monotonic stacks, and call-stack state machines.',
  kind: 'series',
  totalProblems: STACK_PROBLEMS.length,
  modules: STACK_MODULES,
  problems: STACK_PROBLEMS,
};
