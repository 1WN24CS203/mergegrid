import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_DBMS_QUESTIONS } from './dbms';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist, ytVideo } from './helpers';

const COURSE_ID = 'gate-topic-dbms';
const SUBJECT = 'DBMS' as const;

const DBMS_VIDEOS = [
  ytPlaylist('DBMS Complete GATE Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y'),
  ytVideo('DBMS Complete One-Shot Revision (KnowledgeGate)', 'KnowledgeGate', 'YRnjGeQbsHQ'),
];

const SQL_VIDEOS = [
  ytPlaylist('SQL Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiHqU4HKL7-SITyuSIcD93id'),
  ...DBMS_VIDEOS,
];

const byId = new Map(GATE_TOPIC_DBMS_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// Topic 1: ER Model & Relational Algebra / Tuple Calculus
const dbmsErRaTopic = buildSubTopic(
  {
    id: 'gate-dbms-er-ra',
    slug: 'gate-dbms-er-ra',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'ER Model, Relational Algebra, Integrity & Tuple Calculus',
    description:
      'ER-to-table reduction (1:1, 1:N, M:N, weak entities), primary/foreign key integrity constraints (CASCADE/RESTRICT), relational algebra (σ, π, ⋈, ÷) & tuple calculus.',
    syllabusTags: ['ER Model', 'Integrity Constraints', 'Relational Algebra', 'Division (÷)', 'Tuple Calculus'],
    videos: DBMS_VIDEOS,
  },
  [],
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // M:N relationship between E1 and E2 -> 3 tables; 1:N with total participation -> 2 tables
      const eCount = 2 + (k % 3); // 2, 3, 4 strong entities
      const mnRels = 1 + (k % 3);
      const oneToNRels = 1 + (k % 2);
      // M:N requires its own table; 1:N merges into N-side
      const tables = eCount + mnRels;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `An ER diagram has ${eCount} strong entity sets, ${mnRels} many-to-many (M:N) relationships, and ${oneToNRels} one-to-many (1:N) relationships (no multi-valued attributes). What is the MINIMUM number of relational tables needed?`,
        answer: tables,
        explanation: `Each strong entity needs 1 table (${eCount}); each M:N relationship needs its own table (${mnRels}); 1:N relationships merge into the N-side entity table -> ${tables} tables.`,
      });
    }
    if (mode === 1) {
      // Relational algebra division R(A, B) ÷ S(B) max tuples
      const rTuples = 12 + (k % 10);
      const sTuples = 2 + (k % 4);
      const maxAns = Math.floor(rTuples / sTuples);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Relation R(A, B) has ${rTuples} tuples and S(B) has ${sTuples} distinct B-values. What is the MAXIMUM number of tuples possible in the relational division R ÷ S?`,
        answer: maxAns,
        explanation: `Each A-value in R ÷ S must pair with all ${sTuples} values in S, so at most ⌊${rTuples}/${sTuples}⌋ = ${maxAns} A-values can qualify.`,
      });
    }
    if (mode === 2) {
      // Natural join size bounds when S.fk references R.pk
      const rSize = 20 + (k % 15);
      const sSize = 50 + (k % 30);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Relation R(K, X) has ${rSize} tuples (K is primary key) and S(Y, K) has ${sSize} tuples where S.K is a NOT NULL foreign key referencing R.K. How many tuples are in R ⋈ S?`,
        answer: sSize,
        explanation: `Every tuple in S matches exactly one parent tuple in R via its NOT NULL foreign key, producing ${sSize} tuples.`,
      });
    }
    if (mode === 3) {
      const raOps: [string, string, string[]][] = [
        ['Selection (σ_p(R))', 'Subset of tuples of R satisfying predicate p (unary, commutative)', ['Subset of columns', 'Cartesian product', 'Eliminates duplicates only via projection']],
        ['Projection (π_L(R))', 'Retains specified columns L and removes duplicate tuples in relational algebra', ['Keeps duplicate rows like SQL SELECT', 'Filters rows by predicate', 'Joins two relations']],
        ['Division (R ÷ S)', 'Finds A-values in R(A,B) associated with EVERY B-value in S(B)', ['Computes set intersection R ∩ S', 'Finds A-values matching AT LEAST ONE B in S', 'Computes Cartesian product']],
      ];
      const [op, ans, dist] = raOps[k % raOps.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What does the relational algebra operator ${op} compute? (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `${op}: ${ans}.`,
      });
    }
    const r = 4 + (k % 5);
    const s = 3 + ((k + 1) % 6);
    const prod = r * s;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Relation R has ${r} tuples and 3 attributes; Relation S has ${s} tuples and 2 attributes. How many tuples are in R × S (Cartesian product)?`,
      answer: prod,
      explanation: `|R × S| = |R| × |S| = ${r} × ${s} = ${prod} tuples.`,
    });
  }
);

// Topic 2: SQL Queries, Joins, Aggregation & Subqueries
const dbmsSqlTopic = buildSubTopic(
  {
    id: 'gate-dbms-sql',
    slug: 'gate-dbms-sql',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'SQL Queries, Joins, Aggregation & Subqueries',
    description:
      'INNER/LEFT/RIGHT/FULL OUTER joins, GROUP BY & HAVING, NULL handling in aggregates, EXISTS/IN/ANY/ALL & correlated subqueries.',
    syllabusTags: ['SQL Joins', 'GROUP BY / HAVING', 'NULL Semantics', 'Subqueries', 'Aggregates'],
    videos: SQL_VIDEOS,
  },
  pick(['gq-dbms-002', 'gq-dbms-007', 'gq-dbms-016', 'gq-dbms-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Inner join count on repeated keys
      const a1 = 2 + (k % 4);
      const b1 = 2 + ((k + 1) % 4);
      const rows = a1 * b1;
      const arrA = [...Array(a1).fill(1), 2 + (k % 3)];
      const arrB = [...Array(b1).fill(1), 5 + (k % 3)];
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Table A has join keys [${arrA.join(', ')}] and Table B has join keys [${arrB.join(', ')}]. How many rows are returned by \`SELECT * FROM A INNER JOIN B ON A.k = B.k\`?`,
        answer: rows,
        explanation: `Key 1 appears ${a1} times in A and ${b1} times in B => ${a1}×${b1} = ${rows} matched rows.`,
      });
    }
    if (mode === 1) {
      // LEFT OUTER JOIN row count
      const a1 = 2 + (k % 3);
      const b1 = 2 + ((k + 1) % 3);
      const aUnmatched = 1 + (k % 4);
      const arrA = [...Array(a1).fill(1), ...Array(aUnmatched).fill(2)];
      const arrB = [...Array(b1).fill(1), 9];
      const rows = a1 * b1 + aUnmatched;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Table A has keys [${arrA.join(', ')}] and Table B has keys [${arrB.join(', ')}]. How many rows are returned by \`SELECT * FROM A LEFT OUTER JOIN B ON A.k = B.k\`?`,
        answer: rows,
        explanation: `Matched key 1 yields ${a1}×${b1} = ${a1 * b1} rows, plus ${aUnmatched} unmatched rows from A padded with NULLs = ${rows}.`,
      });
    }
    if (mode === 2) {
      // COUNT(*) vs COUNT(col) with NULLs
      const nonNull = 4 + (k % 8);
      const nulls = 2 + (k % 5);
      const total = nonNull + nulls;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A table T(id, score) has ${total} rows, of which ${nulls} rows have \`score IS NULL\`. What is \`COUNT(*) - COUNT(score)\`?`,
        answer: nulls,
        explanation: `COUNT(*) counts all ${total} rows; COUNT(score) skips NULLs (${nonNull}). Difference = ${nulls}.`,
      });
    }
    if (mode === 3) {
      const thresh = 2 + (k % 3);
      const vals = [10, 10, 10, 20, 20, 30, 40].slice(0, 5 + (k % 3));
      const counts = new Map<number, number>();
      for (const v of vals) counts.set(v, (counts.get(v) ?? 0) + 1);
      const groups = Array.from(counts.values()).filter((c) => c >= thresh).length;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Given \`dept\` values [${vals.join(', ')}], how many groups satisfy \`SELECT dept FROM emp GROUP BY dept HAVING COUNT(*) >= ${thresh}\`?`,
        answer: groups,
        explanation: `Counting frequencies per dept gives ${groups} group(s) with count ≥ ${thresh}.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Which SQL statements regarding NULL and aggregates are TRUE in standard SQL? (Select all that apply, Check #${k + 1})`,
      options: [
        'WHERE runs before GROUP BY, while HAVING filters groups after GROUP BY',
        'AVG(col) ignores NULL values in both numerator and denominator',
        'Comparison `col = NULL` evaluates to UNKNOWN (not TRUE)',
        'COUNT(DISTINCT col) includes NULL as a distinct group value',
      ],
      correctIndices: [0, 1, 2],
      explanation: `COUNT(DISTINCT col) ignores NULLs; WHERE precedes GROUP BY, AVG skips NULLs, and '= NULL' yields UNKNOWN.`,
    });
  }
);

