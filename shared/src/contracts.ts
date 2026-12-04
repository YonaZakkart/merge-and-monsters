import type { MonsterArchetype } from './types';

/** Repository folder families that become dungeon biomes. */
export type Biome =
  | 'source'
  | 'tests'
  | 'docs'
  | 'ci'
  | 'api'
  | 'assets'
  | 'archive'
  | 'unknown'
  | 'boss'
  | 'swamp'
  | 'caves'
  | 'wasteland'
  | 'archives';

/** One entry from the GitHub tree API. */
export interface RepoTreeEntry {
  path: string;
  type: 'blob' | 'tree';
}

/** A mob or elite generated from repository activity. */
export interface EnemyBlueprint {
  id: string;
  kind: 'commit' | 'generic' | 'elite';
  name: string;
  hp: number;
  maxHp: number;
  size: number;
  xp: number;
  gold: number;
  shards: number;
  sourceUrl?: string;
}

/** The boss generated from the highest-priority open issue. */
export interface BossSeed {
  issueNumber: number;
  archetype: MonsterArchetype;
  name: string;
  hp: number;
  maxHp: number;
  labels: string[];
  ageDays: number;
  sourceUrl?: string;
}

/** Loot left by a merged pull request. */
export interface LootDrop {
  id: string;
  kind: 'gold' | 'shards';
  amount: number;
  name: string;
}

/** One room in the generated dungeon. */
export interface RoomSeed {
  id: string;
  biome: Biome;
  sourcePath: string;
  difficulty: number;
  connections: string[];
  mobs: EnemyBlueprint[];
  isBossRoom: boolean;
  elite?: EnemyBlueprint | null;
  loot?: LootDrop | null;
  traps?: number;
}

/** The deterministic dungeon contract produced by the GitHub adapter. */
export interface DungeonSeed {
  id: string;
  repo: string;
  ref: string;
  seed: string;
  rooms: RoomSeed[];
  boss: BossSeed | null;
  allies?: number;
}
