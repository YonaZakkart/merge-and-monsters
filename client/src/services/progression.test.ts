import { describe, expect, it } from 'vitest';
import { getSandboxData } from './githubClient';
import { calculatePassives, calculateRepoLevel } from './telemetryMapper';

describe('repository progression', () => {
  it('derives a bounded hero level from repository health', () => {
    const level = calculateRepoLevel(getSandboxData());
    expect(level).toBeGreaterThanOrEqual(1);
    expect(level).toBeLessThanOrEqual(30);
  });

  it('derives normalized developer passives', () => {
    const passives = calculatePassives(getSandboxData());
    expect(passives.xpMultiplier).toBeGreaterThanOrEqual(1);
    expect(passives.goldBonus).toBeGreaterThanOrEqual(0);
    expect(passives.damageReduction).toBeGreaterThanOrEqual(0);
    expect(passives.maxHpBonus).toBeGreaterThanOrEqual(0);
    expect(passives.title.length).toBeGreaterThan(0);
  });
});
