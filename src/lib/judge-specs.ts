import { ARRAYS_JUDGE_SPECS } from './micro-courses/arrays-judge-specs';
import { BMSCE_CP_JUDGE_SPECS } from './micro-courses/bmsce-cp-judge-specs';
import { CHALLENGES_JUDGE_SPECS } from './micro-courses/challenges-judge-specs';
import { COMPETITIVE_CODING_JUDGE_SPECS } from './micro-courses/competitive-coding-judge-specs';
import { GATE_2027_JUDGE_SPECS } from './micro-courses/gate-cse-2027-judge-specs';
import { GATE_SUBJECTS_1_SPECS } from './micro-courses/gate-subjects-1-specs';
import { GATE_SUBJECTS_2_SPECS } from './micro-courses/gate-subjects-2-specs';
import { GRAPHS_JUDGE_SPECS } from './micro-courses/graphs-judge-specs';
import { HASHMAP_JUDGE_SPECS } from './micro-courses/hashmap-judge-specs';
import { HEAP_TRIE_JUDGE_SPECS } from './micro-courses/heap-trie-judge-specs';
import { JAVA_COLLECTIONS_JUDGE_SPECS } from './micro-courses/java-collections-judge-specs';
import { LINKED_LIST_JUDGE_SPECS } from './micro-courses/linked-list-judge-specs';
import { QUEUE_JUDGE_SPECS } from './micro-courses/queue-judge-specs';
import { SEARCHING_ARRAYS_JUDGE_SPECS } from './micro-courses/searching-arrays-judge-specs';
import { STACK_JUDGE_SPECS } from './micro-courses/stack-judge-specs';
import { STRINGS_JUDGE_SPECS } from './micro-courses/strings-judge-specs';
import { TREES_JUDGE_SPECS } from './micro-courses/trees-judge-specs';

export type SupportedLanguage =
  | 'c'
  | 'cpp'
  | 'java'
  | 'python'
  | 'typescript'
  | 'javascript'
  | 'csharp'
  | 'go'
  | 'rust'
  | 'kotlin'
  | 'swift'
  | 'ruby'
  | 'php'
  | 'scala'
  | 'dart';

export interface JudgeLanguageOption {
  id: SupportedLanguage;
  label: string;
  fileExt: string;
  leetcodeSlug: string;
}

export const JUDGE_LANGUAGE_OPTIONS: JudgeLanguageOption[] = [
  { id: 'typescript', label: 'TypeScript 5.9', fileExt: 'ts', leetcodeSlug: 'typescript' },
  { id: 'javascript', label: 'JavaScript (Node.js)', fileExt: 'js', leetcodeSlug: 'javascript' },
  { id: 'python', label: 'Python 3 (Judge0)', fileExt: 'py', leetcodeSlug: 'python3' },
  { id: 'java', label: 'Java 17/25 (Judge0)', fileExt: 'java', leetcodeSlug: 'java' },
  { id: 'cpp', label: 'C++ 17 (GCC / Judge0)', fileExt: 'cpp', leetcodeSlug: 'cpp' },
  { id: 'c', label: 'C (GCC / Judge0)', fileExt: 'c', leetcodeSlug: 'c' },
  { id: 'csharp', label: 'C# (Judge0)', fileExt: 'cs', leetcodeSlug: 'csharp' },
  { id: 'go', label: 'Go (Judge0)', fileExt: 'go', leetcodeSlug: 'golang' },
  { id: 'rust', label: 'Rust (Judge0)', fileExt: 'rs', leetcodeSlug: 'rust' },
  { id: 'kotlin', label: 'Kotlin (Judge0)', fileExt: 'kt', leetcodeSlug: 'kotlin' },
  { id: 'swift', label: 'Swift (Judge0)', fileExt: 'swift', leetcodeSlug: 'swift' },
  { id: 'ruby', label: 'Ruby (Judge0)', fileExt: 'rb', leetcodeSlug: 'ruby' },
  { id: 'php', label: 'PHP 8 (Judge0)', fileExt: 'php', leetcodeSlug: 'php' },
  { id: 'scala', label: 'Scala (Judge0)', fileExt: 'scala', leetcodeSlug: 'scala' },
  { id: 'dart', label: 'Dart (Judge0)', fileExt: 'dart', leetcodeSlug: 'dart' },
];

export interface JudgeDiagnostic {
  type:
    | 'SyntaxError'
    | 'CompilationError'
    | 'IndentationError'
    | 'TypeError'
    | 'RuntimeError'
    | 'TimeLimitExceeded'
    | 'WrongAnswer';
  line?: number;
  column?: number;
  offendingLine?: string;
  pointer?: string;
  message: string;
  explanation: string;
  suggestion: string;
  testCase?: {
    input: string;
    expected: string;
    actual: string;
  };
}

export interface JudgeTestCaseOutcome {
  id: string;
  name: string;
  isVisible: boolean;
  isCustom?: boolean;
  passed: boolean;
  input?: string;
  expected?: string;
  actual?: string;
  stdout?: string;
  runtimeMs: number;
  error?: string;
  line?: number;
  column?: number;
}

export interface JudgeResponse {
  status: 'success' | 'error';
  verdict:
    | 'Accepted'
    | 'Tests Passed'
    | 'Wrong Answer'
    | 'Compilation Error'
    | 'Runtime Error'
    | 'Time Limit Exceeded';
  mode: 'run' | 'submit';
  passedCount: number;
  totalCount: number;
  visiblePassed: number;
  visibleTotal: number;
  hiddenPassed: number;
  hiddenTotal: number;
  runtime?: string;
  memory?: string;
  casesPassed?: string;
  message?: string;
  testResults: JudgeTestCaseOutcome[];
  errorDetails?: JudgeDiagnostic;
}

export type ParamType =
  | 'int'
  | 'int[]'
  | 'int[][]'
  | 'string'
  | 'string[]'
  | 'char[][]'
  | 'boolean'
  | 'ListNode'
  | 'ListNode[]'
  | 'TreeNode'
  | 'LRUCacheOps';

export type ReturnType =
  | 'int'
  | 'double'
  | 'boolean'
  | 'string'
  | 'int[]'
  | 'int[][]'
  | 'string[][]'
  | 'ListNode'
  | 'TreeNode'
  | 'LRUCacheOut';

export type CompareMode =
  | 'exact'
  | 'unordered_array'
  | 'unordered_2d_array'
  | 'float_tolerance';

export interface JudgeTestCase {
  id: string;
  name: string;
  args: any[];
  expected: any;
  isVisible: boolean;
  isCustom?: boolean;
  displayInput: string;
  displayExpected: string;
}

export interface ProblemParam {
  name: string;
  type: ParamType;
}

export interface ProblemJudgeSpec {
  slug: string;
  fnName: string;
  isClassDesign?: boolean;
  className?: string;
  params: ProblemParam[];
  returnType: ReturnType;
  compareMode: CompareMode;
  visibleCases: Array<{ args: any[]; expected: any; displayInput?: string }>;
  hiddenCases: Array<{ args: any[]; expected: any }>;
  generateRandomCases?: () => Array<{ args: any[]; expected: any }>;
}

