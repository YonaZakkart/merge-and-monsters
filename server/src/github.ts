import type { Prisma, PrismaClient } from '@prisma/client';
import { Octokit } from '@octokit/rest';
import type {
  RawCommit,
  RawIssue,
  RawPr,
  RepoData,
  RepoTreeEntry,
} from '@mm/shared';
import { decryptToken } from './auth';

const API_BASE = 'https://api.github.com';
const COMMITS = 5;
const PULLS = 10;
const ISSUES = 100;
const TREE_LIMIT = 2000;

export class RateLimitError extends Error {
  readonly status: number;
  constructor(status: number) {
    super('GitHub rate limit reached');
    this.name = 'RateLimitError';
    this.status = status;
  }
}

function statusOf(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('status' in error)) return undefined;
  const status = (error as { status: unknown }).status;
  return typeof status === 'number' ? status : undefined;
}

type CachedRequest<T> = (
  headers: Record<string, string>
) => Promise<{ data: T; etag?: string | undefined }>;

async function cached<T>(
  prisma: PrismaClient,
  userId: string,
  url: string,
  request: CachedRequest<T>
): Promise<T> {
  const cache = await prisma.githubCache.findUnique({
    where: { userId_url: { userId, url } },
  });
  const headers: Record<string, string> = { accept: 'application/vnd.github+json' };
  if (cache?.etag) headers['if-none-match'] = cache.etag;

  try {
    const { data, etag } = await request(headers);
    if (etag) {
      await prisma.githubCache.upsert({
        where: { userId_url: { userId, url } },
        create: { userId, url, etag, payload: data as Prisma.InputJsonValue },
        update: { etag, payload: data as Prisma.InputJsonValue, fetchedAt: new Date() },
      });
    }
    return data;
  } catch (error) {
    const status = statusOf(error);
    if (status === 304 && cache) return cache.payload as T;
    if (status === 403 || status === 429) throw new RateLimitError(status);
    throw error;
  }
}

function labels(items: Array<string | { name?: string }>): Array<{ name: string }> {
  return items.map((item) => ({ name: typeof item === 'string' ? item : (item.name ?? '') }));
}

function lastPage(link: string | undefined, fallback: number): number {
  const match = link ? /[?&]page=(\d+)>;\s*rel="last"/.exec(link) : null;
  return match?.[1] ? Number(match[1]) : fallback;
}

