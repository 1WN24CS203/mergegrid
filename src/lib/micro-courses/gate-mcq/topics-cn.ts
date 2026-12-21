import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_CN_QUESTIONS } from './computer-networks';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist, ytVideo } from './helpers';

const COURSE_ID = 'gate-topic-computer-networks';
const SUBJECT = 'Computer Networks' as const;

const CN_VIDEOS = [
  ytPlaylist('Computer Networks Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_'),
  ytVideo('Introduction to Computer Networks (Neso Academy)', 'Neso Academy', 'VwN91x5i25g'),
];

const byId = new Map(GATE_TOPIC_CN_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// Topic 1: OSI/TCP-IP Layers, Framing, Bit Stuffing & Error Detection
const cnFramingErrorTopic = buildSubTopic(
  {
    id: 'gate-cn-framing-error',
    slug: 'gate-cn-framing-error',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'OSI/TCP-IP Layers, Switching, Framing & Error Detection',
    description:
      'OSI/TCP-IP protocol stacks, packet vs circuit vs virtual-circuit switching delays, HDLC bit stuffing, CRC polynomials & Hamming error detection.',
    syllabusTags: ['OSI / TCP-IP', 'Packet & Circuit Switching', 'Bit Stuffing', 'CRC', 'Error Detection'],
    videos: CN_VIDEOS,
  },
  pick(['gq-cn-006', 'gq-cn-007', 'gq-cn-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Bit stuffing length: k runs of 5 consecutive 1s -> adds 1 stuffed 0 per run
      const runs = 1 + (k % 5);
      const sep = '0';
      const payload = Array(runs).fill('11111').join(sep);
      const stuffedLen = payload.length + runs;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In HDLC bit stuffing, a \`0\` bit is inserted immediately after every 5 consecutive \`1\` bits. What is the total bit length after stuffing the payload \`${payload}\` (original length ${payload.length})?`,
        answer: stuffedLen,
        explanation: `Each of the ${runs} run(s) of five 1s triggers 1 stuffed 0, giving ${payload.length} + ${runs} = ${stuffedLen} bits.`,
      });
    }
    if (mode === 1) {
      // Minimum Hamming parity bits r for m data bits: 2^r >= m + r + 1
      const m = 4 + k * 2;
      let r = 1;
      while ((1 << r) < m + r + 1) r++;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many minimum parity check bits r are required in a single-bit-correcting Hamming code protecting m = ${m} data bits?`,
        answer: r,
        explanation: `Smallest r with 2^r ≥ ${m} + r + 1 is r = ${r} (since 2^${r} = ${1 << r} ≥ ${m + r + 1}).`,
      });
    }
    if (mode === 2) {
      // Hamming distance d_min: detects d_min - 1 errors, corrects floor((d_min - 1)/2) errors
      const t = 1 + (k % 4); // correct up to t errors
      const detectD = t + 1;
      const dMinCorrect = 2 * t + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What minimum Hamming distance d_min must a block code have to GUARANTEE correction of up to ${t} bit errors per codeword? (Variant #${k + 1}, detect=${detectD})`,
        answer: dMinCorrect,
        explanation: `Correcting up to t errors requires d_min ≥ 2t + 1 = 2×${t} + 1 = ${dMinCorrect}.`,
      });
    }
    if (mode === 3) {
      // Transmission delay = frameBits / bandwidthBps (in ms)
      const frameBytes = 500 + (k % 6) * 250; // 500..1750 bytes
      const bwMbps = 2 + (k % 5) * 2; // 2..10 Mbps
      const txMs = Number(((frameBytes * 8) / (bwMbps * 1e3)).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Compute the transmission delay (in ms) to send a ${frameBytes}-byte frame over a ${bwMbps} Mbps link (1 Mbps = 10^6 bps).`,
        answer: txMs,
        tolerance: 0.02,
        explanation: `T_t = (${frameBytes} × 8 bits) / (${bwMbps} × 10^6 bps) = ${txMs} ms.`,
      });
    }
    const layers: [string, string, string[]][] = [
      ['Bit-level framing, MAC addressing, and error detection (CRC)', 'Data Link Layer', ['Network Layer', 'Transport Layer', 'Session Layer']],
      ['Logical IP addressing, packet forwarding, and routing', 'Network Layer', ['Data Link Layer', 'Transport Layer', 'Physical Layer']],
      ['Process-to-process port multiplexing, flow & congestion control', 'Transport Layer', ['Network Layer', 'Data Link Layer', 'Presentation Layer']],
    ];
    const [desc, ans, dist] = layers[k % layers.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Which OSI/TCP-IP layer is responsible for: "${desc}"? (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${ans} handles ${desc}.`,
    });
  }
);