function fmtInput(params: ProblemParam[], args: any[]): string {
  return params
    .map((p, idx) => `${p.name} = ${JSON.stringify(args[idx])}`)
    .join(', ');
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const PROBLEM_JUDGE_SPECS: Record<string, ProblemJudgeSpec> = {
  'two-sum': {
    slug: 'two-sum',
    fnName: 'twoSum',
    params: [
      { name: 'nums', type: 'int[]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'int[]',
    compareMode: 'unordered_array',
    visibleCases: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
    ],
    hiddenCases: [
      { args: [[-3, 4, 3, 90], 0], expected: [0, 2] },
      { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
      { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
      { args: [[1, 5, 8, 12, 19, 25], 37], expected: [3, 5] },
      { args: [[1000000, -1000000, 5, 7], 0], expected: [0, 1] },
      { args: [[9, 4, 1, 7, 2], 3], expected: [2, 4] },
    ],
    generateRandomCases: () => {
      const n = randInt(6, 10);
      // Super-increasing offsets guarantee a unique pair sums to target
      const base = randInt(10, 50);
      const nums = Array.from({ length: n }, (_, idx) => base + (1 << idx) + idx * 3);
      const i = randInt(0, n - 2);
      const j = randInt(i + 1, n - 1);
      const target = nums[i] + nums[j];
      return [{ args: [nums, target], expected: [i, j] }];
    },
  },

  'valid-parentheses': {
    slug: 'valid-parentheses',
    fnName: 'isValid',
    params: [{ name: 's', type: 'string' }],
    returnType: 'boolean',
    compareMode: 'exact',
    visibleCases: [
      { args: ['()'], expected: true },
      { args: ['()[]{}'], expected: true },
      { args: ['(]'], expected: false },
    ],
    hiddenCases: [
      { args: ['([)]'], expected: false },
      { args: ['{[]}'], expected: true },
      { args: ['['], expected: false },
      { args: [']'], expected: false },
      { args: ['((({{{[[[]]]}}})))'], expected: true },
      { args: ['((({{{[[[]]]}}})'], expected: false },
      { args: [''], expected: true },
    ],
    generateRandomCases: () => {
      const pairs = ['()', '[]', '{}'];
      let valid = '';
      for (let i = 0; i < 4; i++) {
        const p = pairs[randInt(0, 2)];
        valid = p[0] + valid + p[1];
      }
      return [
        { args: [valid], expected: true },
        { args: [valid + '('], expected: false },
      ];
    },
  },

  'merge-two-sorted-lists': {
    slug: 'merge-two-sorted-lists',
    fnName: 'mergeTwoLists',
    params: [
      { name: 'list1', type: 'ListNode' },
      { name: 'list2', type: 'ListNode' },
    ],
    returnType: 'ListNode',
    compareMode: 'exact',
    visibleCases: [
      { args: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4] },
      { args: [[], []], expected: [] },
    ],
    hiddenCases: [
      { args: [[], [0]], expected: [0] },
      { args: [[5], []], expected: [5] },
      { args: [[-10, -5, 0], [-7, 2, 9]], expected: [-10, -7, -5, 0, 2, 9] },
      { args: [[1, 1, 1], [1, 1]], expected: [1, 1, 1, 1, 1] },
      { args: [[10, 20, 30], [1, 2, 3]], expected: [1, 2, 3, 10, 20, 30] },
    ],
  },

  'best-time-to-buy-and-sell-stock': {
    slug: 'best-time-to-buy-and-sell-stock',
    fnName: 'maxProfit',
    params: [{ name: 'prices', type: 'int[]' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { args: [[7, 6, 4, 3, 1]], expected: 0 },
    ],
    hiddenCases: [
      { args: [[1]], expected: 0 },
      { args: [[1, 2]], expected: 1 },
      { args: [[2, 4, 1]], expected: 2 },
      { args: [[3, 2, 6, 5, 0, 3]], expected: 4 },
      { args: [[2, 1, 2, 1, 0, 1, 2]], expected: 2 },
      { args: [[10, 2, 15, 1, 9]], expected: 13 },
    ],
    generateRandomCases: () => {
      const prices = Array.from({ length: 8 }, () => randInt(1, 50));
      let minP = Infinity;
      let best = 0;
      for (const p of prices) {
        if (p < minP) minP = p;
        else if (p - minP > best) best = p - minP;
      }
      return [{ args: [prices], expected: best }];
    },
  },

  'longest-substring-without-repeating-characters': {
    slug: 'longest-substring-without-repeating-characters',
    fnName: 'lengthOfLongestSubstring',
    params: [{ name: 's', type: 'string' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: ['abcabcbb'], expected: 3 },
      { args: ['bbbbb'], expected: 1 },
      { args: ['pwwkew'], expected: 3 },
    ],
    hiddenCases: [
      { args: [''], expected: 0 },
      { args: [' '], expected: 1 },
      { args: ['au'], expected: 2 },
      { args: ['dvdf'], expected: 3 },
      { args: ['abba'], expected: 2 },
      { args: ['tmmzuxt'], expected: 5 },
      { args: ['abcdefg'], expected: 7 },
    ],
  },

  '3sum': {
    slug: '3sum',
    fnName: 'threeSum',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int[][]',
    compareMode: 'unordered_2d_array',
    visibleCases: [
      { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
      { args: [[0, 1, 1]], expected: [] },
    ],
    hiddenCases: [
      { args: [[0, 0, 0]], expected: [[0, 0, 0]] },
      { args: [[0, 0, 0, 0]], expected: [[0, 0, 0]] },
      { args: [[-2, 0, 1, 1, 2]], expected: [[-2, 0, 2], [-2, 1, 1]] },
      { args: [[-4, -2, -2, -2, 0, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6]], expected: [[-4, -2, 6], [-4, 0, 4], [-4, 1, 3], [-4, 2, 2], [-2, -2, 4], [-2, 0, 2]] },
      { args: [[1, 2, -2, -1]], expected: [] },
    ],
  },

  'container-with-most-water': {
    slug: 'container-with-most-water',
    fnName: 'maxArea',
    params: [{ name: 'height', type: 'int[]' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
    ],
    hiddenCases: [
      { args: [[1, 1]], expected: 1 },
      { args: [[4, 3, 2, 1, 4]], expected: 16 },
      { args: [[1, 2, 1]], expected: 2 },
      { args: [[2, 3, 4, 5, 18, 17, 6]], expected: 17 },
      { args: [[0, 0, 0, 0]], expected: 0 },
      { args: [[10, 9, 8, 7, 6, 5]], expected: 15 },
    ],
  },

  'group-anagrams': {
    slug: 'group-anagrams',
    fnName: 'groupAnagrams',
    params: [{ name: 'strs', type: 'string[]' }],
    returnType: 'string[][]',
    compareMode: 'unordered_2d_array',
    visibleCases: [
      {
        args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']],
        expected: [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']],
      },
    ],
    hiddenCases: [
      { args: [['']], expected: [['']] },
      { args: [['a']], expected: [['a']] },
      { args: [['ab', 'ba', 'abc', 'cba', 'bca', 'z']], expected: [['ab', 'ba'], ['abc', 'bca', 'cba'], ['z']] },
      { args: [['', '']], expected: [['', '']] },
      { args: [['listen', 'silent', 'enlist', 'google']], expected: [['enlist', 'listen', 'silent'], ['google']] },
    ],
  },

  'coin-change': {
    slug: 'coin-change',
    fnName: 'coinChange',
    params: [
      { name: 'coins', type: 'int[]' },
      { name: 'amount', type: 'int' },
    ],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[1, 2, 5], 11], expected: 3 },
      { args: [[2], 3], expected: -1 },
    ],
    hiddenCases: [
      { args: [[1], 0], expected: 0 },
      { args: [[1], 1], expected: 1 },
      { args: [[1, 3, 4], 6], expected: 2 },
      { args: [[2, 5, 10, 1], 27], expected: 4 },
      { args: [[186, 419, 83, 408], 6249], expected: 20 },
      { args: [[5, 10], 3], expected: -1 },
    ],
  },

  'number-of-islands': {
    slug: 'number-of-islands',
    fnName: 'numIslands',
    params: [{ name: 'grid', type: 'char[][]' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      {
        args: [
          [
            ['1', '1', '0', '0', '0'],
            ['1', '1', '0', '0', '0'],
            ['0', '0', '1', '0', '0'],
            ['0', '0', '0', '1', '1'],
          ],
        ],
        expected: 3,
      },
    ],
    hiddenCases: [
      { args: [[['1']]], expected: 1 },
      { args: [[['0']]], expected: 0 },
      {
        args: [
          [
            ['1', '1', '1', '1', '0'],
            ['1', '1', '0', '1', '0'],
            ['1', '1', '0', '0', '0'],
            ['0', '0', '0', '0', '0'],
          ],
        ],
        expected: 1,
      },
      {
        args: [
          [
            ['1', '0', '1', '0'],
            ['0', '1', '0', '1'],
            ['1', '0', '1', '0'],
          ],
        ],
        expected: 6,
      },
      {
        args: [
          [
            ['1', '1', '1'],
            ['0', '1', '0'],
            ['1', '1', '1'],
          ],
        ],
        expected: 1,
      },
    ],
  },

  'kth-largest-element-in-an-array': {
    slug: 'kth-largest-element-in-an-array',
    fnName: 'findKthLargest',
    params: [
      { name: 'nums', type: 'int[]' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
      { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
    ],
    hiddenCases: [
      { args: [[1], 1], expected: 1 },
      { args: [[-1, 2, 0], 2], expected: 0 },
      { args: [[7, 6, 5, 4, 3, 2, 1], 5], expected: 3 },
      { args: [[99, 99], 1], expected: 99 },
      { args: [[-5, -1, -3, -2], 3], expected: -3 },
    ],
  },

  'trapping-rain-water': {
    slug: 'trapping-rain-water',
    fnName: 'trap',
    params: [{ name: 'height', type: 'int[]' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
    ],
    hiddenCases: [
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { args: [[0]], expected: 0 },
      { args: [[2, 0, 2]], expected: 2 },
      { args: [[1, 2, 3, 4, 5]], expected: 0 },
      { args: [[5, 4, 3, 2, 1]], expected: 0 },
      { args: [[5, 2, 1, 2, 1, 5]], expected: 14 },
    ],
  },

  'merge-k-sorted-lists': {
    slug: 'merge-k-sorted-lists',
    fnName: 'mergeKLists',
    params: [{ name: 'lists', type: 'ListNode[]' }],
    returnType: 'ListNode',
    compareMode: 'exact',
    visibleCases: [
      { args: [[[1, 4, 5], [1, 3, 4], [2, 6]]], expected: [1, 1, 2, 3, 4, 4, 5, 6] },
    ],
    hiddenCases: [
      { args: [[]], expected: [] },
      { args: [[[]]], expected: [] },
      { args: [[[], [1], []]], expected: [1] },
      { args: [[[-2, -1, -1, -1], []]], expected: [-2, -1, -1, -1] },
      { args: [[[5, 10], [1, 3], [2, 8], [0]]], expected: [0, 1, 2, 3, 5, 8, 10] },
    ],
  },

  'course-schedule': {
    slug: 'course-schedule',
    fnName: 'canFinish',
    params: [
      { name: 'numCourses', type: 'int' },
      { name: 'prerequisites', type: 'int[][]' },
    ],
    returnType: 'boolean',
    compareMode: 'exact',
    visibleCases: [
      { args: [2, [[1, 0]]], expected: true },
      { args: [2, [[1, 0], [0, 1]]], expected: false },
    ],
    hiddenCases: [
      { args: [1, []], expected: true },
      { args: [4, [[1, 0], [2, 1], [3, 2]]], expected: true },
      { args: [3, [[0, 1], [1, 2], [2, 0]]], expected: false },
      { args: [5, [[1, 4], [2, 4], [3, 1], [3, 2]]], expected: true },
      { args: [4, [[0, 1], [2, 3], [3, 2]]], expected: false },
    ],
  },

  'lru-cache': {
    slug: 'lru-cache',
    fnName: 'LRUCache',
    isClassDesign: true,
    className: 'LRUCache',
    params: [{ name: 'operations', type: 'LRUCacheOps' }],
    returnType: 'LRUCacheOut',
    compareMode: 'exact',
    visibleCases: [
      {
        args: [
          [
            ['LRUCache', 'put', 'put', 'get', 'put', 'get', 'put', 'get', 'get', 'get'],
            [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]],
          ],
        ],
        expected: [null, null, null, 1, null, -1, null, -1, 3, 4],
        displayInput: '["LRUCache","put","put","get","put","get","put","get","get","get"], [[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]',
      },
    ],
    hiddenCases: [
      {
        args: [
          [
            ['LRUCache', 'put', 'get', 'put', 'put', 'get', 'get'],
            [[1], [2, 1], [2], [3, 2], [2, 5], [3], [2]],
          ],
        ],
        expected: [null, null, 1, null, null, -1, 5],
      },
      {
        args: [
          [
            ['LRUCache', 'put', 'put', 'get', 'put', 'put', 'get', 'get', 'get'],
            [[2], [2, 1], [1, 1], [2], [4, 1], [1, 2], [1], [2], [4]],
          ],
        ],
        expected: [null, null, null, 1, null, null, 2, -1, 1],
      },
      {
        args: [
          [
            ['LRUCache', 'get', 'put', 'put', 'get', 'put', 'get', 'get'],
            [[2], [2], [2, 6], [1, 5], [1], [1, 2], [1], [2]],
          ],
        ],
        expected: [null, -1, null, null, 5, null, 2, 6],
      },
    ],
  },

  'word-break': {
    slug: 'word-break',
    fnName: 'wordBreak',
    params: [
      { name: 's', type: 'string' },
      { name: 'wordDict', type: 'string[]' },
    ],
    returnType: 'boolean',
    compareMode: 'exact',
    visibleCases: [
      { args: ['leetcode', ['leet', 'code']], expected: true },
      { args: ['applepenapple', ['apple', 'pen']], expected: true },
    ],
    hiddenCases: [
      { args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], expected: false },
      { args: ['cars', ['car', 'ca', 'rs']], expected: true },
      { args: ['aaaaaaa', ['aaaa', 'aaa']], expected: true },
      { args: ['aaaaaaa', ['aaaa', 'aa']], expected: false },
      { args: ['a', ['b']], expected: false },
    ],
  },

  'climbing-stairs': {
    slug: 'climbing-stairs',
    fnName: 'climbStairs',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
    ],
    hiddenCases: [
      { args: [1], expected: 1 },
      { args: [4], expected: 5 },
      { args: [5], expected: 8 },
      { args: [10], expected: 89 },
      { args: [20], expected: 10946 },
      { args: [35], expected: 14930352 },
    ],
  },

  'maximum-subarray': {
    slug: 'maximum-subarray',
    fnName: 'maxSubArray',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[1]], expected: 1 },
    ],
    hiddenCases: [
      { args: [[5, 4, -1, 7, 8]], expected: 23 },
      { args: [[-1]], expected: -1 },
      { args: [[-5, -2, -9, -1, -4]], expected: -1 },
      { args: [[0, 0, 0]], expected: 0 },
      { args: [[8, -19, 5, -4, 20]], expected: 21 },
    ],
  },

  'merge-intervals': {
    slug: 'merge-intervals',
    fnName: 'merge',
    params: [{ name: 'intervals', type: 'int[][]' }],
    returnType: 'int[][]',
    compareMode: 'exact',
    visibleCases: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
    ],
    hiddenCases: [
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
      { args: [[[1, 4], [2, 3]]], expected: [[1, 4]] },
      { args: [[[1, 4], [0, 0]]], expected: [[0, 0], [1, 4]] },
      { args: [[[2, 3], [4, 5], [6, 7], [8, 9], [1, 10]]], expected: [[1, 10]] },
    ],
  },

  'search-in-rotated-sorted-array': {
    slug: 'search-in-rotated-sorted-array',
    fnName: 'search',
    params: [
      { name: 'nums', type: 'int[]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
      { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
    ],
    hiddenCases: [
      { args: [[1], 0], expected: -1 },
      { args: [[1], 1], expected: 0 },
      { args: [[3, 1], 1], expected: 1 },
      { args: [[5, 1, 3], 5], expected: 0 },
      { args: [[6, 7, 1, 2, 3, 4, 5], 6], expected: 0 },
      { args: [[4, 5, 6, 7, 8, 1, 2, 3], 8], expected: 4 },
    ],
  },

  'invert-binary-tree': {
    slug: 'invert-binary-tree',
    fnName: 'invertTree',
    params: [{ name: 'root', type: 'TreeNode' }],
    returnType: 'TreeNode',
    compareMode: 'exact',
    visibleCases: [
      { args: [[4, 2, 7, 1, 3, 6, 9]], expected: [4, 7, 2, 9, 6, 3, 1] },
    ],
    hiddenCases: [
      { args: [[]], expected: [] },
      { args: [[2, 1, 3]], expected: [2, 3, 1] },
      { args: [[1]], expected: [1] },
      { args: [[1, 2, null]], expected: [1, null, 2] },
      { args: [[5, 3, 8, 1, null, 6, 9]], expected: [5, 8, 3, 9, 6, null, 1] },
    ],
  },

  'product-of-array-except-self': {
    slug: 'product-of-array-except-self',
    fnName: 'productExceptSelf',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int[]',
    compareMode: 'exact',
    visibleCases: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
    ],
    hiddenCases: [
      { args: [[0, 0]], expected: [0, 0] },
      { args: [[2, 3]], expected: [3, 2] },
      { args: [[-1, -2, -3, -4]], expected: [-24, -12, -8, -6] },
      { args: [[5, 0, 2, 3]], expected: [0, 30, 0, 0] },
      { args: [[1, 1, 1, 1]], expected: [1, 1, 1, 1] },
    ],
  },

  'top-k-frequent-elements': {
    slug: 'top-k-frequent-elements',
    fnName: 'topKFrequent',
    params: [
      { name: 'nums', type: 'int[]' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'int[]',
    compareMode: 'unordered_array',
    visibleCases: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
      { args: [[1], 1], expected: [1] },
    ],
    hiddenCases: [
      { args: [[4, 1, -1, 2, -1, 2, 3], 2], expected: [-1, 2] },
      { args: [[5, 5, 5, 1, 2, 3, 3], 2], expected: [5, 3] },
      { args: [[10, 20, 30, 10, 20, 10], 1], expected: [10] },
      { args: [[7, 8, 9], 3], expected: [7, 8, 9] },
      { args: [[-5, -5, -5, 2, 2, 9], 2], expected: [-5, 2] },
    ],
  },

  'longest-consecutive-sequence': {
    slug: 'longest-consecutive-sequence',
    fnName: 'longestConsecutive',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
    ],
    hiddenCases: [
      { args: [[]], expected: 0 },
      { args: [[1]], expected: 1 },
      { args: [[1, 2, 0, 1]], expected: 3 },
      { args: [[-5, -4, -3, 10, 11]], expected: 3 },
      { args: [[9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]], expected: 7 },
    ],
  },

  'validate-binary-search-tree': {
    slug: 'validate-binary-search-tree',
    fnName: 'isValidBST',
    params: [{ name: 'root', type: 'TreeNode' }],
    returnType: 'boolean',
    compareMode: 'exact',
    visibleCases: [
      { args: [[2, 1, 3]], expected: true },
      { args: [[5, 1, 4, null, null, 3, 6]], expected: false },
    ],
    hiddenCases: [
      { args: [[1]], expected: true },
      { args: [[2, 2, 2]], expected: false },
      { args: [[5, 4, 6, null, null, 3, 7]], expected: false },
      { args: [[10, 5, 15, null, null, 11, 20]], expected: true },
      { args: [[-2147483648]], expected: true },
    ],
  },

  'combination-sum': {
    slug: 'combination-sum',
    fnName: 'combinationSum',
    params: [
      { name: 'candidates', type: 'int[]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'int[][]',
    compareMode: 'unordered_2d_array',
    visibleCases: [
      { args: [[2, 3, 6, 7], 7], expected: [[2, 2, 3], [7]] },
    ],
    hiddenCases: [
      { args: [[2, 3, 5], 8], expected: [[2, 2, 2, 2], [2, 3, 3], [3, 5]] },
      { args: [[2], 1], expected: [] },
      { args: [[1], 1], expected: [[1]] },
      { args: [[1], 2], expected: [[1, 1]] },
      { args: [[8, 7, 4, 3], 11], expected: [[3, 4, 4], [3, 8], [4, 7]] },
    ],
  },

  'word-search': {
    slug: 'word-search',
    fnName: 'exist',
    params: [
      { name: 'board', type: 'char[][]' },
      { name: 'word', type: 'string' },
    ],
    returnType: 'boolean',
    compareMode: 'exact',
    visibleCases: [
      {
        args: [
          [
            ['A', 'B', 'C', 'E'],
            ['S', 'F', 'C', 'S'],
            ['A', 'D', 'E', 'E'],
          ],
          'ABCCED',
        ],
        expected: true,
      },
    ],
    hiddenCases: [
      {
        args: [
          [
            ['A', 'B', 'C', 'E'],
            ['S', 'F', 'C', 'S'],
            ['A', 'D', 'E', 'E'],
          ],
          'SEE',
        ],
        expected: true,
      },
      {
        args: [
          [
            ['A', 'B', 'C', 'E'],
            ['S', 'F', 'C', 'S'],
            ['A', 'D', 'E', 'E'],
          ],
          'ABCB',
        ],
        expected: false,
      },
      { args: [[['a']], 'a'], expected: true },
      { args: [[['a', 'b'], ['c', 'd']], 'acdb'], expected: true },
      { args: [[['a', 'a']], 'aaa'], expected: false },
    ],
  },

  'minimum-window-substring': {
    slug: 'minimum-window-substring',
    fnName: 'minWindow',
    params: [
      { name: 's', type: 'string' },
      { name: 't', type: 'string' },
    ],
    returnType: 'string',
    compareMode: 'exact',
    visibleCases: [
      { args: ['ADOBECODEBANC', 'ABC'], expected: 'BANC' },
    ],
    hiddenCases: [
      { args: ['a', 'a'], expected: 'a' },
      { args: ['a', 'aa'], expected: '' },
      { args: ['ab', 'b'], expected: 'b' },
      { args: ['aa', 'aa'], expected: 'aa' },
      { args: ['cabwefgewcwaefgcf', 'cae'], expected: 'cwae' },
    ],
  },

  'median-of-two-sorted-arrays': {
    slug: 'median-of-two-sorted-arrays',
    fnName: 'findMedianSortedArrays',
    params: [
      { name: 'nums1', type: 'int[]' },
      { name: 'nums2', type: 'int[]' },
    ],
    returnType: 'double',
    compareMode: 'float_tolerance',
    visibleCases: [
      { args: [[1, 3], [2]], expected: 2.0 },
      { args: [[1, 2], [3, 4]], expected: 2.5 },
    ],
    hiddenCases: [
      { args: [[], [1]], expected: 1.0 },
      { args: [[2], []], expected: 2.0 },
      { args: [[0, 0], [0, 0]], expected: 0.0 },
      { args: [[-5, -1, 3], [-2, 0, 10]], expected: -0.5 },
      { args: [[1, 3, 5, 7], [2, 4, 6, 8, 9]], expected: 5.0 },
    ],
  },

  'house-robber': {
    slug: 'house-robber',
    fnName: 'rob',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[1, 2, 3, 1]], expected: 4 },
      { args: [[2, 7, 9, 3, 1]], expected: 12 },
    ],
    hiddenCases: [
      { args: [[0]], expected: 0 },
      { args: [[5]], expected: 5 },
      { args: [[2, 1, 1, 2]], expected: 4 },
      { args: [[1, 3, 1, 3, 100]], expected: 103 },
      { args: [[10, 5, 1, 5, 10]], expected: 21 },
    ],
  },

  'jump-game': {
    slug: 'jump-game',
    fnName: 'canJump',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'boolean',
    compareMode: 'exact',
    visibleCases: [
      { args: [[2, 3, 1, 1, 4]], expected: true },
      { args: [[3, 2, 1, 0, 4]], expected: false },
    ],
    hiddenCases: [
      { args: [[0]], expected: true },
      { args: [[0, 1]], expected: false },
      { args: [[2, 0, 0]], expected: true },
      { args: [[1, 1, 1, 0]], expected: true },
      { args: [[1, 0, 1, 0]], expected: false },
      { args: [[5, 0, 0, 0, 0, 1]], expected: true },
    ],
  },

  'daily-temperatures': {
    slug: 'daily-temperatures',
    fnName: 'dailyTemperatures',
    params: [{ name: 'temperatures', type: 'int[]' }],
    returnType: 'int[]',
    compareMode: 'exact',
    visibleCases: [
      { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
    ],
    hiddenCases: [
      { args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
      { args: [[30, 60, 90]], expected: [1, 1, 0] },
      { args: [[90, 80, 70, 60]], expected: [0, 0, 0, 0] },
      { args: [[55]], expected: [0] },
      { args: [[70, 70, 70, 71]], expected: [3, 2, 1, 0] },
    ],
  },

  'longest-increasing-subsequence': {
    slug: 'longest-increasing-subsequence',
    fnName: 'lengthOfLIS',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int',
    compareMode: 'exact',
    visibleCases: [
      { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
    ],
    hiddenCases: [
      { args: [[0, 1, 0, 3, 2, 3]], expected: 4 },
      { args: [[7, 7, 7, 7, 7, 7, 7]], expected: 1 },
      { args: [[1]], expected: 1 },
      { args: [[5, 4, 3, 2, 1]], expected: 1 },
      { args: [[1, 3, 6, 7, 9, 4, 10, 5, 6]], expected: 6 },
    ],
  },

  'spiral-matrix': {
    slug: 'spiral-matrix',
    fnName: 'spiralOrder',
    params: [{ name: 'matrix', type: 'int[][]' }],
    returnType: 'int[]',
    compareMode: 'exact',
    visibleCases: [
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
    ],
    hiddenCases: [
      { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
      { args: [[[1]]], expected: [1] },
      { args: [[[1, 2, 3, 4]]], expected: [1, 2, 3, 4] },
      { args: [[[1], [2], [3], [4]]], expected: [1, 2, 3, 4] },
      { args: [[[1, 2], [3, 4]]], expected: [1, 2, 4, 3] },
    ],
  },
  ...ARRAYS_JUDGE_SPECS,
  ...SEARCHING_ARRAYS_JUDGE_SPECS,
  ...STRINGS_JUDGE_SPECS,
  ...HASHMAP_JUDGE_SPECS,
  ...JAVA_COLLECTIONS_JUDGE_SPECS,
  ...STACK_JUDGE_SPECS,
  ...QUEUE_JUDGE_SPECS,
  ...LINKED_LIST_JUDGE_SPECS,
  ...TREES_JUDGE_SPECS,
  ...HEAP_TRIE_JUDGE_SPECS,
  ...GRAPHS_JUDGE_SPECS,
  ...CHALLENGES_JUDGE_SPECS,
  ...BMSCE_CP_JUDGE_SPECS,
  ...COMPETITIVE_CODING_JUDGE_SPECS,
  ...GATE_2027_JUDGE_SPECS,
  ...GATE_SUBJECTS_1_SPECS,
  ...GATE_SUBJECTS_2_SPECS,
};

export function getTestCasesForSpec(
  spec: ProblemJudgeSpec,
  includeHidden: boolean
): JudgeTestCase[] {
  const visible: JudgeTestCase[] = spec.visibleCases.map((vc, idx) => ({
    id: `${spec.slug}-vis-${idx + 1}`,
    name: `Sample Case ${idx + 1}`,
    args: vc.args,
    expected: vc.expected,
    isVisible: true,
    displayInput: vc.displayInput || fmtInput(spec.params, vc.args),
    displayExpected: JSON.stringify(vc.expected),
  }));

  if (!includeHidden) {
    return visible;
  }

  const hiddenRaw = [...spec.hiddenCases];
  if (spec.generateRandomCases) {
    hiddenRaw.push(...spec.generateRandomCases());
  }

  const hidden: JudgeTestCase[] = hiddenRaw.map((hc, idx) => ({
    id: `${spec.slug}-hid-${idx + 1}`,
    name: `Hidden Test Case ${idx + 1}`,
    args: hc.args,
    expected: hc.expected,
    isVisible: false,
    displayInput: '[Hidden]',
    displayExpected: '[Hidden]',
  }));

  return [...visible, ...hidden];
}

export function formatCustomInputTemplate(
  spec: ProblemJudgeSpec | null | undefined,
  examples?: Array<{ input: string; output: string }>
): string {
  if (spec && spec.visibleCases.length > 0) {
    const firstArgs = spec.visibleCases[0].args;
    return spec.params
      .map((p, idx) => `${p.name} = ${JSON.stringify(firstArgs[idx])}`)
      .join('\n');
  }
  if (examples && examples.length > 0 && examples[0].input) {
    return examples[0].input;
  }
  return '';
}

function parseFlexibleJsonLiteral(rawToken: string): { ok: true; value: any } | { ok: false; reason: string } {
  const trimmed = rawToken.trim();
  if (!trimmed) return { ok: false, reason: 'Empty value' };
  const normalized = trimmed
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bNone\b/g, 'null');
  try {
    return { ok: true, value: JSON.parse(normalized) };
  } catch {
    if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
      try {
        return { ok: true, value: trimmed.slice(1, -1) };
      } catch {
        // fall through
      }
    }
    return { ok: false, reason: `Invalid JSON literal: ${trimmed}` };
  }
}

export function parseCustomTestCases(
  rawInput: string,
  spec: ProblemJudgeSpec | null | undefined
): { cases?: JudgeTestCase[]; error?: string } {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    return { error: 'Custom input is empty. Provide one parameter per line (e.g. nums = [1,2,3]).' };
  }

  // Split optional "---" case separators or batch every paramCount lines
  const paramCount = Math.max(1, spec?.params.length ?? 0);
  const rawLines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && l !== '---');

  if (spec && spec.params.length > 0) {
    if (rawLines.length % paramCount !== 0) {
      return {
        error: `Expected a multiple of ${paramCount} non-empty line(s) (${spec.params
          .map((p) => p.name)
          .join(', ')}), got ${rawLines.length}.`,
      };
    }

    const cases: JudgeTestCase[] = [];
    for (let base = 0, caseIdx = 1; base < rawLines.length; base += paramCount, caseIdx++) {
      const args: any[] = [];
      for (let pIdx = 0; pIdx < paramCount; pIdx++) {
        const rawLine = rawLines[base + pIdx];
        const eqMatch = rawLine.match(/^[a-zA-Z_$][a-zA-Z0-9_$]*\s*=\s*(.+)$/);
        const valuePart = eqMatch ? eqMatch[1] : rawLine;
        const parsed = parseFlexibleJsonLiteral(valuePart);
        if (!parsed.ok) {
          return {
            error: `Custom Case ${caseIdx} (${spec.params[pIdx].name}): ${parsed.reason}`,
          };
        }
        args.push(parsed.value);
      }

      cases.push({
        id: `${spec.slug}-custom-${caseIdx}`,
        name: `Custom Case ${caseIdx}`,
        args,
        expected: undefined,
        isVisible: true,
        isCustom: true,
        displayInput: fmtInput(spec.params, args),
        displayExpected: '(Custom Output)',
      });
    }
    return { cases };
  }

  // Fallback for unknown custom problems: each line (or comma-assigned pairs) is 1 case
  const args: any[] = [];
  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i];
    const eqMatch = rawLine.match(/^[a-zA-Z_$][a-zA-Z0-9_$]*\s*=\s*(.+)$/);
    const parsed = parseFlexibleJsonLiteral(eqMatch ? eqMatch[1] : rawLine);
    if (!parsed.ok) {
      return { error: `Line ${i + 1}: ${parsed.reason}` };
    }
    args.push(parsed.value);
  }

  return {
    cases: [
      {
        id: 'custom-1',
        name: 'Custom Case 1',
        args,
        expected: undefined,
        isVisible: true,
        isCustom: true,
        displayInput: rawLines.join(', '),
        displayExpected: '(Custom Output)',
      },
    ],
  };
}

