import type { Problem } from './problems-data';

export interface ScenarioTemplate {
  title: string;
  domain: string;
  role: string;
  brief: string;
  objective: string;
  exampleExplanations?: string[];
}

export interface ScenarioProblem extends Problem {
  isScenarioEncapsulated: true;
  scenarioDomain: string;
  scenarioRole: string;
  scenarioBrief: string;
  scenarioObjective: string;
}

/**
 * Handcrafted real-world engineering & operations scenarios encapsulating every
 * curated problem so contests never expose direct LeetCode titles or wording.
 * All parameter names and input/output contracts remain 100% faithful to the
 * underlying judge specification.
 */
const SCENARIO_TEMPLATES: Record<string, ScenarioTemplate> = {
  'two-sum': {
    title: 'Ledger Reconciliation Pair',
    domain: 'FinTech Ledger',
    role: 'Payments Reconciliation Engineer',
    brief:
      'During end-of-day settlement, the clearing service flagged a net variance matching `target`. Exactly two journal line items in the batch `nums` explain the discrepancy.',
    objective:
      'Locate the two distinct entry indices in `nums` whose values sum exactly to `target`. Each entry can be used at most once, and the index pair may be returned in any order.',
    exampleExplanations: [
      'Entries at indices 0 (2) and 1 (7) reconcile the net variance of 9.',
    ],
  },
  'valid-parentheses': {
    title: 'Config Scope Delimiter Audit',
    domain: 'Compiler Tooling',
    role: 'Platform Runtime Engineer',
    brief:
      'Before deploying a declarative configuration template, the pre-flight linter extracts only its structural scope delimiters—`()`, `{}`, and `[]`—into a string `s`.',
    objective:
      'Verify whether `s` represents strictly nested, properly paired scopes: every opener must be closed by the same delimiter type in LIFO order, with no dangling delimiters.',
  },
  'merge-two-sorted-lists': {
    title: 'Dual Telemetry Feed Merger',
    domain: 'Observability',
    role: 'Distributed Systems Engineer',
    brief:
      'Two regional collectors stream event timestamps independently in non-decreasing order as linked lists `list1` and `list2`. Downstream replay requires a single chronological stream.',
    objective:
      'Splice the nodes of `list1` and `list2` together into one sorted linked list without losing duplicates, and return the head of the unified stream.',
  },
  'best-time-to-buy-and-sell-stock': {
    title: 'Single-Lot Commodity Timing',
    domain: 'Quant Operations',
    role: 'Market Analytics Developer',
    brief:
      'A procurement desk tracks daily unit spot quotes `prices` for a raw material and has authorization to execute at most one purchase followed by one later resale.',
    objective:
      'Compute the maximum net gain achievable by picking one buy day and a strictly later sell day. If prices only decline and no positive margin exists, return `0`.',
    exampleExplanations: [
      'Procuring on day 2 (quote 1) and releasing on day 5 (quote 6) yields a net margin of 5.',
      'Monotonically falling quotes offer no profitable window, so return 0.',
    ],
  },
  'longest-substring-without-repeating-characters': {
    title: 'Unique Telemetry Burst Window',
    domain: 'Streaming Analytics',
    role: 'Data Ingestion Engineer',
    brief:
      'A packet inspector receives an unbroken stream of event codes encoded as characters in `s`. To size a de-duplication buffer, the team needs the widest contiguous burst containing zero duplicate codes.',
    objective:
      'Return the length of the longest contiguous slice of `s` in which every character appears at most once.',
    exampleExplanations: [
      'The longest duplicate-free event burst is "abc" (length 3).',
      'Every event repeats consecutively, so the widest clean burst has length 1.',
      'The burst "wke" is the longest segment without repeated codes (length 3).',
    ],
  },
  '3sum': {
    title: 'Zero-Net Hedge Triplets',
    domain: 'Treasury & Risk',
    role: 'Risk Engine Engineer',
    brief:
      'A multi-currency desk holds signed position adjustments in `nums`. Compliance wants every unique trio of positions that nets out to zero exposure when hedged together.',
    objective:
      'Return all distinct value triplets `[nums[i], nums[j], nums[k]]` with distinct indices `i`, `j`, `k` whose sum equals `0`. Do not emit duplicate triplets.',
  },
  'container-with-most-water': {
    title: 'Modular Floodwall Capacity',
    domain: 'Civil Simulation',
    role: 'Hydrology Software Engineer',
    brief:
      'Engineers surveyed vertical barrier posts spaced 1 meter apart along a channel, recording each barrier height in `height`. Two barriers will be selected to form a temporary retention tank.',
    objective:
      'Choose two barrier indices that maximize the trapped cross-sectional volume `min(height[i], height[j]) * |j - i|` and return that maximum volume.',
    exampleExplanations: [
      'Choosing barriers at indices 1 (height 8) and 8 (height 7) holds min(8, 7) × 7 = 49 units.',
    ],
  },
  'group-anagrams': {
    title: 'Permuted Signature Clustering',
    domain: 'Cybersecurity Ops',
    role: 'Threat Intelligence Engineer',
    brief:
      'A malware triage pipeline captures obfuscated token identifiers in `strs`. Two tokens belong to the same signature family if one can be formed by permuting the exact letters of the other.',
    objective:
      'Partition `strs` into clusters of identical letter-frequency signatures and return the grouped arrays in any order.',
  },
  'coin-change': {
    title: 'Minimal Token Denomination Payout',
    domain: 'Billing Systems',
    role: 'Core Checkout Engineer',
    brief:
      'A loyalty redemption kiosk stocks unlimited vouchers in the face values listed in `coins` and must settle an exact rebate totaling `amount` using as few vouchers as possible.',
    objective:
      'Return the minimum number of vouchers needed to total `amount`, or `-1` if no combination can form the exact payout.',
    exampleExplanations: [
      'Exact payout 11 is settled with 3 vouchers: 5 + 5 + 1.',
    ],
  },
  'number-of-islands': {
    title: 'Satellite Outcrop Segmentation',
    domain: 'Geospatial Imaging',
    role: 'Computer Vision Engineer',
    brief:
      'A radar satellite scanned a maritime sector into a binary grid `grid`, where `"1"` marks elevated landmass and `"0"` marks open water. Adjacent landmass cells connect orthogonally (N/S/E/W).',
    objective:
      'Count how many disconnected landmass clusters exist within the surveyed sector `grid`.',
  },
  'kth-largest-element-in-an-array': {
    title: 'Latency Rank Cutoff',
    domain: 'SRE Telemetry',
    role: 'Performance Reliability Engineer',
    brief:
      'After a load test, request durations from every worker node were collected into `nums`. Incident review requires isolating the `k`-th highest recorded duration (counting ties by position).',
    objective:
      'Return the `k`-th largest value in sorted descending order across `nums` without discarding duplicate readings.',
  },
  'trapping-rain-water': {
    title: 'Stormwater Basin Retention',
    domain: 'Urban Drainage',
    role: 'Simulation Systems Engineer',
    brief:
      'A terrain cross-section stores unit-wide rooftop and wall elevations in `height`. After a heavy downpour, runoff collects inside depressions bounded by taller structures on both sides.',
    objective:
      'Compute the total number of unit cells of stormwater retained across the entire elevation profile `height`.',
    exampleExplanations: [
      'Depressions across the profile retain 6 total units of runoff.',
    ],
  },
  'merge-k-sorted-lists': {
    title: 'Multi-Shard Log Aggregator',
    domain: 'Cloud Infrastructure',
    role: 'Log Pipeline Architect',
    brief:
      'An indexing cluster pulls time-ordered event cursors from `k` independent shard queues stored as linked lists in `lists`. Downstream analytics requires one globally ordered timeline.',
    objective:
      'Merge all `k` ascending linked lists into a single sorted linked list and return its head node.',
  },
  'course-schedule': {
    title: 'Build Pipeline Deadlock Check',
    domain: 'DevOps & CI/CD',
    role: 'Release Engineering Lead',
    brief:
      'A monorepo defines `numCourses` build targets indexed `0..numCourses - 1`. Each dependency pair `[a, b]` in `prerequisites` specifies that target `b` must compile before target `a` can start.',
    objective:
      'Determine whether a valid execution order exists that completes every build target without hitting a circular dependency deadlock.',
  },
  'lru-cache': {
    title: 'CDN Edge Eviction Engine',
    domain: 'Edge Networking',
    role: 'Caching Infrastructure Engineer',
    brief:
      'A regional POP runs a fixed-capacity key-value store that keeps hot assets resident in memory. When capacity is reached, the asset untouched for the longest time must be evicted first.',
    objective:
      'Implement `LRUCache` supporting `get(key)` and `put(key, value)` in O(1) average time, evicting the least recently accessed entry whenever an insert exceeds capacity.',
  },
  'word-break': {
    title: 'Compound Token Segmentation',
    domain: 'Search Indexing',
    role: 'NLP Pipeline Engineer',
    brief:
      'A search crawler encountered a concatenated slug `s` with separators stripped. Given a verified lexicon `wordDict`, determine whether the entire slug cleanly decomposes into valid lexicon tokens.',
    objective:
      'Return `true` if `s` can be partitioned into one or more sequential words found in `wordDict` (tokens may be reused), and `false` otherwise.',
  },
  'climbing-stairs': {
    title: 'Packet Retry Cadence Plans',
    domain: 'Reliability Engineering',
    role: 'Network Protocol Engineer',
    brief:
      'A state machine must advance a job across `n` sequential checkpoints. At each transition, the scheduler may advance either `1` checkpoint or fast-forward `2` checkpoints.',
    objective:
      'Count how many distinct transition sequences reach checkpoint `n` starting from checkpoint `0`.',
    exampleExplanations: [
      'Two distinct plans reach checkpoint 2: (1, 1) and (2).',
      'Three distinct plans reach checkpoint 3: (1, 1, 1), (1, 2), and (2, 1).',
    ],
  },
  'maximum-subarray': {
    title: 'Peak Contiguous Revenue Surge',
    domain: 'E-Commerce Analytics',
    role: 'Data Platform Engineer',
    brief:
      'Daily net revenue deltas (positive gains and refund dips) are recorded chronologically in `nums`. Executives want to identify the strongest uninterrupted streak of days.',
    objective:
      'Find and return the largest possible sum of any non-empty contiguous subarray inside `nums`.',
    exampleExplanations: [
      'The contiguous streak [4, -1, 2, 1] achieves the peak net gain of 6.',
    ],
  },
  'merge-intervals': {
    title: 'Maintenance Window Consolidation',
    domain: 'Site Reliability',
    role: 'Cloud Operations Engineer',
    brief:
      'Multiple service teams submitted scheduled downtime slots `[start, end]` in `intervals`. To publish a unified status banner, any overlapping or touching maintenance windows must be merged.',
    objective:
      'Return an array of non-overlapping intervals covering the exact union of all submitted slots in `intervals`.',
    exampleExplanations: [
      'Slots [1, 3] and [2, 6] overlap and consolidate into a single window [1, 6].',
    ],
  },
  'search-in-rotated-sorted-array': {
    title: 'Shifted Ring-Buffer Lookup',
    domain: 'Storage Internals',
    role: 'Systems Storage Engineer',
    brief:
      'A sorted index array `nums` of distinct transaction IDs was circularly shifted during a ring-buffer snapshot rollover. Scanning linearly violates the read SLA.',
    objective:
      'Locate `target` in `nums` in O(log n) time and return its index, or `-1` if no matching ID exists.',
  },
  'invert-binary-tree': {
    title: 'Mirror Decision Tree Layout',
    domain: 'UI & Graph Layout',
    role: 'Visualization Engineer',
    brief:
      'To render an RTL (right-to-left) org/decision hierarchy, the renderer needs every branching node in a binary tree `root` mirrored horizontally—swapping left and right subtrees recursively.',
    objective:
      'Swap the left and right children of every node in the binary tree rooted at `root` and return the updated root.',
  },
  'product-of-array-except-self': {
    title: 'Leave-One-Out Scaling Factors',
    domain: 'Distributed Compute',
    role: 'ML Infrastructure Engineer',
    brief:
      'Each node in a cluster contributes a multiplier in `nums`. Calibration needs an output array where index `i` holds the combined product of all nodes except node `i`, without using division (since nodes may carry zero).',
    objective:
      'Return `answer` of length `n` in O(n) time without division, where `answer[i]` equals the product of all elements of `nums` except `nums[i]`.',
  },
  'top-k-frequent-elements': {
    title: 'Top-K Noisiest Error Codes',
    domain: 'SRE Alerting',
    role: 'Incident Response Engineer',
    brief:
      'An outage dump captured millions of numeric error codes in `nums`. Triage dashboards must surface the `k` error codes responsible for the highest occurrence volume.',
    objective:
      'Return the `k` most frequent integers in `nums` in any order.',
  },
  'longest-consecutive-sequence': {
    title: 'Longest Unbroken Sequence Number Run',
    domain: 'Network Protocols',
    role: 'Packet Capture Analyst',
    brief:
      'Out-of-order TCP frame sequence numbers were collected in `nums`. To evaluate gapless burst continuity within the ingestion SLA, compute the longest streak of consecutive integer sequence numbers regardless of array order.',
    objective:
      'Return the length of the longest consecutive integer sequence present in `nums` in O(n) expected time.',
    exampleExplanations: [
      'The longest unbroken sequence of frame IDs is [1, 2, 3, 4] (length 4).',
    ],
  },
  'validate-binary-search-tree': {
    title: 'Ordered Index Integrity Check',
    domain: 'Database Internals',
    role: 'Query Engine Developer',
    brief:
      'After an unplanned failover, corruption diagnostics must verify that an in-memory binary search index `root` still honors strict ordering invariants across every ancestor bound—not just immediate children.',
    objective:
      'Return `true` if every node in the left subtree is strictly less than its ancestor and every node in the right subtree is strictly greater; otherwise return `false`.',
  },
  'combination-sum': {
    title: 'Exact Compute Quota Bundles',
    domain: 'Cloud FinOps',
    role: 'Resource Allocation Engineer',
    brief:
      'An autoscaler offers distinct instance-unit sizes in `candidates` (unlimited copies available per size). Capacity planning needs every unique multiset of instance sizes that sums exactly to `target`.',
    objective:
      'Return all unique combinations of values from `candidates` (allowing reuse) that sum to `target`, in any order.',
  },
  'word-search': {
    title: '2D Key-Matrix Path Verification',
    domain: 'Security Verification',
    role: 'Hardware Security Engineer',
    brief:
      'A challenge token `word` is embedded as an orthogonally connected trail inside a character grid `board`. No grid cell may be stepped on twice within the same trail.',
    objective:
      'Return `true` if `word` can be traced sequentially across horizontally or vertically neighboring cells of `board`, and `false` otherwise.',
  },
  'minimum-window-substring': {
    title: 'Shortest Log Slice With Required Signals',
    domain: 'Log Diagnostics',
    role: 'Observability Engineer',
    brief:
      'A raw trace stream `s` contains noisy events alongside critical markers required by a root-cause signature `t` (with multiplicities). Engineers want the tightest contiguous trace snippet containing all required markers.',
    objective:
      'Return the shortest contiguous substring of `s` covering every character in `t` including duplicates, or `""` if no such slice exists.',
  },
  'median-of-two-sorted-arrays': {
    title: 'Federated Sorted Percentile Query',
    domain: 'Distributed Databases',
    role: 'Storage Query Engineer',
    brief:
      'Two partitioned replicas already store numeric readings sorted ascending in `nums1` and `nums2`. Computing the global median by materializing a merged copy violates latency budgets.',
    objective:
      'Return the exact median of the combined readings from `nums1` and `nums2` in O(log (m + n)) time.',
  },
  'house-robber': {
    title: 'Non-Adjacent Server Maintenance',
    domain: 'Data Center Ops',
    role: 'Infrastructure Reliability Engineer',
    brief:
      'A rack row lists projected throughput gains `nums` if each server is upgraded during tonight’s cycle. Adjacent servers share a cooling circuit, so upgrading two neighboring servers in the same cycle triggers a thermal fault.',
    objective:
      'Return the maximum total throughput gain achievable tonight without selecting any two adjacent indices in `nums`.',
    exampleExplanations: [
      'Upgrading server 0 (gain 1) and server 2 (gain 3) yields 4 without triggering adjacent cooling circuits.',
    ],
  },
  'jump-game': {
    title: 'Relay Signal Reachability',
    domain: 'Telecom Networks',
    role: 'Network Routing Engineer',
    brief:
      'A line of relay towers is indexed `0..n-1`. Each tower `i` can broadcast directly up to `nums[i]` hops forward. Determine whether a control packet dispatched from tower `0` can reach the terminal tower `n - 1`.',
    objective:
      'Return `true` if the last index is reachable from index `0`, otherwise return `false`.',
  },
  'daily-temperatures': {
    title: 'Thermal Spike Wait Forecast',
    domain: 'IoT Telemetry',
    role: 'Sensor Analytics Engineer',
    brief:
      'A data center records daily peak rack readings in `temperatures`. For maintenance scheduling, operators need to know how many days elapse after each day before a strictly hotter peak occurs.',
    objective:
      'Return an array `answer` where `answer[i]` is the number of days to wait after day `i` for a strictly higher reading, or `0` if none occurs later.',
  },
  'longest-increasing-subsequence': {
    title: 'Longest Upward Throughput Trend',
    domain: 'Capacity Forecasting',
    role: 'Staff Analytics Engineer',
    brief:
      'Periodic capacity benchmarks are stored in `nums`. To isolate the strongest long-term growth trajectory (ignoring temporary dips), find the longest strictly ascending subset of readings preserving chronological order.',
    objective:
      'Return the length of the longest strictly increasing subsequence inside `nums`.',
    exampleExplanations: [
      'The ascending trend [2, 3, 7, 101] spans 4 benchmark intervals.',
    ],
  },
  'spiral-matrix': {
    title: 'Perimeter-First Sensor Sweep',
    domain: 'Robotics & Scanning',
    role: 'Embedded Systems Engineer',
    brief:
      'An autonomous scanner surveys an `m × n` grid `matrix` starting at the top-left corner, sweeping clockwise along the outer border and spiraling inward layer by layer until every cell is visited.',
    objective:
      'Return all elements of `matrix` in clockwise spiral traversal order.',
  },
};

