import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_COA_QUESTIONS } from './coa';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist } from './helpers';

const COURSE_ID = 'gate-topic-coa';
const SUBJECT = 'COA' as const;

const COA_VIDEOS = [
  ytPlaylist('Computer Organization & Architecture Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiHMonh3G6QNKq53C6oNXGrX'),
];

const byId = new Map(GATE_TOPIC_COA_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// Topic 1: Machine Instructions, ISA & Addressing Modes
const coaIsaTopic = buildSubTopic(
  {
    id: 'gate-coa-isa-addressing',
    slug: 'gate-coa-isa-addressing',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'Machine Instructions, ISA & Addressing Modes',
    description:
      'RISC vs CISC, fixed/expanding opcode instruction encoding, register/immediate/indexed/PC-relative addressing modes.',
    syllabusTags: ['ISA Encoding', 'Addressing Modes', 'Expanding Opcode', 'PC-Relative', 'RISC'],
    videos: COA_VIDEOS,
  },
  pick(['gq-coa-001', 'gq-coa-007', 'gq-coa-016']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const instrBits = 24 + (k % 3) * 8; // 24, 32, 40
      const opBits = 4 + (k % 4); // 4..7
      const regBits = 4 + (k % 3); // 4, 5, 6
      const numRegs = 2;
      const immBits = instrBits - opBits - numRegs * regBits;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A ${instrBits}-bit fixed-width instruction has a ${opBits}-bit opcode and two ${regBits}-bit register fields. How many bits remain for the immediate operand?`,
        answer: immBits,
        explanation: `Immediate bits = ${instrBits} - (${opBits} + 2×${regBits}) = ${immBits} bits.`,
      });
    }
    if (mode === 1) {
      // Expanding opcode: 16-bit instruction, 4-bit reg field => 4-bit opcode left = 16 opcodes.
      // If x two-address instructions exist, remaining prefixes = (16 - x), each yields 16 one-address instructions
      const twoAddr = 8 + (k % 7); // 8..14
      const oneAddrMax = (16 - twoAddr) * 16;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A 16-bit processor supports 16 registers (4-bit register IDs) and uses expanding opcodes. If there are ${twoAddr} two-address instructions, what is the MAXIMUM number of one-address instructions supported (leaving no 0-address instructions)?`,
        answer: oneAddrMax,
        explanation: `4-bit primary opcode has 2^4 = 16 patterns. ${twoAddr} are used for 2-address, leaving ${16 - twoAddr} prefixes × 2^4 = ${oneAddrMax} one-address instructions.`,
      });
    }
    if (mode === 2) {
      const pc = 1000 + (k % 20) * 10;
      const instrLen = 2 + (k % 3) * 2; // 2, 4, 6 bytes
      const offset = 12 + (k % 15) * 4;
      const target = pc + instrLen + offset;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A ${instrLen}-byte PC-relative branch instruction is located at address ${pc} with signed offset +${offset}. What effective target address is computed when the branch is taken?`,
        answer: target,
        explanation: `After fetching the instruction, PC = ${pc} + ${instrLen} = ${pc + instrLen}. Effective address = PC + offset = ${pc + instrLen} + ${offset} = ${target}.`,
      });
    }
    if (mode === 3) {
      const regs = [16, 32, 64, 128][k % 4];
      const regBits = Math.log2(regs);
      const opcodes = [32, 64, 128, 256][(k + 1) % 4];
      const opBits = Math.log2(opcodes);
      const total = opBits + 3 * regBits;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A 3-register arithmetic instruction format must encode ${opcodes} distinct operations and ${regs} general-purpose registers (R_dest, R_src1, R_src2). Minimum instruction bits needed?`,
        answer: total,
        explanation: `⌈log₂(${opcodes})⌉ + 3×⌈log₂(${regs})⌉ = ${opBits} + 3×${regBits} = ${total} bits.`,
      });
    }
    const modesList: [string, string, string[]][] = [
      ['Immediate Addressing', '0 memory accesses for operand', ['1 memory access', '2 memory accesses', '3 memory accesses']],
      ['Direct Addressing', '1 memory access for operand', ['0 memory accesses', '2 memory accesses', '3 memory accesses']],
      ['Register Indirect Addressing', '1 memory access (address in register)', ['0 memory accesses', '2 memory accesses', '3 memory accesses']],
      ['Memory Indirect Addressing', '2 memory accesses for operand', ['0 memory accesses', '1 memory access', '4 memory accesses']],
    ];
    const [mName, ans, dist] = modesList[k % modesList.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `After the instruction itself is fetched and decoded, how many data memory accesses are needed in ${mName}? (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${mName} requires ${ans} after instruction fetch.`,
    });
  }
);

