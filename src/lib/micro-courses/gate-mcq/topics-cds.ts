import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_CDS_QUESTIONS } from './c-ds';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist } from './helpers';

const COURSE_ID = 'gate-topic-c-ds';
const SUBJECT = 'C & Data Structures' as const;

const C_VIDEOS = [
  ytPlaylist('Programming in C Complete Course (Jenny’s Lectures)', 'Jenny’s Lectures', 'PLdo5W4Nhv31a8UcMN9-35ghv8qyFWD9_S'),
  ytPlaylist('Data Structures & Algorithms Course (Jenny’s Lectures)', 'Jenny’s Lectures', 'PLdo5W4Nhv31bbKJzrsKfMpo_grxuLl8LU'),
];

const DS_VIDEOS = [
  ytPlaylist('Data Structures & Algorithms Course (Jenny’s Lectures)', 'Jenny’s Lectures', 'PLdo5W4Nhv31bbKJzrsKfMpo_grxuLl8LU'),
  ytPlaylist('Programming in C Complete Course (Jenny’s Lectures)', 'Jenny’s Lectures', 'PLdo5W4Nhv31a8UcMN9-35ghv8qyFWD9_S'),
];

const byId = new Map(GATE_TOPIC_CDS_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// Topic 1: C Pointers, Arrays, Storage Classes & Bitwise
const cdsCPointersTopic = buildSubTopic(
  {
    id: 'gate-cds-c-pointers',
    slug: 'gate-cds-c-pointers',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'C Pointers, Arrays, Storage Classes & Bitwise',
    description:
      '2D row/column-major array address calculation, pointer arithmetic, static/extern/register storage classes & bitwise masking.',
    syllabusTags: ['C Pointers', '2D Arrays', 'Storage Classes', 'Bitwise Ops', 'sizeof / Struct'],
    videos: C_VIDEOS,
  },
  pick(['gq-cds-001', 'gq-cds-012', 'gq-cds-022']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const rows = 8 + (k % 5) * 2;
      const cols = 5 + (k % 4) * 2;
      const elemSize = [2, 4, 8][k % 3];
      const base = 1000 + (k % 10) * 100;
      const r = 1 + (k % (rows - 1));
      const c = 1 + (k % (cols - 1));
      const isRowMajor = k % 2 === 0;
      const addr = isRowMajor
        ? base + (r * cols + c) * elemSize
        : base + (c * rows + r) * elemSize;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A 2D array A[${rows}][${cols}] (0-indexed, ${elemSize} bytes/element) starts at base address ${base} and is stored in ${isRowMajor ? 'row-major' : 'column-major'} order. Find the address of A[${r}][${c}].`,
        answer: addr,
        explanation: `${isRowMajor ? `Row-major: ${base} + (${r}×${cols} + ${c})×${elemSize}` : `Col-major: ${base} + (${c}×${rows} + ${r})×${elemSize}`} = ${addr}.`,
      });
    }
    if (mode === 1) {
      const x = 10 + (k % 20);
      const y = 3 + (k % 12);
      const shift = 1 + (k % 3);
      const res = (x ^ y) + (x & y) + (y << shift);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What integer does this C expression evaluate to?`,
        codeSnippet: `int x = ${x}, y = ${y};\nprintf("%d", (x ^ y) + (x & y) + (y << ${shift}));`,
        answer: res,
        explanation: `(${x} ^ ${y}) = ${x ^ y}, (${x} & ${y}) = ${x & y}, (${y} << ${shift}) = ${y << shift}. Sum = ${res}.`,
      });
    }
    if (mode === 2) {
      const a0 = 10 + k;
      const idx = 2 + (k % 4);
      const delta = 1 + (k % 5);
      const vals = [a0, a0 + 2, a0 + 4, a0 + 6, a0 + 8, a0 + 10];
      const ans = vals[idx] + delta;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What integer is printed by the following C pointer snippet?`,
        codeSnippet: `int a[] = {${vals.join(', ')}};\nint *p = a + ${idx};\nprintf("%d", *p + ${delta});`,
        answer: ans,
        explanation: `a + ${idx} points to a[${idx}] = ${vals[idx]}. *p + ${delta} = ${ans}.`,
      });
    }
    if (mode === 3) {
      const init = 2 + (k % 5);
      const calls = 3 + (k % 4);
      // static int count = init; each call returns ++count; last call returns init + calls
      const ans = init + calls;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `What integer is printed on the FINAL call when f() is invoked ${calls} times in main()?`,
        codeSnippet: `int f() {\n  static int c = ${init};\n  return ++c;\n}`,
        answer: ans,
        explanation: `Static local variable c persists across calls, incrementing from ${init} to ${ans} on call #${calls}.`,
      });
    }
    const n = 15 + k * 3;
    const cleared = n & (n - 1);
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `In C, if unsigned int n = ${n}, what decimal value does (n & (n - 1)) evaluate to?`,
      answer: cleared,
      explanation: `n & (n - 1) clears the lowest set bit of ${n} (binary ${n.toString(2)}), leaving ${cleared}.`,
    });
  }
);

