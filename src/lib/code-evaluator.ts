/**
 * Deprecated client-side evaluator stub.
 *
 * Security policy: Client-side evaluation (`new Function`) must never be used
 * as a source of truth for pass/fail verdicts, DB writes, or solved status.
 * Always route code execution and grading through `POST /api/judge`, which
 * executes inside `src/lib/server-judge.ts`'s `node:vm` sandbox.
 */

export interface CodeErrorDetails {
  type:
    | 'SyntaxError'
    | 'IndentationError'
    | 'TypeError'
    | 'ReferenceError'
    | 'RuntimeError'
    | 'WrongAnswer';
  line?: number;
  column?: number;
  offendingLine?: string;
  pointer?: string;
  message: string;
  explanation: string;
  suggestion: string;
  testCase?: {
    input: string;
    expected: string;
    actual: string;
  };
}

export interface EvaluationResult {
  status: 'success' | 'error';
  verdict: 'Accepted' | 'Wrong Answer' | 'Compilation Error' | 'Runtime Error';
  runtime?: string;
  memory?: string;
  casesPassed?: string;
  message?: string;
  errorDetails?: CodeErrorDetails;
}

export function evaluateCode(): EvaluationResult {
  return {
    status: 'error',
    verdict: 'Runtime Error',
    message: 'Client-side evaluation is disabled. Submit via /api/judge.',
    errorDetails: {
      type: 'RuntimeError',
      message: 'Client-side evaluation disabled',
      explanation:
        'All code execution and grading verdicts must run on the server judge (POST /api/judge).',
      suggestion: 'Use the server-backed Run or Submit button.',
    },
  };
}
