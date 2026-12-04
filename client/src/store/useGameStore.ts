import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { buildDungeonSeed } from '../github-adapter/dungeon';
import { fetchRepoData, getSandboxData, setSandboxMode } from '../services/githubClient';
import {
  buildMonsterQueue,
  calculateMaxHp,
  calculatePassives,
  calculateRepoLevel,
  calculateXp,
  type DeveloperPassives,
  createTrainingDummy,
  deriveWeaponClass,
  mapToCombatEvents,
} from '../services/telemetryMapper';
import type { DungeonSeed } from '../shared/contracts';
import {
  type BestiaryEntry,
  type GitHubUser,
  type UserRepoSummary,
  fetchCloudProgress,
  fetchServerSession,
  fetchUserRepos,
  saveCloudProgress,
} from '../services/serverClient';
import type {
  CombatEvent,
  CombatLogEntry,
  GameStore,
  HeroState,
  MonsterEntity,
  RawCommit,
  RawIssue,
  RepoData,
} from '../types';

export const STORE_STORAGE_KEY = 'm_and_m:state';
export const PAT_STORAGE_KEY = 'm_and_m:pat';

const MAX_LOG_ENTRIES = 100;
const XP_PER_LEVEL_STEP = 100;
const PR_XP = 50;

export interface RunStats {
  damage: number;
  attackSpeed: number;
  defense: number;
  energy: number;
}

export interface SkillCooldowns {
  revert: number;
  forcePush: number;
  cherryPick: number;
}

export interface GameStoreActions {
  connect: (slug: string, pat?: string) => Promise<void>;
  launchSandbox: () => void;
  simulateCommit: () => void;
  simulatePrMerge: () => void;
  simulateIssueClose: () => void;
  setMuted: (muted: boolean) => void;
  setAttacking: (attacking: boolean) => void;
  addCombatLogEntry: (entry: CombatLogEntry) => void;
  damageHero: (damage: number, monsterName: string) => boolean;
  damageActiveMonster: (damage: number) => { defeated: boolean; monster: MonsterEntity | null };
  awardLoot: (xp: number, gold: number, shards: number, monsterName: string) => void;
  enterRoom: (roomId: string) => void;
  upgradeStat: (stat: keyof RunStats) => void;
  healHero: (amount: number) => void;
  setEnergy: (energy: number) => void;
  spendEnergy: (amount: number) => boolean;
  setSkillCooldowns: (cooldowns: SkillCooldowns) => void;
  loadGitHubSession: () => Promise<void>;
  loadCloudProgress: () => Promise<void>;
  saveCloudProgress: () => Promise<void>;
  recordBestiary: (entry: BestiaryEntry) => void;
  applyLiveEvent: (event: string) => void;
  signOut: () => Promise<void>;
  disconnect: () => void;
  advanceMonsterQueue: () => void;
  drainCombatEvents: () => CombatEvent[];
  reset: () => void;
}

export interface GameStoreState extends GameStore, GameStoreActions {
  pendingEvents: CombatEvent[];
  /** Deterministic dungeon generated from the connected repository. Transient, never persisted. */
  dungeonSeed: DungeonSeed | null;
  currentRoomId: string | null;
  visitedRoomIds: string[];
  githubUser: GitHubUser | null;
  repositories: UserRepoSummary[];
  bestiary: BestiaryEntry[];
  runStats: RunStats;
  passives: DeveloperPassives;
  energy: number;
  maxEnergy: number;
  skillCooldowns: SkillCooldowns;
  /** True while the engine is playing a hero attack animation. Transient, never persisted. */
  attacking: boolean;
}

interface PersistedGameState {
  repoSlug: string | null;
  connected: boolean;
  sandboxMode: boolean;
  hero: HeroState;
  muted: boolean;
  processedIds: string[];
}

const INITIAL_HERO: HeroState = {
  name: 'Adventurer',
  xp: 0,
  level: 1,
  hp: 100,
  maxHp: 100,
  gold: 0,
  shards: 0,
  weaponClass: 'adventurerFist',
};

type GameStoreData = Omit<GameStoreState, keyof GameStoreActions>;

function initialRoomState(
  seed: DungeonSeed
): Pick<GameStoreState, 'currentRoomId' | 'visitedRoomIds'> {
  const first = seed.rooms[0]?.id ?? null;
  return { currentRoomId: first, visitedRoomIds: first ? [first] : [] };
}