// Topic 2: Recursion, Functions & Activation Records
const cdsRecursionTopic = buildSubTopic(
  {
    id: 'gate-cds-recursion',
    slug: 'gate-cds-recursion',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'Recursion, Functions & Activation Records',
    description:
      'Recursive call-tree tracing, static vs automatic locals in recursion, Tower of Hanoi, Ackermann & Josephus recurrences.',
    syllabusTags: ['Recursion Trace', 'Call Stack', 'Static in Recursion', 'Ackermann', 'Josephus'],
    videos: C_VIDEOS,
  },
  pick(['gq-cds-004', 'gq-cds-009', 'gq-cds-011', 'gq-cds-016']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // f(n) = n <= 0 ? a : f(n-1) + b
      const a = 1 + (k % 5);
      const b = 2 + (k % 6);
      const n = 3 + (k % 7);
      const ans = a + n * b;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What integer value does f(${n}) return in the C function below?`,
        codeSnippet: `int f(int n) {\n  if (n <= 0) return ${a};\n  return f(n - 1) + ${b};\n}`,
        answer: ans,
        explanation: `Base f(0) = ${a}, and each of ${n} levels adds ${b}: ${a} + ${n}×${b} = ${ans}.`,
      });
    }
    if (mode === 1) {
      // Naive fib(n) total calls: C(0)=1, C(1)=1, C(n)=1+C(n-1)+C(n-2)
      const n = 2 + (k % 8); // 2..9
      let c0 = 1, c1 = 1;
      for (let t = 2; t <= n; t++) {
        const nxt = 1 + c0 + c1;
        c0 = c1;
        c1 = nxt;
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many total calls to fib() (including the initial call) occur when evaluating fib(${n}) with base cases if (n <= 1) return n; [Variant #${k + 1}]?`,
        answer: c1,
        explanation: `Call count satisfies T(0)=1, T(1)=1, T(n)=1+T(n-1)+T(n-2). For n=${n}, T(${n}) = ${c1}.`,
      });
    }
    if (mode === 2) {
      const n = 3 + (k % 8);
      const moves = Math.pow(2, n) - 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many disk moves are performed by the standard recursive Tower of Hanoi algorithm for n = ${n} disks? (Case #${k + 1})`,
        answer: moves,
        explanation: `T(n) = 2T(n-1) + 1 = 2^${n} - 1 = ${moves}.`,
      });
    }
    if (mode === 3) {
      // Josephus J(n, k) 1-based
      const n = 5 + (k % 12);
      const step = 2 + (k % 3);
      let j = 0;
      for (let m = 2; m <= n; m++) j = (j + step) % m;
      const ans = j + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `In a Josephus circle of n = ${n} people (numbered 1..${n}), every k = ${step}-nd/rd person is eliminated starting from person 1. Which 1-based position survives?`,
        answer: ans,
        explanation: `Using J(m, ${step}) = (J(m-1, ${step}) + ${step}) mod m (0-based) + 1 yields survivor ${ans}.`,
      });
    }
    // Sum of f(n) = n <= 1 ? n : f(n/2) + n
    const n = 8 + k * 2;
    let s = 0;
    let cur = n;
    while (cur > 1) {
      s += cur;
      cur = Math.floor(cur / 2);
    }
    s += cur;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `What does trace(${n}) return for the recursive C function below?`,
      codeSnippet: `int trace(int n) {\n  if (n <= 1) return n;\n  return trace(n / 2) + n;\n}`,
      answer: s,
      explanation: `Summing n along halving steps from ${n} down to 1 gives ${s}.`,
    });
  }
);