function tsType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int':
    case 'double':
      return 'number';
    case 'boolean':
      return 'boolean';
    case 'string':
      return 'string';
    case 'int[]':
      return 'number[]';
    case 'int[][]':
      return 'number[][]';
    case 'string[]':
      return 'string[]';
    case 'string[][]':
      return 'string[][]';
    case 'char[][]':
      return 'string[][]';
    case 'ListNode':
      return 'ListNode | null';
    case 'ListNode[]':
      return 'Array<ListNode | null>';
    case 'TreeNode':
      return 'TreeNode | null';
    default:
      return 'any';
  }
}

function cppType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int':
      return 'int';
    case 'double':
      return 'double';
    case 'boolean':
      return 'bool';
    case 'string':
      return 'string';
    case 'int[]':
      return 'vector<int>';
    case 'int[][]':
      return 'vector<vector<int>>';
    case 'string[]':
      return 'vector<string>';
    case 'string[][]':
      return 'vector<vector<string>>';
    case 'char[][]':
      return 'vector<vector<char>>';
    case 'ListNode':
      return 'ListNode*';
    case 'ListNode[]':
      return 'vector<ListNode*>';
    case 'TreeNode':
      return 'TreeNode*';
    default:
      return 'int';
  }
}

function javaType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int':
      return 'int';
    case 'double':
      return 'double';
    case 'boolean':
      return 'boolean';
    case 'string':
      return 'String';
    case 'int[]':
      return 'int[]';
    case 'int[][]':
      return 'int[][]';
    case 'string[]':
      return 'String[]';
    case 'string[][]':
      return 'List<List<String>>';
    case 'char[][]':
      return 'char[][]';
    case 'ListNode':
      return 'ListNode';
    case 'ListNode[]':
      return 'ListNode[]';
    case 'TreeNode':
      return 'TreeNode';
    default:
      return 'int';
  }
}

