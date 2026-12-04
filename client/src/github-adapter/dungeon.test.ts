import { describe, expect, it } from 'vitest';
import { getSandboxData } from '../services/githubClient';
import type { RawCommit, RawIssue } from '../types';
import { biomeForBranch, biomeForPath, buildDungeonSeed, topLevelFolders } from './dungeon';

const DAY_MS = 86_400_000;

function commit(sha: string, changes: number): RawCommit {
  return {
    sha,
    message: `feat: ${sha}`,
    author: { login: 'dev', avatar_url: '' },
    stats: { additions: changes, deletions: 0 },
    date: new Date(Date.now() - DAY_MS).toISOString(),
  };
}

function issue(number: number, labels: string[], daysAgo: number): RawIssue {
  return {
    id: number,
    number,
    title: `Issue ${number}`,
    body: null,
    created_at: new Date(Date.now() - daysAgo * DAY_MS).toISOString(),
    labels: labels.map((name) => ({ name })),
    user: { login: 'dev' },
  };
}

describe('biomeForPath', () => {
  it('maps repository folders to biomes', () => {
    expect(biomeForPath('src')).toBe('source');
    expect(biomeForPath('tests')).toBe('tests');
    expect(biomeForPath('docs')).toBe('docs');
    expect(biomeForPath('.github')).toBe('ci');
    expect(biomeForPath('api')).toBe('api');
    expect(biomeForPath('public')).toBe('assets');
    expect(biomeForPath('archive')).toBe('archive');
    expect(biomeForPath('weird-folder')).toBe('unknown');
  });
});

describe('topLevelFolders', () => {
  it('keeps only top-level directories, sorted and deduplicated', () => {
    expect(
      topLevelFolders([
        { path: 'src', type: 'tree' },
        { path: 'src/engine', type: 'tree' },
        { path: 'docs', type: 'tree' },
        { path: 'README.md', type: 'blob' },
        { path: 'src', type: 'tree' },
      ])
    ).toEqual(['docs', 'src']);
  });
});