// Topic 3: Stacks, Queues & Linked Lists
const cdsStacksQueuesLlTopic = buildSubTopic(
  {
    id: 'gate-cds-stacks-queues-ll',
    slug: 'gate-cds-stacks-queues-ll',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Stacks, Queues & Linked Lists',
    description:
      'Postfix/prefix evaluation, valid stack permutation counts (Catalan), circular queue indexing & singly/doubly linked list complexities.',
    syllabusTags: ['Stacks', 'Postfix Eval', 'Queues', 'Circular Queue', 'Linked Lists'],
    videos: DS_VIDEOS,
  },
  pick(['gq-cds-003', 'gq-cds-013', 'gq-cds-017']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const a = 2 + (k % 6);
      const b = 1 + (k % 5);
      const c = 2 + ((k + 1) % 4);
      const d = 1 + (k % 4);
      const val = (a + b) * c - d;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Evaluate the postfix expression "${a} ${b} + ${c} * ${d} -".`,
        answer: val,
        explanation: `(${a} + ${b}) = ${a + b}; × ${c} = ${(a + b) * c}; - ${d} = ${val}.`,
      });
    }
    if (mode === 1) {
      const a = 5 + (k % 6);
      const b = 2 + (k % 4);
      const c = 3 + (k % 5);
      const d = 1 + (k % 3);
      const val = a * (b + c) - d;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Evaluate the prefix expression "- * ${a} + ${b} ${c} ${d}".`,
        answer: val,
        explanation: `+ ${b} ${c} = ${b + c}; * ${a} ${b + c} = ${a * (b + c)}; - ${a * (b + c)} ${d} = ${val}.`,
      });
    }
    if (mode === 2) {
      const cap = 5 + (k % 8);
      const front = 2 + (k % (cap - 2));
      const rear = (front + 2 + (k % 3)) % cap;
      const count = (rear - front + cap) % cap + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A circular array queue of capacity ${cap} (indices 0..${cap - 1}) currently has front = ${front} and rear = ${rear} (non-empty). How many elements are in the queue?`,
        answer: count,
        explanation: `Count = ((rear - front + cap) mod cap) + 1 = ((${rear} - ${front} + ${cap}) mod ${cap}) + 1 = ${count}.`,
      });
    }
    if (mode === 3) {
      const catalans = [1, 1, 2, 5, 14, 42, 132];
      const n = 2 + (k % 5); // 2..6
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many distinct valid output permutations can be generated by passing sequence 1, 2, ..., ${n} through a single stack? (Check #${k + 1})`,
        answer: catalans[n],
        explanation: `Stack-sortable permutations of length n equal the n-th Catalan number C_${n} = ${catalans[n]}.`,
      });
    }
    const isDoubly = k % 2 === 0;
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Given a pointer to node P (not the head) in a ${isDoubly ? 'doubly linked list' : 'singly linked list without a prev pointer'}, what is the worst-case time complexity to delete node P? (Case #${k + 1})`,
      correct: isDoubly ? 'O(1)' : 'O(n) to find predecessor (unless copying next node trick applies, fails for tail)',
      distractors: isDoubly
        ? ['O(n)', 'O(log n)', 'O(n log n)']
        : ['O(1) unconditionally for all nodes including tail', 'O(log n)', 'O(n^2)'],
      seed: i,
      explanation: isDoubly
        ? 'With prev & next pointers, rewiring P->prev->next and P->next->prev takes O(1).'
        : 'Deleting the tail node in a singly linked list requires traversing from head to locate its predecessor in O(n).',
    });
  }
);

