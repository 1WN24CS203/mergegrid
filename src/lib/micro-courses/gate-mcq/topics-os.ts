import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_OS_QUESTIONS } from './operating-systems';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist } from './helpers';

const COURSE_ID = 'gate-topic-operating-systems';
const SUBJECT = 'Operating Systems' as const;

const OS_VIDEOS = [
  ytPlaylist('Operating System Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p'),
  ytPlaylist('Operating Systems Full Course (Neso Academy)', 'Neso Academy', 'PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O'),
];

const byId = new Map(GATE_TOPIC_OS_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// Topic 1: Processes, Threads, fork() & System Calls
const osProcessThreadsTopic = buildSubTopic(
  {
    id: 'gate-os-processes-threads',
    slug: 'gate-os-processes-threads',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'Processes, Threads, fork() & System Calls',
    description:
      'Process states, PCB, user vs kernel threads, fork() process creation trees, context switches, IPC & system calls.',
    syllabusTags: ['fork() Trees', 'Threads', 'Process States', 'Context Switch', 'IPC', 'System Calls'],
    videos: OS_VIDEOS,
  },
  pick(['gq-os-010', 'gq-os-018']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Unconditional fork() n times => 2^n - 1 child processes
      const n = 2 + (k % 7); // 2..8
      const children = (1 << n) - 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A C program executes \`fork();\` unconditionally ${n} consecutive times (no loops/conditionals). How many NEW child processes are created (excluding the original parent)? (Case #${k + 1})`,
        answer: children,
        explanation: `Total processes = 2^${n} = ${1 << n}. Excluding the original parent leaves 2^${n} - 1 = ${children} child processes.`,
      });
    }
    if (mode === 1) {
      // fork() inside a loop of N iterations => total processes = 2^N, printf("X") inside loop runs how many times?
      // Actually: for(i=0; i<N; i++) fork(); total processes = 2^N
      const n = 2 + (k % 6);
      const total = 1 << n;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many total processes exist (including the parent) after executing \`for (int i = 0; i < ${n}; i++) fork();\`? (Trial #${k + 1})`,
        answer: total,
        explanation: `Each iteration doubles the number of processes, yielding 2^${n} = ${total} total processes.`,
      });
    }
    if (mode === 2) {
      // fork() && fork() || fork() classic GATE expression:
      // Let's do clean variants: `if (fork() && fork()) fork();` => 5 total processes (4 children)!
      // `if (fork() || fork()) fork();` => 5 total processes!
      // `fork(); if (fork()) fork();` => parent of 1st (2) -> each calls 2nd fork (4) -> 2 parents from 2nd fork call 3rd (4+2=6)!
      const variants: [string, number, string][] = [
        ['fork(); if (fork()) fork();', 5, '1st fork -> 2 procs; 2nd fork -> 4 procs (2 parents where fork()!=0, 2 children); only the 2 parents call 3rd fork -> 4 + 2 = 6 total (5 children).'],
        ['if (fork() && fork()) fork();', 4, 'Parent creates C1 (gets 0 -> short-circuits &&); Parent calls 2nd fork creating C2; only Parent enters if-body creating C3 => 1 + 3 = 4? Wait: P->C1(0), P->C2(0), P->C3 => 4 total (3 children)!'],
        ['if (fork() || fork()) fork();', 4, 'P->C1(0); C1 calls 2nd fork -> C2; P & C1 enter if-body and each calls 3rd fork -> 5 total (4 children)!'],
      ];
      const vIdx = k % variants.length;
      if (vIdx === 0) {
        return makeNat({
          id,
          subject: SUBJECT,
          marks: 2,
          prompt: `How many NEW child processes are created by: \`fork(); if (fork()) fork();\` (Variant #${k + 1})?`,
          answer: 5,
          explanation: `1st fork: 2 procs; 2nd fork: 4 procs; the 2 processes where 2nd fork() returned non-zero call 3rd fork (+2) => 6 total, so 5 new children.`,
        });
      }
      if (vIdx === 1) {
        return makeNat({
          id,
          subject: SUBJECT,
          marks: 2,
          prompt: `How many NEW child processes are created by: \`if (fork() && fork()) fork();\` (Variant #${k + 1})?`,
          answer: 3,
          explanation: `1st fork creates C1 (0 -> short-circuits &&). Parent calls 2nd fork creating C2 (0 -> skips if-body). Only Parent enters body and creates C3 => 3 new children.`,
        });
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many NEW child processes are created by: \`if (fork() || fork()) fork();\` (Variant #${k + 1})?`,
        answer: 4,
        explanation: `P creates C1; C1 evaluates right operand creating C2; P and C1 enter body creating 2 more => 5 total processes = 4 new children.`,
      });
    }
    if (mode === 3) {
      return makeMsq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Which resources are SHARED among threads belonging to the SAME process? (Select all that apply, Check #${k + 1})`,
        options: ['Heap memory & Global variables', 'Code (text) section & Open file descriptors', 'Thread Stack & Program Counter (PC)', 'CPU Register set'],
        correctIndices: [0, 1],
        explanation: `Threads share code, data/globals, heap, and open files; each thread has its own private stack, registers, and PC.`,
      });
    }
    const transitions: [string, string, string[]][] = [
      ['Running -> Waiting (Blocked)', 'Process initiates a blocking I/O request or wait() on a busy semaphore', ['Time quantum expires', 'Scheduler dispatches process', 'I/O completes']],
      ['Running -> Ready', 'Preemptive timer interrupt / time quantum expires', ['Process executes exit()', 'Process requests disk read', 'Page fault occurs']],
      ['Waiting -> Ready', 'Requested I/O operation completes or awaited event occurs', ['CPU becomes idle', 'Time slice expires', 'Process calls fork()']],
    ];
    const [trans, ans, dist] = transitions[k % transitions.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `What event triggers the process state transition "${trans}"? (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${trans} occurs when: ${ans}.`,
    });
  }
);

