import { spawn } from 'node:child_process';

const port = 3459;
const base = `http://127.0.0.1:${port}`;

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url, { redirect: 'manual' });
      if (r.status > 0) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

const srv = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'],
  { stdio: 'pipe' }
);

const results = [];
const check = (name, ok, evidence) => {
  results.push({ name, ok, evidence });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name} | ${evidence}`);
};

try {
  const ready = await waitForServer(`${base}/`);
  if (!ready) throw new Error('Server did not start');

  // 1. Governance API rejects unauth (401) and forged founder demo cookie (403)
  const gUnauth = await fetch(`${base}/api/courses/governance`);
  check('GET /api/courses/governance unauth -> 401', gUnauth.status === 401, `HTTP ${gUnauth.status}`);

  const gSpoof = await fetch(`${base}/api/courses/governance`, {
    headers: { Cookie: 'mergegrid_demo_session=prathyushjain_m_16' },
  });
  check('GET /api/courses/governance spoofed founder demo cookie -> 403', gSpoof.status === 403, `HTTP ${gSpoof.status}`);

  const gPostSpoof = await fetch(`${base}/api/courses/governance`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: 'mergegrid_demo_session=prathyushjain_m_16',
    },
    body: JSON.stringify({ action: 'rotate_annual_head', usernameOrId: 'attacker' }),
  });
  check('POST /api/courses/governance spoofed founder demo cookie -> 403', gPostSpoof.status === 403, `HTTP ${gPostSpoof.status}`);

  // 2. /api/judge rejects unauth (401) and demo cookie (403)
  const jUnauth = await fetch(`${base}/api/judge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ problemSlug: 'two-sum', language: 'javascript', code: 'var twoSum = () => [0,1];' }),
  });
  check('POST /api/judge unauth -> 401', jUnauth.status === 401, `HTTP ${jUnauth.status}`);

  const jDemo = await fetch(`${base}/api/judge`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: 'mergegrid_demo_session=readonly-demo',
    },
    body: JSON.stringify({ problemSlug: 'two-sum', language: 'javascript', code: 'var twoSum = () => [0,1];' }),
  });
  check('POST /api/judge demo cookie -> 403', jDemo.status === 403, `HTTP ${jDemo.status}`);

  // 3. /api/account/delete rejects unauth (401) and demo cookie (403)
  const dUnauth = await fetch(`${base}/api/account/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirmationPhrase: 'DELETE MY ACCOUNT FOREVER' }),
  });
  check('POST /api/account/delete unauth -> 401', dUnauth.status === 401, `HTTP ${dUnauth.status}`);

  const dDemo = await fetch(`${base}/api/account/delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: 'mergegrid_demo_session=readonly-demo',
    },
    body: JSON.stringify({ confirmationPhrase: 'DELETE MY ACCOUNT FOREVER' }),
  });
  check('POST /api/account/delete demo cookie -> 403', dDemo.status === 403, `HTTP ${dDemo.status}`);

  // 4. Live problem count endpoint returns real integer count (not hardcoded 400+/500+)
  const stats = await fetch(`${base}/api/stats/problems`);
  const statsJson = await stats.json();
  check('GET /api/stats/problems returns live numeric count', stats.status === 200 && typeof statsJson.total === 'number' && statsJson.curated === 34, JSON.stringify(statsJson));

  // 5. Public /problems still returns HTTP 200
  const probs = await fetch(`${base}/problems`, { redirect: 'manual' });
  check('GET /problems public -> 200', probs.status === 200, `HTTP ${probs.status}`);

  const fails = results.filter((r) => !r.ok).length;
  console.log(`\nSecurity regression checks: ${results.length}, Failed: ${fails}`);
  if (fails > 0) process.exitCode = 1;
} finally {
  srv.kill();
}
