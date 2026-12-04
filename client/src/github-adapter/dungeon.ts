import { buildMonsterQueue } from '../services/telemetryMapper';
import type {
  Biome,
  BossSeed,
  DungeonSeed,
  EnemyBlueprint,
  RepoTreeEntry,
  RoomSeed,
} from '../shared/contracts';
import { createRng, hashString } from '../shared/random';
import type { RawCommit, RawIssue, RawPr } from '../types';

const MAX_FOLDER_ROOMS = 6;
const MAX_MOBS_PER_ROOM = 4;
const MAX_COMMIT_MOBS = 24;
const MIN_NON_BOSS_ROOMS = 3;
const DAY_MS = 86_400_000;
const SYNTHETIC_BIOMES: Biome[] = ['archive', 'docs', 'tests'];

export interface DungeonInput {
  repo: string;
  ref: string;
  tree: RepoTreeEntry[];
  commits: RawCommit[];
  openIssues: RawIssue[];
  mergedPrs?: RawPr[] | undefined;
  openPrs?: RawPr[] | undefined;
  defaultBranch?: string | undefined;
  branchCommits?: Record<string, number> | undefined;
}

/** Map a branch name to a technical-debt biome. */
export function biomeForBranch(branch: string): Biome {
  const name = branch.toLowerCase();
  if (/(fix|hotfix|bug)/.test(name)) return 'caves';
  if (/(refactor|chore|deps|build)/.test(name)) return 'swamp';
  if (/(test|spec)/.test(name)) return 'wasteland';
  if (/(docs?|documentation)/.test(name)) return 'archives';
  return 'source';
}