// Topic 3: Functional Dependencies, Closures & Candidate Keys
const dbmsFdKeysTopic = buildSubTopic(
  {
    id: 'gate-dbms-fd-keys',
    slug: 'gate-dbms-fd-keys',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Functional Dependencies, Closures & Candidate Keys',
    description:
      'Armstrong’s axioms, attribute closure X+, canonical cover, prime vs non-prime attributes, candidate keys & superkey counting.',
    syllabusTags: ['Functional Dependencies', 'Attribute Closure', 'Candidate Keys', 'Superkeys', 'Canonical Cover'],
    videos: DBMS_VIDEOS,
  },
  pick(['gq-dbms-003', 'gq-dbms-005', 'gq-dbms-018']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Superkeys count when R has n attributes and a single candidate key of size c: 2^(n - c)
      const n = 4 + (k % 5); // 4..8
      const c = 1 + (k % 3); // 1..3
      const sk = 1 << (n - c);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A relation R has ${n} attributes and a SINGLE candidate key containing ${c} attribute(s). How many total superkeys does R have?`,
        answer: sk,
        explanation: `Any subset of the remaining ${n - c} attributes combined with the candidate key forms a superkey: 2^(${n} - ${c}) = ${sk}.`,
      });
    }
    if (mode === 1) {
      // Two disjoint single-attribute candidate keys {A} and {B} on n-attribute relation: 2^n - 2^(n-2) = 3 * 2^(n-2)
      const n = 3 + (k % 5); // 3..7
      const sk = (1 << n) - (1 << (n - 2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Relation R has ${n} attributes and EXACTLY two candidate keys {A} and {B}. How many superkeys does R have?`,
        answer: sk,
        explanation: `Superkeys contain A OR B (inclusion-exclusion): 2^${n - 1} + 2^${n - 1} - 2^${n - 2} = ${sk}.`,
      });
    }
    if (mode === 2) {
      // Cycle of length c: A1->A2->...->Ac->A1 + extra non-key attrs -> c candidate keys
      const c = 2 + (k % 4); // 2..5
      const attrs = ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, c + 1);
      const fds = Array.from({ length: c }, (_, idx) => `${attrs[idx]}->${attrs[(idx + 1) % c]}`);
      fds.push(`${attrs[0]}->${attrs[c]}`);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Relation R(${attrs.join(', ')}) has FDs {${fds.join(', ')}} (Check #${k + 1}). How many distinct minimal candidate keys does R have?`,
        answer: c,
        explanation: `Each of {${attrs.slice(0, c).join(', ')}} determines the entire cycle and hence ${attrs[c]}, giving ${c} candidate keys.`,
      });
    }
    if (mode === 3) {
      // Bitmask closure over R(A=1, B=2, C=4, D=8, E=16)
      const step = k % 4;
      const chains = [
        ['{A->B, B->C, C->D}', 'A', 1 + 2 + 4 + 8, 'A+ = {A, B, C, D} = 1+2+4+8 = 15'],
        ['{B->C, C->D, D->E}', 'B', 2 + 4 + 8 + 16, 'B+ = {B, C, D, E} = 2+4+8+16 = 30'],
        ['{A->C, C->E}', 'AB', 1 + 2 + 4 + 16, 'AB+ = {A, B, C, E} = 1+2+4+16 = 23'],
        ['{A->B, D->E}', 'AD', 1 + 2 + 8 + 16, 'AD+ = {A, B, D, E} = 1+2+8+16 = 27'],
      ];
      const [fds, seedSet, mask, exp] = chains[step];
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Over R(A=1, B=2, C=4, D=8, E=16) with FDs ${fds} [Trial #${k + 1}], compute the integer bitmask sum of closure (${seedSet})+.`,
        answer: mask as number,
        explanation: exp as string,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Which inference rules are sound (part of Armstrong’s axioms + derived rules) for Functional Dependencies? (Select all that apply, Set #${k + 1})`,
      options: ['Reflexivity: If Y ⊆ X then X -> Y', 'Augmentation: If X -> Y then XZ -> YZ', 'Transitivity: If X -> Y and Y -> Z then X -> Z', 'Pseudo-reversal: If X -> Y then Y -> X'],
      correctIndices: [0, 1, 2],
      explanation: `Reflexivity, Augmentation, and Transitivity are Armstrong’s 3 axioms; FDs are NOT symmetric.`,
    });
  }
);