// Topic 2: CPU Scheduling (FCFS, SJF, SRTF, Round Robin)
const osCpuSchedulingTopic = buildSubTopic(
  {
    id: 'gate-os-cpu-scheduling',
    slug: 'gate-os-cpu-scheduling',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'CPU Scheduling (FCFS, SJF, SRTF, Round Robin)',
    description:
      'Turnaround time, waiting time & response time under FCFS, non-preemptive SJF, preemptive SRTF, Priority & Round Robin scheduling.',
    syllabusTags: ['FCFS', 'SJF & SRTF', 'Round Robin', 'Waiting Time', 'Starvation'],
    videos: OS_VIDEOS,
  },
  pick(['gq-os-005', 'gq-os-007', 'gq-os-014', 'gq-os-019', 'gq-os-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // FCFS total waiting time for 3 processes arriving at t=0
      const b1 = 3 + (k % 5);
      const b2 = 2 + ((k + 1) % 5);
      const b3 = 1 + ((k + 2) % 4);
      // Wait times: 0, b1, b1+b2 => sum = 2*b1 + b2
      const totalWait = 2 * b1 + b2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Processes P1, P2, P3 arrive at t = 0 in order with CPU bursts [${b1}, ${b2}, ${b3}]. Under FCFS scheduling, find the TOTAL waiting time (sum over all 3 processes).`,
        answer: totalWait,
        explanation: `Waiting times: P1 = 0, P2 = ${b1}, P3 = ${b1 + b2}. Sum = ${totalWait}.`,
      });
    }
    if (mode === 1) {
      // Non-preemptive SJF total turnaround time for 3 processes arriving at t=0
      const b = [4 + (k % 5), 2 + ((k + 1) % 4), 1 + (k % 3)];
      const sorted = [...b].sort((x, y) => x - y);
      const c1 = sorted[0];
      const c2 = c1 + sorted[1];
      const c3 = c2 + sorted[2];
      const totalTat = c1 + c2 + c3;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Three processes arrive at t = 0 with CPU bursts [${b.join(', ')}]. Under non-preemptive SJF, find the TOTAL turnaround time (sum of completion times).`,
        answer: totalTat,
        explanation: `SJF order [${sorted.join(', ')}] gives completion times ${c1}, ${c2}, ${c3}. Sum = ${totalTat}.`,
      });
    }
    if (mode === 2) {
      // SRTF total waiting time for 3 processes arriving at t=[0, 1, 2]
      const b0 = 6 + (k % 4);
      const b1 = 2 + (k % 2);
      const b2 = 1 + (k % 2);
      // Simulate SRTF at integer ticks
      const arr = [0, 1, 2];
      const bursts = [b0, b1, b2];
      const rem = [...bursts];
      const comp = [0, 0, 0];
      let t = 0, done = 0;
      while (done < 3) {
        let best = -1;
        for (let p = 0; p < 3; p++) {
          if (arr[p] <= t && rem[p] > 0) {
            if (best === -1 || rem[p] < rem[best]) best = p;
          }
        }
        t++;
        rem[best]--;
        if (rem[best] === 0) {
          comp[best] = t;
          done++;
        }
      }
      const totalWait = comp.reduce((s, c, idx) => s + (c - arr[idx] - bursts[idx]), 0);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Three processes arrive at t = [0, 1, 2] with CPU bursts [${bursts.join(', ')}]. Using Preemptive SJF (SRTF), find the TOTAL waiting time across all 3 processes.`,
        answer: totalWait,
        explanation: `SRTF completes processes at t = [${comp.join(', ')}], yielding total waiting time = Σ(CT - AT - BT) = ${totalWait}.`,
      });
    }
    if (mode === 3) {
      // Round Robin with q=2 for 3 processes at t=0
      const q = 2;
      const bursts = [3 + (k % 3), 4 + (k % 3), 2 + (k % 2)];
      const rem = [...bursts];
      const comp = [0, 0, 0];
      const queue = [0, 1, 2];
      let t = 0;
      while (queue.length > 0) {
        const p = queue.shift()!;
        const run = Math.min(q, rem[p]);
        t += run;
        rem[p] -= run;
        if (rem[p] > 0) queue.push(p);
        else comp[p] = t;
      }
      const totalTat = comp.reduce((s, c) => s + c, 0);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Processes P0, P1, P2 all arrive at t = 0 with bursts [${bursts.join(', ')}]. Under Round Robin (quantum q = 2), find the TOTAL turnaround time (sum of completion times).`,
        answer: totalTat,
        explanation: `Round Robin (q=2) yields completion times [${comp.join(', ')}]. Total turnaround = ${totalTat}.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Which CPU scheduling policies can suffer from starvation (indefinite blocking)? (Select all that apply, Check #${k + 1})`,
      options: ['Non-preemptive SJF', 'Preemptive Priority Scheduling', 'Shortest Remaining Time First (SRTF)', 'Round Robin (RR)'],
      correctIndices: [0, 1, 2],
      explanation: `SJF, SRTF, and Priority can starve long/low-priority jobs; Round Robin is starvation-free.`,
    });
  }
);

