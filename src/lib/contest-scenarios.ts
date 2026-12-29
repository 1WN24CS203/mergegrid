import type { Problem } from './problems-data';
import { SCENARIO_TEMPLATES_PART_1 } from './contest-scenarios-part1';
import { SCENARIO_TEMPLATES_PART_2 } from './contest-scenarios-part2';

export interface ScenarioTemplate {
  title: string;
  domain: string;
  role: string;
  backgroundParagraphs: string[];
  businessRules: string[];
  inputContract: string[];
  scaleNote: string;
  exampleWalkthroughs?: string[];
}

export interface ScenarioProblem extends Problem {
  isScenarioEncapsulated: true;
  scenarioDomain: string;
  scenarioRole: string;
  scenarioBackground: string[];
  scenarioRules: string[];
  scenarioInputContract: string[];
  scenarioScaleNote: string;
  scenarioBrief: string;
  scenarioObjective: string;
}

const SCENARIO_TEMPLATES: Record<string, ScenarioTemplate> = {
  ...SCENARIO_TEMPLATES_PART_1,
  ...SCENARIO_TEMPLATES_PART_2,
};

const FALLBACK_DOMAINS = [
  {
    domain: 'Cloud Infrastructure & Reliability',
    role: 'Senior Site Reliability Engineer · Control Plane',
    system: 'multi-region service orchestration cluster',
    sla: 'strict p99 execution latency under peak automated traffic spikes',
  },
  {
    domain: 'FinTech Clearing & Settlement',
    role: 'Backend Engineer · Core Ledger Team',
    system: 'high-throughput double-entry settlement pipeline',
    sla: 'zero reconciliation drift before the daily batch cut-off window',
  },
  {
    domain: 'Streaming Telemetry & Observability',
    role: 'Distributed Systems Engineer · Ingestion Core',
    system: 'real-time diagnostic telemetry ingestion engine',
    sla: 'bounded memory footprint across continuous 24/7 event streams',
  },
  {
    domain: 'Logistics & Dispatch Optimization',
    role: 'Software Engineer · Routing Platform',
    system: 'automated regional dispatch and scheduling service',
    sla: 'deterministic optimal decisions across tens of thousands of daily requests',
  },
  {
    domain: 'Platform Security Operations',
    role: 'Security Data Engineer · Threat Triage',
    system: 'automated incident verification and audit scanner',
    sla: 'exact rule enforcement with zero false negatives under burst load',
  },
];

function sanitizeFallbackText(raw: string): string {
  return raw
    .replace(/leetcode/gi, 'production assessment')
    .replace(/kadane algorithm/gi, 'single-pass optimal scan')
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
 * Wraps ANY problem into a long, interview-grade engineering scenario so
 * contests never expose direct LeetCode titles, IDs, links, or textbook prompts.
 */
export function encapsulateContestProblem(
  problem: Problem,
  slotSeed: number = 0
): ScenarioProblem {
  if (
    'isScenarioEncapsulated' in problem &&
    (problem as ScenarioProblem).isScenarioEncapsulated &&
    Array.isArray((problem as ScenarioProblem).scenarioBackground) &&
    (problem as ScenarioProblem).scenarioBackground.length > 0
  ) {
    return problem as ScenarioProblem;
  }

  const template = SCENARIO_TEMPLATES[problem.slug];

  if (template) {
    const wrappedExamples = problem.examples.map((ex, idx) => ({
      ...ex,
      explanation:
        template.exampleWalkthroughs?.[idx] ??
        (ex.explanation ? sanitizeFallbackText(ex.explanation) : undefined),
    }));

    const brief = template.backgroundParagraphs.join('\n\n');
    const objective = template.businessRules.join(' ');

    return {
      ...problem,
      title: template.title,
      category: template.domain,
      platformId: 'Scenario Challenge',
      platformUrl: '',
      description: `${brief}\n\n${objective}`,
      examples: wrappedExamples,
      isScenarioEncapsulated: true,
      scenarioDomain: template.domain,
      scenarioRole: template.role,
      scenarioBackground: template.backgroundParagraphs,
      scenarioRules: template.businessRules,
      scenarioInputContract: template.inputContract,
      scenarioScaleNote: template.scaleNote,
      scenarioBrief: brief,
      scenarioObjective: objective,
    };
  }

  // Interview-grade fallback encapsulation for any future or custom problem
  const pick =
    FALLBACK_DOMAINS[(stableHash(problem.slug || problem.id) + slotSeed) % FALLBACK_DOMAINS.length];
  const cleanObjective = sanitizeFallbackText(problem.description);

  const backgroundParagraphs = [
    `Your engineering team owns the ${pick.system}, processing automated production workloads that directly impact downstream customer reliability. During a recent architecture review, operations escalated a recurring bottleneck requiring deterministic, automated evaluation before the next release cycle.`,
    `Manual scripts and naive brute-force implementations can no longer satisfy ${pick.sla}. As the ${pick.role} on call for this milestone, you must design and implement a clean, production-ready function that solves the core operational specification accurately across both standard traffic and adversarial boundary inputs.`,
    `Specification Summary: ${cleanObjective}`,
  ];

  const businessRules = [
    'Handle all standard, boundary, empty/minimal, and duplicate-value cases deterministically without relying on shared mutable global state.',
    'Match the exact parameter signature and return value structure expected by the evaluation harness.',
    'Optimize algorithmic complexity so worst-case production inputs complete well inside strict runtime limits.',
  ];

  const inputContract = [
    'Use the exact parameter names and types provided in the starter template signature.',
    'Return the exact computed output value without printing extra debug logs to stdout.',
  ];

  const scaleNote = `Production SLA: Solution must satisfy ${pick.sla} across all visible and hidden verification cases.`;
  const brief = backgroundParagraphs.join('\n\n');

  return {
    ...problem,
    title: `${pick.domain} Case Study #${slotSeed + 1}`,
    category: pick.domain,
    platformId: 'Scenario Challenge',
    platformUrl: '',
    description: `${brief}\n\n${businessRules.join(' ')}`,
    examples: problem.examples.map((ex) => ({
      ...ex,
      explanation: ex.explanation ? sanitizeFallbackText(ex.explanation) : undefined,
    })),
    isScenarioEncapsulated: true,
    scenarioDomain: pick.domain,
    scenarioRole: pick.role,
    scenarioBackground: backgroundParagraphs,
    scenarioRules: businessRules,
    scenarioInputContract: inputContract,
    scenarioScaleNote: scaleNote,
    scenarioBrief: brief,
    scenarioObjective: cleanObjective,
  };
}

export function getScenarioTitleForSlug(slug: string, fallbackIdx: number = 0): string {
  const tpl = SCENARIO_TEMPLATES[slug];
  if (tpl) return tpl.title;
  const pick =
    FALLBACK_DOMAINS[(stableHash(slug) + fallbackIdx) % FALLBACK_DOMAINS.length];
  return `${pick.domain} Case Study #${fallbackIdx + 1}`;
}

export function hasScenarioTemplate(slug: string): boolean {
  return Boolean(SCENARIO_TEMPLATES[slug]);
}
