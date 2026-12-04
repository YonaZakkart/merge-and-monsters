import { describe, expect, it } from 'vitest';
import { createStressMobs, stressSpawnPoints } from './stress';

describe('stressSpawnPoints', () => {
  it('creates the requested number of distinct points inside the room', () => {
    const points = stressSpawnPoints(30, 25, 15);

    expect(points).toHaveLength(30);
    expect(new Set(points.map((point) => `${point.x}:${point.y}`)).size).toBe(30);

    for (const point of points) {
      expect(point.x).toBeGreaterThan(1);
      expect(point.x).toBeLessThan(24);
      expect(point.y).toBeGreaterThan(1);
      expect(point.y).toBeLessThan(14);
    }
  });

  it('is deterministic', () => {
    expect(stressSpawnPoints(10, 25, 15)).toEqual(stressSpawnPoints(10, 25, 15));
  });
});

describe('createStressMobs', () => {
  it('creates free generic mobs', () => {
    const mobs = createStressMobs(3);

    expect(mobs).toHaveLength(3);
    expect(mobs[0]?.name).toBe('Stress Mob');
    expect(mobs.every((mob) => mob.xp === 0 && mob.gold === 0 && mob.shards === 0)).toBe(true);
  });
});
