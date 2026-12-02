import { describe, expect, it } from 'vitest';
import type { RoomSeed } from '../../shared/contracts';
import { doorSpawn, generateRoomLayout } from './rooms';

function room(overrides: Partial<RoomSeed> = {}): RoomSeed {
  return {
    id: 'room-1',
    biome: 'source',
    sourcePath: 'src',
    difficulty: 3,
    connections: [],
    mobs: [],
    isBossRoom: false,
    ...overrides,
  };
}

function mob(index: number) {
  return {
    id: `mob-${index}`,
    kind: 'generic' as const,
    name: `Mob ${index}`,
    hp: 20,
    maxHp: 20,
    size: 8,
    xp: 5,
    gold: 1,
    shards: 1,
  };
}

describe('generateRoomLayout', () => {
  it('is deterministic for the same seed and room', () => {
    const seed = 'deadbeef';
    const first = generateRoomLayout(seed, room());
    const second = generateRoomLayout(seed, room());

    expect(second).toEqual(first);
  });

  it('borders the room with walls and keeps the player on floor', () => {
    const layout = generateRoomLayout('cafe', room());
    const { tiles, width, height, playerSpawn } = layout;

    expect(tiles).toHaveLength(height);
    expect(tiles.every((row) => row.length === width)).toBe(true);
    expect(tiles[0]?.split('').every((tile) => tile === '#')).toBe(true);
    expect(tiles[height - 1]?.split('').every((tile) => tile === '#')).toBe(true);
    expect(tiles[playerSpawn.y]?.[playerSpawn.x]).toBe('.');
  });

  it('creates one spawn per mob and never overlaps the player', () => {
    const layout = generateRoomLayout('beef', room({ mobs: [mob(0), mob(1), mob(2), mob(3)] }));

    expect(layout.mobSpawns).toHaveLength(4);
    for (const spawn of layout.mobSpawns) {
      expect(layout.tiles[spawn.y]?.[spawn.x]).toBe('.');
      expect(spawn).not.toEqual(layout.playerSpawn);
    }
  });

  it('does not spawn mobs in the boss room', () => {
    const layout = generateRoomLayout('boss', room({ isBossRoom: true, mobs: [mob(0)] }));

    expect(layout.mobSpawns).toHaveLength(0);
  });

  it('places one door on the border for each connection', () => {
    const layout = generateRoomLayout(
      'doors',
      room({ connections: ['room-0', 'room-2', 'room-3'] }),
      25,
      15,
      [
        { roomId: 'room-0', side: 'west' },
        { roomId: 'room-2', side: 'east' },
        { roomId: 'room-3', side: 'north' },
      ]
    );

    expect(layout.doors).toHaveLength(3);
    expect(layout.doors.map((door) => door.side)).toEqual(['west', 'east', 'north']);

    for (const door of layout.doors) {
      expect(layout.tiles[door.y]?.[door.x]).toBe('D');
      const onBorder =
        door.x === 0 || door.x === layout.width - 1 || door.y === 0 || door.y === layout.height - 1;
      expect(onBorder).toBe(true);
    }
  });

  it('spawns just inside the entry door', () => {
    const layout = generateRoomLayout('entry', room({ connections: ['room-0'] }), 25, 15, [
      { roomId: 'room-0', side: 'west' },
    ]);

    const spawn = doorSpawn(layout, 'west');
    expect(spawn).toEqual({ x: 2, y: Math.floor(15 / 2) });
    expect(layout.tiles[spawn.y]?.[spawn.x]).toBe('.');
  });
});