function pyType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int':
      return 'int';
    case 'double':
      return 'float';
    case 'boolean':
      return 'bool';
    case 'string':
      return 'str';
    case 'int[]':
      return 'List[int]';
    case 'int[][]':
      return 'List[List[int]]';
    case 'string[]':
      return 'List[str]';
    case 'string[][]':
      return 'List[List[str]]';
    case 'char[][]':
      return 'List[List[str]]';
    case 'ListNode':
      return 'Optional[ListNode]';
    case 'ListNode[]':
      return 'List[Optional[ListNode]]';
    case 'TreeNode':
      return 'Optional[TreeNode]';
    default:
      return 'Any';
  }
}

function goType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int':
      return 'int';
    case 'double':
      return 'float64';
    case 'boolean':
      return 'bool';
    case 'string':
      return 'string';
    case 'int[]':
      return '[]int';
    case 'int[][]':
      return '[][]int';
    case 'string[]':
      return '[]string';
    case 'string[][]':
      return '[][]string';
    case 'char[][]':
      return '[][]byte';
    case 'ListNode':
      return '*ListNode';
    case 'ListNode[]':
      return '[]*ListNode';
    case 'TreeNode':
      return '*TreeNode';
    default:
      return 'int';
  }
}

function rustType(t: ParamType | ReturnType, isParam: boolean): string {
  switch (t) {
    case 'int':
      return 'i32';
    case 'double':
      return 'f64';
    case 'boolean':
      return 'bool';
    case 'string':
      return 'String';
    case 'int[]':
      return 'Vec<i32>';
    case 'int[][]':
      return 'Vec<Vec<i32>>';
    case 'string[]':
      return 'Vec<String>';
    case 'string[][]':
      return 'Vec<Vec<String>>';
    case 'char[][]':
      return 'Vec<Vec<char>>';
    case 'ListNode':
      return isParam ? 'Option<Box<ListNode>>' : 'Option<Box<ListNode>>';
    case 'ListNode[]':
      return 'Vec<Option<Box<ListNode>>>';
    case 'TreeNode':
      return 'Option<Rc<RefCell<TreeNode>>>';
    default:
      return 'i32';
  }
}

