import { describe, expect, it } from 'vitest';
import type { DungeonSeed, RoomSeed } from '../../shared/contracts';
import { buildMinimapLayout } from './minimap';

function room(id: string, connections: string[], isBossRoom = false): RoomSeed {
  return {
    id,
    biome: isBossRoom ? 'boss' : 'source',
    sourcePath: id,
    difficulty: 1,
    connections,
    mobs: [],
    isBossRoom,
  };
}

function seed(): DungeonSeed {
  return {
    id: 'octo/repo@HEAD',
    repo: 'octo/repo',
    ref: 'HEAD',
    seed: 'deadbeef',
    boss: null,
    rooms: [
      room('room-0', ['room-1']),
      room('room-1', ['room-0', 'room-2', 'room-3']),
      room('room-2', ['room-1', 'room-3']),
      room('room-3', ['room-2', 'room-4', 'room-1']),
      room('room-4', ['room-3', 'room-5']),
      room('room-5', ['room-4', 'room-6']),
      room('room-6', ['room-5', 'room-7']),
      room('room-7', ['room-6'], true),
    ],
  };
}

describe('buildMinimapLayout', () => {
  it('places every room once and marks the boss', () => {
    const layout = buildMinimapLayout(seed());

    expect(layout.nodes).toHaveLength(8);
    expect(layout.nodes.filter((node) => node.isBoss)).toHaveLength(1);
    expect(layout.nodes.at(-1)?.isBoss).toBe(true);
    expect(new Set(layout.nodes.map((node) => `${node.x}:${node.y}`)).size).toBe(8);
  });

  it('deduplicates edges and keeps the branch', () => {
    const layout = buildMinimapLayout(seed());
    const keys = layout.edges.map((edge) => [edge.from, edge.to].sort().join('|'));

    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain('room-1|room-3');
    expect(layout.edges).toHaveLength(8);
  });

  it('is deterministic', () => {
    expect(buildMinimapLayout(seed())).toEqual(buildMinimapLayout(seed()));
  });

  it('keeps nodes inside the viewBox', () => {
    const layout = buildMinimapLayout(seed());

    for (const node of layout.nodes) {
      expect(node.x).toBeGreaterThan(0);
      expect(node.x).toBeLessThan(layout.width);
      expect(node.y).toBeGreaterThan(0);
      expect(node.y).toBeLessThan(layout.height);
    }
  });
});