// Topic 4: Normalization (1NF, 2NF, 3NF, BCNF & Lossless Join)
const dbmsNormTopic = buildSubTopic(
  {
    id: 'gate-dbms-normalization',
    slug: 'gate-dbms-normalization',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Normalization (1NF, 2NF, 3NF, BCNF & Lossless Join)',
    description:
      'Highest normal form identification (1NF/2NF/3NF/BCNF), lossless-join condition (R1 ∩ R2 -> R1 or R2) & dependency preservation.',
    syllabusTags: ['2NF / 3NF / BCNF', 'Lossless Join', 'Dependency Preservation', 'Partial & Transitive FD'],
    videos: DBMS_VIDEOS,
  },
  pick(['gq-dbms-001', 'gq-dbms-006', 'gq-dbms-009', 'gq-dbms-010', 'gq-dbms-013']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const cases: [string, string, string[], string][] = [
        ['R(A, B, C, D) with FDs {AB -> C, AB -> D, B -> C}', '1NF (not 2NF)', ['BCNF', '3NF (not BCNF)', '2NF (not 3NF)'], 'Key is AB. B -> C is a partial dependency on proper subset B of key AB, violating 2NF.'],
        ['R(A, B, C) with FDs {A -> B, B -> C}', '2NF (not 3NF)', ['BCNF', '3NF (not BCNF)', '1NF (not 2NF)'], 'Key is A (no partial deps => 2NF). B -> C has non-superkey LHS and non-prime RHS, violating 3NF.'],
        ['R(A, B, C) with FDs {AB -> C, C -> B}', '3NF (not BCNF)', ['BCNF', '2NF (not 3NF)', '1NF (not 2NF)'], 'Candidate keys are AB and AC (B, C are prime). C -> B violates BCNF since C is not a superkey, but satisfies 3NF since B is prime.'],
        ['R(A, B, C) with FDs {A -> B, A -> C}', 'BCNF', ['3NF (not BCNF)', '2NF (not 3NF)', '1NF (not 2NF)'], 'Only candidate key is A; LHS of every non-trivial FD is superkey A => BCNF.'],
      ];
      const [schema, ans, dist, exp] = cases[k % cases.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `What is the HIGHEST normal form satisfied by ${schema}? (Variant #${k + 1})`,
        correct: ans,
        distractors: dist,
        seed: i,
        explanation: exp,
      });
    }
    if (mode === 1) {
      return makeMsq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Compare 3NF and BCNF decomposition of an arbitrary relational schema R with FDs F: (Select all true statements, Check #${k + 1})`,
        options: [
          'Every relation can ALWAYS be decomposed into 3NF with BOTH lossless join AND dependency preservation',
          'Every relation can ALWAYS be decomposed into BCNF with lossless join',
          'BCNF decomposition is NOT always dependency-preserving',
          'Every 3NF relation is automatically in BCNF',
        ],
        correctIndices: [0, 1, 2],
        explanation: `3NF guarantees both lossless join + dependency preservation; BCNF guarantees lossless join only (not always dependency preserving).`,
      });
    }
    if (mode === 2) {
      const schemes: [string, string, string[]][] = [
        ['R(A, B, C) with {A -> B} split into R1(A, B) and R2(A, C)', 'Lossless and Dependency Preserving', ['Lossy and Dependency Preserving', 'Lossless only', 'Neither']],
        ['R(A, B, C) with {A -> B} split into R1(A, B) and R2(B, C)', 'Lossy (R1 ∩ R2 = B is not a key of R1 or R2)', ['Lossless and Dependency Preserving', 'Lossless only', 'BCNF preserving']],
      ];
      const [sc, ans, dist] = schemes[k % schemes.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Evaluate the decomposition: ${sc} (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `Binary decomposition (R1, R2) is lossless iff (R1 ∩ R2) -> R1 or (R1 ∩ R2) -> R2.`,
      });
    }
    if (mode === 3) {
      // Every 2-attribute schema R(A, B) is ALWAYS in BCNF
      const attrs = ['P, Q', 'X, Y', 'M, N', 'U, V'][k % 4];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the highest normal form GUARANTEED for ANY 2-attribute relation R(${attrs}) regardless of which FDs hold? (Check #${k + 1})`,
        correct: 'BCNF',
        distractors: ['Only 1NF', 'Only 2NF', '3NF but never BCNF'],
        seed: i,
        explanation: `Any non-trivial FD in a 2-attribute relation has a single attribute determining the other, making its LHS a superkey => always BCNF.`,
      });
    }
    const maxCols = 3 + (k % 5);
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `A ${maxCols}-attribute relation has NO non-trivial functional dependencies at all (all attributes form the single key). Which normal form does it satisfy? (Case #${k + 1})`,
      correct: 'BCNF (and 3NF, 2NF, 1NF)',
      distractors: ['Only 1NF', '2NF but not 3NF', '3NF but not BCNF'],
      seed: i,
      explanation: `With no non-trivial FDs, no BCNF/3NF/2NF violations exist, so it is in BCNF.`,
    });
  }
);