function csharpType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int': return 'int';
    case 'double': return 'double';
    case 'boolean': return 'bool';
    case 'string': return 'string';
    case 'int[]': return 'int[]';
    case 'int[][]': return 'int[][]';
    case 'string[]': return 'string[]';
    case 'string[][]': return 'IList<IList<string>>';
    case 'char[][]': return 'char[][]';
    case 'ListNode': return 'ListNode';
    case 'ListNode[]': return 'ListNode[]';
    case 'TreeNode': return 'TreeNode';
    default: return 'int';
  }
}

function kotlinType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int': return 'Int';
    case 'double': return 'Double';
    case 'boolean': return 'Boolean';
    case 'string': return 'String';
    case 'int[]': return 'IntArray';
    case 'int[][]': return 'Array<IntArray>';
    case 'string[]': return 'Array<String>';
    case 'string[][]': return 'List<List<String>>';
    case 'char[][]': return 'Array<CharArray>';
    case 'ListNode': return 'ListNode?';
    case 'ListNode[]': return 'Array<ListNode?>';
    case 'TreeNode': return 'TreeNode?';
    default: return 'Int';
  }
}

function swiftType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int': return 'Int';
    case 'double': return 'Double';
    case 'boolean': return 'Bool';
    case 'string': return 'String';
    case 'int[]': return '[Int]';
    case 'int[][]': return '[[Int]]';
    case 'string[]': return '[String]';
    case 'string[][]': return '[[String]]';
    case 'char[][]': return '[[Character]]';
    case 'ListNode': return 'ListNode?';
    case 'ListNode[]': return '[ListNode?]';
    case 'TreeNode': return 'TreeNode?';
    default: return 'Int';
  }
}

