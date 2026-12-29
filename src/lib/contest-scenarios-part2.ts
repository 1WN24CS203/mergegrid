import type { ScenarioTemplate } from './contest-scenarios';

export const SCENARIO_TEMPLATES_PART_2: Record<string, ScenarioTemplate> = {
  'maximum-subarray': {
    title: 'Peak Uninterrupted Revenue Surge Analysis',
    domain: 'E-Commerce Analytics & FP&A',
    role: 'Data Platform Engineer · Revenue Intelligence',
    backgroundParagraphs: [
      'Finance tracks daily net contribution deltas (gross bookings minus refunds, chargebacks, and promo burn) across a fiscal quarter in an integer array `nums`. To benchmark peak momentum for board reporting, analysts need to locate the single uninterrupted window of one or more consecutive days that generated the highest cumulative net contribution.',
      'Because refund spikes and outage days introduce negative entries—and some quarters consist entirely of negative net days—your analysis must still select at least one day (empty windows of sum `0` are disallowed). Picking non-adjacent positive days is forbidden because the report specifically measures sustained contiguous momentum.',
      'Your endpoint runs interactively across thousands of merchant cohorts inside the executive dashboard, requiring single-pass efficiency even over multi-year daily ledgers.',
    ],
    businessRules: [
      'Choose a non-empty contiguous slice `nums[l..r]` with `0 <= l <= r < nums.length`.',
      'Maximize the sum of all values inside that slice (including any negative dips bridged between larger gains).',
      'If every day is negative, return the single least-negative value rather than `0`.',
    ],
    inputContract: [
      '`nums`: Non-empty array of signed integers representing daily net contribution deltas.',
      'Return: Integer equal to the maximum sum across all non-empty contiguous windows.',
    ],
    scaleNote:
      'Merchant histories span up to 10^5 entries with values in [-10^4, 10^4]. Avoid quadratic prefix-pair comparisons.',
    exampleWalkthroughs: [
      'In [-2, 1, -3, 4, -1, 2, 1, -5, 4], the contiguous window [4, -1, 2, 1] delivers the peak cumulative total of 6.',
      'In a single-day ledger [1], the only non-empty window is [1] with sum 1.',
    ],
  },
  'merge-intervals': {
    title: 'Global Maintenance Window Consolidation',
    domain: 'Cloud Operations & Status Pages',
    role: 'Site Reliability Engineer · Control Plane',
    backgroundParagraphs: [
      'Across a multi-tenant cloud platform, database, networking, and storage teams independently submit planned maintenance windows as closed integer timestamp ranges `[start, end]` inside `intervals`. Raw schedules arrive unsorted and frequently overlap or touch back-to-back at exact boundary minutes.',
      'Before publishing the customer-facing SLA calendar, your aggregation service must collapse all overlapping or endpoint-touching reservations into a clean list of mutually disjoint maintenance blocks covering the exact same set of minutes.',
      'Incorrectly leaving touching intervals (like `[1, 4]` and `[4, 5]`) separate triggers duplicate customer alert emails at minute `4`, while dropping fully nested windows under-reports service impact.',
    ],
    businessRules: [
      'Two closed intervals `[a, b]` and `[c, d]` overlap if they share at least one instant (i.e., `c <= b` when ordered by start time).',
      'Touching intervals such as `[1, 4]` and `[4, 5]` MUST be merged into `[1, 5]`.',
      'Return the consolidated intervals with zero overlaps, covering the exact union of all input windows.',
    ],
    inputContract: [
      '`intervals`: Array of 2-element integer ranges `[start, end]` with `start <= end`, in arbitrary order.',
      'Return: 2D array of non-overlapping merged ranges sorted ascending by start time.',
    ],
    scaleNote:
      'Global change calendars accumulate up to 10^4 scheduled windows per quarter. Consolidate cleanly in O(n log n) time.',
    exampleWalkthroughs: [
      '[[1, 3], [2, 6], [8, 10], [15, 18]] consolidates [1, 3] and [2, 6] into [1, 6], returning [[1, 6], [8, 10], [15, 18]].',
    ],
  },
  'search-in-rotated-sorted-array': {
    title: 'Shifted Ring-Buffer Index Lookup',
    domain: 'Database Storage Internals',
    role: 'Systems Engineer · WAL & Snapshots',
    backgroundParagraphs: [
      'A high-throughput storage node stores distinct ascending transaction sequence IDs in a fixed circular snapshot segment `nums`. Following an automated rollover checkpoint, the buffer may be shifted at an unknown pivot offset so that a strictly increasing suffix now wraps around ahead of the original prefix (for example, `[4, 5, 6, 7, 0, 1, 2]`).',
      'Audit lookups arrive on the read hot path requesting the exact array offset of a target transaction ID `target`. Un-rotating the entire array before searching would copy thousands of entries and violate strict read latency budgets.',
      'Your lookup routine must navigate the pivoted ordering directly in logarithmic time and cleanly report `-1` whenever the transaction does not reside in the current snapshot.',
    ],
    businessRules: [
      'All integers in `nums` are strictly unique.',
      'Before rollover, `nums` was strictly ascending; it may now be circularly shifted by any offset `0 <= k < n`.',
      'Return the zero-based index of `target` if present, or `-1` otherwise.',
    ],
    inputContract: [
      '`nums`: Integer array of distinct IDs in rotated ascending order.',
      '`target`: Integer transaction ID to locate.',
      'Return: Zero-based index of `target` in `nums`, or `-1` if absent.',
    ],
    scaleNote:
      'Strict SLA: Runtime complexity must be O(log n) without scanning linearly to find the pivot first.',
    exampleWalkthroughs: [
      'In [4, 5, 6, 7, 0, 1, 2], transaction ID 0 resides at index 4.',
      'Transaction ID 3 is absent from the shifted snapshot -> return -1.',
    ],
  },
  'invert-binary-tree': {
    title: 'RTL Decision Hierarchy Mirroring Engine',
    domain: 'Frontend Architecture & Visualization',
    role: 'Platform Engineer · Graph Layout Engine',
    backgroundParagraphs: [
      'Your workflow studio renders automated routing hierarchies as binary decision trees, where each node branches cleanly into a `left` fallback path and a `right` priority path. To support internationalized right-to-left (RTL) locales cleanly without duplicating graph serialization logic, the layout engine applies a recursive mirror transform across the entire tree.',
      'Under this mirror transform, every node swaps its `left` and `right` subtrees recursively all the way down to leaf nodes, while preserving every node payload and depth level. Empty trees (`null`) remain empty.',
      'Your transformation must handle asymmetrical trees where one branch extends deeper than the other, ensuring `null` child positions mirror faithfully to the opposite side.',
    ],
    businessRules: [
      'For every reachable node in the binary tree, swap its `left` and `right` child references.',
      'Preserve node values exactly; do not allocate unnecessary value copies if in-place swapping is safe.',
      'If `root` is `null`, return `null`.',
    ],
    inputContract: [
      '`root`: Root `TreeNode` of the binary decision hierarchy.',
      'Return: Root `TreeNode` of the horizontally mirrored tree.',
    ],
    scaleNote:
      'Hierarchies contain up to 100 nodes per rendered template across signed integer payloads. Ensure both balanced and completely skewed chains mirror cleanly without losing null slot positions.',
    exampleWalkthroughs: [
      'Level-order [4, 2, 7, 1, 3, 6, 9] mirrors every level left-to-right into [4, 7, 2, 9, 6, 3, 1].',
    ],
  },
  'product-of-array-except-self': {
    title: 'Leave-One-Out Cluster Calibration Factors',
    domain: 'Distributed Compute & ML Systems',
    role: 'Infrastructure Engineer · Distributed Training',
    backgroundParagraphs: [
      'Each worker shard in a federated computation contributes an integer scaling factor stored in `nums`. For cross-validation diagnostics, the coordinator requires a leave-one-out calibration array `answer`, where `answer[i]` equals the multiplicative product of every shard factor in the cluster except shard `i` itself.',
      'A previous developer attempted to compute the total product once and divide by `nums[i]`, which crashed immediately whenever a paused worker emitted factor `0`—and also violated fixed-point precision constraints on constrained hardware accelerators.',
      'Your implementation must compute every leave-one-out product accurately in linear time without ever invoking the division operator, handling single-zero and multi-zero clusters seamlessly.',
    ],
    businessRules: [
      'For every `i`, `answer[i]` must equal the product of all `nums[j]` where `j !== i`.',
      'Division (`/`) is strictly prohibited across all code paths.',
      'Clusters may contain one zero (leaving only that position non-zero), multiple zeros (yielding all zeros), or negative scaling factors.',
    ],
    inputContract: [
      '`nums`: Integer array of length `n >= 2` containing signed shard scaling factors.',
      'Return: Integer array `answer` of identical length holding leave-one-out products.',
    ],
    scaleNote:
      'Clusters scale up to 10^5 shards (all prefix/suffix products fit within signed 32-bit integers). Solve in O(n) time.',
    exampleWalkthroughs: [
      'For [1, 2, 3, 4], leave-one-out products are [2*3*4, 1*3*4, 1*2*4, 1*2*3] = [24, 12, 8, 6].',
      'For [-1, 1, 0, -3, 3], only the zero index yields a non-zero product: (-1)*1*(-3)*3 = 9 -> [0, 0, 9, 0, 0].',
    ],
  },
  'top-k-frequent-elements': {
    title: 'High-Severity Error Code Burst Triage',
    domain: 'SRE Incident Management',
    role: 'Observability Engineer · Alert Pipeline',
    backgroundParagraphs: [
      'During a cascading service degradation, gateway pods write millions of numeric error codes into an incident rollup stream `nums`. On-call responders need to suppress long-tail noise immediately and focus strictly on the `k` error codes responsible for the highest cumulative failure count.',
      'Your aggregation endpoint accepts the raw code array and target cutoff `k`, returning the `k` most frequently occurring distinct error codes. Error codes may be positive or negative (representing vendor-specific diagnostic codes).',
      'The downstream incident banner sorts results visually on its own, so your service may emit the `k` winning codes in any order.',
    ],
    businessRules: [
      'Count occurrences of every distinct integer in `nums`.',
      'Return exactly `k` distinct integers corresponding to the `k` highest frequencies.',
      'Guaranteed `k` lies between `1` and the count of distinct values, with a unique top-`k` set.',
      'Output ordering inside the returned array is arbitrary.',
    ],
    inputContract: [
      '`nums`: Integer array of raw captured error codes.',
      '`k`: Integer count of top recurring distinct codes to report.',
      'Return: Integer array of length `k` containing the top recurring codes.',
    ],
    scaleNote:
      'Rollups contain up to 10^5 error records. Aim for strictly better than O(n log n) worst-case sorting if possible.',
    exampleWalkthroughs: [
      'In [1, 1, 1, 2, 2, 3] with k = 2, code 1 occurs 3 times and code 2 occurs 2 times -> return [1, 2].',
    ],
  },
  'longest-consecutive-sequence': {
    title: 'Unbroken Packet Sequence Continuity Audit',
    domain: 'Network Protocols & Telemetry',
    role: 'Systems Engineer · Packet Capture Analytics',
    backgroundParagraphs: [
      'A high-speed UDP receiver logs arriving integer frame sequence numbers into an unsorted buffer `nums` as packets traverse redundant multipath links. Duplicate sequence frames arrive frequently whenever retry timers fire early.',
      'To measure genuine burst continuity, network engineers need the length of the longest run of strictly consecutive integer sequence numbers (`x, x+1, x+2, ...`) present anywhere in the capture buffer—independent of arrival order and counting duplicate frames only once.',
      'Sorting the entire capture buffer adds O(n log n) latency overhead inside the real-time diagnostic loop. Your service must compute the maximum gapless sequence length in expected linear O(n) time.',
    ],
    businessRules: [
      'Sequence elements do not need to sit next to each other in `nums`.',
      'Duplicate integers do not extend a consecutive run (`[1, 2, 2, 3]` has continuity length `3`).',
      'Negative sequence identifiers are permitted and increment normally (`-3, -2, -1`).',
      'An empty capture buffer returns `0`.',
    ],
    inputContract: [
      '`nums`: Unsorted integer array of frame sequence IDs.',
      'Return: Integer length of the longest consecutive integer sequence present in `nums`.',
    ],
    scaleNote:
      'Capture buffers reach 10^5 frames spanning [-10^9, 10^9]. Target O(n) average runtime so ingestion lag remains negligible under sustained peak burst traffic.',
    exampleWalkthroughs: [
      'From [100, 4, 200, 1, 3, 2], the consecutive run [1, 2, 3, 4] has length 4.',
      'From [0, 3, 7, 2, 5, 8, 4, 6, 0, 1], deduplicating 0 yields [0..8] of length 9.',
    ],
  },
  'validate-binary-search-tree': {
    title: 'In-Memory Ordered Index Integrity Verifier',
    domain: 'Database Engine Internals',
    role: 'Storage Engineer · Recovery Diagnostics',
    backgroundParagraphs: [
      'Following an unexpected power loss and WAL replay, your database startup verifier inspects every in-memory binary search index `root` before permitting production reads. A subtle replication bug previously slipped a node into a right subtree whose key was smaller than its grandparent—passing naive local child checks while silently breaking range queries.',
      'To certify the index healthy, every node inside any left subtree must hold a key strictly smaller than ALL of its ancestor keys above that left branch, and every node inside any right subtree must hold a key strictly greater than ALL of its ancestor keys above that right branch.',
      'Duplicate keys are forbidden inside this unique-key index, and boundary values can sit right at signed 32-bit integer extremes (`-2^31` and `2^31 - 1`).',
    ],
    businessRules: [
      'Strict inequality applies everywhere: `leftDescendant.val < ancestor.val < rightDescendant.val`.',
      'Equal duplicate keys invalidate the index (`[2, 2, 2]` -> `false`).',
      'Local-only parent-child comparison (`node.left.val < node.val < node.right.val`) is insufficient; global ancestor bounds must be enforced.',
    ],
    inputContract: [
      '`root`: Root `TreeNode` of the index tree to audit.',
      'Return: `true` if the entire tree obeys strict global ordering invariants, else `false`.',
    ],
    scaleNote:
      'Index partitions hold up to 10^4 nodes across the full signed 32-bit key range.',
    exampleWalkthroughs: [
      '[2, 1, 3] satisfies all global bounds -> `true`.',
      '[5, 1, 4, null, null, 3, 6] places key 3 inside the right subtree of 5 (3 < 5!) -> corrupted (`false`).',
    ],
  },
  'combination-sum': {
    title: 'Exact Compute Quota Bundle Planner',
    domain: 'Cloud FinOps & Capacity Planning',
    role: 'Backend Engineer · Resource Orchestration',
    backgroundParagraphs: [
      'Your cloud capacity planner offers a catalog of distinct instance credit pack sizes stored in `candidates`. Enterprise customers submit a target total credit commitment `target`, and the quoting tool enumerates every distinct bundle combination that fulfills the exact commitment without waste or shortfall.',
      'Customers may order unlimited copies of any pack size in the catalog. However, two bundles containing the exact same pack counts in a different order (e.g., `[2, 2, 3]` vs `[2, 3, 2]`) represent the identical billing SKU and must appear only once in the output quote list.',
      'Return all valid unique credit bundles so the sales portal can price each distinct option.',
    ],
    businessRules: [
      'Every element in `candidates` is distinct and positive (`>= 2`).',
      'Any candidate pack size may be chosen an unlimited number of times inside a bundle.',
      'Emit only unique frequency combinations (no duplicate permutations).',
      'If no combination totals `target`, return an empty array `[]`.',
    ],
    inputContract: [
      '`candidates`: Array of distinct positive integer pack sizes.',
      '`target`: Positive integer representing the exact target credit commitment.',
      'Return: 2D array containing every unique valid bundle combination.',
    ],
    scaleNote:
      'Catalogs list up to 30 distinct sizes with targets up to 40. Prune branches early as soon as running sum exceeds `target`.',
    exampleWalkthroughs: [
      'With sizes [2, 3, 6, 7] and target 7, the two unique exact bundles are [2, 2, 3] and [7].',
    ],
  },
  'word-search': {
    title: 'Hardware Key-Matrix Trail Verifier',
    domain: 'Security & Embedded Verification',
    role: 'Security Software Engineer · Device Provisioning',
    backgroundParagraphs: [
      'During secure enclave provisioning, each device presents a small 2D matrix of ASCII letters `board` alongside a verification passphrase `word`. Authentication succeeds only if the passphrase can be traced sequentially across orthogonally adjacent matrix cells (up, down, left, or right) matching each character in exact order.',
      'Anti-replay rules forbid stepping onto the same physical cell coordinate more than once during a single trail traversal. Diagonal hops are rejected by the hardware validator.',
      'Your verification routine confirms whether at least one legal non-revisiting trail spells `word` completely across the enclave matrix.',
    ],
    businessRules: [
      'Trails may begin at any cell matching `word[0]`.',
      'Subsequent characters must occupy an orthogonally adjacent cell (N/S/E/W).',
      'No matrix cell `(r, c)` may be reused within the same candidate trail.',
      'Character comparisons are exact and case-sensitive.',
    ],
    inputContract: [
      '`board`: 2D character array of size `m x n`.',
      '`word`: Non-empty string representing the passphrase to trace.',
      'Return: `true` if a valid trail exists in `board`, otherwise `false`.',
    ],
    scaleNote:
      'Matrices are compact (`m, n <= 6`, `word.length <= 15`). Cleanly restore cell-visited markers when backtracking out of dead ends so alternate overlapping trails remain discoverable.',
    exampleWalkthroughs: [
      'In the sample 3×4 board, "ABCCED" traces (0,0)->(0,1)->(0,2)->(1,2)->(2,2)->(2,1) without revisiting any cell -> `true`.',
    ],
  },
  'minimum-window-substring': {
    title: 'Minimal Root-Cause Log Slice Extractor',
    domain: 'Observability & Incident Diagnostics',
    role: 'Senior Backend Engineer · Trace Analytics',
    backgroundParagraphs: [
      'After a multi-service outage, an incident bot dumps a dense character-encoded execution trace `s`. Root-cause signatures are expressed as a requirement string `t`, specifying every event symbol—including exact multiplicities—that must appear simultaneously within a single contiguous incident window.',
      'To minimize token cost and alert fatigue when forwarding the snippet to on-call engineers, your extractor must identify the shortest possible contiguous substring of `s` containing every required character of `t` at least as many times as it appears in `t`.',
      'Extra unrelated symbols—or extra copies of required symbols—are allowed inside the window, as long as no shorter valid contiguous slice exists anywhere in `s`.',
    ],
    businessRules: [
      'Returned slice must be a contiguous substring of `s`.',
      'For every character `ch`, the count of `ch` inside the returned slice must be `>= count(ch in t)`.',
      'If no valid slice exists (or `s.length < t.length`), return the empty string `""`.',
      'When a valid slice exists, the shortest solution is guaranteed to be unique.',
    ],
    inputContract: [
      '`s`: Trace stream string to inspect.',
      '`t`: Required marker multiset encoded as a string.',
      'Return: Shortest valid contiguous substring of `s`, or `""` if none exists.',
    ],
    scaleNote:
      'Production trace streams reach 10^5 characters. Maintain running requirement counts cleanly in O(m + n) time.',
    exampleWalkthroughs: [
      'In s = "ADOBECODEBANC" with required signature t = "ABC", the tightest slice covering A, B, and C is "BANC" (length 4).',
    ],
  },
  'median-of-two-sorted-arrays': {
    title: 'Federated Sharded Percentile Computation',
    domain: 'Distributed Databases & OLAP',
    role: 'Staff Storage Engineer · Query Execution',
    backgroundParagraphs: [
      'An analytics query engine maintains latency histograms split across two sorted replica partitions, `nums1` (length `m`) and `nums2` (length `n`). Executives rely on exact global median (p50) metrics across the combined distribution without tolerating approximate sketches.',
      'Because materializing and re-sorting a merged array would blow through strict memory and tail-latency SLAs on hot analytical dashboards, the query planner demands an exact logarithmic partition algorithm running in `O(log (m + n))` time.',
      'For odd combined lengths, the median is the single center value; for even combined lengths, return the exact floating-point mean of the two middle values.',
    ],
    businessRules: [
      'Both `nums1` and `nums2` are pre-sorted ascending (either one may be empty, never both).',
      'Compute the exact median of the logical sorted union without violating O(log (m + n)) runtime.',
      'Even combined totals return `(leftMid + rightMid) / 2.0`, and odd totals return the exact single center element without rounding drift.',
    ],
    inputContract: [
      '`nums1`: First ascending integer partition.',
      '`nums2`: Second ascending integer partition.',
      'Return: Floating-point median value of the combined sorted distribution.',
    ],
    scaleNote:
      'Strict algorithmic requirement: O(log (m + n)) time across up to 2,000 combined records without allocating a full merged copy of both sorted partitions.',
    exampleWalkthroughs: [
      'Union of [1, 3] and [2] is [1, 2, 3] -> median 2.0.',
      'Union of [1, 2] and [3, 4] is [1, 2, 3, 4] -> mean of 2 and 3 = 2.5.',
    ],
  },
  'house-robber': {
    title: 'Non-Adjacent Server Rack Upgrade Planner',
    domain: 'Data Center Infrastructure Operations',
    role: 'Reliability Engineer · Fleet Maintenance',
    backgroundParagraphs: [
      'Data center capacity planners are scheduling overnight firmware and hardware upgrades along a linear row of server racks. Each rack `i` yields a projected throughput gain `nums[i]` once upgraded during tonight’s maintenance window.',
      'However, adjacent racks share a single high-voltage cooling and power bus. Taking any two directly neighboring racks offline during the same cycle trips a thermal safety breaker and halts the entire hall. Your scheduler must select a subset of non-adjacent racks that maximizes cumulative throughput gain tonight.',
      'Greedy "pick the highest-value rack first" heuristics fail whenever a high-value middle rack blocks two slightly smaller neighbors whose combined gain exceeds it.',
    ],
    businessRules: [
      'You may upgrade any subset of indices in `nums` such that no two selected indices differ by exactly `1`.',
      'Maximize the total sum of throughput gains across the chosen racks.',
      'Values in `nums` are non-negative integers.',
    ],
    inputContract: [
      '`nums`: Array of non-negative integers denoting projected gain per rack along the row.',
      'Return: Maximum total gain achievable without selecting adjacent racks.',
    ],
    scaleNote:
      'Rack rows span up to 100 units with gains up to 400. Compute the optimal schedule in O(n) time and constant extra space.',
    exampleWalkthroughs: [
      'For [1, 2, 3, 1], upgrading rack 0 (1) and rack 2 (3) returns 4.',
      'For [2, 7, 9, 3, 1], choosing racks 0 (2), 2 (9), and 4 (1) yields the peak total of 12.',
    ],
  },
  'jump-game': {
    title: 'Linear Relay Tower Packet Reachability',
    domain: 'Telecom & Wireless Backhaul',
    role: 'Network Systems Engineer · Routing Team',
    backgroundParagraphs: [
      'A linear corridor of microwave relay towers is indexed from `0` (source hub) to `n - 1` (destination gateway). Each tower `i` operates an adjustable transmitter capable of broadcasting a control packet forward by any integer hop count from `0` up to `nums[i]` towers.',
      'Because some towers along the corridor sit behind terrain obstacles or operate in standby mode (`nums[i] == 0`), a naive greedy hop might strand the packet at a dead tower even when an earlier relay could have bridged cleanly past it.',
      'Your reachability verifier determines whether any valid sequence of forward hops can deliver a control packet all the way to the terminal gateway at index `n - 1`.',
    ],
    businessRules: [
      'Begin at index `0`. From index `i`, you may move to any index `j` satisfying `i <= j <= min(n - 1, i + nums[i])`.',
      'Return `true` if index `n - 1` is reachable; otherwise return `false`.',
      'A single-tower corridor (`n == 1`) starts at its destination and immediately returns `true`.',
    ],
    inputContract: [
      '`nums`: Array of non-negative integers specifying maximum forward hop range per tower.',
      'Return: Boolean indicating reachability of the final index.',
    ],
    scaleNote:
      'Corridors span up to 10^4 towers with hop limits up to 10^5. Solve in single-pass O(n) time and O(1) space.',
    exampleWalkthroughs: [
      'For [2, 3, 1, 1, 4], jumping 0->1->4 (1 + 3 hops) reaches the last tower -> `true`.',
      'For [3, 2, 1, 0, 4], every reachable path funnels into standby tower 3 (range 0) -> blocked (`false`).',
    ],
  },
  'daily-temperatures': {
    title: 'Rack Thermal Spike Wait-Time Forecast',
    domain: 'IoT Telemetry & Facilities Engineering',
    role: 'Backend Engineer · Sensor Analytics',
    backgroundParagraphs: [
      'Thermal sensors inside a GPU colocation hall record daily peak exhaust temperatures in an integer array `temperatures`. Cooling engineers studying thermal wear want to know, for every day `i`, how many days elapse before the hall experiences a strictly hotter peak day.',
      'If no subsequent day in the forecast window exceeds `temperatures[i]` strictly (including equal ties), record `0` for day `i` to indicate no hotter spike occurs within the monitored horizon.',
      'Your forecasting worker powers daily alerting across thousands of halls and must compute the full wait-time array in linear time rather than scanning forward repeatedly for every day.',
    ],
    businessRules: [
      'For each index `i`, find the smallest `j > i` such that `temperatures[j] > temperatures[i]` (strict inequality).',
      'Set `answer[i] = j - i` if such a day exists; otherwise set `answer[i] = 0`.',
      'Equal peak readings do NOT count as a strictly warmer spike.',
    ],
    inputContract: [
      '`temperatures`: Array of integer daily peak readings.',
      'Return: Integer array of identical length containing days-to-wait until the next strictly hotter reading.',
    ],
    scaleNote:
      'Telemetry spans up to 10^5 readings per sensor series. Avoid O(n^2) forward loops so daily hall forecasts finish well inside scheduled batch windows.',
    exampleWalkthroughs: [
      'For [73, 74, 75, 71, 69, 72, 76, 73], day 0 waits 1 day (74), day 2 waits 4 days (76), and days 6 and 7 never see a higher spike (0, 0) -> [1, 1, 4, 2, 1, 1, 0, 0].',
    ],
  },
  'longest-increasing-subsequence': {
    title: 'Sustained Upward Throughput Trajectory',
    domain: 'Capacity Forecasting & Telemetry',
    role: 'Staff Analytics Engineer · Planning Team',
    backgroundParagraphs: [
      'Your infrastructure team records periodic peak throughput benchmarks into an integer array `nums`. Temporary maintenance dips or noisy benchmark runs interrupt raw day-over-day growth, so leadership evaluates long-term scalability by measuring the longest strictly ascending subset of measurements preserving original chronological order.',
      'Note that selected benchmarks do NOT need to occur on consecutive days, but each chosen measurement must be strictly greater than the previously selected one (flat plateaus with equal readings do not extend upward growth).',
      'Your analytics query returns the maximum length achievable by any such strictly increasing trajectory across the series.',
    ],
    businessRules: [
      'Choose indices `i_1 < i_2 < ... < i_k` such that `nums[i_1] < nums[i_2] < ... < nums[i_k]`.',
      'Equal consecutive selected values are disallowed (strict inequality required).',
      'Return the maximum possible trajectory length `k` across the full timeline (every non-empty series has an answer of at least `1`).',
    ],
    inputContract: [
      '`nums`: Integer array of chronological throughput benchmark measurements.',
      'Return: Integer length of the longest strictly increasing subsequence.',
    ],
    scaleNote:
      'Series span up to 2,500 checkpoints across [-10^4, 10^4]. Optimal solutions achieve O(n log n) or clean O(n^2) DP without re-evaluating identical prefix states.',
    exampleWalkthroughs: [
      'In [10, 9, 2, 5, 3, 7, 101, 18], one optimal trajectory is [2, 3, 7, 101] of length 4.',
    ],
  },
  'spiral-matrix': {
    title: 'Autonomous Perimeter-First Warehouse Scan',
    domain: 'Robotics & Automated Warehousing',
    role: 'Embedded Software Engineer · Fleet Control',
    backgroundParagraphs: [
      'An overhead inventory drone inspects a rectangular grid of storage bins represented as an `m × n` integer matrix `matrix`, where each cell holds a bin checksum ID. Because turning slows down payload stabilization, the drone always begins at the top-left corner `(0, 0)`, sweeps across the outermost perimeter clockwise (right, down, left, up), and contracts inward one ring at a time until every bin has been audited.',
      'Careful boundary handling is critical on non-square layouts—such as a single row, a single column, or a narrow 3-row corridor—so the drone never scans the same inner row or column twice on the return pass.',
      'Your path-planning service outputs the exact ordered array of bin checksum IDs visited during the complete clockwise spiral audit.',
    ],
    businessRules: [
      'Traverse in strict clockwise rings starting at `(0, 0)`: Top row L->R, Right col T->B, Bottom row R->L, Left col B->T.',
      'Every cell in `matrix` must appear in the returned array exactly once (`result.length == m * n`).',
      'Handle rectangular grids (`m !== n`), single-row grids, and single-column grids cleanly without double-visiting.',
    ],
    inputContract: [
      '`matrix`: Rectangular `m x n` 2D integer array of bin checksum IDs.',
      'Return: 1D integer array listing all visited IDs in clockwise spiral order.',
    ],
    scaleNote:
      'Warehouse zones range up to 10 × 10 bins with signed integer checksums in [-100, 100].',
    exampleWalkthroughs: [
      'For [[1, 2, 3], [4, 5, 6], [7, 8, 9]], outer ring visits [1, 2, 3, 6, 9, 8, 7, 4] and center visits [5] -> [1, 2, 3, 6, 9, 8, 7, 4, 5].',
    ],
  },
};