/** Map a top-level repository folder to a dungeon biome. */
export function biomeForPath(path: string): Biome {
  const normalized = path.replace(/^\.\//, '').replace(/\/+$/, '').toLowerCase();
  if (!normalized || normalized === '.') return 'source';
  if (normalized.startsWith('.github') || normalized === 'ci' || normalized === 'scripts') {
    return 'ci';
  }
  if (/^(src|lib|app|packages|components|core)$/.test(normalized)) return 'source';
  if (/^(test|tests|__tests__|spec)$/.test(normalized)) return 'tests';
  if (/^(docs?|documentation)$/.test(normalized)) return 'docs';
  if (/^(api|server|backend)$/.test(normalized)) return 'api';
  if (/^(public|assets|static)$/.test(normalized)) return 'assets';
  if (/^(archive|legacy|vendor)$/.test(normalized)) return 'archive';
  return 'unknown';
}

/** Top-level directories, sorted for determinism. */
export function topLevelFolders(tree: RepoTreeEntry[]): string[] {
  return tree
    .filter((entry) => entry.type === 'tree')
    .map((entry) => entry.path.replace(/^\.\//, '').replace(/\/+$/, ''))
    .filter((path) => path.length > 0 && !path.includes('/'))
    .filter((path, index, all) => all.indexOf(path) === index)
    .sort((left, right) => left.localeCompare(right));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function changesOf(commit: RawCommit): number {
  return commit.stats.additions + commit.stats.deletions;
}

function commitMob(commit: RawCommit, repo: string, suffix = ''): EnemyBlueprint {
  const changes = changesOf(commit);
  const hp = Math.max(10, Math.round(20 * (1 + Math.log2(1 + changes))));
  const name = commit.message.split('\n')[0]?.slice(0, 40) || commit.sha.slice(0, 7);

  return {
    id: `commit:${commit.sha.slice(0, 7)}${suffix}`,
    kind: 'commit',
    name,
    hp,
    maxHp: hp,
    size: 8 + Math.min(12, Math.floor(Math.log2(1 + changes))),
    xp: Math.max(5, Math.floor(25 * Math.log(1 + changes))),
    gold: Math.max(1, Math.min(20, 1 + Math.floor(changes / 100))),
    shards: Math.max(1, Math.min(10, Math.floor(changes / 100))),
    sourceUrl: `https://github.com/${repo}/commit/${commit.sha}`,
  };
}

function genericMob(roomId: string, index: number): EnemyBlueprint {
  return {
    id: `generic:${roomId}:${index}`,
    kind: 'generic',
    name: 'Stray commit',
    hp: 20,
    maxHp: 20,
    size: 8,
    xp: 5,
    gold: 1,
    shards: 1,
  };
}

function distributeMobs(rooms: RoomSeed[], commits: RawCommit[], repo: string): void {
  const hosts = rooms.filter((room) => !room.isBossRoom);
  if (hosts.length === 0) return;

  const ordered = [...commits].slice(0, MAX_COMMIT_MOBS);
  if (ordered.length === 0) {
    for (const room of hosts) {
      if (room.mobs.length === 0) room.mobs.push(genericMob(room.id, 0));
    }
    return;
  }

  ordered.forEach((commit, index) => {
    const room = hosts[index % hosts.length];
    if (!room || room.mobs.length >= MAX_MOBS_PER_ROOM) return;
    room.mobs.push(commitMob(commit, repo));

    if (changesOf(commit) > 500 && room.mobs.length < MAX_MOBS_PER_ROOM) {
      room.mobs.push(commitMob(commit, repo, '-echo'));
    }
  });

  for (const room of hosts) {
    while (room.mobs.length < 2 && room.mobs.length < MAX_MOBS_PER_ROOM) {
      room.mobs.push(genericMob(room.id, room.mobs.length));
    }
  }
}

function bossFromIssue(issue: RawIssue | undefined, repo: string): BossSeed | null {
  if (!issue) return null;

  const monster = buildMonsterQueue([issue])[0];
  if (!monster || monster.archetype === 'trainingDummy') return null;
  const ageDays = Math.max(
    0,
    Math.floor((Date.now() - new Date(issue.created_at).getTime()) / DAY_MS)
  );

  return {
    issueNumber: issue.number,
    archetype: monster.archetype,
    name: monster.name,
    hp: monster.hp,
    maxHp: monster.maxHp,
    labels: issue.labels.map((label) => label.name),
    ageDays,
    sourceUrl: `https://github.com/${repo}/issues/${issue.number}`,
  };
}

function eliteBlueprint(pr: RawPr): EnemyBlueprint {
  return {
    id: `pr:${pr.number}`,
    kind: 'elite',
    name: `PR #${pr.number} ${pr.title}`.slice(0, 48),
    hp: 120,
    maxHp: 120,
    size: 14,
    xp: 60,
    gold: 8,
    shards: 3,
  };
}

function distributePullRequests(
  rooms: RoomSeed[],
  openPrs: RawPr[],
  mergedPrs: RawPr[]
): void {
  const hosts = rooms.filter((room) => !room.isBossRoom);
  if (hosts.length === 0) return;

  openPrs.forEach((pr, index) => {
    const room =
      hosts.find((candidate) => candidate.sourcePath === pr.headRef) ??
      hosts[index % hosts.length];
    if (!room) return;
    if (pr.mergeable === false) {
      room.traps = (room.traps ?? 0) + 1;
    } else if (!pr.draft && !room.elite) {
      room.elite = eliteBlueprint(pr);
    }
  });

  mergedPrs.forEach((pr, index) => {
    const room =
      hosts.find((candidate) => candidate.sourcePath === pr.headRef) ??
      hosts[index % hosts.length];
    if (!room || room.loot) return;
    room.loot = {
      id: `loot:${pr.number}`,
      kind: index % 2 === 0 ? 'gold' : 'shards',
      amount: index % 2 === 0 ? 15 : 3,
      name: `PR #${pr.number}`,
    };
  });
}

function branchMob(branch: string, index: number): EnemyBlueprint {
  return {
    id: `branch:${branch}:${index}`,
    kind: 'commit',
    name: `${branch} commit ${index + 1}`,
    hp: 20,
    maxHp: 20,
    size: 8,
    xp: 5,
    gold: 1,
    shards: 1,
  };
}

function distributeBranchMobs(
  rooms: RoomSeed[],
  branchCommits: Record<string, number>,
  defaultBranch: string,
  defaultCommitCount: number
): void {
  for (const room of rooms) {
    if (room.isBossRoom) continue;
    const count =
      room.sourcePath === defaultBranch
        ? (branchCommits[defaultBranch] ?? defaultCommitCount)
        : (branchCommits[room.sourcePath] ?? 0);
    for (let index = 0; index < Math.min(40, count); index += 1) {
      room.mobs.push(branchMob(room.sourcePath, index));
    }
  }
}

function connectBranchGraph(rooms: RoomSeed[], prs: RawPr[], hubId: string): void {
  const hub = rooms.find((room) => room.id === hubId);
  if (!hub) return;
  const byPath = new Map(rooms.map((room) => [room.sourcePath, room]));

  for (const pr of prs) {
    const from = pr.headRef ? byPath.get(pr.headRef) : undefined;
    const to = pr.baseRef ? (byPath.get(pr.baseRef) ?? hub) : hub;
    if (!from || from.id === to.id) continue;
    from.connections = [...new Set([...from.connections, to.id])];
    to.connections = [...new Set([...to.connections, from.id])];
  }

  for (const room of rooms) {
    if (room.isBossRoom || room.id === hub.id || room.connections.length > 0) continue;
    room.connections = [...new Set([...room.connections, hub.id])];
    hub.connections = [...new Set([...hub.connections, room.id])];
  }

  const boss = rooms.at(-1);
  const lastBranch = rooms.at(-2);
  if (boss?.isBossRoom && lastBranch) {
    boss.connections = [...new Set([...boss.connections, lastBranch.id])];
    lastBranch.connections = [...new Set([...lastBranch.connections, boss.id])];
  }
}

function connectRooms(rooms: RoomSeed[], star: boolean): void {
  if (star) {
    const hub = rooms[0];
    if (!hub) return;
    for (const room of rooms.slice(1)) {
      if (room.isBossRoom) continue;
      hub.connections = [...new Set([...hub.connections, room.id])];
      room.connections = [...new Set([...room.connections, hub.id])];
    }
    const boss = rooms.at(-1);
    const lastBranch = rooms.at(-2);
    if (boss?.isBossRoom && lastBranch) {
      boss.connections = [...new Set([...boss.connections, lastBranch.id])];
      lastBranch.connections = [...new Set([...lastBranch.connections, boss.id])];
    }
    return;
  }

  rooms.forEach((room, index) => {
    const previous = rooms[index - 1];
    const next = rooms[index + 1];
    const connections = new Set<string>();
    if (previous) connections.add(previous.id);
    if (next) connections.add(next.id);
    room.connections = [...connections];
  });

  if (rooms.length >= 5) {
    const left = rooms[1];
    const right = rooms[3];
    if (left && right) {
      left.connections = [...new Set([...left.connections, right.id])];
      right.connections = [...new Set([...right.connections, left.id])];
    }
  }
}

/**
 * Build a deterministic dungeon seed from the repository tree and activity.
 * The same repo at the same ref always produces the same room graph and mobs.
 */
export function buildDungeonSeed(input: DungeonInput): DungeonSeed {
  const {
    repo,
    ref,
    tree,
    commits,
    openIssues,
    mergedPrs,
    openPrs,
    defaultBranch = 'main',
    branchCommits = {},
  } = input;
  const seedNumber = hashString(`${repo}@${ref}`);
  const seed = seedNumber.toString(16).padStart(8, '0');
  const allies = Math.min(
    3,
    commits.filter((commit) => /Co-authored-by:/i.test(commit.message)).length
  );
  const rng = createRng(seedNumber);

  const branchNames = [
    ...new Set(
      [...(openPrs ?? []), ...(mergedPrs ?? [])]
        .flatMap((pr) => [pr.headRef, pr.baseRef])
        .filter((branch): branch is string => Boolean(branch) && branch !== defaultBranch)
    ),
  ].slice(0, MAX_FOLDER_ROOMS);
  const useBranches = branchNames.length > 0;
  const folders = useBranches ? branchNames : topLevelFolders(tree).slice(0, MAX_FOLDER_ROOMS);
  const rooms: RoomSeed[] = [
    {
      id: 'room-0',
      biome: 'source',
      sourcePath: useBranches ? defaultBranch : '.',
      difficulty: 1,
      connections: [],
      mobs: [],
      isBossRoom: false,
    },
  ];

  folders.forEach((path, index) => {
    rooms.push({
      id: `room-${index + 1}`,
      biome: useBranches ? biomeForBranch(path) : biomeForPath(path),
      sourcePath: path,
      difficulty: clamp(1 + Math.floor(rng() * 3), 1, 10),
      connections: [],
      mobs: [],
      isBossRoom: false,
    });
  });

  while (rooms.length < MIN_NON_BOSS_ROOMS) {
    const index = rooms.length;
    const biome = SYNTHETIC_BIOMES[(index - 1) % SYNTHETIC_BIOMES.length] ?? 'unknown';
    rooms.push({
      id: `room-${index}`,
      biome,
      sourcePath: `synthetic/${biome}`,
      difficulty: clamp(1 + Math.floor(rng() * 2), 1, 10),
      connections: [],
      mobs: [],
      isBossRoom: false,
    });
  }

  const bossMonster = buildMonsterQueue(openIssues)[0];
  const bossIssue = bossMonster
    ? openIssues.find((issue) => issue.number === bossMonster.issueNumber)
    : undefined;
  const boss = bossFromIssue(bossIssue, repo);
  rooms.push({
    id: `room-${rooms.length}`,
    biome: 'boss',
    sourcePath: '.',
    difficulty: boss ? clamp(3 + Math.floor(boss.ageDays / 10), 1, 10) : 3,
    connections: [],
    mobs: [],
    isBossRoom: true,
  });

  if (useBranches) {
    distributeBranchMobs(rooms, branchCommits, defaultBranch, commits.length);
    distributePullRequests(rooms, openPrs ?? [], mergedPrs ?? []);
    connectBranchGraph(rooms, [...(openPrs ?? []), ...(mergedPrs ?? [])], rooms[0]?.id ?? '');
  } else {
    distributeMobs(rooms, commits, repo);
    distributePullRequests(rooms, openPrs ?? [], mergedPrs ?? []);
    connectRooms(rooms, false);
  }

  return {
    id: `${repo}@${ref}`,
    repo,
    ref,
    seed,
    rooms,
    boss,
    allies,
  };
}