// Topic 2: ALU, Data Path & Control Unit Design
const coaControlAluTopic = buildSubTopic(
  {
    id: 'gate-coa-alu-control',
    slug: 'gate-coa-alu-control',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'ALU, Data Path & Control Unit Design',
    description:
      'ALU arithmetic/overflow flags, data-path bus organization, hardwired vs microprogrammed control units, horizontal vs vertical microinstructions & CPU CPI.',
    syllabusTags: ['ALU & Flags', 'Data Path', 'Control Unit', 'Microprogrammed', 'Hardwired', 'CPU Performance'],
    videos: COA_VIDEOS,
  },
  [],
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Horizontal vs Vertical microinstruction control word bits
      const signals = 32 + (k % 8) * 8; // 32..88
      const muxGroups = [
        [8, 8, 16],
        [4, 8, 16, 32],
        [8, 16, 16, 32],
      ];
      const grp = muxGroups[k % muxGroups.length];
      const vertBits = grp.reduce((s, g) => s + Math.ceil(Math.log2(g)), 0);
      const horizBits = grp.reduce((s, g) => s + g, 0);
      const saved = horizBits - vertBits;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A control unit has mutually exclusive signal groups of sizes [${grp.join(', ')}] (Case #${k + 1}). How many control bits are saved by encoding them vertically instead of horizontally (1 bit per signal)?`,
        answer: saved,
        explanation: `Horizontal = ${horizBits} bits. Vertical = ${grp.map((g) => `log₂(${g})`).join(' + ')} = ${vertBits} bits. Saved = ${horizBits} - ${vertBits} = ${saved} bits.`,
      });
    }
    if (mode === 1) {
      // CPU execution time: IC * CPI / Freq
      const ic = 2 + (k % 5); // in billions (10^9)
      const cpi = 1.5 + (k % 4) * 0.5;
      const freqGhz = 2 + (k % 3); // GHz (10^9 Hz)
      const timeSec = Number(((ic * cpi) / freqGhz).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A program executes ${ic} × 10^9 instructions on a ${freqGhz} GHz processor with average CPI = ${cpi}. Compute CPU execution time in seconds.`,
        answer: timeSec,
        tolerance: 0.02,
        explanation: `CPU Time = (IC × CPI) / Clock Rate = (${ic}×10^9 × ${cpi}) / (${freqGhz}×10^9) = ${timeSec} s.`,
      });
    }
    if (mode === 2) {
      // Weighted CPI calculation
      const aluPct = 40 + (k % 4) * 10; // 40,50,60,70
      const memPct = 30;
      const brPct = 100 - aluPct - memPct;
      const cpi = Number(((aluPct * 1 + memPct * 3 + brPct * 2) / 100).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `An instruction mix has ${aluPct}% ALU ops (1 cycle), ${memPct}% Load/Store ops (3 cycles), and ${brPct}% Branches (2 cycles). Find the average CPI.`,
        answer: cpi,
        tolerance: 0.02,
        explanation: `CPI = ${aluPct / 100}×1 + ${memPct / 100}×3 + ${brPct / 100}×2 = ${cpi}.`,
      });
    }
    if (mode === 3) {
      const microWords = [512, 1024, 2048, 4096][k % 4];
      const condBits = 3 + (k % 3);
      const ctrlSignals = 24 + (k % 4) * 8;
      const addrBits = Math.log2(microWords);
      const totalWidth = ctrlSignals + condBits + addrBits;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A microprogrammed control memory stores ${microWords} microinstructions. Each microinstruction has ${ctrlSignals} control signal bits, ${condBits} branch condition bits, and 1 next-address field. What is the microinstruction width (in bits)?`,
        answer: totalWidth,
        explanation: `Address bits = log₂(${microWords}) = ${addrBits}. Width = ${ctrlSignals} + ${condBits} + ${addrBits} = ${totalWidth} bits.`,
      });
    }
    const isHardwired = k % 2 === 0;
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Which control unit organization is ${isHardwired ? 'faster in signal generation and typical of RISC' : 'easier to modify/patch for complex CISC ISAs via ROM'}? (Check #${k + 1})`,
      correct: isHardwired ? 'Hardwired Control Unit' : 'Microprogrammed Control Unit',
      distractors: [
        isHardwired ? 'Microprogrammed Control Unit' : 'Hardwired Control Unit',
        'Direct-Mapped Control Cache',
        'Daisy-Chained DMA Arbiter',
      ],
      seed: i,
      explanation: `Hardwired uses combinational/FSM logic (faster, RISC); microprogrammed uses control store ROM (flexible, CISC).`,
    });
  }
);