// Topic 3: Process Synchronization, Semaphores & Critical Section
const osSyncTopic = buildSubTopic(
  {
    id: 'gate-os-synchronization',
    slug: 'gate-os-synchronization',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Process Synchronization, Semaphores & Critical Section',
    description:
      'Mutual exclusion, progress & bounded waiting, Peterson’s solution, counting/binary semaphores, monitors & producer-consumer.',
    syllabusTags: ['Semaphores', 'Critical Section', 'Peterson Solution', 'Monitors', 'Race Conditions'],
    videos: OS_VIDEOS,
  },
  pick(['gq-os-008', 'gq-os-015', 'gq-os-024']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const init = 5 + (k % 10);
      const waits = 8 + (k % 12);
      const signals = 3 + ((k + 2) % 9);
      const finalVal = init - waits + signals;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A counting semaphore S is initialized to ${init}. After ${waits} P (wait) operations and ${signals} V (signal) operations complete, what is the value of S?`,
        answer: finalVal,
        explanation: `S = ${init} - ${waits} + ${signals} = ${finalVal}.`,
      });
    }
    if (mode === 1) {
      // How many processes are currently blocked if counting semaphore S = -m (m > 0)
      const init = 3 + (k % 5);
      const waits = init + 2 + (k % 8);
      const blocked = waits - init;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A counting semaphore starts at ${init}. If ${waits} processes execute P(S) sequentially (and none execute V(S)), how many processes are currently blocked in the semaphore queue?`,
        answer: blocked,
        explanation: `First ${init} processes enter; remaining ${waits} - ${init} = ${blocked} processes block (S = -${blocked}).`,
      });
    }
    if (mode === 2) {
      // Binary semaphore / mutex max concurrent processes = 1; counting semaphore initialized to K allows K concurrent
      const K = 2 + (k % 10);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `To allow at most ${K} processes simultaneously inside a bounded resource pool using a single counting semaphore S, to what integer should S be initialized? (Check #${k + 1})`,
        answer: K,
        explanation: `Each entering process executes P(S), decrementing S by 1. Initializing S = ${K} permits exactly ${K} concurrent entries before blocking.`,
      });
    }
    if (mode === 3) {
      // Producer-Consumer bounded buffer of size N: empty=N, full=0, mutex=1
      const N = 8 + (k % 20);
      const produced = 3 + (k % 6);
      const consumed = 1 + (k % 2);
      const emptyVal = N - produced + consumed;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `In Bounded-Buffer Producer-Consumer with buffer capacity ${N} (initially empty: \`empty = ${N}, full = 0\`), ${produced} items are produced and ${consumed} are consumed. What is the current value of semaphore \`empty\`?`,
        answer: emptyVal,
        explanation: `Each produce waits on \`empty\`, each consume signals \`empty\`: ${N} - ${produced} + ${consumed} = ${emptyVal}.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Which requirements MUST ANY valid solution to the Critical Section Problem satisfy? (Select all that apply, Set #${k + 1})`,
      options: ['Mutual Exclusion', 'Progress', 'Bounded Waiting', 'Priority Inversion'],
      correctIndices: [0, 1, 2],
      explanation: `A valid critical-section solution guarantees Mutual Exclusion, Progress, and Bounded Waiting.`,
    });
  }
);

