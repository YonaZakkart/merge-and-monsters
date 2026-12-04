import type { MonsterArchetype } from '@mm/shared';

export type BossPhase = 1 | 2;
export type BossPattern = 'charge' | 'pool';

export interface Point {
  x: number;
  y: number;
}

export interface ChargeLane {
  x: number;
  y: number;
  length: number;
  angle: number;
  width: number;
}

/** Phase 2 starts when the boss is at or below half HP. */
export function bossPhaseForHp(hp: number, maxHp: number): BossPhase {
  if (maxHp <= 0) return 1;
  return hp <= maxHp / 2 ? 2 : 1;
}

/** Seconds between boss attacks. */
export function bossAttackInterval(phase: BossPhase): number {
  return phase === 1 ? 3.2 : 2.2;
}

/** Seconds a telegraph stays visible before the attack resolves. */
export function bossTelegraphDuration(phase: BossPhase): number {
  return phase === 1 ? 0.75 : 0.55;
}

/** Alternate patterns: charge, pool, charge, pool... */
export function bossPatternFor(index: number): BossPattern {
  return index % 2 === 0 ? 'charge' : 'pool';
}

/** Lane geometry for the charge telegraph, centered between two points. */
export function chargeLane(from: Point, to: Point, width = 42): ChargeLane {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return {
    x: (from.x + to.x) / 2,
    y: (from.y + to.y) / 2,
    length: Math.hypot(dx, dy),
    angle: (Math.atan2(dy, dx) * 180) / Math.PI,
    width,
  };
}

/** True when a point is inside the charge lane's width along its segment. */
export function pointInChargeLane(point: Point, from: Point, to: Point, width = 42): boolean {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(point.x - from.x, point.y - from.y) <= width / 2;

  const t = Math.max(
    0,
    Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / lengthSquared)
  );
  const projectedX = from.x + t * dx;
  const projectedY = from.y + t * dy;
  return Math.hypot(point.x - projectedX, point.y - projectedY) <= width / 2;
}

/** Acid pool positions around the player's telegraph position. */
export function acidPoolPositions(target: Point, phase: BossPhase): Point[] {
  const spread = 44;
  if (phase === 1) {
    return [target, { x: target.x + spread, y: target.y }, { x: target.x - spread, y: target.y }];
  }

  return [
    target,
    { x: target.x + spread, y: target.y },
    { x: target.x - spread, y: target.y },
    { x: target.x, y: target.y + spread },
    { x: target.x, y: target.y - spread },
  ];
}

export interface BossProfile {
  intervalScale: number;
  telegraphScale: number;
  damageScale: number;
}

/** Archetype modifiers for the issue boss. */
export function bossProfile(archetype: MonsterArchetype): BossProfile {
  switch (archetype) {
    case 'backlogWraith':
      return { intervalScale: 0.8, telegraphScale: 0.9, damageScale: 1.1 };
    case 'debtSlime':
      return { intervalScale: 1.0, telegraphScale: 1.0, damageScale: 0.9 };
    case 'mysteryCrawler':
      return { intervalScale: 1.1, telegraphScale: 1.1, damageScale: 0.9 };
    case 'regressionGolem':
      return { intervalScale: 1.0, telegraphScale: 1.0, damageScale: 1.0 };
    case 'trainingDummy':
      return { intervalScale: 1.4, telegraphScale: 1.2, damageScale: 0.6 };
    default:
      return { intervalScale: 1.0, telegraphScale: 1.0, damageScale: 1.0 };
  }
}
