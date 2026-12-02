import type { EnemyBlueprint } from '../../shared/contracts';

export interface StressPoint {
  x: number;
  y: number;
}

/** Deterministic spawn grid for the performance stress mode. */
export function stressSpawnPoints(count: number, width: number, height: number): StressPoint[] {
  const points: StressPoint[] = [];
  const columns = 6;
  const startX = Math.max(2, Math.floor(width * 0.45));

  for (let index = 0; index < count; index += 1) {
    points.push({
      x: Math.min(width - 2, startX + (index % columns) * 2),
      y: Math.min(height - 2, 2 + Math.floor(index / columns) * 2),
    });
  }

  return points;
}

/** Throwaway mobs used only by `?stress=N`; they award nothing. */
export function createStressMobs(count: number): EnemyBlueprint[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `stress:${index}`,
    kind: 'generic',
    name: 'Stress Mob',
    hp: 20,
    maxHp: 20,
    size: 8,
    xp: 0,
    gold: 0,
    shards: 0,
  }));
}