// Topic 4: Deadlocks, Coffman Conditions & Banker’s Algorithm
const osDeadlocksTopic = buildSubTopic(
  {
    id: 'gate-os-deadlocks',
    slug: 'gate-os-deadlocks',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Deadlocks, Coffman Conditions & Banker’s Algorithm',
    description:
      '4 Coffman conditions, deadlock prevention vs avoidance, Banker’s safety algorithm & minimum resources to guarantee deadlock freedom.',
    syllabusTags: ['Deadlocks', 'Coffman Conditions', 'Banker Algorithm', 'Deadlock-Free Bound'],
    videos: OS_VIDEOS,
  },
  pick(['gq-os-009', 'gq-os-013', 'gq-os-017']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Minimum identical resources R to avoid deadlock with n processes each needing max m: n*(m-1) + 1
      const n = 3 + (k % 6);
      const m = 2 + (k % 5);
      const minR = n * (m - 1) + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `${n} processes share identical non-preemptible units of resource R. Each process needs at most ${m} units to complete. What is the MINIMUM number of units of R that guarantees deadlock freedom?`,
        answer: minR,
        explanation: `Worst-case hold before completion is ${m - 1} units per process. Adding 1 unit ensures at least one process finishes: ${n}×(${m} - 1) + 1 = ${minR}.`,
      });
    }
    if (mode === 1) {
      // Max processes n that can share R identical units safely if each needs m: floor((R - 1) / (m - 1))
      const m = 3 + (k % 4);
      const R = 10 + (k % 15);
      const maxProcs = Math.floor((R - 1) / (m - 1));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A system has ${R} identical tape drives. Each process requires up to ${m} drives. What is the MAXIMUM number of processes that can safely run without risking deadlock?`,
        answer: maxProcs,
        explanation: `n·(${m} - 1) + 1 ≤ ${R} => n ≤ ⌊(${R} - 1) / ${m - 1}⌋ = ${maxProcs}.`,
      });
    }
    if (mode === 2) {
      // Heterogeneous max needs [m1, m2, m3]: deadlock-free min R = sum(mi - 1) + 1
      const m1 = 2 + (k % 3);
      const m2 = 3 + (k % 4);
      const m3 = 2 + ((k + 1) % 4);
      const minR = (m1 - 1) + (m2 - 1) + (m3 - 1) + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Three processes P1, P2, P3 require at most [${m1}, ${m2}, ${m3}] identical resource units respectively. Find the minimum total units guaranteeing no deadlock.`,
        answer: minR,
        explanation: `Σ(m_i - 1) + 1 = (${m1 - 1} + ${m2 - 1} + ${m3 - 1}) + 1 = ${minR}.`,
      });
    }
    if (mode === 3) {
      const pre: [string, string, string[]][] = [
        ['Numbering all resource types globally and requiring acquisition in strictly ascending order', 'Circular Wait', ['Mutual Exclusion', 'Hold and Wait', 'No Preemption']],
        ['Requiring a process to request all needed resources atomically before starting', 'Hold and Wait', ['Circular Wait', 'Mutual Exclusion', 'No Preemption']],
        ['Forcibly reclaiming resources if a requested next resource is unavailable', 'No Preemption', ['Circular Wait', 'Hold and Wait', 'Mutual Exclusion']],
      ];
      const [strat, ans, dist] = pre[k % pre.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Deadlock prevention strategy: "${strat}" breaks which Coffman condition? (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `This strategy directly prevents the "${ans}" condition.`,
      });
    }
    // Banker's Need = Max - Allocation check
    const maxNeed = 6 + (k % 5);
    const alloc = 2 + (k % 3);
    const need = maxNeed - alloc;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `In Banker’s Algorithm, process P0 has Max = [7, ${maxNeed}, 4] and Allocation = [3, ${alloc}, 2]. What is P0’s remaining Need for the second resource?`,
      answer: need,
      explanation: `Need[i][j] = Max[i][j] - Allocation[i][j] = ${maxNeed} - ${alloc} = ${need}.`,
    });
  }
);