// Topic 3: Instruction Pipelining & Hazard Analysis
const coaPipelineTopic = buildSubTopic(
  {
    id: 'gate-coa-pipelining',
    slug: 'gate-coa-pipelining',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Instruction Pipelining & Hazard Analysis',
    description:
      'Pipeline cycle time & speedup, ideal cycle counts, structural/data/control hazards, operand forwarding & branch penalties.',
    syllabusTags: ['Pipelining', 'Speedup', 'RAW / WAR / WAW', 'Forwarding', 'Branch Penalty'],
    videos: COA_VIDEOS,
  },
  pick(['gq-coa-003', 'gq-coa-005', 'gq-coa-006', 'gq-coa-010', 'gq-coa-013', 'gq-coa-017']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const stages = 4 + (k % 5); // 4..8
      const instrs = 25 + k * 5;
      const cycles = stages + instrs - 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many clock cycles does a hazard-free ${stages}-stage instruction pipeline take to complete ${instrs} instructions?`,
        answer: cycles,
        explanation: `Total cycles = k + n - 1 = ${stages} + ${instrs} - 1 = ${cycles}.`,
      });
    }
    if (mode === 1) {
      const stages = [4, 5, 6, 8][k % 4];
      const stageDelay = 2 + (k % 5);
      const latchOverhead = 0.5 + (k % 2) * 0.5; // 0.5 or 1.0
      const unpipelined = stages * stageDelay;
      const pipeClock = stageDelay + latchOverhead;
      const speedup = Number((unpipelined / pipeClock).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `An unpipelined CPU has ${unpipelined} ns cycle time. It is divided into ${stages} balanced stages of ${stageDelay} ns each, plus ${latchOverhead} ns inter-stage latch delay. Find steady-state pipeline speedup (to 2 decimals).`,
        answer: speedup,
        tolerance: 0.05,
        explanation: `Pipeline clock = ${stageDelay} + ${latchOverhead} = ${pipeClock} ns. Speedup = ${unpipelined} / ${pipeClock} ≈ ${speedup}.`,
      });
    }
    if (mode === 2) {
      // Branch CPI penalty: base CPI = 1, branch freq = p%, stall = s cycles
      const brPct = 15 + (k % 4) * 5; // 15,20,25,30%
      const mispredPct = 20 + (k % 3) * 10; // 20,30,40%
      const penalty = 2 + (k % 3); // 2,3,4
      const cpi = Number((1 + (brPct / 100) * (mispredPct / 100) * penalty).toFixed(3));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A pipeline has ideal CPI = 1. ${brPct}% of instructions are branches, ${mispredPct}% of branches are mispredicted, and each misprediction incurs a ${penalty}-cycle penalty. Find actual CPI (to 3 decimals).`,
        answer: cpi,
        tolerance: 0.01,
        explanation: `CPI = 1 + (${brPct / 100} × ${mispredPct / 100} × ${penalty}) = ${cpi}.`,
      });
    }
    if (mode === 3) {
      // Uneven stage delays -> clock cycle = max(stages) + latch
      const s1 = 4 + (k % 3);
      const s2 = 6 + (k % 4);
      const s3 = 8 + (k % 5);
      const s4 = 5 + (k % 3);
      const latch = 1 + (k % 2);
      const clk = Math.max(s1, s2, s3, s4) + latch;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A 4-stage pipeline has stage delays [${s1}, ${s2}, ${s3}, ${s4}] ns and register latch overhead ${latch} ns. What is the minimum pipeline clock period (in ns)?`,
        answer: clk,
        explanation: `Clock period is bottlenecked by the slowest stage: max(${s1},${s2},${s3},${s4}) + ${latch} = ${clk} ns.`,
      });
    }
    const hazards: [string, string, string[]][] = [
      ['I1: R1 = R2 + R3;  I2: R4 = R1 - R5', 'RAW (Read-After-Write)', ['WAR (Write-After-Read)', 'WAW (Write-After-Write)', 'Structural Hazard']],
      ['I1: R1 = R2 + R3;  I2: R2 = R4 * R5', 'WAR (Write-After-Read)', ['RAW (Read-After-Write)', 'WAW (Write-After-Write)', 'Control Hazard']],
      ['I1: R1 = R2 + R3;  I2: R1 = R4 + R5', 'WAW (Write-After-Write)', ['RAW (Read-After-Write)', 'WAR (Write-After-Read)', 'Control Hazard']],
    ];
    const [pair, ans, dist] = hazards[k % hazards.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Identify the data dependence between consecutive instructions (Example #${k + 1}):\n${pair}`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `Comparing destination and source registers gives ${ans}.`,
    });
  }
);