export async function fetchRepoDataForUser(
  prisma: PrismaClient,
  userId: string,
  owner: string,
  repo: string
): Promise<RepoData> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.tokenCipher) throw new Error('GitHub token not available');

  const octokit = new Octokit({ auth: decryptToken(user.tokenCipher) });
  const base = `${API_BASE}/repos/${owner}/${repo}`;
  const request = <T>(url: string, send: CachedRequest<T>) => cached(prisma, userId, url, send);

  const [repoInfo, commitList, mergedPrs, openPrs, openIssues, closedCount, hasReadme, hasCi, tree] =
    await Promise.all([
      request<{ language: string | null; defaultBranch: string }>(base, async (headers) => {
        const response = await octokit.request('GET /repos/{owner}/{repo}', { owner, repo, headers });
        return {
          data: {
            language: response.data.language,
            defaultBranch: response.data.default_branch,
          },
          etag: response.headers.etag,
        };
      }),
      request<Array<{ sha: string; message: string; login: string; avatarUrl: string; date: string }>>(
        `${base}/commits?per_page=${COMMITS}`,
        async (headers) => {
          const response = await octokit.request('GET /repos/{owner}/{repo}/commits', {
            owner,
            repo,
            per_page: COMMITS,
            headers,
          });
          return {
            etag: response.headers.etag,
            data: response.data.map((item) => ({
              sha: item.sha,
              message: item.commit.message,
              login: item.author?.login ?? 'ghost',
              avatarUrl: item.author?.avatar_url ?? '',
              date: item.commit.author?.date ?? '',
            })),
          };
        }
      ),
      request<RawPr[]>(`${base}/pulls?state=closed&per_page=${PULLS}`, async (headers) => {
        const response = await octokit.request('GET /repos/{owner}/{repo}/pulls', {
          owner,
          repo,
          state: 'closed',
          per_page: PULLS,
          sort: 'updated',
          direction: 'desc',
          headers,
        });
        return {
          etag: response.headers.etag,
          data: response.data
            .filter((pr) => pr.merged_at !== null)
            .map((pr) => ({
              id: pr.id,
              number: pr.number,
              title: pr.title,
              merged_at: pr.merged_at,
              user: { login: pr.user?.login ?? 'ghost' },
              labels: labels(pr.labels),
              baseRef: pr.base.ref,
              headRef: pr.head.ref,
            })),
        };
      }),
      request<RawPr[]>(`${base}/pulls?state=open&per_page=${PULLS}`, async (headers) => {
        const response = await octokit.request('GET /repos/{owner}/{repo}/pulls', {
          owner,
          repo,
          state: 'open',
          per_page: PULLS,
          headers,
        });
        return {
          etag: response.headers.etag,
          data: response.data.map((pr) => ({
            id: pr.id,
            number: pr.number,
            title: pr.title,
            merged_at: pr.merged_at,
            user: { login: pr.user?.login ?? 'ghost' },
            labels: labels(pr.labels),
            draft: pr.draft ?? false,
            mergeable: (pr as { mergeable?: boolean | null }).mergeable ?? null,
          })),
        };
      }),
      request<RawIssue[]>(`${base}/issues?state=open&per_page=${ISSUES}`, async (headers) => {
        const response = await octokit.request('GET /repos/{owner}/{repo}/issues', {
          owner,
          repo,
          state: 'open',
          per_page: ISSUES,
          sort: 'created',
          direction: 'desc',
          headers,
        });
        return {
          etag: response.headers.etag,
          data: response.data
            .filter((issue) => !issue.pull_request)
            .map((issue) => ({
              id: issue.id,
              number: issue.number,
              title: issue.title,
              body: issue.body ?? null,
              created_at: issue.created_at,
              labels: labels(issue.labels),
              user: { login: issue.user?.login ?? 'ghost' },
            })),
        };
      }),
      request<number>(`${base}/issues?state=closed&per_page=1`, async (headers) => {
        const response = await octokit.request('GET /repos/{owner}/{repo}/issues', {
          owner,
          repo,
          state: 'closed',
          per_page: 1,
          headers,
        });
        return {
          etag: response.headers.etag,
          data: lastPage(response.headers.link, response.data.length),
        };
      }),
      request<boolean>(`${base}/contents/README.md`, async (headers) => {
        try {
          const response = await octokit.request('GET /repos/{owner}/{repo}/contents/{path}', {
            owner,
            repo,
            path: 'README.md',
            headers,
          });
          return { data: true, etag: response.headers.etag };
        } catch (error) {
          if (statusOf(error) === 404) return { data: false };
          throw error;
        }
      }),
      request<boolean>(`${base}/actions/workflows`, async (headers) => {
        try {
          const response = await octokit.request('GET /repos/{owner}/{repo}/actions/workflows', {
            owner,
            repo,
            headers,
          });
          return { data: response.data.total_count > 0, etag: response.headers.etag };
        } catch (error) {
          if (statusOf(error) === 404) return { data: false };
          throw error;
        }
      }),
      request<RepoTreeEntry[]>(`${base}/git/trees/HEAD?recursive=1`, async (headers) => {
        const response = await octokit.request('GET /repos/{owner}/{repo}/git/trees/{tree_sha}', {
          owner,
          repo,
          tree_sha: 'HEAD',
          recursive: '1',
          headers,
        });
        return {
          etag: response.headers.etag,
          data: response.data.tree.slice(0, TREE_LIMIT).map((entry) => ({
            path: entry.path,
            type: entry.type === 'tree' ? 'tree' : 'blob',
          })),
        };
      }),
    ]);

  const commits: RawCommit[] = await Promise.all(
    commitList.map(async (item) => {
      const stats = await request<{ additions: number; deletions: number }>(
        `${base}/commits/${item.sha}`,
        async (headers) => {
          const response = await octokit.request('GET /repos/{owner}/{repo}/commits/{ref}', {
            owner,
            repo,
            ref: item.sha,
            headers,
          });
          return {
            etag: response.headers.etag,
            data: {
              additions: response.data.stats?.additions ?? 0,
              deletions: response.data.stats?.deletions ?? 0,
            },
          };
        }
      );
      return {
        sha: item.sha,
        message: item.message,
        author: { login: item.login, avatar_url: item.avatarUrl },
        stats,
        date: item.date,
      };
    })
  );

  const branchNames = [
    ...new Set(
      [...openPrs, ...mergedPrs]
        .map((pr) => pr.headRef)
        .filter((branch): branch is string => Boolean(branch))
    ),
  ].slice(0, 8);
  const branchCommits: Record<string, number> = {};
  await Promise.all(
    branchNames.map(async (branch) => {
      branchCommits[branch] = await request<number>(
        `${base}/commits?sha=${branch}&per_page=100`,
        async (headers) => {
          const response = await octokit.request('GET /repos/{owner}/{repo}/commits', {
            owner,
            repo,
            sha: branch,
            per_page: 100,
            headers,
          });
          return { data: response.data.length, etag: response.headers.etag };
        }
      );
    })
  );

  return {
    slug: `${owner}/${repo}`,
    primaryLanguage: repoInfo.language,
    defaultBranch: repoInfo.defaultBranch,
    branchCommits,
    openIssueCount: openIssues.length,
    closedIssueCount: closedCount,
    hasReadme,
    hasCiWorkflows: hasCi,
    commits,
    mergedPrs,
    openPrs,
    openIssues,
    tree,
  };
}


export interface UserRepoSummary {
  fullName: string;
  name: string;
  private: boolean;
  language: string | null;
  updatedAt: string;
}

export async function fetchUserRepos(
  prisma: PrismaClient,
  userId: string
): Promise<UserRepoSummary[]> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.tokenCipher) throw new Error('GitHub token not available');
  const octokit = new Octokit({ auth: decryptToken(user.tokenCipher) });
  const response = await octokit.request('GET /user/repos', {
    visibility: 'public',
    per_page: 100,
    sort: 'updated',
  });
  return response.data.map((repo) => ({
    fullName: repo.full_name,
    name: repo.name,
    private: repo.private,
    language: repo.language ?? null,
    updatedAt: repo.updated_at ?? '',
  }));
}
