import type { MicroCourse } from './types';

export const BMSCE_CP_1_C_CORE_COURSE: MicroCourse = {
  id: 'course-cp-bmsce-1-c-core',
  slug: 'cp-bmsce-c-core',
  title: 'CP I: BMSCE Sessions 1–3 — Fundamentals, Recursion & Arrays',
  subtitle:
    'BMSCE 23BS4AECPP Part A (Sessions 1–3): Data types, bitwise & control flow, recursion & memory thinking, pointer/array/string manipulation.',
  kind: 'competitive',
  programId: 'competitive-coding',
  subCourseId: 'competitive-coding',
  subCourseTitle: 'Competitive Coding',
  topicsCovered: ['Session 1: Control Flow & Bits', 'Session 2: Functions & Recursion', 'Session 3: Arrays & Strings'],
  totalProblems: 12,
  modules: [
    {
      id: 'bmsce-s01-types-control',
      order: 1,
      title: 'Session 1: Data Types, Operators & Control Flow',
      iterationFocus: 'Type casting, arithmetic/bitwise/relational operators, branching rules & loop simulations',
      problemCount: 4,
    },
    {
      id: 'bmsce-s02-functions-recursion',
      order: 2,
      title: 'Session 2: Functions, Recursion & Memory Management',
      iterationFocus: 'Modular helper functions, tail/non-tail recursion, divide-and-conquer & stack depth patterns',
      problemCount: 4,
    },
    {
      id: 'bmsce-s03-pointers-arrays-strings',
      order: 3,
      title: 'Session 3: Pointers, Arrays & Strings',
      iterationFocus: 'In-place pointer arithmetic, 2D matrix transforms, string comparisons & memory-safe compaction',
      problemCount: 4,
    },
  ],
  problems: [
    // Session 1
    {
      id: 'bmsce-01-01',
      order: 1,
      slug: 'mc-bms-tier-bill',
      title: 'Progressive Utility Billing Calculator',
      difficulty: 'Easy',
      moduleId: 'bmsce-s01-types-control',
      iterationTag: 'BMSCE S1 · Conditionals & Slabs',
      description:
        'Compute electricity bill integer total from units consumed: first 100 units at 2/unit, next 100 units (101–200) at 3/unit, next 100 units (201–300) at 5/unit, and any units above 300 at 8/unit.',
      examples: [
        { input: 'units = 50', output: '100' },
        { input: 'units = 250', output: '750', explanation: '100*2 + 100*3 + 50*5 = 750.' },
        { input: 'units = 320', output: '1160', explanation: '200 + 300 + 500 + 20*8 = 1160.' },
      ],
      constraints: ['0 <= units <= 10^5'],
    },
    {
      id: 'bmsce-01-02',
      order: 2,
      slug: 'mc-bms-count-set-bits',
      title: 'Bitwise Popcount Audit',
      difficulty: 'Easy',
      moduleId: 'bmsce-s01-types-control',
      iterationTag: 'BMSCE S1 · Bitwise Operators & Loops',
      description:
        'Given a non-negative integer n representing a hardware status register, return the count of active (1) bits in its binary representation.',
      examples: [
        { input: 'n = 11', output: '3', explanation: '11 is 1011 in binary.' },
        { input: 'n = 0', output: '0' },
        { input: 'n = 255', output: '8' },
      ],
      constraints: ['0 <= n <= 2^31 - 1'],
    },
    {
      id: 'bmsce-01-03',
      order: 3,
      slug: 'mc-bms-power-of-two',
      title: 'Memory Alignment Power-of-Two Check',
      difficulty: 'Easy',
      moduleId: 'bmsce-s01-types-control',
      iterationTag: 'BMSCE S1 · Bitwise Trick (n & (n - 1))',
      description:
        'Determine whether requested buffer size n is strictly positive and an exact power of two.',
      examples: [
        { input: 'n = 16', output: 'true' },
        { input: 'n = 0', output: 'false' },
        { input: 'n = 18', output: 'false' },
      ],
      constraints: ['-10^9 <= n <= 10^9'],
    },
    {
      id: 'bmsce-01-04',
      order: 4,
      slug: 'mc-bms-reverse-digits',
      title: 'Overflow-Safe Integer Reversal',
      difficulty: 'Medium',
      moduleId: 'bmsce-s01-types-control',
      iterationTag: 'BMSCE S1 · Modulo Loops & Casting Bounds',
      description:
        'Reverse the decimal digits of signed 32-bit integer x preserving its sign. If reversing overflows [-2^31, 2^31 - 1], return 0.',
      examples: [
        { input: 'x = 123', output: '321' },
        { input: 'x = -450', output: '-54' },
        { input: 'x = 1534236469', output: '0' },
      ],
      constraints: ['-2^31 <= x <= 2^31 - 1'],
    },
    // Session 2
    {
      id: 'bmsce-02-01',
      order: 5,
      slug: 'mc-bms-digital-root',
      title: 'Tail-Recursive Digital Root',
      difficulty: 'Easy',
      moduleId: 'bmsce-s02-functions-recursion',
      iterationTag: 'BMSCE S2 · Tail Recursion / O(1) Formula',
      description:
        'Repeatedly sum the decimal digits of non-negative integer num until a single digit remains, and return that digit.',
      examples: [
        { input: 'num = 38', output: '2', explanation: '3+8=11 -> 1+1=2.' },
        { input: 'num = 0', output: '0' },
        { input: 'num = 999', output: '9' },
      ],
      constraints: ['0 <= num <= 2^31 - 1'],
    },
    {
      id: 'bmsce-02-02',
      order: 6,
      slug: 'mc-bms-hanoi-moves',
      title: 'Tower of Hanoi Minimum Moves',
      difficulty: 'Easy',
      moduleId: 'bmsce-s02-functions-recursion',
      iterationTag: 'BMSCE S2 · Classic Non-Tail Recursion',
      description:
        'Return the minimum number of disk moves required to transfer n disks between pegs following Tower of Hanoi rules.',
      examples: [
        { input: 'n = 1', output: '1' },
        { input: 'n = 3', output: '7' },
        { input: 'n = 4', output: '15' },
      ],
      constraints: ['0 <= n <= 30'],
    },
    {
      id: 'bmsce-02-03',
      order: 7,
      slug: 'mc-bms-subset-sum-exists',
      title: 'Recursive Subset Target Feasibility',
      difficulty: 'Medium',
      moduleId: 'bmsce-s02-functions-recursion',
      iterationTag: 'BMSCE S2 · Include/Exclude Recursion Tree',
      description:
        'Given integer array nums and target sum target, return true if any subset of nums adds up exactly to target (empty subset sums to 0).',
      examples: [
        { input: 'nums = [3,34,4,12,5,2], target = 9', output: 'true' },
        { input: 'nums = [3,34,4,12,5,2], target = 30', output: 'false' },
        { input: 'nums = [1,2,3], target = 0', output: 'true' },
      ],
      constraints: ['1 <= nums.length <= 20', '0 <= nums[i] <= 1000'],
    },
    {
      id: 'bmsce-02-04',
      order: 8,
      slug: 'mc-bms-josephus-survivor',
      title: 'Josephus Elimination Survivor',
      difficulty: 'Medium',
      moduleId: 'bmsce-s02-functions-recursion',
      iterationTag: 'BMSCE S2 · Recursive Modular Recurrence',
      description:
        'n participants numbered 1..n stand in a circle. Every k-th participant is eliminated until one remains. Return the 1-based label of the survivor.',
      examples: [
        { input: 'n = 5, k = 2', output: '3' },
        { input: 'n = 6, k = 5', output: '1' },
        { input: 'n = 1, k = 3', output: '1' },
      ],
      constraints: ['1 <= n, k <= 10^4'],
    },
    // Session 3
    {
      id: 'bmsce-03-01',
      order: 9,
      slug: 'mc-bms-rotate-matrix-90',
      title: 'Rotate 2D Matrix 90° Clockwise',
      difficulty: 'Medium',
      moduleId: 'bmsce-s03-pointers-arrays-strings',
      iterationTag: 'BMSCE S3 · 2D Array Transpose + Row Reverse',
      description:
        'Given an n × n integer matrix, return the matrix rotated 90 degrees clockwise.',
      examples: [
        { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[[7,4,1],[8,5,2],[9,6,3]]' },
        { input: 'matrix = [[1,2],[3,4]]', output: '[[3,1],[4,2]]' },
        { input: 'matrix = [[5]]', output: '[[5]]' },
      ],
      constraints: ['1 <= n <= 20'],
    },
    {
      id: 'bmsce-03-02',
      order: 10,
      slug: 'mc-bms-reverse-words',
      title: 'Normalize & Reverse Words in String',
      difficulty: 'Medium',
      moduleId: 'bmsce-s03-pointers-arrays-strings',
      iterationTag: 'BMSCE S3 · Pointer Tokenization & Compaction',
      description:
        'Reverse the order of words in string s while collapsing multiple spaces into single spaces and trimming leading/trailing whitespace.',
      examples: [
        { input: 's = "the sky is blue"', output: '"blue is sky the"' },
        { input: 's = "  hello world  "', output: '"world hello"' },
        { input: 's = "a good   example"', output: '"example good a"' },
      ],
      constraints: ['1 <= s.length <= 10^4'],
    },
    {
      id: 'bmsce-03-03',
      order: 11,
      slug: 'mc-bms-string-compress',
      title: 'Run-Length String Compression Length',
      difficulty: 'Medium',
      moduleId: 'bmsce-s03-pointers-arrays-strings',
      iterationTag: 'BMSCE S3 · Two-Pointer Char Buffer Compaction',
      description:
        'Compress consecutive repeating characters in string s: replace runs of length c > 1 with char followed by decimal digits of c (single chars stay length 1). Return the compressed string.',
      examples: [
        { input: 's = "aaabbcccc"', output: '"a3b2c4"' },
        { input: 's = "abcd"', output: '"abcd"' },
        { input: 's = "aaaaaaaaaaaa"', output: '"a12"' },
      ],
      constraints: ['1 <= s.length <= 10^4'],
    },
    {
      id: 'bmsce-03-04',
      order: 12,
      slug: 'mc-bms-diagonal-sum',
      title: 'Matrix Primary & Secondary Diagonal Sum',
      difficulty: 'Easy',
      moduleId: 'bmsce-s03-pointers-arrays-strings',
      iterationTag: 'BMSCE S3 · 2D Pointer Indexing',
      description:
        'Given a square matrix mat, return the sum of its primary and secondary diagonals counting the center cell only once when n is odd.',
      examples: [
        { input: 'mat = [[1,2,3],[4,5,6],[7,8,9]]', output: '25' },
        { input: 'mat = [[1,1],[1,1]]', output: '4' },
        { input: 'mat = [[5]]', output: '5' },
      ],
      constraints: ['1 <= mat.length <= 100'],
    },
  ],
};

export const BMSCE_CP_2_STRUCTS_LISTS_COURSE: MicroCourse = {
  id: 'course-cp-bmsce-2-structs-lists',
  slug: 'cp-bmsce-structs-lists',
  title: 'CP II: BMSCE Sessions 4–5 — Structs, Bit Fields & Linked Lists',
  subtitle:
    'BMSCE 23BS4AECPP Part A (Sessions 4–5): Structured record packing, bit-field framing, file record serialization & linked list pointer surgery in C.',
  kind: 'competitive',
  programId: 'competitive-coding',
  subCourseId: 'competitive-coding',
  subCourseTitle: 'Competitive Coding',
  topicsCovered: ['Session 4: Structs, Bit Fields & Files', 'Session 5: Singly/Doubly/Circular Lists'],
  totalProblems: 6,
  modules: [
    {
      id: 'bmsce-s04-structs-files',
      order: 1,
      title: 'Session 4: Structures, Unions & File Handling',
      iterationFocus: 'Struct-like record aggregation, bit-field packing/unpacking & CSV/stream framing',
      problemCount: 3,
    },
    {
      id: 'bmsce-s05-linked-lists-c',
      order: 2,
      title: 'Session 5: Linked Lists in C',
      iterationFocus: 'In-place reversal, middle node lookup & merging sorted dynamic pointer chains',
      problemCount: 3,
    },
  ],
  problems: [
    // Session 4
    {
      id: 'bmsce-04-01',
      order: 1,
      slug: 'mc-bms-pack-packet-header',
      title: 'Bit-Field Packet Header Encoder',
      difficulty: 'Easy',
      moduleId: 'bmsce-s04-structs-files',
      iterationTag: 'BMSCE S4 · Struct Bit Fields Packing',
      description:
        'Pack three header fields into one 16-bit integer: version (top 4 bits, 0..15), flags (middle 4 bits, 0..15), and length (lowest 8 bits, 0..255). Return the packed integer.',
      examples: [
        { input: 'version = 1, flags = 3, length = 10', output: '4874', explanation: '(1<<12)|(3<<8)|10 = 4096+768+10 = 4874.' },
        { input: 'version = 0, flags = 0, length = 255', output: '255' },
        { input: 'version = 15, flags = 15, length = 0', output: '65280' },
      ],
      constraints: ['0 <= version, flags <= 15', '0 <= length <= 255'],
    },
    {
      id: 'bmsce-04-02',
      order: 2,
      slug: 'mc-bms-struct-rank-records',
      title: 'Student Struct Leaderboard Sort',
      difficulty: 'Medium',
      moduleId: 'bmsce-s04-structs-files',
      iterationTag: 'BMSCE S4 · Struct Array Multi-Key Sort',
      description:
        'Each record [id, marks, age] represents a student struct. Sort by marks descending, then age ascending, then id ascending. Return the ordered array of student IDs.',
      examples: [
        { input: 'records = [[101,85,20],[102,90,21],[103,90,19]]', output: '[103,102,101]' },
        { input: 'records = [[2,50,18],[1,50,18]]', output: '[1,2]' },
        { input: 'records = [[7,100,22]]', output: '[7]' },
      ],
      constraints: ['1 <= records.length <= 10^4'],
    },
    {
      id: 'bmsce-04-03',
      order: 3,
      slug: 'mc-bms-parse-file-sum',
      title: 'Serialized Transaction File Aggregator',
      difficulty: 'Easy',
      moduleId: 'bmsce-s04-structs-files',
      iterationTag: 'BMSCE S4 · File Record Parsing (CREDIT/DEBIT)',
      description:
        'Each line in lines represents a persisted ledger record formatted as "C:<amount>" (credit) or "D:<amount>" (debit), possibly with extra spaces or malformed blank lines (ignore blank lines). Return the final net balance starting from 0.',
      examples: [
        { input: 'lines = ["C:500","D:120","C:50"]', output: '430' },
        { input: 'lines = ["D:200","","D:50"]', output: '-250' },
        { input: 'lines = []', output: '0' },
      ],
      constraints: ['0 <= lines.length <= 10^4'],
    },
    // Session 5
    {
      id: 'bmsce-05-01',
      order: 4,
      slug: 'mc-bms-ll-reverse',
      title: 'Reverse Singly Linked List In-Place',
      difficulty: 'Easy',
      moduleId: 'bmsce-s05-linked-lists-c',
      iterationTag: 'BMSCE S5 · 3-Pointer List Reversal',
      description:
        'Given the head of a singly linked list, reverse all node links in-place and return the new head.',
      examples: [
        { input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]' },
        { input: 'head = [1,2]', output: '[2,1]' },
        { input: 'head = []', output: '[]' },
      ],
      constraints: ['0 <= nodes <= 5000'],
    },
    {
      id: 'bmsce-05-02',
      order: 5,
      slug: 'mc-bms-ll-middle',
      title: 'Find Middle Node of Linked List',
      difficulty: 'Easy',
      moduleId: 'bmsce-s05-linked-lists-c',
      iterationTag: 'BMSCE S5 · Slow/Fast Pointer Traversal',
      description:
        'Return the sublist starting from the middle node of head. If there are two middle nodes (even length), return the second middle node.',
      examples: [
        { input: 'head = [1,2,3,4,5]', output: '[3,4,5]' },
        { input: 'head = [1,2,3,4,5,6]', output: '[4,5,6]' },
        { input: 'head = [7]', output: '[7]' },
      ],
      constraints: ['1 <= nodes <= 1000'],
    },
    {
      id: 'bmsce-05-03',
      order: 6,
      slug: 'mc-bms-ll-rotate-right',
      title: 'Circular Linked List Right Rotation',
      difficulty: 'Medium',
      moduleId: 'bmsce-s05-linked-lists-c',
      iterationTag: 'BMSCE S5 · Form Ring + Break Tail',
      description:
        'Rotate a singly linked list to the right by k places by temporarily linking tail to head as a circular list, then breaking at the new tail.',
      examples: [
        { input: 'head = [1,2,3,4,5], k = 2', output: '[4,5,1,2,3]' },
        { input: 'head = [0,1,2], k = 4', output: '[2,0,1]' },
        { input: 'head = [], k = 5', output: '[]' },
      ],
      constraints: ['0 <= nodes <= 500', '0 <= k <= 10^9'],
    },
  ],
};

export const BMSCE_CP_3_OOP_STL_COURSE: MicroCourse = {
  id: 'course-cp-bmsce-3-oop-stl',
  slug: 'cp-bmsce-oop-stl',
  title: 'CP III: BMSCE Sessions 6–9 — C++ OOP & Core STL',
  subtitle:
    'BMSCE 23BS4AECPP Part B (Sessions 6–9): Encapsulation & object state, vectors/pairs/comparators/lambdas, stacks/queues/heaps, and ordered/unordered maps & multisets.',
  kind: 'competitive',
  programId: 'competitive-coding',
  subCourseId: 'competitive-coding',
  subCourseTitle: 'Competitive Coding',
  topicsCovered: [
    'Session 6: OOP Basics',
    'Session 7: Vectors & Comparators',
    'Session 8: Stacks, Queues & Heaps',
    'Session 9: Maps & Multisets',
  ],
  totalProblems: 12,
  modules: [
    {
      id: 'bmsce-s06-oop-basics',
      order: 1,
      title: 'Session 6: Introduction to C++ & OOP Fundamentals',
      iterationFocus: 'Encapsulated state transitions, constructor invariants & class operation simulation',
      problemCount: 3,
    },
    {
      id: 'bmsce-s07-stl-containers',
      order: 2,
      title: 'Session 7: STL — Containers, Pairs & Comparators',
      iterationFocus: 'Custom comparator sorting, pair/tuple ranking, deduplication & lambda ordering',
      problemCount: 3,
    },
    {
      id: 'bmsce-s08-stl-adapters',
      order: 3,
      title: 'Session 8: STL — Stacks, Queues & Priority Queues',
      iterationFocus: 'LIFO evaluation, FIFO scheduling, deque windows & min/max heap top-k extraction',
      problemCount: 3,
    },
    {
      id: 'bmsce-s09-stl-maps',
      order: 4,
      title: 'Session 9: STL — Maps, Multisets & Unordered Maps',
      iterationFocus: 'Frequency maps, multiset intersection & ordered interval/rank lookups',
      problemCount: 3,
    },
  ],
  problems: [
    // Session 6
    {
      id: 'bmsce-06-01',
      order: 1,
      slug: 'mc-bms-bank-account-sim',
      title: 'Encapsulated Bank Account Simulator',
      difficulty: 'Easy',
      moduleId: 'bmsce-s06-oop-basics',
      iterationTag: 'BMSCE S6 · State Invariants & Methods',
      description:
        'Start with initialBalance. Process ops where [1, amt] deposits amt and [2, amt] withdraws amt ONLY if balance >= amt (otherwise ignore). Return the final balance.',
      examples: [
        { input: 'initialBalance = 100, ops = [[1,50],[2,120],[2,80]]', output: '30' },
        { input: 'initialBalance = 0, ops = [[2,10],[1,25]]', output: '25' },
        { input: 'initialBalance = 50, ops = []', output: '50' },
      ],
      constraints: ['0 <= initialBalance <= 10^6'],
    },
    {
      id: 'bmsce-06-02',
      order: 2,
      slug: 'mc-bms-parking-capacity',
      title: 'Parking Lot Slot Manager',
      difficulty: 'Easy',
      moduleId: 'bmsce-s06-oop-basics',
      iterationTag: 'BMSCE S6 · Constructor State & Guard Checks',
      description:
        'A parking lot initializes with remaining slots [big, medium, small]. For each arriving car type in arrivals (1=big, 2=medium, 3=small), return 1 if a slot is available and consumed, else 0.',
      examples: [
        { input: 'slots = [1,1,0], arrivals = [1,2,3,1]', output: '[1,1,0,0]' },
        { input: 'slots = [2,0,1], arrivals = [1,1,1,3,3]', output: '[1,1,0,1,0]' },
        { input: 'slots = [0,0,0], arrivals = [2]', output: '[0]' },
      ],
      constraints: ['slots.length == 3'],
    },
    {
      id: 'bmsce-06-03',
      order: 3,
      slug: 'mc-bms-browser-history',
      title: 'Browser History Cursor Simulator',
      difficulty: 'Medium',
      moduleId: 'bmsce-s06-oop-basics',
      iterationTag: 'BMSCE S6 · Encapsulated Dynamic Cursor',
      description:
        'Simulate a BrowserHistory starting at homepage. ops contain "V:<url>" (visit, clearing forward stack), "B:<k>" (step back up to k), and "F:<k>" (step forward up to k). Return the final active URL.',
      examples: [
        { input: 'homepage = "a.com", ops = ["V:b.com","V:c.com","B:1","V:d.com","F:2"]', output: '"d.com"' },
        { input: 'homepage = "home", ops = ["V:p1","V:p2","B:5"]', output: '"home"' },
        { input: 'homepage = "x", ops = ["V:y","B:1","F:1"]', output: '"y"' },
      ],
      constraints: ['0 <= ops.length <= 1000'],
    },
    // Session 7
    {
      id: 'bmsce-07-01',
      order: 4,
      slug: 'mc-bms-largest-number-cmp',
      title: 'Largest Number via Custom Comparator',
      difficulty: 'Medium',
      moduleId: 'bmsce-s07-stl-containers',
      iterationTag: 'BMSCE S7 · Custom String Comparator (a+b > b+a)',
      description:
        'Arrange non-negative integers nums so their concatenation forms the largest possible integer, returned as a string (collapse all-zero output to "0").',
      examples: [
        { input: 'nums = [10,2]', output: '"210"' },
        { input: 'nums = [3,30,34,5,9]', output: '"9534330"' },
        { input: 'nums = [0,0]', output: '"0"' },
      ],
      constraints: ['1 <= nums.length <= 100'],
    },
    {
      id: 'bmsce-07-02',
      order: 5,
      slug: 'mc-bms-k-closest-origin',
      title: 'K Closest Points Using Distance Pair Sort',
      difficulty: 'Medium',
      moduleId: 'bmsce-s07-stl-containers',
      iterationTag: 'BMSCE S7 · Pair Vector + Lambda Sort',
      description:
        'Return the k points closest to origin (0,0) by Euclidean distance, ordered ascending by distance (break ties by x ascending then y ascending).',
      examples: [
        { input: 'points = [[1,3],[-2,2]], k = 1', output: '[[-2,2]]' },
        { input: 'points = [[3,3],[5,-1],[-2,4]], k = 2', output: '[[3,3],[-2,4]]' },
        { input: 'points = [[1,0],[0,1]], k = 2', output: '[[0,1],[1,0]]' },
      ],
      constraints: ['1 <= k <= points.length <= 10^4'],
    },
    {
      id: 'bmsce-07-03',
      order: 6,
      slug: 'mc-bms-sort-by-bits',
      title: 'Sort Integers by Number of 1-Bits',
      difficulty: 'Easy',
      moduleId: 'bmsce-s07-stl-containers',
      iterationTag: 'BMSCE S7 · Lambda Comparator Multi-Key Sort',
      description:
        'Sort integer array arr ascending by count of set bits (popcount), breaking ties by numeric value ascending.',
      examples: [
        { input: 'arr = [0,1,2,3,4,5,6,7,8]', output: '[0,1,2,4,8,3,5,6,7]' },
        { input: 'arr = [1024,512,256,128,64]', output: '[64,128,256,512,1024]' },
        { input: 'arr = [7,3,1]', output: '[1,3,7]' },
      ],
      constraints: ['1 <= arr.length <= 500'],
    },
    // Session 8
    {
      id: 'bmsce-08-01',
      order: 7,
      slug: 'mc-bms-eval-rpn',
      title: 'Evaluate Reverse Polish Notation',
      difficulty: 'Medium',
      moduleId: 'bmsce-s08-stl-adapters',
      iterationTag: 'BMSCE S8 · Stack Postfix Evaluator',
      description:
        'Evaluate arithmetic expression tokens in Reverse Polish Notation supporting "+", "-", "*", and "/" (integer division truncating toward zero).',
      examples: [
        { input: 'tokens = ["2","1","+","3","*"]', output: '9' },
        { input: 'tokens = ["4","13","5","/","+"]', output: '6' },
        { input: 'tokens = ["10","6","9","3","+","-11","*","/","*","17","+","5","+"]', output: '22' },
      ],
      constraints: ['1 <= tokens.length <= 10^4'],
    },
    {
      id: 'bmsce-08-02',
      order: 8,
      slug: 'mc-bms-last-stone-weight',
      title: 'Last Stone Weight (Max-Heap)',
      difficulty: 'Easy',
      moduleId: 'bmsce-s08-stl-adapters',
      iterationTag: 'BMSCE S8 · Priority Queue Max-Heap Smash',
      description:
        'Repeatedly pop the two heaviest stones y >= x from stones: if y != x push (y - x) back. Return the weight of the last remaining stone, or 0 if none remain.',
      examples: [
        { input: 'stones = [2,7,4,1,8,1]', output: '1' },
        { input: 'stones = [1]', output: '1' },
        { input: 'stones = [5,5]', output: '0' },
      ],
      constraints: ['1 <= stones.length <= 1000'],
    },
    {
      id: 'bmsce-08-03',
      order: 9,
      slug: 'mc-bms-connect-sticks',
      title: 'Minimum Cost to Connect Ropes (Min-Heap)',
      difficulty: 'Medium',
      moduleId: 'bmsce-s08-stl-adapters',
      iterationTag: 'BMSCE S8 · Priority Queue Huffman Merge',
      description:
        'You can connect any two sticks of lengths x and y at cost x + y until one stick remains. Return the minimum total cost.',
      examples: [
        { input: 'sticks = [2,4,3]', output: '14' },
        { input: 'sticks = [1,8,3,5]', output: '30' },
        { input: 'sticks = [5]', output: '0' },
      ],
      constraints: ['1 <= sticks.length <= 10^4'],
    },
    // Session 9
    {
      id: 'bmsce-09-01',
      order: 10,
      slug: 'mc-bms-multiset-intersection',
      title: 'Sorted Multiset Array Intersection',
      difficulty: 'Easy',
      moduleId: 'bmsce-s09-stl-maps',
      iterationTag: 'BMSCE S9 · Frequency Map / Multiset Match',
      description:
        'Return the intersection of nums1 and nums2 including multiplicities (each common value appears as many times as it occurs in both arrays), sorted ascending.',
      examples: [
        { input: 'nums1 = [1,2,2,1], nums2 = [2,2]', output: '[2,2]' },
        { input: 'nums1 = [4,9,5], nums2 = [9,4,9,8,4]', output: '[4,9]' },
        { input: 'nums1 = [1,3], nums2 = [2,4]', output: '[]' },
      ],
      constraints: ['0 <= nums1.length, nums2.length <= 10^4'],
    },
    {
      id: 'bmsce-09-02',
      order: 11,
      slug: 'mc-bms-freq-sort-string',
      title: 'Sort Characters by Frequency',
      difficulty: 'Medium',
      moduleId: 'bmsce-s09-stl-maps',
      iterationTag: 'BMSCE S9 · Map Frequency + Ordered Tie-Break',
      description:
        'Return string s with characters ordered by frequency descending, breaking ties by ascending character code (lexicographical).',
      examples: [
        { input: 's = "tree"', output: '"eert"' },
        { input: 's = "cccaaa"', output: '"aaaccc"' },
        { input: 's = "bbba"', output: '"bbba"' },
      ],
      constraints: ['1 <= s.length <= 10^4'],
    },
    {
      id: 'bmsce-09-03',
      order: 12,
      slug: 'mc-bms-first-unique-char',
      title: 'First Non-Repeating Character Index',
      difficulty: 'Easy',
      moduleId: 'bmsce-s09-stl-maps',
      iterationTag: 'BMSCE S9 · Unordered Map Frequency Lookup',
      description:
        'Given string s, return the index of the first character that occurs exactly once, or -1 if none exists.',
      examples: [
        { input: 's = "mergegrid"', output: '0' },
        { input: 's = "loveleetcode"', output: '2' },
        { input: 's = "aabb"', output: '-1' },
      ],
      constraints: ['1 <= s.length <= 10^5'],
    },
  ],
};

export const BMSCE_CP_4_ADV_OOP_LINEAR_COURSE: MicroCourse = {
  id: 'course-cp-bmsce-4-adv-oop-linear',
  slug: 'cp-bmsce-adv-oop-linear',
  title: 'CP IV: BMSCE Sessions 10–12 — Polymorphism, Operators & Linear DS',
  subtitle:
    'BMSCE 23BS4AECPP Part B (Sessions 10–12): Inheritance/polymorphic dispatch rules, operator/fraction arithmetic, and class-based stack/queue/list engineering.',
  kind: 'competitive',
  programId: 'competitive-coding',
  subCourseId: 'competitive-coding',
  subCourseTitle: 'Competitive Coding',
  topicsCovered: [
    'Session 10: Inheritance & Polymorphism',
    'Session 11: Operator Overloading & Friends',
    'Session 12: Lists, Stacks & Queues in C++',
  ],
  totalProblems: 9,
  modules: [
    {
      id: 'bmsce-s10-polymorphism',
      order: 1,
      title: 'Session 10: OOP — Inheritance & Polymorphism',
      iterationFocus: 'Virtual dispatch modeling, polymorphic payroll/pricing & overridden billing hierarchies',
      problemCount: 3,
    },
    {
      id: 'bmsce-s11-operators-friends',
      order: 2,
      title: 'Session 11: Operator Overloading & Friend Functions',
      iterationFocus: 'Rational/complex value-type algebra, normalized operator addition & cross-type friend comparisons',
      problemCount: 3,
    },
    {
      id: 'bmsce-s12-linear-ds-cpp',
      order: 3,
      title: 'Session 12: Linked Lists, Stacks & Queues in C++',
      iterationFocus: 'Custom MinStack class ops, queue-using-stacks & LRU/monotonic linear container design',
      problemCount: 3,
    },
  ],
  problems: [
    // Session 10
    {
      id: 'bmsce-10-01',
      order: 1,
      slug: 'mc-bms-polymorphic-payroll',
      title: 'Polymorphic Employee Payroll Dispatch',
      difficulty: 'Easy',
      moduleId: 'bmsce-s10-polymorphism',
      iterationTag: 'BMSCE S10 · Virtual computePay() Hierarchy',
      description:
        'Each employee record [role, param1, param2] dispatches pay calculation by role: role=1 (FullTime) pays param1 + param2 bonus; role=2 (Contractor) pays param1 * param2 (rate * hours); role=3 (Intern) pays flat param1. Return total payroll.',
      examples: [
        { input: 'employees = [[1,5000,500],[2,100,20],[3,1500,0]]', output: '9000' },
        { input: 'employees = [[2,50,10]]', output: '500' },
        { input: 'employees = []', output: '0' },
      ],
      constraints: ['0 <= employees.length <= 10^4'],
    },
    {
      id: 'bmsce-10-02',
      order: 2,
      slug: 'mc-bms-shape-area-dispatch',
      title: 'Polymorphic Shape Area Aggregator',
      difficulty: 'Easy',
      moduleId: 'bmsce-s10-polymorphism',
      iterationTag: 'BMSCE S10 · Base Shape Override Dispatch',
      description:
        'Compute sum of integer-truncated areas from shape tuples [type, a, b]: type=1 (Rectangle: a*b), type=2 (Triangle: floor(a*b/2)), type=3 (Square: a*a).',
      examples: [
        { input: 'shapes = [[1,4,5],[2,6,3],[3,4,0]]', output: '45', explanation: '20 + 9 + 16 = 45.' },
        { input: 'shapes = [[2,5,3]]', output: '7' },
        { input: 'shapes = []', output: '0' },
      ],
      constraints: ['0 <= shapes.length <= 10^4'],
    },
    {
      id: 'bmsce-10-03',
      order: 3,
      slug: 'mc-bms-shipping-override',
      title: 'Tiered Shipping Rate Overriding',
      difficulty: 'Medium',
      moduleId: 'bmsce-s10-polymorphism',
      iterationTag: 'BMSCE S10 · Overridden Rate Strategy',
      description:
        'Sum total shipping cost for parcels [tier, weight, dist]: tier=0 (Standard: weight*2 + dist), tier=1 (Express: weight*4 + dist*2), tier=2 (Prime: 0 if weight <= 10 else (weight-10)*3).',
      examples: [
        { input: 'parcels = [[0,5,10],[1,3,5],[2,12,100]]', output: '48', explanation: '20 + 22 + 6 = 48.' },
        { input: 'parcels = [[2,8,500]]', output: '0' },
        { input: 'parcels = [[1,2,3]]', output: '14' },
      ],
      constraints: ['0 <= parcels.length <= 10^4'],
    },
    // Session 11
    {
      id: 'bmsce-11-01',
      order: 4,
      slug: 'mc-bms-fraction-add',
      title: 'Overloaded Fraction Addition (Reduced)',
      difficulty: 'Medium',
      moduleId: 'bmsce-s11-operators-friends',
      iterationTag: 'BMSCE S11 · operator+ Value Normalization',
      description:
        'Add two fractions a/b and c/d (b, d > 0) and return the reduced result [num, den] with den > 0 and gcd(|num|, den) = 1.',
      examples: [
        { input: 'a = 1, b = 2, c = 1, d = 3', output: '[5,6]' },
        { input: 'a = 1, b = 4, c = 1, d = 4', output: '[1,2]' },
        { input: 'a = -1, b = 2, c = 1, d = 2', output: '[0,1]' },
      ],
      constraints: ['b > 0, d > 0'],
    },
    {
      id: 'bmsce-11-02',
      order: 5,
      slug: 'mc-bms-complex-mul',
      title: 'Overloaded Complex Number Multiplication',
      difficulty: 'Easy',
      moduleId: 'bmsce-s11-operators-friends',
      iterationTag: 'BMSCE S11 · operator* Binary Overload',
      description:
        'Multiply two complex numbers (r1 + i1*i) and (r2 + i2*i), returning [real, imag].',
      examples: [
        { input: 'r1 = 1, i1 = 2, r2 = 3, i2 = 4', output: '[-5,10]' },
        { input: 'r1 = 0, i1 = 1, r2 = 0, i2 = 1', output: '[-1,0]' },
        { input: 'r1 = 2, i1 = -3, r2 = 2, i2 = 3', output: '[13,0]' },
      ],
      constraints: ['-1000 <= r1, i1, r2, i2 <= 1000'],
    },
    {
      id: 'bmsce-11-03',
      order: 6,
      slug: 'mc-bms-time-duration-add',
      title: 'Clock Duration Operator Addition (24h Wrap)',
      difficulty: 'Easy',
      moduleId: 'bmsce-s11-operators-friends',
      iterationTag: 'BMSCE S11 · Friend Normalize & Carry',
      description:
        'Add duration [dh, dm] to 24-hour clock time [h, m] and return normalized [newH, newM] wrapping modulo 24 hours.',
      examples: [
        { input: 'h = 22, m = 45, dh = 2, dm = 30', output: '[1,15]' },
        { input: 'h = 10, m = 20, dh = 0, dm = 55', output: '[11,15]' },
        { input: 'h = 0, m = 0, dh = 24, dm = 0', output: '[0,0]' },
      ],
      constraints: ['0 <= h < 24, 0 <= m < 60'],
    },
    // Session 12
    {
      id: 'bmsce-12-01',
      order: 7,
      slug: 'mc-bms-min-stack-sim',
      title: 'Custom MinStack Class Operations',
      difficulty: 'Medium',
      moduleId: 'bmsce-s12-linear-ds-cpp',
      iterationTag: 'BMSCE S12 · Custom Class Stack With O(1) Min',
      description:
        'Execute ops on a MinStack: [1, x]=push(x), [2]=pop(), [3]=top() (append to output), [4]=getMin() (append to output). Return the collected outputs array.',
      examples: [
        { input: 'ops = [[1,-2],[1,0],[1,-3],[4],[2],[3],[4]]', output: '[-3,0,-2]' },
        { input: 'ops = [[1,5],[1,3],[4],[1,1],[4],[2],[4]]', output: '[3,1,3]' },
        { input: 'ops = [[1,9],[3],[4]]', output: '[9,9]' },
      ],
      constraints: ['pop/top/getMin are only called on non-empty stack'],
    },
    {
      id: 'bmsce-12-02',
      order: 8,
      slug: 'mc-bms-queue-using-stacks',
      title: 'FIFO Queue Using Two Stacks',
      difficulty: 'Easy',
      moduleId: 'bmsce-s12-linear-ds-cpp',
      iterationTag: 'BMSCE S12 · Amortized O(1) Class Queue',
      description:
        'Process ops on a FIFO queue: [1, x]=enqueue(x), [2]=dequeue() (append value or -1 if empty), [3]=peek() (append value or -1 if empty). Return collected outputs.',
      examples: [
        { input: 'ops = [[1,10],[1,20],[3],[2],[2],[2]]', output: '[10,10,20,-1]' },
        { input: 'ops = [[3],[1,5],[2],[3]]', output: '[-1,5,-1]' },
        { input: 'ops = [[1,1],[1,2],[1,3],[2],[3]]', output: '[1,2]' },
      ],
      constraints: ['1 <= ops.length <= 10^4'],
    },
    {
      id: 'bmsce-12-03',
      order: 9,
      slug: 'mc-bms-remove-nth-from-end',
      title: 'Remove N-th Node From End of List',
      difficulty: 'Medium',
      moduleId: 'bmsce-s12-linear-ds-cpp',
      iterationTag: 'BMSCE S12 · STL/Pointer Gap Removal',
      description:
        'Given the head of a linked list, remove the n-th node from the end of the list in one pass and return its updated head.',
      examples: [
        { input: 'head = [1,2,3,4,5], n = 2', output: '[1,2,3,5]' },
        { input: 'head = [1], n = 1', output: '[]' },
        { input: 'head = [1,2], n = 2', output: '[2]' },
      ],
      constraints: ['1 <= n <= length <= 1000'],
    },
  ],
};

export const BMSCE_CP_COURSES: MicroCourse[] = [
  BMSCE_CP_1_C_CORE_COURSE,
  BMSCE_CP_2_STRUCTS_LISTS_COURSE,
  BMSCE_CP_3_OOP_STL_COURSE,
  BMSCE_CP_4_ADV_OOP_LINEAR_COURSE,
];
