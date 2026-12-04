import { describe, expect, it } from 'vitest';
import {
  acidPoolPositions,
  bossProfile,
  bossAttackInterval,
  bossPatternFor,
  bossPhaseForHp,
  bossTelegraphDuration,
  chargeLane,
  pointInChargeLane,
} from './boss';

describe('bossPhaseForHp', () => {
  it('switches to phase 2 at or below half HP', () => {
    expect(bossPhaseForHp(750, 750)).toBe(1);
    expect(bossPhaseForHp(376, 750)).toBe(1);
    expect(bossPhaseForHp(375, 750)).toBe(2);
    expect(bossPhaseForHp(0, 750)).toBe(2);
  });
});

describe('boss timing', () => {
  it('attacks faster in phase 2', () => {
    expect(bossAttackInterval(1)).toBeGreaterThan(bossAttackInterval(2));
    expect(bossTelegraphDuration(1)).toBeGreaterThan(bossTelegraphDuration(2));
  });
});

describe('bossPatternFor', () => {
  it('alternates charge and pool', () => {
    expect([0, 1, 2, 3].map(bossPatternFor)).toEqual(['charge', 'pool', 'charge', 'pool']);
  });
});

describe('chargeLane', () => {
  it('centers the lane and computes length and angle', () => {
    const lane = chargeLane({ x: 100, y: 100 }, { x: 200, y: 100 });

    expect(lane).toMatchObject({ x: 150, y: 100, length: 100, angle: 0, width: 42 });
  });

  it('computes a vertical lane', () => {
    const lane = chargeLane({ x: 0, y: 0 }, { x: 0, y: 100 });

    expect(lane.length).toBe(100);
    expect(lane.angle).toBe(90);
  });
});

describe('pointInChargeLane', () => {
  const from = { x: 0, y: 0 };
  const to = { x: 100, y: 0 };

  it('accepts points along the lane', () => {
    expect(pointInChargeLane({ x: 50, y: 10 }, from, to, 42)).toBe(true);
    expect(pointInChargeLane({ x: 0, y: 0 }, from, to, 42)).toBe(true);
    expect(pointInChargeLane({ x: 100, y: 0 }, from, to, 42)).toBe(true);
  });

  it('rejects points outside the width or beyond the segment', () => {
    expect(pointInChargeLane({ x: 50, y: 30 }, from, to, 42)).toBe(false);
    expect(pointInChargeLane({ x: 140, y: 0 }, from, to, 42)).toBe(false);
  });
});

describe('acidPoolPositions', () => {
  const target = { x: 100, y: 100 };

  it('creates three pools in phase 1 and five in phase 2', () => {
    expect(acidPoolPositions(target, 1)).toHaveLength(3);
    expect(acidPoolPositions(target, 2)).toHaveLength(5);
  });

  it('always includes the target position', () => {
    expect(acidPoolPositions(target, 1)[0]).toEqual(target);
    expect(acidPoolPositions(target, 2)[0]).toEqual(target);
  });
});

describe('bossProfile', () => {
  it('makes the wraith faster and the slime softer', () => {
    expect(bossProfile('backlogWraith').intervalScale).toBeLessThan(1);
    expect(bossProfile('debtSlime').damageScale).toBeLessThan(1);
    expect(bossProfile('trainingDummy').damageScale).toBeLessThan(1);
  });
});