// Topic 5: Memory Management, Paging, TLB & Segmentation
const osMemoryPagingTopic = buildSubTopic(
  {
    id: 'gate-os-memory-paging',
    slug: 'gate-os-memory-paging',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Memory Management, Paging, TLB & Segmentation',
    description:
      'Virtual/physical address bit splitting, page table size, multi-level paging, TLB Effective Memory Access Time (EMAT) & internal fragmentation.',
    syllabusTags: ['Paging', 'Page Table Size', 'Multi-Level Paging', 'TLB EMAT', 'Segmentation'],
    videos: OS_VIDEOS,
  },
  pick(['gq-os-025']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const vaBits = 28 + (k % 9); // 28..36
      const pagePow = 10 + (k % 4); // 1KB..8KB
      const vpnBits = vaBits - pagePow;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A system has a ${vaBits}-bit virtual address space and 2^${pagePow}-byte (${1 << (pagePow - 10)} KB) pages. How many bits form the Virtual Page Number (VPN)?`,
        answer: vpnBits,
        explanation: `Page offset = ${pagePow} bits. VPN = ${vaBits} - ${pagePow} = ${vpnBits} bits.`,
      });
    }
    if (mode === 1) {
      // TLB EMAT: h*(tlb + mem) + (1-h)*(tlb + 2*mem) = tlb + (2 - h)*mem
      const tlb = 5 + (k % 4) * 5; // 5,10,15,20 ns
      const mem = 60 + (k % 5) * 20; // 60..140 ns
      const hitPct = 70 + (k % 6) * 5; // 70..95%
      const h = hitPct / 100;
      const emat = Number((h * (tlb + mem) + (1 - h) * (tlb + 2 * mem)).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `TLB access time is ${tlb} ns and main memory access time is ${mem} ns. With a ${hitPct}% TLB hit ratio in single-level paging, compute Effective Memory Access Time (EMAT) in ns.`,
        answer: emat,
        tolerance: 0.05,
        explanation: `EMAT = ${h}×(${tlb}+${mem}) + ${(1 - h).toFixed(2)}×(${tlb}+2×${mem}) = ${emat} ns.`,
      });
    }
    if (mode === 2) {
      // Single-level page table size in KB
      const vaPow = 24 + (k % 5); // 24..28 -> avoid giant tables
      const pagePow = 12; // 4 KB
      const pteBytes = 4;
      const entries = 1 << (vaPow - pagePow);
      const sizeKB = (entries * pteBytes) / 1024;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A ${vaPow}-bit virtual address space uses 4 KB (2^12 B) pages and ${pteBytes}-byte Page Table Entries. What is the size of a process’s single-level page table in KB?`,
        answer: sizeKB,
        explanation: `Entries = 2^(${vaPow}-12) = ${entries}. Size = ${entries} × ${pteBytes} B / 1024 = ${sizeKB} KB.`,
      });
    }
    if (mode === 3) {
      // Number of page frames in physical memory
      const paPow = 28 + (k % 5); // 28..32 (256MB..4GB)
      const pagePow = 12 + (k % 2); // 4KB or 8KB
      const framesPow = paPow - pagePow;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A physical memory of 2^${paPow} bytes is divided into frames of size 2^${pagePow} bytes. How many bits are required for the Physical Frame Number (PFN)?`,
        answer: framesPow,
        explanation: `Frames = 2^(${paPow} - ${pagePow}) = 2^${framesPow}, needing ${framesPow} PFN bits.`,
      });
    }
    const pageKB = 4;
    const procKB = 13 + (k % 15);
    const pagesNeeded = Math.ceil(procKB / pageKB);
    const internalFrag = pagesNeeded * pageKB - procKB;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `With ${pageKB} KB pages, a process needs ${procKB} KB of contiguous logical memory. How many KB are wasted due to internal fragmentation in the last page?`,
      answer: internalFrag,
      explanation: `⌈${procKB}/${pageKB}⌉ = ${pagesNeeded} pages = ${pagesNeeded * pageKB} KB allocated; internal fragmentation = ${internalFrag} KB.`,
    });
  }
);

// Topic 6: Virtual Memory, Page Replacement & Disk Scheduling
const osVirtualDiskTopic = buildSubTopic(
  {
    id: 'gate-os-virtual-disk',
    slug: 'gate-os-virtual-disk',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 6,
    title: 'Virtual Memory, Page Replacement & Disk Scheduling',
    description:
      'FIFO, LRU & Optimal page-fault simulation, Belady’s anomaly, thrashing, working-set & disk scheduling (FCFS, SSTF, SCAN, C-SCAN).',
    syllabusTags: ['FIFO / LRU / Optimal', 'Belady Anomaly', 'Thrashing', 'Disk SSTF & SCAN'],
    videos: OS_VIDEOS,
  },
  pick(['gq-os-003', 'gq-os-004', 'gq-os-006', 'gq-os-011', 'gq-os-012', 'gq-os-016', 'gq-os-021', 'gq-os-022', 'gq-os-023']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // FIFO page faults simulation
      const frames = 3 + (k % 2);
      const baseRef = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
      const shift = k % 5;
      const ref = baseRef.map((x) => ((x + shift) % 7) + 1);
      const mem: number[] = [];
      let faults = 0;
      for (const p of ref) {
        if (!mem.includes(p)) {
          faults++;
          if (mem.length === frames) mem.shift();
          mem.push(p);
        }
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `With ${frames} initially empty frames, how many page faults occur under FIFO for reference string [${ref.join(', ')}]?`,
        answer: faults,
        explanation: `Simulating FIFO queue replacement of size ${frames} on [${ref.join(', ')}] yields ${faults} page faults.`,
      });
    }
    if (mode === 1) {
      // LRU page faults simulation
      const frames = 3 + (k % 2);
      const baseRef = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3];
      const shift = k % 5;
      const ref = baseRef.map((x) => (x + shift) % 8);
      const recent: number[] = [];
      let faults = 0;
      for (const p of ref) {
        const idx = recent.indexOf(p);
        if (idx !== -1) {
          recent.splice(idx, 1);
          recent.push(p);
        } else {
          faults++;
          if (recent.length === frames) recent.shift();
          recent.push(p);
        }
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `With ${frames} initially empty frames, how many page faults occur under LRU for reference string [${ref.join(', ')}]?`,
        answer: faults,
        explanation: `Simulating LRU eviction on [${ref.join(', ')}] yields ${faults} page faults.`,
      });
    }
    if (mode === 2) {
      // SSTF disk seek distance
      const head = 50 + (k % 5) * 5;
      const reqs = [20 + (k % 5) * 3, 45 + (k % 4) * 2, 75 + (k % 5) * 4, 110 + (k % 6) * 5, 160 + (k % 4) * 5];
      const rem = [...reqs];
      let cur = head;
      let dist = 0;
      while (rem.length > 0) {
        let bestIdx = 0;
        for (let j = 1; j < rem.length; j++) {
          if (Math.abs(rem[j] - cur) < Math.abs(rem[bestIdx] - cur)) bestIdx = j;
        }
        dist += Math.abs(rem[bestIdx] - cur);
        cur = rem[bestIdx];
        rem.splice(bestIdx, 1);
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Using SSTF disk scheduling starting at cylinder ${head}, serve requests [${reqs.join(', ')}]. What is the total head movement (in cylinders)?`,
        answer: dist,
        explanation: `Greedy nearest-cylinder moves sum to ${dist} cylinders.`,
      });
    }
    if (mode === 3) {
      // SCAN upward from head to 199 then down to min request
      const head = 40 + (k % 6) * 10;
      const minR = 10 + (k % 5) * 4;
      const maxR = 150 + (k % 4) * 10;
      const dist = (199 - head) + (199 - minR);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A disk has 200 tracks (0..199). Starting at head = ${head} and moving UPWARD toward 199, SCAN serves requests [${minR}, ${head + 15}, ${maxR}] (touching 199 before reversing). Find total head movement.`,
        answer: dist,
        explanation: `Moves ${head} -> 199 -> ${minR} = (199 - ${head}) + (199 - ${minR}) = ${dist} tracks.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Which page-replacement algorithms satisfy the Stack Property (hence NEVER suffer from Belady’s anomaly)? (Select all that apply, Check #${k + 1})`,
      options: ['LRU (Least Recently Used)', 'Optimal (Belady MIN)', 'FIFO', 'Random Replacement'],
      correctIndices: [0, 1],
      explanation: `LRU and Optimal are stack algorithms (more frames never increase faults); FIFO can exhibit Belady’s anomaly.`,
    });
  }
);