function initialData(): GameStoreData {
  return {
    repoSlug: null,
    connected: false,
    sandboxMode: false,
    hero: { ...INITIAL_HERO },
    monsterQueue: [],
    activeMonster: null,
    combatLog: [],
    muted: false,
    processedIds: new Set<string>(),
    pendingEvents: [],
    dungeonSeed: null,
    currentRoomId: null,
    visitedRoomIds: [],
    githubUser: null,
    repositories: [],
    bestiary: [],
    runStats: { damage: 0, attackSpeed: 0, defense: 0, energy: 0 },
    passives: {
      xpMultiplier: 1,
      goldBonus: 0,
      damageReduction: 0,
      maxHpBonus: 0,
      title: 'Adventurer',
    },
    energy: 100,
    maxEnergy: 100,
    skillCooldowns: { revert: 0, forcePush: 0, cherryPick: 0 },
    attacking: false,
  };
}

/** Total XP required to reach `level`: 0, 100, 300, 600, ... */
export function xpThresholdForLevel(level: number): number {
  const steps = Math.max(0, level - 1);
  return (XP_PER_LEVEL_STEP * steps * (steps + 1)) / 2;
}

/** Level thresholds grow by 100 XP per level: 100, 300, 600, ... cumulative. */
export function levelFromXp(xp: number): number {
  let level = 1;
  let threshold = XP_PER_LEVEL_STEP;
  while (xp >= threshold) {
    level += 1;
    threshold += level * XP_PER_LEVEL_STEP;
  }
  return level;
}