// Topic 5: Indexing, B-Trees & B+ Trees
const dbmsIndexingTopic = buildSubTopic(
  {
    id: 'gate-dbms-indexing-btrees',
    slug: 'gate-dbms-indexing-btrees',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'File Organization, Indexing, B-Trees & B+ Trees',
    description:
      'Unordered heap & sorted file organization, unspanned/spanned blocking factors, primary/clustering/secondary indexes, B-Tree & B+ Tree order & leaf pages.',
    syllabusTags: ['File Organization', 'Primary & Secondary Index', 'B-Tree Order', 'B+ Tree Order', 'Leaf Pages'],
    videos: DBMS_VIDEOS,
  },
  pick(['gq-dbms-011', 'gq-dbms-015', 'gq-dbms-017']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Minimum B+ tree leaf pages for N records with cap C pointers/leaf
      const cap = 4 + (k % 7) * 2; // 4..16
      const records = 35 + k * 7;
      const pages = Math.ceil(records / cap);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A B+ tree leaf node holds at most ${cap} record pointers. What is the MINIMUM number of leaf pages required to index ${records} records?`,
        answer: pages,
        explanation: `⌈${records} / ${cap}⌉ = ${pages} leaf pages.`,
      });
    }
    if (mode === 1) {
      // Internal node order p of B+ tree: p * P_block + (p - 1) * K <= BlockSize
      const blockSize = [512, 1024, 2048, 4096][k % 4];
      const keySize = 8 + (k % 3) * 4; // 8, 12, 16
      const ptrSize = 4 + (k % 2) * 4; // 4, 8
      // p * ptrSize + (p - 1) * keySize <= blockSize => p <= floor((blockSize + keySize) / (ptrSize + keySize))
      const p = Math.floor((blockSize + keySize) / (ptrSize + keySize));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `For a B+ tree internal node with block size ${blockSize} B, block pointer ${ptrSize} B, and search key ${keySize} B, find the maximum order (max block pointers p).`,
        answer: p,
        explanation: `p·${ptrSize} + (p - 1)·${keySize} ≤ ${blockSize} => p ≤ ⌊(${blockSize} + ${keySize}) / ${ptrSize + keySize}⌋ = ${p}.`,
      });
    }
    if (mode === 2) {
      // Sparse primary index block lookups vs binary search on blocks
      const blocks = [64, 128, 256, 512, 1024, 2048][k % 6];
      const probes = Math.ceil(Math.log2(blocks)) + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A single-level index has ${blocks} index blocks. In worst-case binary search on the index followed by 1 data-block read, how many block accesses are needed? (Case #${k + 1})`,
        answer: probes,
        explanation: `Binary search on ${blocks} blocks takes ⌈log₂(${blocks})⌉ = ${Math.ceil(Math.log2(blocks))} probes + 1 data block = ${probes}.`,
      });
    }
    if (mode === 3) {
      // Min keys in non-root leaf of B+ tree of max order p_leaf (max keys = p_leaf) = ceil(p_leaf / 2)
      const maxKeys = 6 + (k % 8) * 2; // 6..20
      const minKeys = Math.ceil(maxKeys / 2);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a B+ tree where each leaf node can hold at most ${maxKeys} search keys, what is the MINIMUM number of keys a non-root leaf node must contain?`,
        answer: minKeys,
        explanation: `A non-root B+ tree leaf must be at least half full: ⌈${maxKeys}/2⌉ = ${minKeys} keys.`,
      });
    }
    const idxTypes: [string, string, string[]][] = [
      ['Primary Index on ordered key field', 'Sparse (one entry per data block)', ['Dense (one entry per record)', 'Never sorted', 'Requires hash buckets']],
      ['Secondary Index on non-ordering key field', 'Dense (one entry per record in the file)', ['Sparse (one entry per block)', 'Only works on sorted files', 'Cannot index unique keys']],
      ['Clustering Index on ordered non-key field', 'Sparse (one entry per distinct clustering value)', ['Dense on every duplicate record', 'Unordered heap index', 'Requires unique keys']],
    ];
    const [t, ans, dist] = idxTypes[k % idxTypes.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `In file organization, a "${t}" is typically: (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${t} is ${ans}.`,
    });
  }
);

// Topic 6: Transactions, Conflict Serializability & Concurrency
const dbmsTransactionsTopic = buildSubTopic(
  {
    id: 'gate-dbms-transactions',
    slug: 'gate-dbms-transactions',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 6,
    title: 'Transactions, Conflict Serializability & Concurrency Control',
    description:
      'ACID properties, conflict/view serializability, precedence graphs, recoverability/strict schedules, Strict 2PL, deadlock prevention & Timestamp Ordering.',
    syllabusTags: ['ACID', 'Conflict Serializability', 'Concurrency Control', 'Strict 2PL', 'Timestamp Ordering'],
    videos: DBMS_VIDEOS,
  },
  pick(['gq-dbms-004', 'gq-dbms-008', 'gq-dbms-012', 'gq-dbms-014', 'gq-dbms-019']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Total serial schedules of n transactions = n!
      const n = 3 + (k % 4); // 3..6
      let fact = 1;
      for (let t = 2; t <= n; t++) fact *= t;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many distinct SERIAL schedules exist for ${n} concurrent transactions T1..T${n}?`,
        answer: fact,
        explanation: `Any permutation of the ${n} transactions is a valid serial schedule: ${n}! = ${fact}.`,
      });
    }
    if (mode === 1) {
      const hasCycle = k % 2 === 0;
      const sched = hasCycle
        ? 'R1(X), W2(X), W1(X)'
        : 'R1(X), W1(X), R2(X), W2(Y), R1(Y)';
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Check conflict serializability of schedule: [${sched}] (Trial #${k + 1}):`,
        correct: hasCycle
          ? 'NOT conflict-serializable (precedence graph has cycle T1 <-> T2)'
          : 'Conflict-serializable (equivalent to T1 -> T2)',
        distractors: [
          hasCycle
            ? 'Conflict-serializable (acyclic precedence graph)'
            : 'NOT conflict-serializable (cycle T1 <-> T2)',
          'Non-recoverable only, always conflict-serializable',
          'Deadlocked immediately before execution',
        ],
        seed: i,
        explanation: hasCycle
          ? `R1(X)->W2(X) adds edge T1->T2, while W2(X)->W1(X) adds T2->T1 (cycle).`
          : `All conflicting edges go T1 -> T2 (acyclic), so it is conflict-serializable.`,
      });
    }
    if (mode === 2) {
      return makeMsq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Which statements about Strict 2PL (Strict Two-Phase Locking) are TRUE? (Select all that apply, Check #${k + 1})`,
        options: [
          'All exclusive (X) locks are held until transaction commit or abort',
          'Guarantees conflict-serializable and cascadeless (strict) schedules',
          'Is completely immune to deadlocks without wait-die/wound-wait',
          'Prevents dirty reads and dirty writes',
        ],
        correctIndices: [0, 1, 3],
        explanation: `Strict 2PL prevents cascading aborts and guarantees conflict serializability, though deadlocks can still occur.`,
      });
    }
    if (mode === 3) {
      const hier: [string, string, string[]][] = [
        ['Strict Schedule', 'No transaction reads or overwrites a data item written by an uncommitted transaction', ['Every serializable schedule is strict', 'Allows dirty reads if committed later', 'Requires Thomas Write Rule']],
        ['Cascadeless (ACA) Schedule', 'Transactions may only read data written by already COMMITTED transactions', ['Prevents all deadlocks', 'Equivalent to view serializability', 'Allows reading uncommitted writes']],
        ['View Serializable (not Conflict Serializable)', 'Has blind writes allowing a cycle in precedence graph while remaining view-equivalent to a serial schedule', ['Never has blind writes', 'Impossible to exist', 'Equivalent to Strict 2PL']],
      ];
      const [term, ans, dist] = hier[k % hier.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Which statement accurately characterizes a "${term}"? (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `${term}: ${ans}.`,
      });
    }
    const tx = 2 + (k % 4);
    const opsPerTx = 2 + (k % 3);
    // Interleavings of 2 transactions of m and n ops = C(m+n, m)
    const m = opsPerTx;
    const n = opsPerTx;
    let c = 1;
    for (let t = 1; t <= m; t++) c = (c * (m + n - t + 1)) / t;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Two transactions T1 and T2 each have ${m} atomic operations (preserving internal order). How many total concurrent schedules (including serial ones) exist? (Case #${k + 1}, tx=${tx})`,
      answer: Math.round(c),
      explanation: `Interleaving ${m} ops of T1 and ${n} ops of T2 gives C(${m + n}, ${m}) = ${Math.round(c)} schedules.`,
    });
  }
);

export const DBMS_SUBTOPICS: GateSubTopic[] = [
  dbmsErRaTopic,
  dbmsSqlTopic,
  dbmsFdKeysTopic,
  dbmsNormTopic,
  dbmsIndexingTopic,
  dbmsTransactionsTopic,
];