function scalaType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int': return 'Int';
    case 'double': return 'Double';
    case 'boolean': return 'Boolean';
    case 'string': return 'String';
    case 'int[]': return 'Array[Int]';
    case 'int[][]': return 'Array[Array[Int]]';
    case 'string[]': return 'Array[String]';
    case 'string[][]': return 'List[List[String]]';
    case 'char[][]': return 'Array[Array[Char]]';
    case 'ListNode': return 'ListNode';
    case 'ListNode[]': return 'Array[ListNode]';
    case 'TreeNode': return 'TreeNode';
    default: return 'Int';
  }
}

function dartType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int': return 'int';
    case 'double': return 'double';
    case 'boolean': return 'bool';
    case 'string': return 'String';
    case 'int[]': return 'List<int>';
    case 'int[][]': return 'List<List<int>>';
    case 'string[]': return 'List<String>';
    case 'string[][]': return 'List<List<String>>';
    case 'char[][]': return 'List<List<String>>';
    case 'ListNode': return 'ListNode?';
    case 'ListNode[]': return 'List<ListNode?>';
    case 'TreeNode': return 'TreeNode?';
    default: return 'int';
  }
}

function defaultReturnLiteral(ret: ReturnType, lang: SupportedLanguage): string {
  if (lang === 'python') {
    if (ret === 'boolean') return 'False';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    if (ret === 'ListNode' || ret === 'TreeNode') return 'None';
    return '[]';
  }
  if (lang === 'ruby') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    if (ret === 'ListNode' || ret === 'TreeNode') return 'nil';
    return '[]';
  }
  if (lang === 'php') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    if (ret === 'ListNode' || ret === 'TreeNode') return 'null';
    return '[]';
  }
  if (lang === 'java') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    if (ret === 'int[]') return 'new int[0]';
    if (ret === 'int[][]') return 'new int[0][0]';
    if (ret === 'string[][]') return 'new ArrayList<>()';
    return 'null';
  }
  if (lang === 'csharp') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    if (ret === 'int[]') return 'new int[0]';
    if (ret === 'int[][]') return 'new int[0][]';
    if (ret === 'string[][]') return 'new List<IList<string>>()';
    return 'null';
  }
  if (lang === 'kotlin') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    if (ret === 'int[]') return 'intArrayOf()';
    if (ret === 'int[][]') return 'emptyArray()';
    if (ret === 'string[][]') return 'emptyList()';
    return 'null';
  }
  if (lang === 'swift' || lang === 'dart') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    if (ret === 'ListNode' || ret === 'TreeNode') return 'nil'.replace('nil', lang === 'dart' ? 'null' : 'nil');
    return '[]';
  }
  if (lang === 'scala') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    if (ret === 'int[]') return 'Array.emptyIntArray';
    if (ret === 'int[][]') return 'Array.empty';
    if (ret === 'string[][]') return 'Nil';
    return 'null';
  }
  if (lang === 'cpp') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    if (ret === 'ListNode' || ret === 'TreeNode') return 'nullptr';
    return '{}';
  }
  if (lang === 'go') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int' || ret === 'double') return '0';
    if (ret === 'string') return '""';
    return 'nil';
  }
  if (lang === 'rust') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return 'String::new()';
    if (ret === 'ListNode' || ret === 'TreeNode') return 'None';
    return 'vec![]';
  }
  if (lang === 'c') {
    if (ret === 'boolean') return 'false';
    if (ret === 'int') return '0';
    if (ret === 'double') return '0.0';
    if (ret === 'string') return '""';
    return 'NULL';
  }
  // JS / TS
  if (ret === 'boolean') return 'false';
  if (ret === 'int' || ret === 'double') return '0';
  if (ret === 'string') return '""';
  if (ret === 'ListNode' || ret === 'TreeNode') return 'null';
  return '[]';
}