// Topic 4: Binary Trees & Binary Search Trees
const cdsTreesBstTopic = buildSubTopic(
  {
    id: 'gate-cds-trees-bst',
    slug: 'gate-cds-trees-bst',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Binary Trees & Binary Search Trees',
    description:
      'Preorder/Inorder/Postorder reconstruction, strict/full/complete binary tree node-leaf relations & BST search/insert complexities.',
    syllabusTags: ['Binary Trees', 'Traversals', 'Strict Binary Tree', 'BST', 'Tree Height'],
    videos: DS_VIDEOS,
  },
  pick(['gq-cds-002', 'gq-cds-005', 'gq-cds-007', 'gq-cds-008', 'gq-cds-014', 'gq-cds-019']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Strict binary tree with I internal nodes -> L = I + 1 leaves, total = 2I + 1
      const internal = 3 + k;
      const leaves = internal + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a non-empty strict (full) binary tree where every internal node has exactly 2 children, there are ${internal} internal nodes. How many leaf nodes exist?`,
        answer: leaves,
        explanation: `In a strict binary tree, L = I + 1 = ${internal} + 1 = ${leaves} leaves.`,
      });
    }
    if (mode === 1) {
      // Max nodes in binary tree of height h (root at height 0): 2^(h+1) - 1
      const h = 2 + (k % 9);
      const maxNodes = (1 << (h + 1)) - 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the MAXIMUM number of nodes in a binary tree of height ${h} (taking a single-node tree as height 0)?`,
        answer: maxNodes,
        explanation: `Max nodes = 2^(h + 1) - 1 = 2^(${h + 1}) - 1 = ${maxNodes}.`,
      });
    }
    if (mode === 2) {
      // k-ary tree with I internal nodes -> leaves = (k - 1)*I + 1
      const deg = 3 + (k % 4); // 3, 4, 5, 6
      const internal = 4 + (k % 12);
      const leaves = (deg - 1) * internal + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a full ${deg}-ary tree where every internal node has exactly ${deg} children, there are ${internal} internal nodes. How many leaf nodes exist?`,
        answer: leaves,
        explanation: `For a full k-ary tree, L = (k - 1)·I + 1 = (${deg} - 1)×${internal} + 1 = ${leaves}.`,
      });
    }
    if (mode === 3) {
      // Number of labeled BSTs / structurally distinct BSTs on n distinct keys = Catalan(n)
      const catalans = [1, 1, 2, 5, 14, 42, 132];
      const n = 3 + (k % 4); // 3..6
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many distinct Binary Search Trees (BSTs) can be constructed using the ${n} keys {1, 2, ..., ${n}}? (Case #${k + 1})`,
        answer: catalans[n],
        explanation: `The number of distinct BSTs on n keys equals Catalan number C_${n} = ${catalans[n]}.`,
      });
    }
    const n = 3 + (k % 6);
    const totalNulls = n + 1;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `In an ${n}-node binary tree represented with left/right child pointers, how many NULL child pointers exist in total?`,
      answer: totalNulls,
      explanation: `2n total pointers minus (n - 1) non-null tree edges = n + 1 = ${totalNulls} NULL pointers.`,
    });
  }
);