// Topic 4: Cache Memory Mapping, Hit Ratio & EMAT
const coaCacheTopic = buildSubTopic(
  {
    id: 'gate-coa-cache-memory',
    slug: 'gate-coa-cache-memory',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Memory Hierarchy: Cache, Main Memory & Interleaving',
    description:
      'Direct-mapped & k-way set-associative cache tag/index/offset splits, AMAT, Write-Through vs Write-Back, LRU hit traces, main memory chips & DRAM interleaving.',
    syllabusTags: ['Cache Mapping', 'Tag/Index/Offset', 'Main Memory', 'AMAT', 'Write Policies', 'Set-Associative'],
    videos: COA_VIDEOS,
  },
  pick(['gq-coa-002', 'gq-coa-004', 'gq-coa-008', 'gq-coa-011', 'gq-coa-014', 'gq-coa-015', 'gq-coa-018', 'gq-coa-019']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Tag bits in k-way set-associative cache
      const addrBits = 32;
      const offsetPow = 4 + (k % 3); // 16, 32, 64 bytes
      const cachePow = 13 + (k % 5); // 8KB..128KB
      const assocPow = k % 3; // 1-way, 2-way, 4-way
      const setsPow = cachePow - offsetPow - assocPow;
      const tagBits = addrBits - setsPow - offsetPow;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A ${addrBits}-bit byte-addressable CPU uses a ${1 << assocPow}-way set-associative cache of total data size ${1 << (cachePow - 10)} KB with ${1 << offsetPow}-byte blocks. How many bits are in the Tag field?`,
        answer: tagBits,
        explanation: `Offset = ${offsetPow} bits. Sets = 2^(${cachePow} - ${offsetPow} - ${assocPow}) = 2^${setsPow} => Index = ${setsPow} bits. Tag = ${addrBits} - ${setsPow} - ${offsetPow} = ${tagBits} bits.`,
      });
    }
    if (mode === 1) {
      const hitTime = 1 + (k % 4);
      const missPenalty = 30 + k * 5;
      const hitRatePct = 80 + (k % 19);
      const amat = Number((hitTime + (1 - hitRatePct / 100) * missPenalty).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A cache has hit time ${hitTime} ns, hit ratio ${hitRatePct}%, and miss penalty ${missPenalty} ns. Compute Average Memory Access Time (AMAT) in ns.`,
        answer: amat,
        tolerance: 0.05,
        explanation: `AMAT = hitTime + (1 - h)×missPenalty = ${hitTime} + ${(1 - hitRatePct / 100).toFixed(2)}×${missPenalty} = ${amat} ns.`,
      });
    }
    if (mode === 2) {
      const blocks = 128 * (1 << (k % 5));
      const assoc = [1, 2, 4, 8][Math.floor(k / 5) % 4];
      const sets = blocks / assoc;
      const indexBits = Math.log2(sets);
      const offsetBits = 5;
      const tagBits = 32 - indexBits - offsetBits;
      const totalTagBits = blocks * tagBits;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A 32-bit system has a ${assoc}-way set-associative cache with ${blocks} blocks of 32 bytes each. Excluding valid/dirty bits, how many total bits are in the tag memory array?`,
        answer: totalTagBits,
        explanation: `Sets = ${blocks}/${assoc} = ${sets} (${indexBits} index bits), offset = 5 bits => tag = ${tagBits} bits/block. Total = ${blocks}×${tagBits} = ${totalTagBits} bits.`,
      });
    }
    if (mode === 3) {
      const lines = 4;
      const baseSeq = [0, 4, 1, 5, 0, 1, 8, 1];
      const seq = baseSeq.map((x) => x + k);
      const cache = new Array(lines).fill(-1);
      let hits = 0;
      for (const addr of seq) {
        const line = addr % lines;
        if (cache[line] === addr) hits++;
        else cache[line] = addr;
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `An initially empty 4-line direct-mapped cache (1 word/block) receives word addresses [${seq.join(', ')}]. How many cache HITS occur?`,
        answer: hits,
        explanation: `Simulating line = addr mod 4 across [${seq.join(', ')}] produces ${hits} cache hit(s).`,
      });
    }
    const setsPow = 4 + (k % 8);
    const ways = [2, 4, 8, 16][Math.floor(k / 8) % 4];
    const blocks = (1 << setsPow) * ways;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `A ${ways}-way set-associative cache has ${1 << setsPow} sets. How many total cache blocks (lines) does it hold?`,
      answer: blocks,
      explanation: `Total blocks = sets × ways = ${1 << setsPow} × ${ways} = ${blocks}.`,
    });
  }
);

// Topic 5: Secondary Storage, I/O Interfaces & DMA/Interrupts
const coaIoStorageTopic = buildSubTopic(
  {
    id: 'gate-coa-io-storage',
    slug: 'gate-coa-io-storage',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Secondary Storage, I/O Interfaces & DMA/Interrupts',
    description:
      'Magnetic disk geometry & capacity, average rotational latency & access time, DMA cycle stealing vs burst mode, interrupts & memory-mapped I/O.',
    syllabusTags: ['Disk Geometry', 'Rotational Latency', 'DMA', 'Interrupt I/O', 'Memory-Mapped I/O'],
    videos: COA_VIDEOS,
  },
  pick(['gq-coa-009']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Average rotational latency in ms = 0.5 * (60000 / RPM) = 30000 / RPM
      const rpms = [3000, 3600, 4800, 5400, 6000, 7200, 10000, 12000, 15000];
      const rpm = rpms[k % rpms.length];
      const seek = 4 + (k % 6);
      const rot = Number((30000 / rpm).toFixed(2));
      const total = Number((seek + rot).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A magnetic disk rotates at ${rpm} RPM and has an average seek time of ${seek} ms. Ignoring transfer time, what is the average access time (seek + average rotational latency) in ms?`,
        answer: total,
        tolerance: 0.05,
        explanation: `1 rotation = 60,000/${rpm} ms; avg rotational latency = 30,000/${rpm} = ${rot} ms. Total = ${seek} + ${rot} = ${total} ms.`,
      });
    }
    if (mode === 1) {
      // Disk capacity in MB: surfaces * tracks * sectors * 512 bytes
      const surfaces = [4, 8, 16][k % 3];
      const tracks = 512 + (k % 4) * 512; // 512, 1024, 1536, 2048
      const sectors = 64 + (k % 3) * 64; // 64, 128, 192
      const mb = (surfaces * tracks * sectors * 512) / (1024 * 1024);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A hard disk has ${surfaces} recording surfaces, ${tracks} tracks per surface, ${sectors} sectors per track, and 512 bytes per sector. Find total capacity in MiB (1 MiB = 2^20 bytes).`,
        answer: mb,
        explanation: `Capacity = ${surfaces}×${tracks}×${sectors}×512 / 2^20 = ${mb} MiB.`,
      });
    }
    if (mode === 2) {
      // DMA CPU slowdown during cycle stealing: transfer rate vs memory bandwidth
      const bwMBps = 100 + (k % 5) * 50; // MB/s
      const devMBps = 5 + (k % 6) * 5; // MB/s
      const pctBlocked = Number(((devMBps / bwMBps) * 100).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A DMA controller transfers data from a ${devMBps} MB/s device to memory via cycle stealing over a ${bwMBps} MB/s memory bus. What percentage of memory cycles is the CPU stalled/blocked?`,
        answer: pctBlocked,
        tolerance: 0.05,
        explanation: `Fraction of bus cycles used by DMA = ${devMBps} / ${bwMBps} = ${pctBlocked}%.`,
      });
    }
    if (mode === 3) {
      // Polled I/O vs Interrupt I/O CPU cycles wasted
      const rateHz = 1000 + (k % 5) * 500;
      const pollCycles = 200 + (k % 4) * 50;
      const cpuMHz = 100 + (k % 4) * 50;
      const overheadPct = Number((((rateHz * pollCycles) / (cpuMHz * 1e6)) * 100).toFixed(3));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A ${cpuMHz} MHz CPU polls an I/O device ${rateHz} times/sec, taking ${pollCycles} clock cycles per poll. What % of CPU time is spent polling? (Round to 3 decimals)`,
        answer: overheadPct,
        tolerance: 0.01,
        explanation: `Cycles/sec polling = ${rateHz}×${pollCycles}. Fraction = (${rateHz * pollCycles} / ${cpuMHz * 1e6}) × 100% = ${overheadPct}%.`,
      });
    }
    const concepts: [string, string, string[]][] = [
      ['Memory-Mapped I/O', 'I/O device registers share the main memory address space and use standard load/store instructions', ['Requires dedicated IN/OUT CPU instructions', 'Cannot use DMA transfers', 'Only supports programmed polling']],
      ['Isolated (Port-Mapped) I/O', 'Uses separate I/O address space accessed via dedicated IN/OUT instructions', ['Shares physical RAM addresses directly', 'Cannot trigger hardware interrupts', 'Eliminates the need for device controllers']],
      ['DMA Burst Mode', 'DMA holds the system bus continuously until an entire block of bytes is transferred', ['Transfers exactly one word per stolen cycle', 'Requires CPU intervention for every byte', 'Disables memory refresh permanently']],
    ];
    const [title, ans, dist] = concepts[k % concepts.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Which statement accurately characterizes ${title}? (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${title}: ${ans}.`,
    });
  }
);

export const COA_SUBTOPICS: GateSubTopic[] = [
  coaIsaTopic,
  coaControlAluTopic,
  coaPipelineTopic,
  coaCacheTopic,
  coaIoStorageTopic,
];