export function getProblemStarterCode(
  problem: {
    slug?: string;
    title: string;
    starterCode?: Record<string, string>;
  },
  lang: SupportedLanguage
): string {
  if (problem.starterCode && problem.starterCode[lang]) {
    return problem.starterCode[lang];
  }

  const spec = problem.slug ? PROBLEM_JUDGE_SPECS[problem.slug] : undefined;

  if (spec?.isClassDesign && spec.className === 'LRUCache') {
    switch (lang) {
      case 'python':
        return `class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n\n    def get(self, key: int) -> int:\n        return -1\n\n    def put(self, key: int, value: int) -> None:\n        pass`;
      case 'java':
        return `class LRUCache {\n    public LRUCache(int capacity) {\n    }\n\n    public int get(int key) {\n        return -1;\n    }\n\n    public void put(int key, int value) {\n    }\n}`;
      case 'cpp':
        return `class LRUCache {\npublic:\n    LRUCache(int capacity) {\n    }\n\n    int get(int key) {\n        return -1;\n    }\n\n    void put(int key, int value) {\n    }\n};`;
      case 'csharp':
        return `public class LRUCache {\n    public LRUCache(int capacity) {\n    }\n\n    public int Get(int key) {\n        return -1;\n    }\n\n    public void Put(int key, int value) {\n    }\n}`;
      case 'kotlin':
        return `class LRUCache(capacity: Int) {\n    fun get(key: Int): Int {\n        return -1\n    }\n\n    fun put(key: Int, value: Int) {\n    }\n}`;
      case 'swift':
        return `class LRUCache {\n    init(_ capacity: Int) {\n    }\n\n    func get(_ key: Int) -> Int {\n        return -1\n    }\n\n    func put(_ key: Int, _ value: Int) {\n    }\n}`;
      case 'ruby':
        return `class LRUCache\n  def initialize(capacity)\n  end\n\n  def get(key)\n    -1\n  end\n\n  def put(key, value)\n  end\nend`;
      case 'php':
        return `class LRUCache {\n    function __construct($capacity) {\n    }\n\n    function get($key) {\n        return -1;\n    }\n\n    function put($key, $value) {\n    }\n}`;
      case 'scala':
        return `class LRUCache(_capacity: Int) {\n    def get(key: Int): Int = {\n        -1\n    }\n\n    def put(key: Int, value: Int): Unit = {\n    }\n}`;
      case 'dart':
        return `class LRUCache {\n  LRUCache(int capacity) {\n  }\n\n  int get(int key) {\n    return -1;\n  }\n\n  void put(int key, int value) {\n  }\n}`;
      case 'javascript':
        return `class LRUCache {\n  /**\n   * @param {number} capacity\n   */\n  constructor(capacity) {\n  }\n\n  /**\n   * @param {number} key\n   * @return {number}\n   */\n  get(key) {\n    return -1;\n  }\n\n  /**\n   * @param {number} key\n   * @param {number} value\n   * @return {void}\n   */\n  put(key, value) {\n  }\n}`;
      case 'typescript':
      default:
        return `class LRUCache {\n  constructor(capacity: number) {\n  }\n\n  get(key: number): number {\n    return -1;\n  }\n\n  put(key: number, value: number): void {\n  }\n}`;
    }
  }

  if (spec) {
    const { fnName, params, returnType } = spec;
    const defRet = defaultReturnLiteral(returnType, lang);

    switch (lang) {
      case 'typescript': {
        const sig = params.map((p) => `${p.name}: ${tsType(p.type)}`).join(', ');
        return `function ${fnName}(${sig}): ${tsType(returnType)} {\n  // Write your solution here\n  return ${defRet};\n}`;
      }
      case 'javascript': {
        const sig = params.map((p) => p.name).join(', ');
        return `/**\n * @return {${tsType(returnType)}}\n */\nvar ${fnName} = function(${sig}) {\n  // Write your solution here\n  return ${defRet};\n};`;
      }
      case 'python': {
        const sig = ['self', ...params.map((p) => `${p.name}: ${pyType(p.type)}`)].join(', ');
        return `class Solution:\n    def ${fnName}(${sig}) -> ${pyType(returnType)}:\n        # Write your solution here\n        return ${defRet}`;
      }
      case 'java': {
        const sig = params.map((p) => `${javaType(p.type)} ${p.name}`).join(', ');
        return `class Solution {\n    public ${javaType(returnType)} ${fnName}(${sig}) {\n        // Write your solution here\n        return ${defRet};\n    }\n}`;
      }
      case 'cpp': {
        const sig = params
          .map((p) =>
            p.type.includes('[]') || p.type === 'string'
              ? `${cppType(p.type)}& ${p.name}`
              : `${cppType(p.type)} ${p.name}`
          )
          .join(', ');
        return `class Solution {\npublic:\n    ${cppType(returnType)} ${fnName}(${sig}) {\n        // Write your solution here\n        return ${defRet};\n    }\n};`;
      }
      case 'go': {
        const sig = params.map((p) => `${p.name} ${goType(p.type)}`).join(', ');
        return `func ${fnName}(${sig}) ${goType(returnType)} {\n    // Write your solution here\n    return ${defRet}\n}`;
      }
      case 'rust': {
        const sig = params.map((p) => `${p.name}: ${rustType(p.type, true)}`).join(', ');
        return `impl Solution {\n    pub fn ${fnName}(${sig}) -> ${rustType(returnType, false)} {\n        // Write your solution here\n        ${defRet}\n    }\n}`;
      }
      case 'c': {
        const cParams = params
          .map((p) => {
            if (p.type === 'int[]') return `int* ${p.name}, int ${p.name}Size`;
            if (p.type === 'string') return `char* ${p.name}`;
            if (p.type === 'int') return `int ${p.name}`;
            return `int* ${p.name}, int ${p.name}Size`;
          })
          .join(', ');
        const retSizeArg = returnType === 'int[]' ? (cParams ? ', int* returnSize' : 'int* returnSize') : '';
        const cRet =
          returnType === 'int[]'
            ? 'int*'
            : returnType === 'boolean'
            ? 'bool'
            : returnType === 'double'
            ? 'double'
            : returnType === 'string'
            ? 'char*'
            : 'int';
        const extra = returnType === 'int[]' ? '    *returnSize = 0;\n' : '';
        return `${cRet} ${fnName}(${cParams}${retSizeArg}) {\n    // Write your solution here\n${extra}    return ${defRet};\n}`;
      }
      case 'csharp': {
        const sig = params.map((p) => `${csharpType(p.type)} ${p.name}`).join(', ');
        return `public class Solution {\n    public ${csharpType(returnType)} ${fnName}(${sig}) {\n        // Write your solution here\n        return ${defRet};\n    }\n}`;
      }
      case 'kotlin': {
        const sig = params.map((p) => `${p.name}: ${kotlinType(p.type)}`).join(', ');
        return `class Solution {\n    fun ${fnName}(${sig}): ${kotlinType(returnType)} {\n        // Write your solution here\n        return ${defRet}\n    }\n}`;
      }
      case 'swift': {
        const sig = params.map((p) => `_ ${p.name}: ${swiftType(p.type)}`).join(', ');
        return `class Solution {\n    func ${fnName}(${sig}) -> ${swiftType(returnType)} {\n        // Write your solution here\n        return ${defRet}\n    }\n}`;
      }
      case 'ruby': {
        const sig = params.map((p) => p.name).join(', ');
        return `def ${fnName}(${sig})\n  # Write your solution here\n  ${defRet}\nend`;
      }
      case 'php': {
        const sig = params.map((p) => `$${p.name}`).join(', ');
        return `class Solution {\n    function ${fnName}(${sig}) {\n        // Write your solution here\n        return ${defRet};\n    }\n}`;
      }
      case 'scala': {
        const sig = params.map((p) => `${p.name}: ${scalaType(p.type)}`).join(', ');
        return `object Solution {\n    def ${fnName}(${sig}): ${scalaType(returnType)} = {\n        // Write your solution here\n        ${defRet}\n    }\n}`;
      }
      case 'dart': {
        const sig = params.map((p) => `${dartType(p.type)} ${p.name}`).join(', ');
        return `class Solution {\n  ${dartType(returnType)} ${fnName}(${sig}) {\n    // Write your solution here\n    return ${defRet};\n  }\n}`;
      }
    }
  }

  // Fallback for custom or non-curated problems
  const fnName =
    problem.title
      .trim()
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .split(' ')
      .filter(Boolean)
      .map((word, index) =>
        index === 0
          ? word.toLowerCase()
          : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      )
      .join('') || 'solve';

  switch (lang) {
    case 'c':
      return `int* ${fnName}(int* nums, int numsSize, int* returnSize) {\n    // Write your solution here\n    *returnSize = 0;\n    return NULL;\n}`;
    case 'javascript':
      return `var ${fnName} = function(input) {\n  // Write your solution here\n  return null;\n};`;
    case 'go':
      return `func ${fnName}(input []int) int {\n    // Write your solution here\n    return 0\n}`;
    case 'rust':
      return `impl Solution {\n    pub fn ${fnName}(nums: Vec<i32>) -> i32 {\n        // Write your solution here\n        0\n    }\n}`;
    case 'cpp':
      return `class Solution {\npublic:\n    int ${fnName}(vector<int>& nums) {\n        // Write your solution here\n        return 0;\n    }\n};`;
    case 'java':
      return `class Solution {\n    public int ${fnName}(int[] nums) {\n        // Write your solution here\n        return 0;\n    }\n}`;
    case 'python':
      return `class Solution:\n    def ${fnName}(self, nums: List[int]) -> int:\n        # Write your solution here\n        return 0`;
    case 'csharp':
      return `public class Solution {\n    public int ${fnName}(int[] nums) {\n        // Write your solution here\n        return 0;\n    }\n}`;
    case 'kotlin':
      return `class Solution {\n    fun ${fnName}(nums: IntArray): Int {\n        // Write your solution here\n        return 0\n    }\n}`;
    case 'swift':
      return `class Solution {\n    func ${fnName}(_ nums: [Int]) -> Int {\n        // Write your solution here\n        return 0\n    }\n}`;
    case 'ruby':
      return `def ${fnName}(nums)\n  # Write your solution here\n  0\nend`;
    case 'php':
      return `class Solution {\n    function ${fnName}($nums) {\n        // Write your solution here\n        return 0;\n    }\n}`;
    case 'scala':
      return `object Solution {\n    def ${fnName}(nums: Array[Int]): Int = {\n        // Write your solution here\n        0\n    }\n}`;
    case 'dart':
      return `class Solution {\n  int ${fnName}(List<int> nums) {\n    // Write your solution here\n    return 0;\n  }\n}`;
    case 'typescript':
    default:
      return `function ${fnName}(input: any): any {\n  // Write your solution here\n  return null;\n}`;
  }
}