// Topic 5: AVL Trees & Binary Heaps (Priority Queues)
const cdsAvlHeapTopic = buildSubTopic(
  {
    id: 'gate-cds-avl-heaps',
    slug: 'gate-cds-avl-heaps',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'AVL Trees & Binary Heaps (Priority Queues)',
    description:
      'Minimum nodes in height-h AVL trees (Fibonacci recurrence), AVL rotations, Floyd O(n) buildHeap swaps & heap operations.',
    syllabusTags: ['AVL Trees', 'Min AVL Nodes', 'Rotations', 'Binary Heaps', 'Floyd BuildHeap'],
    videos: DS_VIDEOS,
  },
  pick(['gq-cds-010', 'gq-cds-015', 'gq-cds-021', 'gq-cds-023']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Min nodes in AVL tree of height h (root height = 0): N(0)=1, N(1)=2, N(h)=1+N(h-1)+N(h-2)
      const h = 2 + (k % 8); // 2..9
      let a = 1, b = 2;
      for (let t = 2; t <= h; t++) {
        const nxt = 1 + a + b;
        a = b;
        b = nxt;
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the MINIMUM number of nodes in an AVL tree of height ${h} (single-node tree has height 0)? (Check #${k + 1})`,
        answer: b,
        explanation: `Using N(0)=1, N(1)=2, N(h)=1+N(h-1)+N(h-2), N(${h}) = ${b}.`,
      });
    }
    if (mode === 1) {
      // Max element in a min-heap of n elements resides in one of the leaves = ceil(n/2) leaves
      const n = 10 + k * 3;
      const leaves = Math.ceil(n / 2);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a 1-indexed binary MIN-HEAP of ${n} distinct elements, how many leaf positions could possibly hold the MAXIMUM element?`,
        answer: leaves,
        explanation: `The maximum in a min-heap must be a leaf node. Leaves occupy indices ⌊n/2⌋+1..n, totaling ⌈${n}/2⌉ = ${leaves} positions.`,
      });
    }
    if (mode === 2) {
      // Floyd BuildMaxHeap swaps on strictly increasing array [1..n]
      const n = 5 + (k % 8);
      const arr = Array.from({ length: n }, (_, idx) => idx + 1);
      let swaps = 0;
      const a = [...arr];
      for (let idx = Math.floor(n / 2) - 1; idx >= 0; idx--) {
        let cur = idx;
        while (true) {
          let largest = cur;
          const l = 2 * cur + 1;
          const r = 2 * cur + 2;
          if (l < n && a[l] > a[largest]) largest = l;
          if (r < n && a[r] > a[largest]) largest = r;
          if (largest === cur) break;
          [a[cur], a[largest]] = [a[largest], a[cur]];
          swaps++;
          cur = largest;
        }
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many element swaps are performed by Floyd’s bottom-up Build-Max-Heap on [${arr.join(', ')}]?`,
        answer: swaps,
        explanation: `Sifting down from index ⌊${n}/2⌋ - 1 = ${Math.floor(n / 2) - 1} down to 0 performs ${swaps} swaps.`,
      });
    }
    if (mode === 3) {
      const ops: [string, string, string[]][] = [
        ['Insert into n-element Binary Heap', 'O(log n)', ['O(1)', 'O(n)', 'O(n log n)']],
        ['Find Minimum in Binary Min-Heap', 'O(1)', ['O(log n)', 'O(n)', 'O(n log n)']],
        ['Build-Heap from unsorted array of n elements (Floyd)', 'O(n)', ['O(n log n)', 'O(log n)', 'O(n^2)']],
        ['Delete-Min from n-element Binary Min-Heap', 'O(log n)', ['O(1)', 'O(n)', 'O(n^2)']],
      ];
      const [opName, ans, dist] = ops[k % ops.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the tight worst-case time complexity of "${opName}"? (Variant #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `${opName} runs in ${ans} worst-case time.`,
      });
    }
    const imb = ['Left-Left (LL)', 'Right-Right (RR)', 'Left-Right (LR)', 'Right-Left (RL)'][k % 4];
    const isSingle = imb.startsWith('Left-Left') || imb.startsWith('Right-Right');
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `After inserting a key into an AVL tree, a ${imb} imbalance occurs at the lowest unbalanced ancestor. How many single tree rotations fix it? (Check #${k + 1})`,
      correct: isSingle ? '1 single rotation' : '2 single rotations (a double rotation)',
      distractors: [
        isSingle ? '2 single rotations (a double rotation)' : '1 single rotation',
        '3 rotations',
        'O(n) rotations',
      ],
      seed: i,
      explanation: `LL and RR imbalances resolve in 1 rotation; LR and RL require 2 single rotations (double rotation).`,
    });
  }
);