// Topic 2: MAC Protocols (CSMA/CD, ALOHA, Bridges & Switching)
const cnMacSwitchingTopic = buildSubTopic(
  {
    id: 'gate-cn-mac-switching',
    slug: 'gate-cn-mac-switching',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'MAC Protocols (CSMA/CD, ALOHA, Ethernet Bridging)',
    description:
      'CSMA/CD minimum frame size L ≥ 2·Tp·BW, Pure vs Slotted ALOHA throughput, binary exponential backoff & Ethernet bridging/switches vs hubs/routers.',
    syllabusTags: ['CSMA/CD', 'Min Frame Size', 'ALOHA', 'Ethernet Bridging', 'Switches'],
    videos: CN_VIDEOS,
  },
  pick(['gq-cn-014']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // CSMA/CD min frame size in bytes: T_t >= 2 * T_p => L_bits = 2 * T_p(us) * BW(Mbps)
      const tpUs = 10 + (k % 10) * 5; // 10..55 us
      const bwMbps = 10 + (k % 3) * 10; // 10, 20, 30? or 10, 100
      const minBits = 2 * tpUs * bwMbps;
      const minBytes = Math.ceil(minBits / 8);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A CSMA/CD LAN operates at ${bwMbps} Mbps with one-way propagation delay ${tpUs} μs. What is the MINIMUM frame size in BYTES required for reliable collision detection?`,
        answer: minBytes,
        explanation: `T_t ≥ 2·T_p => L_min = 2 × ${tpUs} μs × ${bwMbps} Mbps = ${minBits} bits = ⌈${minBits}/8⌉ = ${minBytes} bytes.`,
      });
    }
    if (mode === 1) {
      // Max cable length in CSMA/CD: L_frame / BW >= 2 * d / v => d_max = (L_bits * v) / (2 * BW)
      const frameBytes = 64 * (1 + (k % 3)); // 64, 128, 192
      const bwMbps = 10;
      const vKmPerMs = 200; // 2e8 m/s = 200 m/us
      // T_t = frameBytes*8 / 10 us; max T_p = T_t / 2 us; d_max (meters) = T_p * 200
      const ttUs = (frameBytes * 8) / bwMbps;
      const maxMeters = (ttUs / 2) * vKmPerMs;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `In a ${bwMbps} Mbps CSMA/CD network with minimum frame size ${frameBytes} bytes and signal speed 2 × 10^8 m/s (200 m/μs), find the maximum allowed cable length in meters.`,
        answer: maxMeters,
        explanation: `T_t = ${frameBytes * 8}/${bwMbps} = ${ttUs} μs. Max T_p = ${ttUs / 2} μs => d_max = ${ttUs / 2} × 200 = ${maxMeters} m.`,
      });
    }
    if (mode === 2) {
      // Pure ALOHA: G*e^{-2G}, Slotted ALOHA: G*e^{-G}
      const isSlotted = k % 2 === 0;
      const G = 0.5 + (k % 3) * 0.5; // 0.5, 1.0, 1.5
      const eff = isSlotted ? G * Math.exp(-G) : G * Math.exp(-2 * G);
      const pct = Number((eff * 100).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `In ${isSlotted ? 'Slotted ALOHA' : 'Pure ALOHA'} with offered frame load G = ${G} frames per frame-time, compute the channel throughput efficiency in % (rounded to 2 decimals).`,
        answer: pct,
        tolerance: 0.2,
        explanation: `${isSlotted ? `S = G·e^(-G) = ${G}·e^(-${G})` : `S = G·e^(-2G) = ${G}·e^(-${2 * G})`} ≈ ${pct}%.`,
      });
    }
    if (mode === 3) {
      // Collision domains vs Broadcast domains on an L2 switch with N ports
      const ports = 4 + (k % 12) * 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `An Ethernet Layer-2 Switch has ${ports} active ports, each connected to a single host (no VLANs). How many separate COLLISION DOMAINS exist?`,
        answer: ports,
        explanation: `Each port on a Layer-2 switch is its own separate collision domain (${ports}), while all ports share 1 broadcast domain.`,
      });
    }
    const csma: [string, string, string[]][] = [
      ['After the 3rd consecutive collision in IEEE 802.3 Binary Exponential Backoff, contention window K is chosen uniformly from [0..2^c - 1]. What is the max K?', '7 (2^3 - 1)', ['3', '8', '15']],
      ['What is the maximum achievable channel efficiency of Slotted ALOHA (at G = 1)?', '36.8% (1/e)', ['18.4% (1/2e)', '50%', '100%']],
      ['What is the maximum achievable channel efficiency of Pure ALOHA (at G = 0.5)?', '18.4% (1/(2e))', ['36.8% (1/e)', '25%', '50%']],
    ];
    const [q, ans, dist] = csma[k % csma.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `${q} (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${q} -> ${ans}.`,
    });
  }
);

// Topic 3: IPv4 Addressing, CIDR Subnetting & Fragmentation
const cnIpv4Topic = buildSubTopic(
  {
    id: 'gate-cn-ipv4-cidr',
    slug: 'gate-cn-ipv4-cidr',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'IPv4 Addressing, CIDR Subnetting & Fragmentation',
    description:
      'CIDR usable hosts, subnet mask & longest-prefix matching, IPv4 datagram fragmentation (MTU, 8-byte alignment, fragment offset) & IPv6.',
    syllabusTags: ['CIDR Subnetting', 'Usable Hosts', 'Longest Prefix Match', 'IPv4 Fragmentation', 'IPv6'],
    videos: CN_VIDEOS,
  },
  pick(['gq-cn-001', 'gq-cn-010', 'gq-cn-012', 'gq-cn-016']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const prefix = 17 + (k % 14); // /17 .. /30
      const hostBits = 32 - prefix;
      const usable = (1 << hostBits) - 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many usable host IPv4 addresses exist in a /${prefix} CIDR subnet (excluding network and broadcast addresses)? (Case #${k + 1})`,
        answer: usable,
        explanation: `Host bits = 32 - ${prefix} = ${hostBits}. Usable hosts = 2^${hostBits} - 2 = ${usable}.`,
      });
    }
    if (mode === 1) {
      // Splitting a /p block into 2^s equal subnets -> new prefix = p + s
      const baseP = 20 + (k % 5); // /20../24
      const subBits = 1 + (k % 4); // 2, 4, 8, 16 subnets
      const numSubnets = 1 << subBits;
      const newPrefix = baseP + subBits;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `An organization owns a /${baseP} IPv4 block and splits it into ${numSubnets} equal-sized subnets. What is the CIDR prefix length (/n) of each subnet?`,
        answer: newPrefix,
        explanation: `${numSubnets} = 2^${subBits} subnets borrow ${subBits} bits: ${baseP} + ${subBits} = /${newPrefix}.`,
      });
    }
    if (mode === 2) {
      // IPv4 Fragmentation: total datagram size (incl 20B header), MTU -> number of fragments
      const hdr = 20;
      const payload = 1000 + (k % 10) * 400; // 1000..4600
      const total = payload + hdr;
      const mtu = 500 + (k % 4) * 200; // 500, 700, 900, 1100
      // Max payload per fragment must be divisible by 8!
      const maxFragPayload = Math.floor((mtu - hdr) / 8) * 8;
      const numFrags = Math.ceil(payload / maxFragPayload);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `An IPv4 datagram of total size ${total} bytes (20-byte IP header + ${payload}-byte payload) traverses a link with MTU = ${mtu} bytes. How many IP fragments are generated?`,
        answer: numFrags,
        explanation: `Max data per fragment (multiple of 8) = ⌊(${mtu} - 20)/8⌋×8 = ${maxFragPayload} B. Fragments = ⌈${payload} / ${maxFragPayload}⌉ = ${numFrags}.`,
      });
    }
    if (mode === 3) {
      // Fragment offset field value of the 2nd fragment (index 1) = maxFragPayload / 8
      const mtu = 420 + (k % 6) * 80; // 420, 500, 580, 660, 740, 820
      const maxFragPayload = Math.floor((mtu - 20) / 8) * 8;
      const offsetVal = maxFragPayload / 8;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A 3000-byte IPv4 datagram (20 B header) is fragmented over a link with MTU = ${mtu} bytes. What decimal value is stored in the Fragment Offset field of the 2nd fragment?`,
        answer: offsetVal,
        explanation: `1st fragment carries ${maxFragPayload} bytes of payload. Fragment Offset counts in 8-byte units: ${maxFragPayload} / 8 = ${offsetVal}.`,
      });
    }
    const hostBits = 2 + (k % 10);
    const hostsNeeded = (1 << (hostBits - 1)) + 5;
    const prefix = 32 - hostBits;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `What is the LONGEST CIDR prefix (/n) that can accommodate at least ${hostsNeeded} usable host IPv4 addresses?`,
      answer: prefix,
      explanation: `Need 2^h - 2 ≥ ${hostsNeeded} => smallest h = ${hostBits} => prefix = 32 - ${hostBits} = /${prefix}.`,
    });
  }
);

// Topic 4: Routing Algorithms (Distance Vector, Link State, ARP/NAT)
const cnRoutingTopic = buildSubTopic(
  {
    id: 'gate-cn-routing',
    slug: 'gate-cn-routing',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Routing Protocols (DV, LS, Flooding, ARP, DHCP, ICMP, NAT)',
    description:
      'Shortest path, flooding, Distance Vector (RIP/Count-to-Infinity), Link State (OSPF/Dijkstra), BGP, IP support protocols (ARP, DHCP, ICMP) & NAT.',
    syllabusTags: ['Distance Vector', 'Link State & Flooding', 'ARP & DHCP', 'ICMP', 'NAT'],
    videos: CN_VIDEOS,
  },
  pick(['gq-cn-008', 'gq-cn-013']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Distance vector update: X's distance to Z via neighbors N1, N2, N3
      const c1 = 2 + (k % 5);
      const d1 = 4 + (k % 6);
      const c2 = 3 + ((k + 1) % 4);
      const d2 = 2 + ((k + 2) % 5);
      const c3 = 1 + (k % 3);
      const d3 = 6 + (k % 5);
      const best = Math.min(c1 + d1, c2 + d2, c3 + d3);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In Distance Vector Routing, router X has link costs [${c1}, ${c2}, ${c3}] to neighbors A, B, C. Those neighbors advertise distances [${d1}, ${d2}, ${d3}] to destination Z. What shortest distance to Z does X compute?`,
        answer: best,
        explanation: `min(${c1}+${d1}, ${c2}+${d2}, ${c3}+${d3}) = min(${c1 + d1}, ${c2 + d2}, ${c3 + d3}) = ${best}.`,
      });
    }
    if (mode === 1) {
      const protos: [string, string, string[]][] = [
        ['ARP (Address Resolution Protocol)', 'Maps a known IPv4 address to its link-layer MAC address (broadcast request, unicast reply)', ['Maps MAC to IP', 'Routes packets across ASes', 'Assigns dynamic IP leases']],
        ['DHCP (Dynamic Host Configuration Protocol)', 'Dynamically assigns IPv4 address, subnet mask, gateway, and DNS over UDP (ports 67/68)', ['Resolves domain names to IPs', 'Detects link collisions', 'Translates private to public ports']],
        ['OSPF (Open Shortest Path First)', 'Intra-AS Link-State routing protocol running Dijkstra over an AS topology graph', ['Inter-AS path-vector routing over TCP', 'Distance-vector routing limited to 15 hops', 'Layer-2 spanning tree protocol']],
        ['BGP (Border Gateway Protocol)', 'Inter-AS Path-Vector routing protocol running over TCP port 179', ['Intra-AS link-state over IP', 'Distance-vector over UDP', 'MAC learning protocol']],
      ];
      const [p, ans, dist] = protos[k % protos.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Which description accurately characterizes ${p}? (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `${p}: ${ans}.`,
      });
    }
    if (mode === 2) {
      // RIP count-to-infinity / Split Horizon question: max hop count in RIP is 15 (16 = infinity)
      const cost1 = 2 + (k % 4);
      const cost2 = 3 + (k % 3);
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In Distance Vector Routing, link costs are [${cost1}, ${cost2}]. Why does Split Horizon prevent a simple 2-node routing loop? (Case #${k + 1})`,
        correct: 'A router does not advertise a route back out the same interface from which it learned that route',
        distractors: [
          'It floods LSPs to every router in the AS',
          'It switches from Bellman-Ford to Dijkstra',
          'It freezes routing tables permanently',
        ],
        seed: i,
        explanation: `Split Horizon suppresses advertising a path back to the neighbor that supplied it, preventing 2-node bounce loops.`,
      });
    }
    if (mode === 3) {
      // Link-State flooding: N routers, each sends LSP with avg K neighbors -> total LSPs originated = N
      const N = 10 + (k % 20);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In an OSPF Link-State network of ${N} routers, each router constructs a Link-State Packet (LSP) of its local links. How many distinct LSPs exist in each router’s synchronized Link-State Database (LSDB)?`,
        answer: N,
        explanation: `Each of the ${N} routers floods 1 authoritative LSP, so every LSDB converges to ${N} LSPs.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Which statements accurately compare Link-State (OSPF) vs Distance-Vector (RIP) routing? (Select all that apply, Set #${k + 1})`,
      options: [
        'Link-State floods local link states globally; Distance-Vector exchanges full vectors with direct neighbors only',
        'Link-State avoids the Count-to-Infinity problem',
        'Distance-Vector uses Bellman-Ford; Link-State uses Dijkstra’s SPF algorithm',
        'Distance-Vector requires every router to store the complete network graph',
      ],
      correctIndices: [0, 1, 2],
      explanation: `Distance-Vector routers only know neighbor distance vectors (not full topology), whereas Link-State floods local adjacencies globally.`,
    });
  }
);