describe('buildDungeonSeed', () => {
  it('is deterministic for the same repo and ref', () => {
    const data = getSandboxData();
    const input = {
      repo: data.slug,
      ref: 'HEAD',
      tree: data.tree,
      commits: data.commits,
      openIssues: data.openIssues,
    };

    const first = buildDungeonSeed(input);
    const second = buildDungeonSeed(input);

    expect(second).toEqual(first);
    expect(first.seed).toMatch(/^[0-9a-f]{8}$/);
  });

  it('changes the seed when the ref changes', () => {
    const data = getSandboxData();
    const base = {
      repo: data.slug,
      tree: data.tree,
      commits: data.commits,
      openIssues: data.openIssues,
    };

    const main = buildDungeonSeed({ ...base, ref: 'main' });
    const next = buildDungeonSeed({ ...base, ref: 'next' });

    expect(main.seed).not.toBe(next.seed);
  });

  it('builds a connected room graph with a boss chamber from the sandbox tree', () => {
    const data = getSandboxData();
    const seed = buildDungeonSeed({
      repo: data.slug,
      ref: 'HEAD',
      tree: data.tree,
      commits: data.commits,
      openIssues: data.openIssues,
    });

    expect(seed.rooms.length).toBeGreaterThanOrEqual(3);
    expect(seed.rooms.at(-1)?.isBossRoom).toBe(true);
    expect(seed.rooms.filter((room) => room.isBossRoom)).toHaveLength(1);
    expect(seed.boss?.issueNumber).toBe(104);

    for (const room of seed.rooms) {
      for (const connection of room.connections) {
        const target = seed.rooms.find((candidate) => candidate.id === connection);
        expect(target?.connections).toContain(room.id);
      }
    }

    const nonBoss = seed.rooms.filter((room) => !room.isBossRoom);
    expect(nonBoss.every((room) => room.mobs.length <= 4)).toBe(true);
    expect(nonBoss.every((room) => room.mobs.length >= 2)).toBe(true);
  });

  it('creates synthetic rooms for a sparse repository', () => {
    const seed = buildDungeonSeed({
      repo: 'octo/empty',
      ref: 'HEAD',
      tree: [{ path: 'README.md', type: 'blob' }],
      commits: [],
      openIssues: [],
    });

    expect(seed.rooms.filter((room) => !room.isBossRoom).length).toBeGreaterThanOrEqual(3);
    expect(seed.boss).toBeNull();
    expect(seed.rooms.at(-1)?.isBossRoom).toBe(true);
  });

  it('scales mob HP with the commit diff size', () => {
    const small = buildDungeonSeed({
      repo: 'octo/repo',
      ref: 'HEAD',
      tree: [{ path: 'src', type: 'tree' }],
      commits: [commit('small', 1)],
      openIssues: [],
    });
    const large = buildDungeonSeed({
      repo: 'octo/repo',
      ref: 'HEAD',
      tree: [{ path: 'src', type: 'tree' }],
      commits: [commit('large', 1000)],
      openIssues: [],
    });

    const smallMob = small.rooms.flatMap((room) => room.mobs)[0];
    const largeMob = large.rooms.flatMap((room) => room.mobs)[0];

    expect(largeMob?.hp).toBeGreaterThan(smallMob?.hp ?? 0);
    expect(largeMob?.size).toBeGreaterThan(smallMob?.size ?? 0);
    expect(largeMob?.shards).toBeGreaterThan(smallMob?.shards ?? 0);
  });

  it('maps the boss labels and source URL', () => {
    const seed = buildDungeonSeed({
      repo: 'octo/repo',
      ref: 'HEAD',
      tree: [{ path: 'src', type: 'tree' }],
      commits: [],
      openIssues: [issue(42, ['bug', 'critical'], 10)],
    });

    expect(seed.boss).toMatchObject({
      issueNumber: 42,
      archetype: 'regressionGolem',
      sourceUrl: 'https://github.com/octo/repo/issues/42',
    });
    expect(seed.boss?.ageDays).toBe(10);
    expect(seed.boss?.hp).toBe(seed.boss?.maxHp);
  });

  it('counts co-authored commits as allies', () => {
    const seed = buildDungeonSeed({
      repo: 'octo/repo',
      ref: 'HEAD',
      tree: [{ path: 'src', type: 'tree' }],
      commits: [
        {
          sha: 'coauthor',
          message: 'feat: pair work\n\nCo-authored-by: Pair <pair@example.com>',
          author: { login: 'dev', avatar_url: '' },
          stats: { additions: 10, deletions: 0 },
          date: new Date().toISOString(),
        },
      ],
      openIssues: [],
    });

    expect(seed.allies).toBe(1);
  });

  it('builds branch rooms and technical-debt biomes', () => {
    const seed = buildDungeonSeed({
      repo: 'octo/repo',
      ref: 'HEAD',
      tree: [{ path: 'src', type: 'tree' }],
      commits: [],
      openIssues: [],
      openPrs: [
        {
          id: 1,
          number: 20,
          title: 'Feature branch',
          merged_at: null,
          user: { login: 'dev' },
          labels: [],
          baseRef: 'main',
          headRef: 'feature/new-hud',
          mergeable: true,
        },
      ],
      mergedPrs: [
        {
          id: 2,
          number: 21,
          title: 'Fix branch',
          merged_at: '2026-01-01T00:00:00Z',
          user: { login: 'dev' },
          labels: [],
          baseRef: 'main',
          headRef: 'fix/render',
        },
      ],
    });

    const branches = seed.rooms.map((room) => room.sourcePath);
    expect(branches).toContain('feature/new-hud');
    expect(branches).toContain('fix/render');
    expect(seed.rooms[0]?.connections.length).toBeGreaterThan(0);
    expect(seed.rooms.find((room) => room.sourcePath === 'fix/render')?.biome).toBe('caves');
    expect(seed.rooms.find((room) => room.sourcePath === 'feature/new-hud')?.biome).toBe('source');
  });

  it('spawns one mob per branch commit and connects head to base', () => {
    const seed = buildDungeonSeed({
      repo: 'octo/repo',
      ref: 'HEAD',
      defaultBranch: 'main',
      branchCommits: { 'feature/big': 30 },
      tree: [{ path: 'src', type: 'tree' }],
      commits: [],
      openIssues: [],
      openPrs: [
        {
          id: 1,
          number: 30,
          title: 'Big branch',
          merged_at: null,
          user: { login: 'dev' },
          labels: [],
          baseRef: 'main',
          headRef: 'feature/big',
          mergeable: true,
        },
      ],
    });

    const room = seed.rooms.find((candidate) => candidate.sourcePath === 'feature/big');
    expect(room?.mobs).toHaveLength(30);
    const hub = seed.rooms[0];
    expect(hub?.connections).toContain(room?.id);
    expect(room?.connections).toContain(hub?.id);
  });

  it('maps branch names to technical-debt biomes', () => {
    expect(biomeForBranch('fix/render')).toBe('caves');
    expect(biomeForBranch('chore/deps')).toBe('swamp');
    expect(biomeForBranch('test/coverage')).toBe('wasteland');
    expect(biomeForBranch('docs/setup')).toBe('archives');
    expect(biomeForBranch('feature/hud')).toBe('source');
  });

  it('maps pull requests to elites, loot, and traps', () => {
    const seed = buildDungeonSeed({
      repo: 'octo/repo',
      ref: 'HEAD',
      tree: [{ path: 'src', type: 'tree' }],
      commits: [],
      openIssues: [],
      mergedPrs: [
        {
          id: 1,
          number: 10,
          title: 'Merged feature',
          merged_at: '2026-01-01T00:00:00Z',
          user: { login: 'dev' },
          labels: [{ name: 'feature' }],
        },
      ],
      openPrs: [
        {
          id: 2,
          number: 11,
          title: 'Open elite',
          merged_at: null,
          user: { login: 'dev' },
          labels: [{ name: 'feature' }],
          draft: false,
          mergeable: true,
        },
        {
          id: 3,
          number: 12,
          title: 'Dirty PR',
          merged_at: null,
          user: { login: 'dev' },
          labels: [{ name: 'chore' }],
          draft: false,
          mergeable: false,
        },
      ],
    });

    const rooms = seed.rooms.filter((room) => !room.isBossRoom);
    expect(rooms.some((room) => room.elite?.kind === 'elite')).toBe(true);
    expect(rooms.some((room) => room.loot?.kind === 'gold' || room.loot?.kind === 'shards')).toBe(true);
    expect(rooms.some((room) => (room.traps ?? 0) > 0)).toBe(true);
  });

  it('links every commit mob to its source URL', () => {
    const seed = buildDungeonSeed({
      repo: 'octo/repo',
      ref: 'HEAD',
      tree: [{ path: 'src', type: 'tree' }],
      commits: [commit('abc123', 40)],
      openIssues: [],
    });

    const mob = seed.rooms.flatMap((room) => room.mobs).find((enemy) => enemy.kind === 'commit');
    expect(mob?.sourceUrl).toBe('https://github.com/octo/repo/commit/abc123');
    expect(mob?.xp).toBeGreaterThan(0);
    expect(mob?.gold).toBeGreaterThan(0);
    expect(mob?.shards).toBeGreaterThan(0);
  });
});
