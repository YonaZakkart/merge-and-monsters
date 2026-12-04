import type { RepoData } from '../types';

export class ServerUnauthorizedError extends Error {
  constructor() {
    super('Server session not available');
    this.name = 'ServerUnauthorizedError';
  }
}

export class ServerRateLimitError extends Error {
  constructor() {
    super('Server GitHub rate limit reached');
    this.name = 'ServerRateLimitError';
  }
}

function splitSlug(slug: string): { owner: string; repo: string } | null {
  const [owner, repo] = slug.split('/');
  return owner && repo ? { owner, repo } : null;
}

export async function fetchRepoDataFromServer(slug: string): Promise<RepoData> {
  const parsed = splitSlug(slug);
  if (!parsed) throw new Error(`Invalid repository slug "${slug}"`);

  const response = await fetch(`/api/repos/${parsed.owner}/${parsed.repo}/telemetry`, {
    headers: { accept: 'application/json' },
  });

  if (response.status === 401 || response.status === 503) throw new ServerUnauthorizedError();
  if (response.status === 429) throw new ServerRateLimitError();
  if (!response.ok) throw new Error(`Server telemetry failed with ${response.status}`);

  return (await response.json()) as RepoData;
}

export interface GitHubUser {
  login: string;
  avatarUrl?: string | null;
}

export interface UserRepoSummary {
  fullName: string;
  name: string;
  private: boolean;
  language: string | null;
  updatedAt: string;
}

export async function fetchServerSession(): Promise<GitHubUser | null> {
  try {
    const response = await fetch('/api/me', { headers: { accept: 'application/json' } });
    if (!response.ok) return null;
    return (await response.json()) as GitHubUser;
  } catch {
    return null;
  }
}

export async function fetchUserRepos(): Promise<UserRepoSummary[]> {
  try {
    const response = await fetch('/api/repos', { headers: { accept: 'application/json' } });
    if (!response.ok) return [];
    return (await response.json()) as UserRepoSummary[];
  } catch {
    return [];
  }
}

import type { BestiaryEntry, CloudProgress } from '../types';

export async function fetchCloudProgress(): Promise<CloudProgress | null> {
  try {
    const response = await fetch('/api/progress', { headers: { accept: 'application/json' } });
    if (!response.ok) return null;
    return (await response.json()) as CloudProgress;
  } catch {
    return null;
  }
}

export async function saveCloudProgress(progress: CloudProgress): Promise<void> {
  try {
    await fetch('/api/progress', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(progress),
    });
  } catch {
    // Offline/local-only mode.
  }
}

export type { BestiaryEntry, CloudProgress };