const FALLBACK_DOMAINS = [
  { domain: 'Cloud Infrastructure', role: 'Site Reliability Engineer', noun: 'production service' },
  { domain: 'FinTech Systems', role: 'Core Ledger Engineer', noun: 'settlement pipeline' },
  { domain: 'Telemetry Ops', role: 'Data Pipeline Engineer', noun: 'streaming ingestion engine' },
  { domain: 'Logistics Tech', role: 'Dispatch Systems Engineer', noun: 'routing scheduler' },
  { domain: 'Security Ops', role: 'Platform Security Engineer', noun: 'audit verifier' },
];

function sanitizeFallbackDescription(raw: string): string {
  return raw
    .replace(/leetcode/gi, 'assessment platform')
    .replace(/kadane algorithm/gi, 'optimal linear-time scan')
    .trim();
}

function stableHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/**
 * Wraps ANY problem into a real-world engineering scenario so contests never
 * expose direct LeetCode titles, IDs, links, or raw textbook phrasing.
 */
export function encapsulateContestProblem(
  problem: Problem,
  slotSeed: number = 0
): ScenarioProblem {
  if (
    'isScenarioEncapsulated' in problem &&
    (problem as ScenarioProblem).isScenarioEncapsulated &&
    (problem as ScenarioProblem).scenarioBrief
  ) {
    return problem as ScenarioProblem;
  }

  const template = SCENARIO_TEMPLATES[problem.slug];

  if (template) {
    const wrappedExamples = problem.examples.map((ex, idx) => ({
      ...ex,
      explanation: template.exampleExplanations?.[idx] ?? (ex.explanation ? sanitizeFallbackDescription(ex.explanation) : undefined),
    }));

    return {
      ...problem,
      title: template.title,
      category: template.domain,
      platformId: 'Scenario Challenge',
      platformUrl: '',
      description: `${template.brief}\n\n${template.objective}`,
      examples: wrappedExamples,
      isScenarioEncapsulated: true,
      scenarioDomain: template.domain,
      scenarioRole: template.role,
      scenarioBrief: template.brief,
      scenarioObjective: template.objective,
    };
  }

  // Automatic fallback encapsulation for any future or custom problem
  const pick = FALLBACK_DOMAINS[(stableHash(problem.slug || problem.id) + slotSeed) % FALLBACK_DOMAINS.length];
  const brief = `As a ${pick.role} supporting a high-throughput ${pick.noun}, you must automate the following evaluation rule before the next production release window.`;
  const objective = sanitizeFallbackDescription(problem.description);

  return {
    ...problem,
    title: `${pick.domain} Challenge #${slotSeed + 1}`,
    category: pick.domain,
    platformId: 'Scenario Challenge',
    platformUrl: '',
    description: `${brief}\n\n${objective}`,
    examples: problem.examples.map((ex) => ({
      ...ex,
      explanation: ex.explanation ? sanitizeFallbackDescription(ex.explanation) : undefined,
    })),
    isScenarioEncapsulated: true,
    scenarioDomain: pick.domain,
    scenarioRole: pick.role,
    scenarioBrief: brief,
    scenarioObjective: objective,
  };
}

/**
 * Helper to resolve a scenario title for a problem ID/slug without exposing raw LeetCode names.
 */
export function getScenarioTitleForSlug(slug: string, fallbackIdx: number = 0): string {
  const tpl = SCENARIO_TEMPLATES[slug];
  if (tpl) return tpl.title;
  const pick = FALLBACK_DOMAINS[(stableHash(slug) + fallbackIdx) % FALLBACK_DOMAINS.length];
  return `${pick.domain} Challenge #${fallbackIdx + 1}`;
}

export function hasScenarioTemplate(slug: string): boolean {
  return Boolean(SCENARIO_TEMPLATES[slug]);
}
