import type { ScenarioTemplate } from './contest-scenarios';

export const SCENARIO_TEMPLATES_PART_1: Record<string, ScenarioTemplate> = {
  'two-sum': {
    title: 'Interbank Clearing Ledger Reconciliation',
    domain: 'FinTech Settlement & Payments',
    role: 'Backend Engineer · Core Clearing Platform',
    backgroundParagraphs: [
      'Your clearinghouse reconciles thousands of automated settlement adjustments every night across merchant payout accounts, FX conversion sweeps, and fee reversals. When the end-of-day trial balance fails to close, the discrepancy detector isolates a single net variance amount equal to `target` alongside an audit batch of signed integer ledger adjustments stored in `nums`.',
      'Compliance investigators confirmed from upstream double-entry logs that inside every flagged reconciliation batch, there exists exactly one pair of distinct journal entries whose combined adjustment accounts for the entire variance. Because a single transaction cannot be reconciled against itself, the two selected entries must originate from different positions in the batch.',
      'During quarterly settlement surges, batches frequently grow to tens of thousands of records and must be cleared before the morning ACH cut-off window. Downstream audit automation expects the exact zero-based batch offsets of the two offsetting entries so it can attach both source vouchers to the closed incident report.',
    ],
    businessRules: [
      'Select exactly two distinct positions `i` and `j` (`i !== j`) from `nums` such that `nums[i] + nums[j] == target`.',
      'Every flagged batch is guaranteed to have a unique valid solution pair; no fallback or error code is required.',
      'Entries may carry positive credits, negative reversals, or zero-value holds, and duplicate amounts may appear at different indices.',
      'The order in which the two indices are returned does not affect downstream voucher attachment (`[i, j]` and `[j, i]` are both accepted).',
    ],
    inputContract: [
      '`nums`: Integer array representing signed ledger adjustment amounts (in cents) in batch arrival order.',
      '`target`: Integer representing the exact net variance that must be accounted for.',
      'Return: A 2-element integer array containing the zero-based indices of the two matching ledger entries.',
    ],
    scaleNote:
      'Production SLA: Up to 10^4 ledger entries per batch with values spanning [-10^9, 10^9]. Your reconciliation service should avoid quadratic cross-scans across large batches.',
    exampleWalkthroughs: [
      'In batch [2, 7, 11, 15] with variance 9, voucher #0 (+2) and voucher #1 (+7) combine to 9, so return [0, 1].',
      'In batch [3, 2, 4] with variance 6, voucher #1 (+2) and voucher #2 (+4) close the variance; voucher #0 cannot be paired with itself.',
      'In batch [3, 3] with variance 6, the two separate vouchers at indices 0 and 1 both carry 3 and sum to 6.',
    ],
  },
  'valid-parentheses': {
    title: 'Infrastructure-as-Code Scope Delimiter Validator',
    domain: 'Developer Tooling & Compilers',
    role: 'Platform Runtime Engineer · Config Pipeline',
    backgroundParagraphs: [
      'Before any infrastructure manifest reaches production clusters, your pre-flight deployment gate strips away identifiers, literals, and whitespace, leaving only a distilled skeleton string `s` composed of structural scope delimiters: parentheses `()`, braces `{}`, and brackets `[]`.',
      'A recent outage occurred when a generated template closed an outer JSON object before closing an inner array expression, causing the deployment parser to silently truncate downstream firewall rules. Your team has been tasked with implementing a strict structural verifier that rejects any malformed nesting before the rollout pipeline advances.',
      'Note that matching total counts of openers and closers is insufficient—scopes must obey strict nested encapsulation so that whichever scope opened most recently is always the first scope closed.',
    ],
    businessRules: [
      'Every opening delimiter `(`, `{`, or `[` must eventually be matched by its exact closing counterpart `)`, `}`, or `]`.',
      'Delimiters may never cross boundaries: a scope opened inside another scope must be completely closed before the enclosing scope terminates.',
      'Encountering a closing delimiter with no matching unclosed opener immediately invalidates the manifest.',
      'At the end of the stream, zero unclosed opening delimiters may remain pending.',
    ],
    inputContract: [
      '`s`: String containing only characters from the six-character set `()[]{}`, ordered as encountered in the manifest.',
      'Return: `true` if the delimiter structure is strictly valid, or `false` if any nesting or pairing violation occurs.',
    ],
    scaleNote:
      'CI gate SLA: Generated monorepo manifests can contain up to 10^4 scope tokens and must be validated in a single linear pass with bounded memory.',
    exampleWalkthroughs: [
      '"()" opens and immediately closes a matching parenthesis scope -> valid (`true`).',
      '"()[]{}" closes three sequential sibling scopes cleanly without overlap -> valid (`true`).',
      '"(]" attempts to close a parenthesis scope using a square bracket -> invalid (`false`).',
    ],
  },
  'merge-two-sorted-lists': {
    title: 'Dual-Region Telemetry Replay Stream Merger',
    domain: 'Cloud Observability & Telemetry',
    role: 'Distributed Systems Engineer · Ingestion Team',
    backgroundParagraphs: [
      'Your observability platform collects diagnostic events from two independent regional brokers, `us-east` and `eu-west`. Each broker buffers event timestamps internally in non-decreasing chronological order as a singly linked list (`list1` and `list2`) so memory can be appended without expensive array reallocations.',
      'When an incident investigator triggers a global timeline replay, the platform must stitch both regional streams into a single globally ordered sequence. Duplicate timestamps frequently occur whenever both regions emit health heartbeats within the same millisecond, and every single event must be preserved in the unified timeline.',
      'Because replays run continuously inside memory-constrained sidecar agents, your implementation should splice existing nodes together directly rather than copying payloads into auxiliary sorted buffers.',
    ],
    businessRules: [
      'Both `list1` and `list2` are guaranteed to be sorted in non-decreasing order (`prev.val <= curr.val`).',
      'Preserve every node from both streams, including equal timestamps occurring across or within lists.',
      'If either stream is empty (`null`), the merged timeline consists solely of the other stream; if both are empty, return `null`.',
      'Reuse the incoming list nodes directly by relinking pointers into one non-decreasing chain.',
    ],
    inputContract: [
      '`list1`: Head node of the first sorted singly linked event stream.',
      '`list2`: Head node of the second sorted singly linked event stream.',
      'Return: Head node of the single merged non-decreasing linked list.',
    ],
    scaleNote:
      'Each replay batch contains up to 50 events per regional list with values in [-100, 100], though your pointer-splicing logic should stay strictly O(n + m).',
    exampleWalkthroughs: [
      'Streams [1, 2, 4] and [1, 3, 4] interleave chronologically into [1, 1, 2, 3, 4, 4].',
      'Two empty regional buffers produce an empty replay timeline [].',
    ],
  },
  'best-time-to-buy-and-sell-stock': {
    title: 'Single-Lot Commodity Procurement Window',
    domain: 'Quantitative Supply Chain Operations',
    role: 'Software Engineer · Procurement Analytics',
    backgroundParagraphs: [
      'Your manufacturing analytics team monitors historical daily spot prices for a critical semiconductor feedstock in an array `prices`, where `prices[i]` represents the quoted unit cost on day `i`. Executive policy permits the desk to execute exactly one single-lot purchase followed by one resale on a strictly later day during the planning horizon.',
      'Because the physical contract cannot be shorted and delivery settles forward in time, selling before buying—or buying and reselling at the same closing tick—is strictly prohibited. Your back-testing service evaluates thousands of ticker windows every morning to quantify the theoretical ceiling of a single disciplined entry and exit.',
      'During sustained bear quarters when spot prices decline continuously from day 0 onward, the optimal operational decision is to hold cash and execute zero trades, recording a net gain of `0` rather than absorbing a loss.',
    ],
    businessRules: [
      'Choose a purchase day `i` and a resale day `j` such that `0 <= i < j < prices.length`.',
      'Only one round-trip transaction (buy once, sell once) is permitted across the entire horizon.',
      'If every future quote is less than or equal to every earlier quote, decline to trade and return `0`.',
      'Transaction fees and slippage are excluded from this baseline benchmark.',
    ],
    inputContract: [
      '`prices`: Array of non-negative integers denoting daily closing spot prices in chronological order.',
      'Return: Maximum achievable profit (`prices[j] - prices[i]`) for `j > i`, or `0` if no profitable window exists.',
    ],
    scaleNote:
      'High-frequency replay spans up to 10^5 daily/intraday ticks per instrument. Checking every `(i, j)` pair will time out under back-test budgets.',
    exampleWalkthroughs: [
      'For [7, 1, 5, 3, 6, 4], entering on day 1 (price 1) and exiting on day 4 (price 6) captures 5 units of margin.',
      'For [7, 6, 4, 3, 1], prices only fall; holding cash produces the best result of 0.',
    ],
  },
  'longest-substring-without-repeating-characters': {
    title: 'Duplicate-Free Packet Burst Sizing',
    domain: 'Network Security & Stream Processing',
    role: 'Ingestion Engineer · Deep Packet Inspection',
    backgroundParagraphs: [
      'A high-speed firewall encodes incoming protocol opcodes as single printable ASCII characters within a continuous capture trace `s`. Before deploying a hardware ring-buffer upgrade, the firmware team must determine the longest uninterrupted segment of opcodes that contains zero repeated event types.',
      'Even a single recurring opcode invalidates the uniqueness invariant of the burst slot and forces the hardware to rotate out old entries until the conflicting occurrence exits the active slice. Note that segments must remain strictly contiguous in capture order—skipping over duplicate opcodes is not permitted.',
      'Your diagnostic utility will run offline over captured outage traces containing letters, digits, punctuation marks, and spaces, returning only the scalar maximum burst length needed for buffer provisioning.',
    ],
    businessRules: [
      'A valid burst must be a contiguous substring of `s` (no skipped characters).',
      'Every character inside the burst must occur at most once; comparisons are case-sensitive (`"a"` and `"A"` are distinct).',
      'Whitespace and symbols count as full protocol tokens and participate in uniqueness checks.',
      'An empty trace `""` yields a maximum burst length of `0`.',
    ],
    inputContract: [
      '`s`: String representing the ordered stream of captured protocol event tokens.',
      'Return: Integer length of the longest contiguous substring containing all distinct characters.',
    ],
    scaleNote:
      'Traces can reach 5 * 10^4 characters. Ensure your buffer-tracking pass advances linearly instead of restarting scans at every offset.',
    exampleWalkthroughs: [
      'In "abcabcbb", the earliest duplicate-free burst "abc" reaches length 3; no later slice beats it.',
      'In "bbbbb", every adjacent token collides, capping the maximum valid burst at 1.',
      'In "pwwkew", skipping the duplicate "w" yields "wke" of length 3 (note "pwke" is non-contiguous and invalid).',
    ],
  },
  '3sum': {
    title: 'Multi-Currency Zero-Net Risk Triplets',
    domain: 'Corporate Treasury & Risk Analytics',
    role: 'Quantitative Engineer · FX Hedging Desk',
    backgroundParagraphs: [
      'A global treasury desk aggregates signed daily exposure deltas from regional subsidiaries into a single integer array `nums` (where positives represent surplus inflows and negatives represent liabilities). To eliminate unhedged risk without opening external credit lines, risk managers search for internal trios of subsidiary exposures that offset each other completely to zero.',
      'Compliance requires that every reported hedge candidate consist of three distinct ledger positions (`i`, `j`, and `k` all different) whose values sum exactly to `0`. Because multiple subsidiaries frequently report identical dollar figures, naive search loops emit duplicate value combinations that clutter downstream approval queues.',
      'Your service must emit a clean, deduplicated catalog of unique value triplets so each distinct offsetting strategy is reviewed once by the treasury committee.',
    ],
    businessRules: [
      'Find all combinations of three distinct indices `(i, j, k)` where `nums[i] + nums[j] + nums[k] == 0`.',
      'No ledger position may be reused within the same triplet.',
      'The returned list must not contain duplicate triplets: permutations such as `[-1, 0, 1]` and `[0, 1, -1]` represent the same hedge strategy and must appear only once.',
      'If no trio balances to zero, return an empty array `[]`.',
    ],
    inputContract: [
      '`nums`: Integer array of signed regional exposure deltas.',
      'Return: Array of unique 3-element integer arrays summing to `0`. Both triplet order and element order inside each triplet are flexible.',
    ],
    scaleNote:
      'Daily close sheets include up to 3,000 subsidiary entries with values in [-10^5, 10^5]. An O(n^3) scan will breach report generation timeouts.',
    exampleWalkthroughs: [
      'For [-1, 0, 1, 2, -1, -4], two unique value combinations net to zero: [-1, -1, 2] and [-1, 0, 1].',
      'For [0, 1, 1], no three positions sum to zero, so return [].',
    ],
  },
  'container-with-most-water': {
    title: 'Temporary Modular Floodwall Placement',
    domain: 'Civil Engineering Simulation',
    role: 'Simulation Engineer · Urban Hydrology Lab',
    backgroundParagraphs: [
      'Along a straight drainage channel, survey sensors record the heights of vertical anchoring pylons positioned exactly 1 meter apart in an array `height`. During flash-flood response planning, civil engineers install a single removable waterproof curtain anchored between exactly two pylons to trap standing water inside the channel.',
      'Because water spills over the shorter of the two selected pylons, the effective water surface height is bounded by `min(height[left], height[right])`, while the span between them equals `right - left`. Intermediate pylons are porous grates and do not displace or restrict the trapped volume.',
      'Your optimization service evaluates candidate sites across cities and reports the maximum cross-sectional capacity achievable by selecting the best single pair of anchor pylons.',
    ],
    businessRules: [
      'Choose two distinct pylon indices `i < j` to form the left and right walls of the temporary basin.',
      'Trapped cross-sectional volume is strictly `(j - i) * min(height[i], height[j])`.',
      'Pylons cannot be tilted, extended, or combined; heights remain fixed as surveyed.',
      'Pylons between `i` and `j` do not reduce available capacity.',
    ],
    inputContract: [
      '`height`: Array of non-negative integers representing surveyed pylon heights in order along the channel.',
      'Return: Integer representing the largest possible water volume retained by any pair of pylons.',
    ],
    scaleNote:
      'City-scale channel surveys contain up to 10^5 pylons with heights up to 10^4. Avoid exhaustively checking all O(n^2) pylon pairs.',
    exampleWalkthroughs: [
      'For [1, 8, 6, 2, 5, 4, 8, 3, 7], anchoring at index 1 (height 8) and index 8 (height 7) spans 7 meters at depth min(8, 7) = 7 -> 49 units.',
    ],
  },
  'group-anagrams': {
    title: 'Obfuscated Payload Signature Clustering',
    domain: 'Cybersecurity & Threat Intelligence',
    role: 'Security Data Engineer · Malware Triage',
    backgroundParagraphs: [
      'During an automated phishing sweep, your triage cluster collects thousands of randomized identifier tokens in an array `strs`. Analysts noticed a polymorphic campaign where attackers shuffle the exact same characters of a seed token to evade naive string blocklists.',
      'Two tokens are classified into the same threat family if and only if they contain the exact same multiset of lowercase letters—identical lengths and identical per-letter frequencies, regardless of character order. Empty identifiers, if present, form their own cluster.',
      'To accelerate incident containment, the dashboard must group all captured identifiers by threat family so SOC analysts can inspect one representative pattern per cluster instead of triaging duplicates manually.',
    ],
    businessRules: [
      'Assign every string in `strs` to exactly one family cluster.',
      'Two strings belong to the same cluster iff one is a rearrangement of all characters of the other.',
      'Preserve duplicate occurrences of identical tokens inside their matching cluster.',
      'Both the ordering of clusters and the ordering of strings within each cluster may be arbitrary.',
    ],
    inputContract: [
      '`strs`: Array of lowercase English strings representing captured identifier tokens.',
      'Return: 2D array of strings where each inner array holds one complete signature family.',
    ],
    scaleNote:
      'Alert bursts deliver up to 10^4 tokens (up to 100 chars each). Pairwise comparison across all tokens will exceed triage latency SLAs.',
    exampleWalkthroughs: [
      '["eat", "tea", "tan", "ate", "nat", "bat"] partitions into three families: ["bat"], ["nat", "tan"], and ["ate", "eat", "tea"].',
    ],
  },
  'coin-change': {
    title: 'Minimal Voucher Settlement Engine',
    domain: 'E-Commerce Checkout & Loyalty',
    role: 'Core Checkout Engineer · Incentives Team',
    backgroundParagraphs: [
      'Your retail platform settles customer cashback rebates using digital voucher codes drawn from an active catalog of integer face values stored in `coins`. The redemption engine maintains an unlimited reserve of every denomination in the catalog, but accounting rules require delivering the exact integer payout `amount` with zero overpayment or rounding.',
      'Because each issued voucher incurs a fixed ledger signature cost and crowds the customer wallet UI, the checkout team must minimize the total count of vouchers issued per rebate payout.',
      'Greedy "pick the largest denomination first" heuristics frequently fail when promotional voucher sets contain non-canonical values (such as 1, 3, and 4 to settle 6). Your engine must guarantee the true global minimum or explicitly report `-1` whenever the exact payout cannot be formed.',
    ],
    businessRules: [
      'Select any multiset of denominations from `coins` (unlimited reuse allowed) whose sum equals `amount`.',
      'Minimize the total number of vouchers used.',
      'If `amount == 0`, zero vouchers are required—return `0`.',
      'If no combination of available denominations equals `amount` exactly, return `-1`.',
    ],
    inputContract: [
      '`coins`: Array of positive integer voucher denominations.',
      '`amount`: Non-negative integer representing the exact rebate payout target.',
      'Return: Minimum voucher count required, or `-1` if exact settlement is impossible.',
    ],
    scaleNote:
      'Catalogs list up to 12 denominations while rebate payouts can reach 10^4 units. Exponential recursive branching will time out quickly.',
    exampleWalkthroughs: [
      'With denominations [1, 2, 5] and payout 11, issuing two 5-vouchers and one 1-voucher settles the amount in 3 vouchers.',
      'With denomination [2] and odd payout 3, no exact combination exists -> return -1.',
    ],
  },
  'number-of-islands': {
    title: 'Maritime Radar Landmass Segmentation',
    domain: 'Geospatial & Satellite Analytics',
    role: 'Backend Engineer · Earth Observation Pipeline',
    backgroundParagraphs: [
      'A low-orbit radar satellite captures coastal survey tiles as 2D character matrices `grid`. Each pixel carries `"1"` when radar backscatter confirms exposed rock or landmass and `"0"` when open sea is detected. All cells immediately outside the surveyed border are assumed to be open water.',
      'For maritime navigation hazard updates, adjacent land pixels connected horizontally or vertically (4-directional connectivity) belong to a single continuous landmass cluster. Diagonal touches across corner pixels do not bridge separate islands for shallow-draft routing rules.',
      'Your segmentation worker runs over incoming survey frames and reports the total count of independent landmass clusters detected in each tile.',
    ],
    businessRules: [
      'Two `"1"` cells belong to the same landmass if and only if they are reachable via North, South, East, or West steps through other `"1"` cells.',
      'Diagonal neighbors (`[r+1, c+1]`, etc.) are NOT considered connected.',
      'Tiles consisting solely of `"0"` cells contain `0` landmasses.',
      'Do not leave stray global state between consecutive survey tile calls.',
    ],
    inputContract: [
      '`grid`: 2D character matrix of dimensions `m x n` containing `"0"` (water) and `"1"` (land).',
      'Return: Integer count of distinct orthogonally connected landmass clusters.',
    ],
    scaleNote:
      'Tiles can measure up to 300 × 300 (90,000 pixels). Beware recursion stack depth if traversing large contiguous regions recursively.',
    exampleWalkthroughs: [
      'In the 4×5 sample grid, the top-left 2×2 block forms island 1, the middle cell (2,2) forms island 2, and the bottom-right pair forms island 3 -> total 3.',
    ],
  },
  'kth-largest-element-in-an-array': {
    title: 'Load-Test Tail Latency Rank Cutoff',
    domain: 'Site Reliability & Performance Ops',
    role: 'SRE Tooling Engineer · Observability Core',
    backgroundParagraphs: [
      'Following a distributed stress test, worker nodes flush raw request latencies (in milliseconds) into an unsorted integer array `nums`. To evaluate SLA regression thresholds, the release gate inspects the exact `k`-th highest recorded duration—counting identical slow responses as separate observations rather than deduplicating them.',
      'For example, if the three slowest requests completed in `[250, 250, 190]` ms, the 2nd highest latency is `250` ms (not `190` ms). This distinguishes systemic tail clusters from isolated outliers.',
      'Your ranking service processes telemetry dumps up to 100,000 entries per service endpoint, so think carefully about runtime and memory efficiency rather than naive repeated maximum scans.',
    ],
    businessRules: [
      'Rank all entries in `nums` in non-increasing (descending) order including duplicates.',
      'Return the value at 1-based rank `k` (so `k = 1` is the global maximum, `k = nums.length` is the minimum).',
      'Guaranteed `1 <= k <= nums.length`.',
    ],
    inputContract: [
      '`nums`: Unsorted integer array of recorded observations (may contain negative adjustments or duplicates).',
      '`k`: 1-based descending rank to isolate.',
      'Return: Integer value sitting at the `k`-th largest position.',
    ],
    scaleNote:
      'Dumps can reach 10^5 observations spanning [-10^4, 10^4]. Optimal solutions run in O(n) average or O(n log k) time.',
    exampleWalkthroughs: [
      'In [3, 2, 1, 5, 6, 4] sorted descending -> [6, 5, 4, 3, 2, 1]; rank 2 is 5.',
      'In [3, 2, 3, 1, 2, 4, 5, 5, 6] sorted descending -> [6, 5, 5, 4, 3, 3, 2, 2, 1]; rank 4 is 4.',
    ],
  },
  'trapping-rain-water': {
    title: 'Urban Stormwater Basin Retention Audit',
    domain: 'Civil Simulation & Drainage Planning',
    role: 'Systems Engineer · Flood Modeling Team',
    backgroundParagraphs: [
      'Urban planners represent a 1-meter-wide terrain cross-section as an integer elevation array `height`, where each index corresponds to a vertical concrete block or rooftop segment of width 1 and height `height[i]`. After a saturated monsoon event, water collects above lower blocks wherever taller structures exist somewhere to both the left and the right.',
      'Water above position `i` rises until it matches the shorter of the tallest barrier to its left and the tallest barrier to its right; any excess drains freely off the edges of the terrain map. Blocks directly on the left or right boundary cannot retain water above themselves.',
      'Your simulation module calculates the exact integer volume of runoff captured inside all depressions across the cross-section so pump capacities can be provisioned accurately.',
    ],
    businessRules: [
      'At each index `i`, trapped water equals `max(0, min(maxLeft[i], maxRight[i]) - height[i])`.',
      'Boundaries outside indices `[0, n - 1]` have elevation `0` and drain freely.',
      'Monotonically ascending, monotonically descending, or flat profiles retain `0` water.',
    ],
    inputContract: [
      '`height`: Array of non-negative integers denoting unit-width terrain elevations.',
      'Return: Total integer units of stormwater trapped across all columns.',
    ],
    scaleNote:
      'City transects contain up to 2 * 10^4 columns with elevations up to 10^5. Aim for O(n) time and constant or linear memory.',
    exampleWalkthroughs: [
      'For [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], water pools at indices 2 (1), 4 (1), 5 (2), 6 (1), and 9 (1), totaling 6 units.',
    ],
  },
  'merge-k-sorted-lists': {
    title: 'Multi-Shard Sorted Log Timeline Aggregator',
    domain: 'Distributed Storage & Search',
    role: 'Staff Backend Engineer · Log Indexing Engine',
    backgroundParagraphs: [
      'A high-volume logging cluster shards event streams across `k` independent storage nodes. Each shard delivers its local sequence of integer event sequence IDs as a pre-sorted singly linked list inside the array `lists`.',
      'When an investigator exports a cross-cluster audit trail, your aggregator must merge all `k` ascending streams into a single globally ordered linked list without dropping duplicate sequence IDs or corrupting inter-shard ordering.',
      'Production queries routinely fan out over thousands of small shard queues simultaneously, including empty shard responses. Repeatedly scanning all `k` heads from scratch for every emitted event would degrade tail latency severely.',
    ],
    businessRules: [
      'Each non-empty linked list in `lists` is already sorted in non-decreasing order.',
      'Some or all entries in `lists` may be empty (`null`), and `lists` itself may have length `0`.',
      'Preserve every node across all shards, including duplicate values.',
      'Return the head of the unified non-decreasing linked list (or `null` if no nodes exist).',
    ],
    inputContract: [
      '`lists`: Array of head pointers to `k` sorted singly linked lists.',
      'Return: Head pointer of the single merged sorted linked list.',
    ],
    scaleNote:
      'Fan-out supports up to 10^4 shards with up to 500 nodes per shard. Prefer divide-and-conquer merging or a min-priority structure for O(N log k) throughput.',
    exampleWalkthroughs: [
      'Three shard lists [1, 4, 5], [1, 3, 4], and [2, 6] merge seamlessly into [1, 1, 2, 3, 4, 4, 5, 6].',
    ],
  },
  'course-schedule': {
    title: 'Monorepo Build Graph Deadlock Verifier',
    domain: 'DevOps & Build Orchestration',
    role: 'Release Infrastructure Engineer · CI Core',
    backgroundParagraphs: [
      'Your engineering organization builds `numCourses` independent microservices and libraries (labeled `0` through `numCourses - 1`) inside a unified monorepo. Dependency manifests specify directed build constraints `[target, dependency]` inside `prerequisites`, meaning `dependency` must finish compiling before `target` can start.',
      'Recently, two teams accidentally introduced a mutual library reference, stalling nightly CI workers until every runner timed out. Before dispatching containers, the build scheduler must statically prove that the entire dependency graph is free of cycles so all targets can complete sequentially or in parallel.',
      'Note that the build graph may contain disconnected islands of standalone services, repeated or branching dependencies, or zero prerequisites at all.',
    ],
    businessRules: [
      'Each pair `[a, b]` enforces the ordering edge `b -> a` (`b` must finish prior to `a`).',
      'Return `true` if there exists at least one valid linear ordering containing all `numCourses` targets.',
      'Return `false` if any directed cycle (including self-dependency `[x, x]` or mutual loop `[a, b], [b, a]`) makes completion impossible.',
    ],
    inputContract: [
      '`numCourses`: Total integer count of build targets indexed `0..numCourses - 1`.',
      '`prerequisites`: Array of `[a, b]` dependency pairs.',
      'Return: Boolean indicating whether all targets can be built without deadlock.',
    ],
    scaleNote:
      'Large monorepos define up to 2,000 targets and 5,000 dependency edges. Detect cycles in linear O(V + E) time.',
    exampleWalkthroughs: [
      'With 2 targets and [[1, 0]], target 0 compiles first, then target 1 -> feasible (`true`).',
      'With 2 targets and [[1, 0], [0, 1]], each target waits indefinitely on the other -> deadlocked (`false`).',
    ],
  },
  'lru-cache': {
    title: 'Regional CDN Edge Eviction Cache',
    domain: 'Edge Networking & Distributed Caching',
    role: 'Infrastructure Engineer · CDN Runtime',
    backgroundParagraphs: [
      'Each regional Point-of-Presence (POP) node in your CDN operates a strictly bounded in-memory object cache storing integer response tokens keyed by integer asset IDs. Because edge RAM is fixed at `capacity` slots, every insert beyond capacity must evict whichever resident key has gone the longest without being accessed.',
      'Both a read hit via `get(key)` and an insert or update via `put(key, value)` count as fresh accesses that promote that key to the most recently used position. A read miss returns `-1` and does not alter recency order.',
      'Your cache serves hot traffic directly on the critical path of TLS termination workers, so both `get` and `put` must execute in O(1) average time complexity—linear scans over timestamps or keys will collapse edge throughput.',
    ],
    businessRules: [
      '`LRUCache(capacity)`: Initialize empty cache holding at most `capacity` distinct keys (`capacity >= 1`).',
      '`get(key)`: Return the stored value if `key` exists (and mark it most recently used); otherwise return `-1`.',
      '`put(key, value)`: Update existing key or insert new key, marking it most recently used. If inserting raises size above `capacity`, evict the single least recently used key first.',
      'Updating an existing key refreshes its recency and must NOT evict another entry.',
    ],
    inputContract: [
      'Implement class `LRUCache` matching the method names `constructor/init(capacity)`, `get(key)`, and `put(key, value)`.',
      'Operation arrays invoke `LRUCache`, `put`, and `get` sequentially and collect each return value (`null` for constructor/put).',
    ],
    scaleNote:
      'Production edge nodes handle up to 2 * 10^5 cache operations with capacity up to 3,000. Maintain O(1) average time per call.',
    exampleWalkthroughs: [
      'Capacity 2: put(1,1), put(2,2), get(1)->1 (key 2 becomes oldest), put(3,3) evicts 2, get(2)->-1, put(4,4) evicts 1, final reads return -1, 3, 4.',
    ],
  },
  'word-break': {
    title: 'Concatenated URL Slug Tokenizer',
    domain: 'Search Indexing & NLP',
    role: 'Search Backend Engineer · Crawler Team',
    backgroundParagraphs: [
      'Your web crawler frequently ingests compact vanity slugs and campaign URLs where hyphens and spaces were stripped out, yielding a continuous lowercase string `s`. To index these URLs accurately against enterprise search queries, the tokenizer must verify whether `s` can be decomposed end-to-end into known dictionary terms stored in `wordDict`.',
      'Any term inside `wordDict` may be reused zero, one, or multiple times during segmentation. Ambiguous prefixes are common (for instance, matching `"cat"` leaves an unresolvable suffix whereas matching `"cats"` succeeds), so greedy longest-prefix matching alone fails on real-world URLs.',
      'Your service returns a definitive boolean indicating whether at least one complete, gapless tokenization exists across the entire length of `s`.',
    ],
    businessRules: [
      'Partition `s` into one or more adjacent substrings such that every substring exists in `wordDict`.',
      'Words from `wordDict` may be reused any number of times.',
      'Every character of `s` must be covered exactly once—no skipped characters or leftover suffixes.',
      'Return `true` if any valid segmentation exists, otherwise `false`.',
    ],
    inputContract: [
      '`s`: Non-empty lowercase slug string to segment.',
      '`wordDict`: Array of valid lowercase lexicon tokens.',
      'Return: Boolean indicating complete decomposability.',
    ],
    scaleNote:
      'Slugs reach 300 characters against dictionaries of up to 1,000 terms. Avoid exponential backtracking on overlapping prefixes like `"aaaa..."`.',
    exampleWalkthroughs: [
      '"applepenapple" with ["apple", "pen"] splits into "apple" + "pen" + "apple" (reusing "apple") -> `true`.',
    ],
  },
  'climbing-stairs': {
    title: 'Bounded-Step Workflow Escalation Plans',
    domain: 'Reliability & State Machine Orchestration',
    role: 'Backend Engineer · Workflow Engine',
    backgroundParagraphs: [
      'An automated provisioning workflow guides every deployment across `n` numbered readiness gates (starting at gate `0` and finishing at gate `n`). Under normal operation, each approval tick advances either `1` gate (standard verification) or `2` gates (fast-track waiver skipping the adjacent manual gate).',
      'Before releasing a new audit dashboard, the governance team wants to quantify how many distinct ordered execution sequences can move a job from gate `0` to gate `n`. Note that step order matters: taking a standard step followed by a fast-track waiver is a different audit trail than taking a waiver followed by a standard step.',
      'Your planner computes the exact count of valid trajectories so compliance storage can forecast unique state-path cardinality.',
    ],
    businessRules: [
      'Start at position `0` and reach exactly position `n`.',
      'Each move advances by either `+1` or `+2` units; overshooting `n` is disallowed.',
      'Two paths are distinct if their sequences of step sizes differ at any position.',
    ],
    inputContract: [
      '`n`: Positive integer count of sequential gates (`1 <= n <= 45`).',
      'Return: Integer number of distinct step sequences reaching `n`.',
    ],
    scaleNote:
      'Even at `n = 45`, naive recursion branches over a billion times. Compute the exact result in linear O(n) time and constant space.',
    exampleWalkthroughs: [
      'For n = 2: (1, 1) and (2) -> 2 distinct trails.',
      'For n = 3: (1, 1, 1), (1, 2), and (2, 1) -> 3 distinct trails.',
    ],
  },
};
