import { NextRequest, NextResponse } from 'next/server';

const GH_TOKEN_COOKIE = 'mg_gh_provider_token';
const GH_API_BASE = 'https://api.github.com';

const OWNER_REPO_RE = /^[A-Za-z0-9_.-]{1,100}$/;
const BRANCH_RE = /^[A-Za-z0-9._/-]{1,120}$/;

function resolveToken(request: NextRequest, bodyToken?: string): string | null {
  const headerToken = request.headers.get('x-github-token')?.trim();
  if (headerToken) return headerToken;
  if (bodyToken?.trim()) return bodyToken.trim();
  const cookieToken = request.cookies.get(GH_TOKEN_COOKIE)?.value?.trim();
  return cookieToken || null;
}

function assertValidRepoSlug(owner: string, repo: string): boolean {
  if (!owner || !repo || owner === '.' || owner === '..' || repo === '.' || repo === '..') {
    return false;
  }
  return OWNER_REPO_RE.test(owner) && OWNER_REPO_RE.test(repo);
}

function assertValidBranch(branch: string): boolean {
  return BRANCH_RE.test(branch) && !branch.includes('..') && !branch.startsWith('/') && !branch.endsWith('/');
}

async function ghFetch<T = any>(
  path: string,
  token: string | null,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T; headers: Headers; errorMessage?: string }> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'MergeGrid-OSS-Workspace',
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${GH_API_BASE}${path}`, {
    ...init,
    headers: { ...headers, ...(init.headers as Record<string, string> | undefined) },
    cache: 'no-store',
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  const errorMessage = !res.ok
    ? data?.errors?.[0]?.message || data?.message || `GitHub API error (${res.status})`
    : undefined;

  return { ok: res.ok, status: res.status, data, headers: res.headers, errorMessage };
}

async function getAuthenticatedUser(token: string) {
  const userRes = await ghFetch<{
    login: string;
    name?: string;
    avatar_url?: string;
    html_url?: string;
  }>('/user', token);

  if (!userRes.ok) {
    return { ok: false as const, status: userRes.status, error: userRes.errorMessage || 'Invalid GitHub token' };
  }

  const scopesRaw = userRes.headers.get('x-oauth-scopes') || '';
  const scopes = scopesRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return { ok: true as const, user: userRes.data, scopes };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action') || 'status';
  const token = resolveToken(request);

  if (action === 'status') {
    if (!token) {
      return NextResponse.json({ connected: false, user: null, scopes: [] });
    }
    const auth = await getAuthenticatedUser(token);
    if (!auth.ok) {
      return NextResponse.json({
        connected: false,
        user: null,
        scopes: [],
        error: auth.error,
      });
    }
    return NextResponse.json({
      connected: true,
      user: {
        login: auth.user.login,
        name: auth.user.name || auth.user.login,
        avatarUrl: auth.user.avatar_url || '',
        htmlUrl: auth.user.html_url || `https://github.com/${auth.user.login}`,
      },
      scopes: auth.scopes,
    });
  }

  const owner = (searchParams.get('owner') || '').trim();
  const repo = (searchParams.get('repo') || '').trim();
  if (!assertValidRepoSlug(owner, repo)) {
    return NextResponse.json({ error: 'Invalid GitHub owner or repository name.' }, { status: 400 });
  }

  if (action === 'repo') {
    const repoRes = await ghFetch<any>(`/repos/${owner}/${repo}`, token);
    if (!repoRes.ok) {
      return NextResponse.json(
        { error: repoRes.errorMessage || 'Repository not found on GitHub.' },
        { status: repoRes.status }
      );
    }

    const pullsRes = await ghFetch<any[]>(
      `/repos/${owner}/${repo}/pulls?state=open&per_page=10`,
      token
    );
    const issuesRes = await ghFetch<any[]>(
      `/repos/${owner}/${repo}/issues?state=open&per_page=15`,
      token
    );

    let forkRepo: any = null;
    let ghUserLogin: string | null = null;

    if (token) {
      const auth = await getAuthenticatedUser(token);
      if (auth.ok) {
        ghUserLogin = auth.user.login;
        if (ghUserLogin.toLowerCase() === owner.toLowerCase()) {
          forkRepo = repoRes.data;
        } else {
          const checkFork = await ghFetch<any>(`/repos/${ghUserLogin}/${repo}`, token);
          if (checkFork.ok && checkFork.data) {
            forkRepo = checkFork.data;
          }
        }
      }
    }

    return NextResponse.json({
      repository: {
        owner: repoRes.data.owner?.login || owner,
        name: repoRes.data.name || repo,
        fullName: repoRes.data.full_name,
        description: repoRes.data.description || '',
        stars: repoRes.data.stargazers_count ?? 0,
        forks: repoRes.data.forks_count ?? 0,
        openIssues: repoRes.data.open_issues_count ?? 0,
        language: repoRes.data.language || 'TypeScript',
        topics: Array.isArray(repoRes.data.topics) ? repoRes.data.topics : [],
        defaultBranch: repoRes.data.default_branch || 'main',
        htmlUrl: repoRes.data.html_url,
        cloneUrl: repoRes.data.clone_url,
        sshUrl: repoRes.data.ssh_url,
        permissions: repoRes.data.permissions || null,
      },
      ghUserLogin,
      fork: forkRepo
        ? {
            owner: forkRepo.owner?.login || ghUserLogin,
            name: forkRepo.name,
            fullName: forkRepo.full_name,
            defaultBranch: forkRepo.default_branch || 'main',
            htmlUrl: forkRepo.html_url,
            cloneUrl: forkRepo.clone_url,
            sshUrl: forkRepo.ssh_url,
          }
        : null,
      openPulls: Array.isArray(pullsRes.data)
        ? pullsRes.data.map((pr: any) => ({
            number: pr.number,
            title: pr.title,
            state: pr.state,
            htmlUrl: pr.html_url,
            author: pr.user?.login || 'contributor',
            headLabel: pr.head?.label || pr.head?.ref,
            baseRef: pr.base?.ref,
            createdAt: pr.created_at,
          }))
        : [],
      openIssuesList: Array.isArray(issuesRes.data)
        ? issuesRes.data
            .filter((item: any) => !item.pull_request)
            .map((iss: any) => ({
              number: iss.number,
              title: iss.title,
              state: iss.state,
              htmlUrl: iss.html_url,
              author: iss.user?.login || 'contributor',
              labels: Array.isArray(iss.labels)
                ? iss.labels.map((l: any) => ({
                    name: typeof l === 'string' ? l : l.name,
                    color: typeof l === 'string' ? '6e7681' : l.color || '6e7681',
                  }))
                : [],
              createdAt: iss.created_at,
            }))
        : [],
    });
  }

  if (action === 'tree') {
    const branch = (searchParams.get('branch') || 'main').trim();
    if (!assertValidBranch(branch)) {
      return NextResponse.json({ error: 'Invalid branch name.' }, { status: 400 });
    }
    const treeRes = await ghFetch<any>(
      `/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
      token
    );
    if (!treeRes.ok) {
      return NextResponse.json(
        { error: treeRes.errorMessage || 'Failed to read repository tree.' },
        { status: treeRes.status }
      );
    }

    const entries = Array.isArray(treeRes.data?.tree)
      ? treeRes.data.tree
          .filter((item: any) => item.type === 'blob')
          .slice(0, 600)
          .map((item: any) => ({
            path: String(item.path),
            sha: String(item.sha),
            size: Number(item.size || 0),
          }))
      : [];

    return NextResponse.json({
      branch,
      truncated: Boolean(treeRes.data?.truncated) || (treeRes.data?.tree?.length || 0) > 600,
      files: entries,
    });
  }

  if (action === 'file') {
    const filePath = (searchParams.get('path') || '').trim().replace(/^\/+/, '');
    const ref = (searchParams.get('ref') || 'main').trim();
    if (!filePath || filePath.includes('..') || !assertValidBranch(ref)) {
      return NextResponse.json({ error: 'Invalid file path or ref.' }, { status: 400 });
    }

    const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
    const fileRes = await ghFetch<any>(
      `/repos/${owner}/${repo}/contents/${encodedPath}?ref=${encodeURIComponent(ref)}`,
      token
    );
    if (!fileRes.ok) {
      return NextResponse.json(
        { error: fileRes.errorMessage || 'Unable to read file.' },
        { status: fileRes.status }
      );
    }

    if (Array.isArray(fileRes.data) || fileRes.data?.type !== 'file') {
      return NextResponse.json({ error: 'Target path is a directory, not a file.' }, { status: 400 });
    }

    const rawBase64 = String(fileRes.data.content || '').replace(/\n/g, '');
    const content = Buffer.from(rawBase64, 'base64').toString('utf8');

    return NextResponse.json({
      path: fileRes.data.path,
      sha: fileRes.data.sha,
      size: fileRes.data.size,
      content,
    });
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
}

export async function POST(request: NextRequest) {
  let body: any = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const action = String(body.action || '');

  if (action === 'clear_token') {
    const res = NextResponse.json({ connected: false });
    res.cookies.set(GH_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
    return res;
  }

  if (action === 'save_token') {
    const pat = String(body.token || '').trim();
    if (!pat) {
      return NextResponse.json({ error: 'Please provide a GitHub Personal Access Token.' }, { status: 400 });
    }
    const auth = await getAuthenticatedUser(pat);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }
    const res = NextResponse.json({
      connected: true,
      user: {
        login: auth.user.login,
        name: auth.user.name || auth.user.login,
        avatarUrl: auth.user.avatar_url || '',
        htmlUrl: auth.user.html_url || `https://github.com/${auth.user.login}`,
      },
      scopes: auth.scopes,
    });
    res.cookies.set(GH_TOKEN_COOKIE, pat, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  }

  const token = resolveToken(request, body.token);
  if (!token) {
    return NextResponse.json(
      { error: 'GitHub authentication required. Connect via GitHub OAuth or enter a GitHub token above.' },
      { status: 401 }
    );
  }

  const auth = await getAuthenticatedUser(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  const ghUser = auth.user.login;

  const owner = String(body.owner || '').trim();
  const repo = String(body.repo || '').trim();
  if (!assertValidRepoSlug(owner, repo)) {
    return NextResponse.json({ error: 'Invalid GitHub owner or repository.' }, { status: 400 });
  }

  if (action === 'fork') {
    if (ghUser.toLowerCase() === owner.toLowerCase()) {
      const ownRes = await ghFetch<any>(`/repos/${owner}/${repo}`, token);
      if (!ownRes.ok) {
        return NextResponse.json({ error: ownRes.errorMessage }, { status: ownRes.status });
      }
      return NextResponse.json({
        fork: {
          owner: ownRes.data.owner.login,
          name: ownRes.data.name,
          fullName: ownRes.data.full_name,
          defaultBranch: ownRes.data.default_branch || 'main',
          htmlUrl: ownRes.data.html_url,
          cloneUrl: ownRes.data.clone_url,
          sshUrl: ownRes.data.ssh_url,
        },
        alreadyExisted: true,
      });
    }

    const forkRes = await ghFetch<any>(`/repos/${owner}/${repo}/forks`, token, {
      method: 'POST',
      body: JSON.stringify({ default_branch_only: false }),
    });

    if (!forkRes.ok) {
      return NextResponse.json(
        { error: forkRes.errorMessage || 'GitHub rejected the fork request (ensure repo/public_repo scope is granted).' },
        { status: forkRes.status }
      );
    }

    // Wait briefly so GitHub finishes initializing git refs on newly created forks
    let forkData = forkRes.data;
    for (let attempt = 0; attempt < 4; attempt++) {
      const refCheck = await ghFetch<any>(
        `/repos/${ghUser}/${forkData.name || repo}/git/ref/heads/${encodeURIComponent(forkData.default_branch || 'main')}`,
        token
      );
      if (refCheck.ok) break;
      await new Promise((r) => setTimeout(r, 900));
    }

    return NextResponse.json({
      fork: {
        owner: forkData.owner?.login || ghUser,
        name: forkData.name || repo,
        fullName: forkData.full_name || `${ghUser}/${repo}`,
        defaultBranch: forkData.default_branch || 'main',
        htmlUrl: forkData.html_url,
        cloneUrl: forkData.clone_url,
        sshUrl: forkData.ssh_url,
      },
    });
  }

  if (action === 'sync_fork') {
    const forkOwner = String(body.forkOwner || ghUser).trim();
    const branch = String(body.branch || 'main').trim();
    if (!OWNER_REPO_RE.test(forkOwner) || !assertValidBranch(branch)) {
      return NextResponse.json({ error: 'Invalid fork owner or branch.' }, { status: 400 });
    }
    const syncRes = await ghFetch<any>(`/repos/${forkOwner}/${repo}/merge-upstream`, token, {
      method: 'POST',
      body: JSON.stringify({ branch }),
    });
    if (!syncRes.ok) {
      return NextResponse.json(
        { error: syncRes.errorMessage || 'Unable to sync fork with upstream.' },
        { status: syncRes.status }
      );
    }
    return NextResponse.json({ synced: true, message: syncRes.data?.message || 'Synced with upstream.' });
  }

  if (action === 'commit_files') {
    const forkOwner = String(body.forkOwner || ghUser).trim();
    const baseBranch = String(body.baseBranch || 'main').trim();
    const targetBranch = String(body.targetBranch || '').trim();
    const commitMessage = String(body.commitMessage || '').trim();
    const files = Array.isArray(body.files) ? body.files : [];

    if (!OWNER_REPO_RE.test(forkOwner) || !assertValidBranch(baseBranch) || !assertValidBranch(targetBranch)) {
      return NextResponse.json({ error: 'Invalid fork owner or branch name.' }, { status: 400 });
    }
    if (!commitMessage) {
      return NextResponse.json({ error: 'Commit message is required.' }, { status: 400 });
    }
    if (!files.length) {
      return NextResponse.json({ error: 'At least one modified or new file is required to commit.' }, { status: 400 });
    }

    // Resolve targetBranch SHA if it exists, otherwise fork from baseBranch SHA (or upstream base if fork is initializing)
    let headRef = await ghFetch<any>(
      `/repos/${forkOwner}/${repo}/git/ref/heads/${encodeURIComponent(targetBranch)}`,
      token
    );
    let createdNewBranch = false;

    if (!headRef.ok) {
      let baseRef = await ghFetch<any>(
        `/repos/${forkOwner}/${repo}/git/ref/heads/${encodeURIComponent(baseBranch)}`,
        token
      );
      if (!baseRef.ok) {
        baseRef = await ghFetch<any>(
          `/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(baseBranch)}`,
          token
        );
      }
      if (!baseRef.ok || !baseRef.data?.object?.sha) {
        return NextResponse.json(
          { error: baseRef.errorMessage || `Base branch '${baseBranch}' not found.` },
          { status: 404 }
        );
      }

      const createRefRes = await ghFetch<any>(`/repos/${forkOwner}/${repo}/git/refs`, token, {
        method: 'POST',
        body: JSON.stringify({
          ref: `refs/heads/${targetBranch}`,
          sha: baseRef.data.object.sha,
        }),
      });
      if (!createRefRes.ok) {
        return NextResponse.json(
          { error: createRefRes.errorMessage || `Failed to create branch '${targetBranch}'.` },
          { status: createRefRes.status }
        );
      }
      headRef = createRefRes;
      createdNewBranch = true;
    }

    const parentCommitSha = headRef.data.object.sha;
    const commitObjRes = await ghFetch<any>(
      `/repos/${forkOwner}/${repo}/git/commits/${parentCommitSha}`,
      token
    );
    if (!commitObjRes.ok) {
      return NextResponse.json(
        { error: commitObjRes.errorMessage || 'Failed to read parent commit.' },
        { status: commitObjRes.status }
      );
    }

    const baseTreeSha = commitObjRes.data.tree.sha;
    const treeItems: Array<{ path: string; mode: string; type: string; content?: string; sha?: string | null }> = [];

    for (const f of files) {
      const cleanPath = String(f.path || '').trim().replace(/^\/+/, '');
      if (!cleanPath || cleanPath.includes('..')) {
        return NextResponse.json({ error: `Invalid file path: ${cleanPath}` }, { status: 400 });
      }
      treeItems.push({
        path: cleanPath,
        mode: '100644',
        type: 'blob',
        content: String(f.content ?? ''),
      });
    }

    const newTreeRes = await ghFetch<any>(`/repos/${forkOwner}/${repo}/git/trees`, token, {
      method: 'POST',
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: treeItems,
      }),
    });
    if (!newTreeRes.ok) {
      return NextResponse.json(
        { error: newTreeRes.errorMessage || 'Failed to create Git tree on GitHub.' },
        { status: newTreeRes.status }
      );
    }

    const newCommitRes = await ghFetch<any>(`/repos/${forkOwner}/${repo}/git/commits`, token, {
      method: 'POST',
      body: JSON.stringify({
        message: commitMessage,
        tree: newTreeRes.data.sha,
        parents: [parentCommitSha],
      }),
    });
    if (!newCommitRes.ok) {
      return NextResponse.json(
        { error: newCommitRes.errorMessage || 'Failed to create Git commit on GitHub.' },
        { status: newCommitRes.status }
      );
    }

    const updateRefRes = await ghFetch<any>(
      `/repos/${forkOwner}/${repo}/git/refs/heads/${encodeURIComponent(targetBranch)}`,
      token,
      {
        method: 'PATCH',
        body: JSON.stringify({
          sha: newCommitRes.data.sha,
          force: false,
        }),
      }
    );
    if (!updateRefRes.ok) {
      return NextResponse.json(
        { error: updateRefRes.errorMessage || 'Failed to push commit to branch.' },
        { status: updateRefRes.status }
      );
    }

    return NextResponse.json({
      committed: true,
      createdNewBranch,
      branch: targetBranch,
      commitSha: newCommitRes.data.sha,
      htmlUrl: `https://github.com/${forkOwner}/${repo}/commit/${newCommitRes.data.sha}`,
    });
  }

  if (action === 'create_pr') {
    const forkOwner = String(body.forkOwner || ghUser).trim();
    const headBranch = String(body.headBranch || '').trim();
    const baseBranch = String(body.baseBranch || 'main').trim();
    const title = String(body.title || '').trim();
    const prBody = String(body.body || '').trim();

    if (!OWNER_REPO_RE.test(forkOwner) || !assertValidBranch(headBranch) || !assertValidBranch(baseBranch)) {
      return NextResponse.json({ error: 'Invalid head or base branch.' }, { status: 400 });
    }
    if (!title) {
      return NextResponse.json({ error: 'Pull Request title is required.' }, { status: 400 });
    }

    const headSpec =
      forkOwner.toLowerCase() === owner.toLowerCase()
        ? headBranch
        : `${forkOwner}:${headBranch}`;

    const prRes = await ghFetch<any>(`/repos/${owner}/${repo}/pulls`, token, {
      method: 'POST',
      body: JSON.stringify({
        title,
        body: prBody || `Submitted directly from MergeGrid Open Source Hub.`,
        head: headSpec,
        base: baseBranch,
        maintainer_can_modify: true,
      }),
    });

    if (!prRes.ok) {
      return NextResponse.json(
        { error: prRes.errorMessage || 'GitHub rejected Pull Request creation.' },
        { status: prRes.status }
      );
    }

    return NextResponse.json({
      pullRequest: {
        number: prRes.data.number,
        title: prRes.data.title,
        state: prRes.data.state,
        htmlUrl: prRes.data.html_url,
        mergeable: prRes.data.mergeable,
        headLabel: prRes.data.head?.label || headSpec,
        baseRef: prRes.data.base?.ref || baseBranch,
      },
    });
  }

  if (action === 'merge_pr') {
    const pullNumber = Number(body.pullNumber);
    const mergeMethod = ['merge', 'squash', 'rebase'].includes(body.mergeMethod)
      ? body.mergeMethod
      : 'squash';
    const commitTitle = String(body.commitTitle || '').trim();

    if (!Number.isInteger(pullNumber) || pullNumber <= 0) {
      return NextResponse.json({ error: 'Valid Pull Request number is required.' }, { status: 400 });
    }

    const mergeRes = await ghFetch<any>(`/repos/${owner}/${repo}/pulls/${pullNumber}/merge`, token, {
      method: 'PUT',
      body: JSON.stringify({
        merge_method: mergeMethod,
        ...(commitTitle ? { commit_title: commitTitle } : {}),
      }),
    });

    if (!mergeRes.ok) {
      return NextResponse.json(
        { error: mergeRes.errorMessage || 'Unable to merge PR (requires upstream write/maintainer access).' },
        { status: mergeRes.status }
      );
    }

    return NextResponse.json({
      merged: Boolean(mergeRes.data?.merged),
      sha: mergeRes.data?.sha || '',
      message: mergeRes.data?.message || `Merged PR #${pullNumber}`,
    });
  }

  if (action === 'create_issue') {
    const title = String(body.title || '').trim();
    const issueBody = String(body.body || '').trim();
    const labels = Array.isArray(body.labels)
      ? body.labels.map((l: unknown) => String(l).trim()).filter(Boolean).slice(0, 5)
      : [];

    if (!title) {
      return NextResponse.json({ error: 'Issue title is required.' }, { status: 400 });
    }

    const issueRes = await ghFetch<any>(`/repos/${owner}/${repo}/issues`, token, {
      method: 'POST',
      body: JSON.stringify({
        title,
        body: issueBody || 'Submitted from MergeGrid Open Source Hub.',
        ...(labels.length > 0 ? { labels } : {}),
      }),
    });

    if (!issueRes.ok) {
      return NextResponse.json(
        { error: issueRes.errorMessage || 'GitHub rejected issue creation (issues may be disabled or token lacks scope).' },
        { status: issueRes.status }
      );
    }

    return NextResponse.json({
      issue: {
        number: issueRes.data.number,
        title: issueRes.data.title,
        state: issueRes.data.state,
        htmlUrl: issueRes.data.html_url,
        author: issueRes.data.user?.login || ghUser,
        labels: Array.isArray(issueRes.data.labels)
          ? issueRes.data.labels.map((l: any) => ({
              name: typeof l === 'string' ? l : l.name,
              color: typeof l === 'string' ? '6e7681' : l.color || '6e7681',
            }))
          : [],
        createdAt: issueRes.data.created_at,
      },
    });
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
}