// Topic 6: Hashing, Collision Resolution & Graph Traversals
const cdsHashingGraphsTopic = buildSubTopic(
  {
    id: 'gate-cds-hashing-graphs',
    slug: 'gate-cds-hashing-graphs',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 6,
    title: 'Hashing, Collision Resolution & Graph Traversals',
    description:
      'Linear probing, quadratic probing, double hashing, separate chaining load factor, BFS/DFS edge classification & adjacency structures.',
    syllabusTags: ['Hashing', 'Linear Probing', 'Double Hashing', 'Chaining', 'BFS & DFS'],
    videos: DS_VIDEOS,
  },
  pick(['gq-cds-006', 'gq-cds-018']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const m = [7, 10, 11, 13][k % 4];
      const base = k % 5;
      const keys = [base, base + m, base + 2 * m, base + 1];
      const table = new Array(m).fill(-1);
      let collisions = 0;
      for (const key of keys) {
        let step = 0;
        while (true) {
          const slot = (key % m + step) % m;
          if (table[slot] === -1) {
            table[slot] = key;
            break;
          }
          collisions++;
          step++;
        }
      }
      const lastPos = table.indexOf(keys[keys.length - 1]);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Keys [${keys.join(', ')}] are inserted sequentially into an empty hash table of size ${m} using linear probing h(k, i) = (k mod ${m} + i) mod ${m}. At what 0-based slot index is the final key ${keys[keys.length - 1]} placed?`,
        answer: lastPos,
        explanation: `Probing inserts the keys sequentially and places ${keys[keys.length - 1]} at slot ${lastPos}.`,
      });
    }
    if (mode === 1) {
      const m = [7, 11, 13][k % 3];
      const nKeys = 21 + (k % 5) * m;
      const load = Number((nKeys / m).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A hash table of ${m} buckets uses separate chaining and stores ${nKeys} keys uniformly. What is the load factor α = n / m (to 2 decimals)?`,
        answer: load,
        tolerance: 0.02,
        explanation: `Load factor α = ${nKeys} / ${m} = ${load}.`,
      });
    }
    if (mode === 2) {
      // Quadratic probing slot
      const m = 11;
      const k1 = 5 + (k % 6);
      const k2 = k1 + m;
      const k3 = k1 + 2 * m;
      // k1 at k1%11, k2 probes i=1 -> (k1+1)%11, k3 probes i=1 (occupied), i=2 -> (k1+4)%11
      const slot3 = (k1 + 4) % m;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Insert keys [${k1}, ${k2}, ${k3}] into an empty hash table of size ${m} using quadratic probing h(k, i) = (k mod ${m} + i²) mod ${m}. What 0-based index receives ${k3}?`,
        answer: slot3,
        explanation: `${k1} -> ${k1 % m}; ${k2} collides at i=0 and takes (${k1}+1) mod ${m}; ${k3} collides at i=0,1 and takes (${k1}+4) mod ${m} = ${slot3}.`,
      });
    }
    if (mode === 3) {
      const v = 6 + (k % 10);
      const e = 10 + (k % 15);
      // Adjacency list space: O(V + E); Adjacency matrix: V^2 entries
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A directed graph has V = ${v} vertices and E = ${e} edges. How many total list nodes exist across all adjacency lists of the graph?`,
        answer: e,
        explanation: `In a directed graph, each of the E = ${e} edges appears once in its source vertex’s adjacency list, totaling ${e} nodes.`,
      });
    }
    const isBfs = k % 2 === 0;
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Which auxiliary data structure drives standard ${isBfs ? 'Breadth-First Search (BFS)' : 'Depth-First Search (DFS)'} on a graph? (Check #${k + 1})`,
      correct: isBfs ? 'FIFO Queue' : 'LIFO Stack (or recursion call stack)',
      distractors: [
        isBfs ? 'LIFO Stack' : 'FIFO Queue',
        'Disjoint-Set Union (DSU)',
        'Fibonacci Heap only',
      ],
      seed: i,
      explanation: `${isBfs ? 'BFS explores level-by-level via a FIFO Queue' : 'DFS explores depth-first via a LIFO Stack'}.`,
    });
  }
);

export const CDS_SUBTOPICS: GateSubTopic[] = [
  cdsCPointersTopic,
  cdsRecursionTopic,
  cdsStacksQueuesLlTopic,
  cdsTreesBstTopic,
  cdsAvlHeapTopic,
  cdsHashingGraphsTopic,
];