// Topic 5: Transport Layer: TCP, UDP, Flow & Congestion Control
const cnTransportTcpTopic = buildSubTopic(
  {
    id: 'gate-cn-transport-tcp',
    slug: 'gate-cn-transport-tcp',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Transport Layer: TCP, UDP, Flow & Congestion Control',
    description:
      'TCP 3-way handshake & FIN teardown, seq/ack numbers, AIMD, Slow Start, ssthresh, Token/Leaky Bucket & UDP header.',
    syllabusTags: ['TCP Congestion', 'Slow Start & AIMD', 'TCP Seq/Ack', 'Token Bucket', 'UDP'],
    videos: CN_VIDEOS,
  },
  pick(['gq-cn-002', 'gq-cn-004', 'gq-cn-011', 'gq-cn-015', 'gq-cn-018', 'gq-cn-019']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // TCP Reno Slow Start -> Congestion Avoidance cwnd after R rounds
      const ssthresh = [4, 8, 16][k % 3];
      const rounds = 2 + (k % 6);
      let cwnd = 1;
      for (let r = 0; r < rounds; r++) {
        if (cwnd < ssthresh) cwnd = Math.min(ssthresh, cwnd * 2);
        else cwnd += 1;
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `In TCP Reno starting with cwnd = 1 MSS and ssthresh = ${ssthresh} MSS, what is cwnd (in MSS) after ${rounds} consecutive full-window ACKs without any packet loss?`,
        answer: cwnd,
        explanation: `Slow start doubles cwnd up to ssthresh=${ssthresh}, then Congestion Avoidance adds +1 MSS/RTT -> cwnd = ${cwnd} MSS.`,
      });
    }
    if (mode === 1) {
      // TCP triple-duplicate ACK (Fast Recovery) vs Timeout: ssthresh = cwnd/2
      const cwndLoss = 12 + (k % 8) * 4; // 12..40
      const isTimeout = k % 2 === 0;
      const newSsthresh = Math.floor(cwndLoss / 2);
      const newCwnd = isTimeout ? 1 : newSsthresh;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In TCP Reno, cwnd reaches ${cwndLoss} MSS when a ${isTimeout ? 'RTO Timeout' : '3-Duplicate-ACK Fast Retransmit'} event occurs. What is the new cwnd (in MSS) immediately after entering ${isTimeout ? 'Slow Start' : 'Congestion Avoidance (after fast recovery)'}?`,
        answer: newCwnd,
        explanation: `ssthresh becomes ⌊${cwndLoss}/2⌋ = ${newSsthresh}. ${isTimeout ? 'Timeout resets cwnd to 1 MSS.' : `3-Dup-ACK sets cwnd = ssthresh = ${newSsthresh} MSS.`}`,
      });
    }
    if (mode === 2) {
      // TCP sequence & ACK number arithmetic
      const initSeq = 1000 + (k % 20) * 100;
      const seg1 = 300 + (k % 5) * 100;
      const seg2 = 200 + (k % 4) * 50;
      const ackAfter2 = initSeq + seg1 + seg2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A TCP sender transmits two consecutive segments of ${seg1} bytes and ${seg2} bytes starting at sequence number ${initSeq}. If both arrive intact, what cumulative ACK number does the receiver send?`,
        answer: ackAfter2,
        explanation: `Cumulative ACK expects the next byte: ${initSeq} + ${seg1} + ${seg2} = ${ackAfter2}.`,
      });
    }
    if (mode === 3) {
      // Token Bucket: capacity C, refill R per sec, burst sent
      const cap = 10 + (k % 5) * 2;
      const refill = 2 + (k % 3);
      const p1 = 5 + (k % 4);
      const p2 = 6 + (k % 3);
      const after1 = Math.min(cap, cap - p1 + refill);
      const sent2 = p2 <= after1 ? 1 : 0;
      const after2 = sent2 ? Math.min(cap, after1 - p2 + refill) : Math.min(cap, after1 + refill);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A Token Bucket starts full (capacity = ${cap} tokens) and refills ${refill} tokens after each 1-sec arrival tick. At t=0 a ${p1}-token packet arrives; at t=1 a ${p2}-token packet arrives. How many tokens remain in the bucket after t=1's refill (drop if insufficient)?`,
        answer: after2,
        explanation: `t=0: ${cap} - ${p1} + ${refill} = ${after1}. t=1: ${sent2 ? `sends ${p2}` : 'dropped'}, then +${refill} capped at ${cap} => ${after2}.`,
      });
    }
    // Wraparound time for 32-bit TCP seq numbers at BW Gbps: 2^32 bytes / (BW * 1e9 / 8)
    const bwGbps = 1 + (k % 4); // 1..4 Gbps
    const bytesPerSec = (bwGbps * 1e9) / 8;
    const wrapSec = Number((4294967296 / bytesPerSec).toFixed(2));
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `How many seconds does it take for TCP’s 32-bit byte sequence number space (2^32 bytes) to wrap around on a saturated ${bwGbps} Gbps link (1 Gbps = 10^9 bps)? (Round to 2 decimals)`,
      answer: wrapSec,
      tolerance: 0.1,
      explanation: `Rate = ${bwGbps}×10^9 / 8 = ${bytesPerSec} B/s. Wrap time = 2^32 / ${bytesPerSec} ≈ ${wrapSec} s.`,
    });
  }
);