function createLogEntry(
  messageKey: string,
  params: Record<string, string | number>
): CombatLogEntry {
  const timestamp = Date.now();
  return {
    id: `${timestamp}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp,
    messageKey,
    params,
  };
}

function commitXp(commit: RawCommit): number {
  return calculateXp([commit], [], new Set()).totalXp;
}

function awardXp(hero: HeroState, xp: number): HeroState {
  const total = hero.xp + xp;
  return { ...hero, xp: total, level: Math.max(hero.level, levelFromXp(total)) };
}

/** Namespaced dedupe key so sandbox issue numbers cannot collide with live repositories. */
function defeatedIssueKey(repoSlug: string | null, monster: MonsterEntity): string | null {
  return monster.id > 0 && repoSlug ? `issue:${repoSlug}:${monster.id}` : null;
}

/** Open-issue monsters that have not been defeated yet, with the dummy fallback when empty. */
function pendingMonsters(
  openIssues: RawIssue[],
  processedIds: Set<string>,
  repoSlug: string | null
): MonsterEntity[] {
  return buildMonsterQueue(openIssues).filter((monster) => {
    const key = defeatedIssueKey(repoSlug, monster);
    return !key || !processedIds.has(key);
  });
}

function combatState(
  queue: MonsterEntity[]
): Pick<GameStoreState, 'activeMonster' | 'monsterQueue'> {
  return { activeMonster: queue[0] ?? createTrainingDummy(), monsterQueue: queue.slice(1) };
}

interface DamageOutcome {
  activeMonster: MonsterEntity;
  monsterQueue: MonsterEntity[];
  defeated: MonsterEntity | null;
}

/** Apply damage to the active monster, defeating it and advancing the queue at zero HP. */
function damageMonster(
  monster: MonsterEntity | null,
  queue: MonsterEntity[],
  damage: number
): DamageOutcome | null {
  if (!monster) return null;

  const hp = Math.max(0, monster.hp - damage);
  if (hp > 0) return { activeMonster: { ...monster, hp }, monsterQueue: queue, defeated: null };

  const [nextMonster, ...rest] = queue;
  return {
    activeMonster: nextMonster ?? createTrainingDummy(),
    monsterQueue: rest,
    defeated: monster,
  };
}

interface AttackResult {
  hero: HeroState;
  activeMonster: MonsterEntity | null;
  monsterQueue: MonsterEntity[];
  processedIds: Set<string>;
  events: CombatEvent[];
  logEntries: CombatLogEntry[];
}

/** Resolve one sandbox attack: XP, level ups, damage, monster defeat, and log entries. */
function resolveAttack(
  state: GameStoreState,
  xp: number,
  damage: number,
  logEntry: CombatLogEntry,
  timestamp: number
): AttackResult {
  const hero = awardXp(state.hero, xp);
  const outcome = damageMonster(state.activeMonster, state.monsterQueue, damage);
  const events: CombatEvent[] = [
    { type: 'xpGain', xp, timestamp },
    { type: 'heroAttack', damage, timestamp },
  ];
  const logEntries: CombatLogEntry[] = [logEntry];

  if (hero.level > state.hero.level) {
    events.push({ type: 'levelUp', level: hero.level, timestamp });
    logEntries.unshift(createLogEntry('combat.levelUp', { hero: hero.name, level: hero.level }));
  }

  if (!outcome) {
    return {
      hero,
      activeMonster: state.activeMonster,
      monsterQueue: state.monsterQueue,
      processedIds: state.processedIds,
      events,
      logEntries,
    };
  }

  const { activeMonster, monsterQueue, defeated } = outcome;
  if (!defeated) {
    return {
      hero,
      activeMonster,
      monsterQueue,
      processedIds: state.processedIds,
      events,
      logEntries,
    };
  }

  events.push({ type: 'monsterDefeated', gold: defeated.goldReward, timestamp });
  logEntries.unshift(
    createLogEntry('combat.monsterDefeated', {
      monster: defeated.name,
      gold: defeated.goldReward,
    })
  );

  const defeatedKey = defeatedIssueKey(state.repoSlug, defeated);

  return {
    hero: { ...hero, gold: hero.gold + defeated.goldReward },
    activeMonster,
    monsterQueue,
    processedIds: defeatedKey ? new Set([...state.processedIds, defeatedKey]) : state.processedIds,
    events,
    logEntries,
  };
}

interface MappedRepo {
  hero: HeroState;
  processedIds: Set<string>;
  activeMonster: MonsterEntity | null;
  monsterQueue: MonsterEntity[];
  dungeonSeed: DungeonSeed;
  passives: DeveloperPassives;
  events: CombatEvent[];
  logEntries: CombatLogEntry[];
}

function mapRepoData(data: RepoData, hero: HeroState, processedIds: Set<string>): MappedRepo {
  const newCommits = data.commits.filter((commit) => !processedIds.has(commit.sha));
  const newPrs = data.mergedPrs.filter((pr) => !processedIds.has(String(pr.id)));
  const passives = calculatePassives(data);
  const { totalXp: rawXp, newProcessedIds } = calculateXp(
    data.commits,
    data.mergedPrs,
    processedIds
  );
  const totalXp = Math.round(rawXp * passives.xpMultiplier);

  const maxHp = Math.round(
    calculateMaxHp(
    data.closedIssueCount,
    data.closedIssueCount + data.openIssueCount,
      data.hasReadme,
      data.hasCiWorkflows
    ) *
      (1 + passives.maxHpBonus)
  );

  const queue = pendingMonsters(data.openIssues, processedIds, data.slug);
  const xp = hero.xp + totalXp;
  const level = Math.max(levelFromXp(xp), calculateRepoLevel(data));
  const events = mapToCombatEvents(newCommits, newPrs, []);
  const dungeonSeed = buildDungeonSeed({
    repo: data.slug,
    ref: 'HEAD',
    defaultBranch: data.defaultBranch,
    branchCommits: data.branchCommits,
    tree: data.tree,
    commits: data.commits,
    openIssues: data.openIssues,
    mergedPrs: data.mergedPrs,
    openPrs: data.openPrs,
  });
  const logEntries: CombatLogEntry[] = [
    ...newCommits.map((commit) =>
      createLogEntry('combat.commitXp', {
        sha: commit.sha.slice(0, 7),
        xp: commitXp(commit),
      })
    ),
    ...newPrs.map((pr) => createLogEntry('combat.prXp', { number: pr.number, xp: PR_XP })),
  ];

  if (level > hero.level) {
    events.push({ type: 'levelUp', level, timestamp: Date.now() });
    logEntries.unshift(createLogEntry('combat.levelUp', { hero: hero.name, level }));
  }

  return {
    hero: {
      ...hero,
      xp,
      level,
      hp: maxHp,
      maxHp,
      weaponClass: deriveWeaponClass(data.primaryLanguage),
    },
    processedIds: newProcessedIds,
    passives,
    ...combatState(queue),
    dungeonSeed,
    events,
    logEntries,
  };
}

export const useGameStore = create<GameStoreState>()(
  persist<GameStoreState, [], [], PersistedGameState>(
    (set, get) => ({
      ...initialData(),

      connect: async (slug, pat) => {
        setSandboxMode(false);
        const data = await fetchRepoData(slug, pat);
        if (pat) sessionStorage.setItem(PAT_STORAGE_KEY, pat);

        const mapped = mapRepoData(data, get().hero, get().processedIds);
        set((state) => ({
          repoSlug: data.slug,
          connected: true,
          sandboxMode: false,
          hero: { ...mapped.hero, name: get().githubUser?.login ?? mapped.hero.name },
          activeMonster: mapped.activeMonster,
          monsterQueue: mapped.monsterQueue,
          processedIds: mapped.processedIds,
          dungeonSeed: mapped.dungeonSeed,
          ...initialRoomState(mapped.dungeonSeed),
          pendingEvents: [...state.pendingEvents, ...mapped.events],
          combatLog: [...mapped.logEntries, ...state.combatLog].slice(0, MAX_LOG_ENTRIES),
        }));
      },

      launchSandbox: () => {
        setSandboxMode(true);
        sessionStorage.removeItem(PAT_STORAGE_KEY);
        const data = getSandboxData();
        const mapped = mapRepoData(data, get().hero, get().processedIds);
        set((state) => ({
          repoSlug: data.slug,
          connected: true,
          sandboxMode: true,
          hero: { ...mapped.hero, name: get().githubUser?.login ?? mapped.hero.name },
          activeMonster: mapped.activeMonster,
          monsterQueue: mapped.monsterQueue,
          processedIds: mapped.processedIds,
          dungeonSeed: mapped.dungeonSeed,
          ...initialRoomState(mapped.dungeonSeed),
          pendingEvents: [...state.pendingEvents, ...mapped.events],
          combatLog: [...mapped.logEntries, ...state.combatLog].slice(0, MAX_LOG_ENTRIES),
        }));
      },

      simulateCommit: () => {
        const state = get();
        if (!state.sandboxMode) return;

        const data = getSandboxData();
        const commit = data.commits[Math.floor(Math.random() * data.commits.length)];
        if (!commit) return;

        const xp = commitXp(commit);
        const timestamp = Date.now();
        const result = resolveAttack(
          state,
          xp,
          xp,
          createLogEntry('combat.commitXp', { sha: commit.sha.slice(0, 7), xp }),
          timestamp
        );

        set({
          hero: result.hero,
          activeMonster: result.activeMonster,
          monsterQueue: result.monsterQueue,
          processedIds: result.processedIds,
          attacking: true,
          pendingEvents: [...state.pendingEvents, ...result.events],
          combatLog: [...result.logEntries, ...state.combatLog].slice(0, MAX_LOG_ENTRIES),
        });
      },

      simulatePrMerge: () => {
        const state = get();
        if (!state.sandboxMode) return;

        const pr = getSandboxData().mergedPrs[0];
        if (!pr) return;

        const timestamp = Date.now();
        const result = resolveAttack(
          state,
          PR_XP,
          PR_XP,
          createLogEntry('combat.prXp', { number: pr.number, xp: PR_XP }),
          timestamp
        );

        set({
          hero: result.hero,
          activeMonster: result.activeMonster,
          monsterQueue: result.monsterQueue,
          processedIds: result.processedIds,
          attacking: true,
          pendingEvents: [...state.pendingEvents, ...result.events],
          combatLog: [...result.logEntries, ...state.combatLog].slice(0, MAX_LOG_ENTRIES),
        });
      },

      simulateIssueClose: () => {
        const state = get();
        if (!state.sandboxMode) return;

        const monster = state.activeMonster;
        if (!monster) return;

        const [nextMonster, ...rest] = state.monsterQueue;
        const timestamp = Date.now();
        const defeatedKey = defeatedIssueKey(state.repoSlug, monster);
        const processedIds = defeatedKey
          ? new Set([...state.processedIds, defeatedKey])
          : state.processedIds;

        set({
          hero: { ...state.hero, gold: state.hero.gold + monster.goldReward },
          activeMonster: nextMonster ?? createTrainingDummy(),
          monsterQueue: rest,
          processedIds,
          pendingEvents: [
            ...state.pendingEvents,
            { type: 'monsterDefeated', gold: monster.goldReward, timestamp },
          ],
          combatLog: [
            createLogEntry('combat.monsterDefeated', {
              monster: monster.name,
              gold: monster.goldReward,
            }),
            ...state.combatLog,
          ].slice(0, MAX_LOG_ENTRIES),
        });
      },

      setMuted: (muted) => set({ muted }),

      setAttacking: (attacking) => set({ attacking }),

      addCombatLogEntry: (entry) =>
        set((state) => ({
          combatLog: [entry, ...state.combatLog].slice(0, MAX_LOG_ENTRIES),
        })),

      damageHero: (damage, monsterName) => {
        const state = get();
        const reduced = Math.max(1, Math.round(damage * (1 - state.passives.damageReduction)));
        const hp = Math.max(0, state.hero.hp - reduced);
        const defeated = hp === 0;
        const attackLog = createLogEntry('combat.monsterAttacks', {
          monster: monsterName,
          damage: reduced,
        });
        const logEntries = defeated
          ? [createLogEntry('combat.heroDefeated', { hero: state.hero.name }), attackLog]
          : [attackLog];

        set({
          hero: { ...state.hero, hp: defeated ? state.hero.maxHp : hp },
          combatLog: [...logEntries, ...state.combatLog].slice(0, MAX_LOG_ENTRIES),
        });
        return defeated;
      },

      upgradeStat: (stat) => {
        const state = get();
        const cost = 3 + state.runStats[stat] * 2;
        if (state.hero.shards < cost) return;
        const runStats = { ...state.runStats, [stat]: state.runStats[stat] + 1 };
        const maxEnergy = 100 + runStats.energy * 10;
        set({
          hero: { ...state.hero, shards: state.hero.shards - cost },
          runStats,
          maxEnergy,
          energy: Math.min(maxEnergy, state.energy),
        });
      },

      healHero: (amount) =>
        set((state) => ({
          hero: { ...state.hero, hp: Math.min(state.hero.maxHp, state.hero.hp + amount) },
        })),

      setEnergy: (energy) =>
        set((state) => ({ energy: Math.max(0, Math.min(state.maxEnergy, energy)) })),

      spendEnergy: (amount) => {
        const state = get();
        if (state.energy < amount) return false;
        set({ energy: state.energy - amount });
        return true;
      },

      setSkillCooldowns: (skillCooldowns) => set({ skillCooldowns }),

      loadGitHubSession: async () => {
        const user = await fetchServerSession();
        if (!user) {
          set({ githubUser: null, repositories: [] });
          return;
        }
        const repositories = await fetchUserRepos();
        set({ githubUser: user, repositories });
      },

      loadCloudProgress: async () => {
        const progress = await fetchCloudProgress();
        if (!progress) return;
        set((state) => ({
          hero: {
            ...state.hero,
            level: progress.level,
            xp: progress.xp,
            gold: progress.gold,
            shards: progress.shards,
          },
          bestiary: progress.bestiary,
        }));
      },

      saveCloudProgress: async () => {
        const state = get();
        if (!state.githubUser) return;
        await saveCloudProgress({
          level: state.hero.level,
          xp: state.hero.xp,
          gold: state.hero.gold,
          shards: state.hero.shards,
          bestiary: state.bestiary,
        });
      },

      recordBestiary: (entry) =>
        set((state) => {
          const existing = state.bestiary.find((item) => item.enemyKey === entry.enemyKey);
          if (existing) {
            return {
              bestiary: state.bestiary.map((item) =>
                item.enemyKey === entry.enemyKey
                  ? { ...item, defeats: item.defeats + 1, name: entry.name }
                  : item
              ),
            };
          }
          return { bestiary: [{ ...entry, defeats: 1 }, ...state.bestiary] };
        }),

      applyLiveEvent: (event) => {
        const state = get();
        state.addCombatLogEntry(createLogEntry('combat.liveEvent', { event }));
        if (event === 'supply') state.healHero(Math.round(state.hero.maxHp * 0.25));
        if (event === 'boss.critical') state.damageActiveMonster(150);
        if (event === 'vault') state.awardLoot(0, 50, 5, 'Release vault');
        if (event === 'ambush') state.damageHero(10, 'Ambush');
      },

      signOut: async () => {
        try {
          await fetch('/api/auth/logout', { method: 'POST' });
        } catch {
          // Local client-only mode has no server session.
        }
        set({ githubUser: null, repositories: [] });
        get().disconnect();
      },

      enterRoom: (roomId) =>
        set((state) => ({
          currentRoomId: roomId,
          visitedRoomIds: state.visitedRoomIds.includes(roomId)
            ? state.visitedRoomIds
            : [...state.visitedRoomIds, roomId],
        })),

      damageActiveMonster: (damage) => {
        const state = get();
        const outcome = damageMonster(state.activeMonster, state.monsterQueue, damage);
        if (!outcome) return { defeated: false, monster: null };

        if (!outcome.defeated) {
          set({ activeMonster: outcome.activeMonster });
          return { defeated: false, monster: null };
        }

        const defeated = outcome.defeated;
        const defeatedKey = defeatedIssueKey(state.repoSlug, defeated);
        const processedIds = defeatedKey
          ? new Set([...state.processedIds, defeatedKey])
          : state.processedIds;

        set({
          hero: { ...state.hero, gold: state.hero.gold + Math.round(defeated.goldReward * (1 + state.passives.goldBonus)) },
          activeMonster: outcome.activeMonster,
          monsterQueue: outcome.monsterQueue,
          processedIds,
          pendingEvents: [
            ...state.pendingEvents,
            { type: 'monsterDefeated', gold: defeated.goldReward, timestamp: Date.now() },
          ],
          combatLog: [
            createLogEntry('combat.monsterDefeated', {
              monster: defeated.name,
              gold: defeated.goldReward,
            }),
            ...state.combatLog,
          ].slice(0, MAX_LOG_ENTRIES),
        });

        return { defeated: true, monster: defeated };
      },

      awardLoot: (xp, gold, shards, monsterName) => {
        const state = get();
        const hero = awardXp(state.hero, xp);
        const logEntries: CombatLogEntry[] = [
          createLogEntry('combat.mobDefeated', { monster: monsterName, xp, gold, shards }),
        ];
        if (hero.level > state.hero.level) {
          logEntries.unshift(
            createLogEntry('combat.levelUp', { hero: hero.name, level: hero.level })
          );
        }

        set({
          hero: {
            ...hero,
            gold: hero.gold + Math.round(gold * (1 + state.passives.goldBonus)),
            shards: hero.shards + shards,
          },
          combatLog: [...logEntries, ...state.combatLog].slice(0, MAX_LOG_ENTRIES),
        });
      },

      advanceMonsterQueue: () => {
        const [nextMonster, ...rest] = get().monsterQueue;
        if (!nextMonster) return;
        set({ activeMonster: nextMonster, monsterQueue: rest });
      },

      drainCombatEvents: () => {
        const events = get().pendingEvents;
        if (events.length === 0) return [];
        set({ pendingEvents: [] });
        return events;
      },

      disconnect: () => {
        setSandboxMode(false);
        sessionStorage.removeItem(PAT_STORAGE_KEY);
        set({
          repoSlug: null,
          connected: false,
          sandboxMode: false,
          monsterQueue: [],
          activeMonster: null,
          combatLog: [],
          pendingEvents: [],
          dungeonSeed: null,
          currentRoomId: null,
          visitedRoomIds: [],
          bestiary: [],
          runStats: { damage: 0, attackSpeed: 0, defense: 0, energy: 0 },
          passives: {
            xpMultiplier: 1,
            goldBonus: 0,
            damageReduction: 0,
            maxHpBonus: 0,
            title: 'Adventurer',
          },
          energy: 100,
          maxEnergy: 100,
          skillCooldowns: { revert: 0, forcePush: 0, cherryPick: 0 },
          attacking: false,
        });
      },

      reset: () => {
        setSandboxMode(false);
        sessionStorage.removeItem(PAT_STORAGE_KEY);
        localStorage.removeItem(STORE_STORAGE_KEY);
        set(initialData());
      },
    }),
    {
      name: STORE_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedGameState => ({
        repoSlug: state.repoSlug,
        connected: state.connected,
        sandboxMode: state.sandboxMode,
        hero: state.hero,
        muted: state.muted,
        processedIds: [...state.processedIds],
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<PersistedGameState> | undefined;
        const processedIds = new Set(saved?.processedIds ?? []);
        const merged = {
          ...current,
          ...saved,
          processedIds,
          hero: { ...current.hero, ...saved?.hero, shards: saved?.hero?.shards ?? 0 },
        };

        if (!merged.connected) return merged;
        if (!merged.sandboxMode) return { ...merged, connected: false, dungeonSeed: null };

        const sandbox = getSandboxData();
        const queue = pendingMonsters(sandbox.openIssues, processedIds, merged.repoSlug);
        const dungeonSeed = buildDungeonSeed({
          repo: sandbox.slug,
          ref: 'HEAD',
          tree: sandbox.tree,
          commits: sandbox.commits,
          openIssues: sandbox.openIssues,
        });
        return {
          ...merged,
          ...combatState(queue),
          dungeonSeed,
          ...initialRoomState(dungeonSeed),
        };
      },
    }
  )
);