// Topic 7: File Systems (Inode Sizing & Allocation), IPC & Protection
const osFileSystemsIpcTopic = buildSubTopic(
  {
    id: 'gate-os-filesystems-ipc',
    slug: 'gate-os-filesystems-ipc',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 7,
    title: 'File Systems (Inode Allocation), IPC & Protection',
    description:
      'UNIX i-node direct/single/double/triple-indirect max file size, Contiguous/Linked/Indexed/FAT file allocation, free-space bitmaps, IPC (pipes, shared memory) & protection.',
    syllabusTags: ['File Systems', 'Inode File Size', 'Indexed & FAT Allocation', 'IPC & Pipes', 'Protection & Security'],
    videos: OS_VIDEOS,
  },
  [],
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Max file size with d direct + 1 single + 1 double indirect blocks in KiB
      const direct = 8 + (k % 5); // 8..12
      const blockKB = [1, 2, 4][k % 3];
      const ptrSize = 4; // 4 B pointer
      const ptrsPerBlock = (blockKB * 1024) / ptrSize;
      const maxKB = (direct + ptrsPerBlock + ptrsPerBlock * ptrsPerBlock) * blockKB;
      const maxMB = Number((maxKB / 1024).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A UNIX inode has ${direct} direct pointers, 1 single-indirect pointer, and 1 double-indirect pointer. Disk block size = ${blockKB} KiB and block pointer size = ${ptrSize} bytes. What is the MAXIMUM file size in MiB (1 MiB = 1024 KiB, rounded to 2 decimals)?`,
        answer: maxMB,
        tolerance: 0.5,
        explanation: `Pointers/block = ${blockKB * 1024}/${ptrSize} = ${ptrsPerBlock}. Total data blocks = ${direct} + ${ptrsPerBlock} + ${ptrsPerBlock}² = ${maxKB / blockKB}. Size = ${maxMB} MiB.`,
      });
    }
    if (mode === 1) {
      // Free-space bitmap size in KiB for disk size GB with block size KB
      const diskGB = [16, 32, 64, 128][k % 4];
      const blockKB = [2, 4, 8][k % 3];
      const numBlocks = (diskGB * 1024 * 1024) / blockKB;
      const bitmapKB = numBlocks / 8 / 1024;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A ${diskGB} GiB disk uses ${blockKB} KiB disk blocks and a free-space bitmap (1 bit per block). How many KiB does the bitmap occupy?`,
        answer: bitmapKB,
        explanation: `Blocks = (${diskGB}×2^30) / (${blockKB}×2^10) = ${numBlocks}. Bitmap bytes = ${numBlocks}/8 => KiB = ${bitmapKB}.`,
      });
    }
    if (mode === 2) {
      // FAT allocation vs Linked vs Contiguous vs Indexed MCQ
      const allocs: [string, string, string[]][] = [
        ['Contiguous Allocation', 'Fastest sequential access & O(1) direct seek, but suffers from external fragmentation & difficult file growth', ['Zero external fragmentation', 'Requires pointer in every data block', 'Cannot locate block k directly']],
        ['Linked Allocation', 'Zero external fragmentation, but poor random access O(N) & loses rest of file if a block pointer corrupts', ['Supports O(1) random block access', 'Needs contiguous free extent upfront', 'Eliminates pointer storage overhead']],
        ['Indexed Allocation (Inode)', 'Supports direct random access without external fragmentation by storing block pointers in index block(s)', ['Requires files to remain fixed size forever', 'Forces linear disk scan on block read', 'Stores data inside the directory entry']],
      ];
      const [name, ans, dist] = allocs[k % allocs.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Which tradeoff accurately describes ${name} in OS File Systems? (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `${name}: ${ans}.`,
      });
    }
    if (mode === 3) {
      // IPC mechanisms MSQ
      return makeMsq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Compare Inter-Process Communication (IPC) & OS Protection mechanisms: (Select all true statements, Set #${k + 1})`,
        options: [
          'Shared Memory IPC achieves zero kernel data-copying per read/write after initial segment setup',
          'POSIX unnamed pipes provide unidirectional byte-stream communication between related processes',
          'Message-passing IPC avoids explicit user-level buffer synchronization via kernel send/recv calls',
          'Two processes sharing a file descriptor never require synchronization for concurrent writes',
        ],
        correctIndices: [0, 1, 2],
        explanation: `Shared memory avoids per-message syscalls once mapped; pipes are unidirectional byte streams; concurrent shared-resource writes still require synchronization.`,
      });
    }
    // Linked allocation net usable data bytes per block
    const blockBytes = [512, 1024, 2048, 4096][k % 4];
    const ptrBytes = 4;
    const fileSizeKB = 12 + (k % 8) * 4;
    const blocksNeeded = Math.ceil((fileSizeKB * 1024) / (blockBytes - ptrBytes));
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Under Linked Disk Allocation, each ${blockBytes}-byte disk block reserves ${ptrBytes} bytes for the next-block pointer. How many disk blocks are needed to store a ${fileSizeKB} KiB file?`,
      answer: blocksNeeded,
      explanation: `Usable data per block = ${blockBytes} - ${ptrBytes} = ${blockBytes - ptrBytes} B. ⌈${fileSizeKB * 1024} / ${blockBytes - ptrBytes}⌉ = ${blocksNeeded} blocks.`,
    });
  }
);

export const OS_SUBTOPICS: GateSubTopic[] = [
  osProcessThreadsTopic,
  osCpuSchedulingTopic,
  osSyncTopic,
  osDeadlocksTopic,
  osMemoryPagingTopic,
  osVirtualDiskTopic,
  osFileSystemsIpcTopic,
];