// Topic 6: Sliding Window (Stop-Wait, GBN, SR) & Application Layer
const cnSlidingAppTopic = buildSubTopic(
  {
    id: 'gate-cn-sliding-app',
    slug: 'gate-cn-sliding-app',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 6,
    title: 'Sliding Window (Stop-Wait, GBN, SR) & Application Layer',
    description:
      'Stop-and-Wait efficiency, Go-Back-N & Selective Repeat window/sequence bits, HTTP persistent/non-persistent, DNS, SMTP, FTP & Email protocols.',
    syllabusTags: ['Stop-and-Wait', 'Go-Back-N', 'Selective Repeat', 'HTTP / DNS / FTP', 'SMTP & Email'],
    videos: CN_VIDEOS,
  },
  pick(['gq-cn-005', 'gq-cn-009', 'gq-cn-017']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Selective Repeat min sequence bits for window W: seq space >= 2*W => ceil(log2(2*W))
      const W = 2 + (k % 15);
      const bits = Math.ceil(Math.log2(2 * W));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Selective Repeat protocol uses sender and receiver window size W = ${W}. What is the MINIMUM number of bits required for the sequence number field?`,
        answer: bits,
        explanation: `Selective Repeat requires 2^b ≥ 2W = ${2 * W}, giving b = ⌈log₂(${2 * W})⌉ = ${bits} bits.`,
      });
    }
    if (mode === 1) {
      // Go-Back-N max sender window with b-bit sequence field = 2^b - 1
      const b = 3 + (k % 6); // 3..8 bits
      const maxW = (1 << b) - 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A Go-Back-N protocol uses a ${b}-bit sequence number field. What is the MAXIMUM sender window size allowed to avoid ambiguity?`,
        answer: maxW,
        explanation: `Go-Back-N supports at most 2^b - 1 = 2^${b} - 1 = ${maxW} unacknowledged frames.`,
      });
    }
    if (mode === 2) {
      // Stop-and-Wait utilization U = T_t / (T_t + 2 * T_p) = 1 / (1 + 2a)
      const tt = 1 + (k % 4); // ms
      const tp = 2 + (k % 6); // ms
      const utilPct = Number(((tt / (tt + 2 * tp)) * 100).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In Stop-and-Wait ARQ, frame transmission time T_t = ${tt} ms and one-way propagation delay T_p = ${tp} ms (negligible ACK time). Find link utilization in % (to 2 decimals).`,
        answer: utilPct,
        tolerance: 0.1,
        explanation: `η = T_t / (T_t + 2·T_p) = ${tt} / (${tt} + ${2 * tp}) = ${utilPct}%.`,
      });
    }
    if (mode === 3) {
      // Optimal window size W_opt to keep pipe 100% full = 1 + 2a = 1 + 2*(Tp/Tt)
      const tt = 2;
      const tp = 3 + (k % 10);
      const wOpt = Math.ceil(1 + (2 * tp) / tt);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A link has frame transmission time T_t = ${tt} ms and one-way propagation delay T_p = ${tp} ms. What MINIMUM sliding window size W achieves 100% link utilization?`,
        answer: wOpt,
        explanation: `W_min = ⌈1 + 2·T_p / T_t⌉ = 1 + 2×${tp}/${tt} = ${wOpt} frames.`,
      });
    }
    const appQs: [string, string, string[]][] = [
      ['SMTP (Simple Mail Transfer Protocol)', 'TCP port 25 (push protocol from client/MTA to mail server)', ['UDP port 53', 'TCP port 80', 'UDP port 69']],
      ['DNS (Domain Name System)', 'UDP port 53 (TCP 53 for zone transfers / large responses)', ['TCP port 21', 'TCP port 25', 'UDP port 161']],
      ['FTP (File Transfer Protocol)', 'Out-of-band TCP connections: port 21 for control commands and port 20 for data transfer', ['Single stateless UDP socket on port 69', 'Uses ICMP echo frames', 'Combines control and data over UDP port 53']],
      ['HTTP/1.1 Default Connection Mode', 'Persistent TCP connections (port 80) supporting multiple request/response pairs', ['Non-persistent UDP datagrams', 'Stateless ICMP frames', 'Mandatory 1 TCP connection per object']],
    ];
    const [p, ans, dist] = appQs[k % appQs.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Which transport configuration applies to ${p}? (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${p} uses ${ans}.`,
    });
  }
);

export const CN_SUBTOPICS: GateSubTopic[] = [
  cnFramingErrorTopic,
  cnMacSwitchingTopic,
  cnIpv4Topic,
  cnRoutingTopic,
  cnTransportTcpTopic,
  cnSlidingAppTopic,
];
