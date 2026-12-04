import { describe, expect, it } from 'vitest';
import type { DungeonSeed, RoomSeed } from '../../shared/contracts';
import { doorLinksFor, entrySideFor } from './doors';

function room(id: string, connections: string[]): RoomSeed {
  return {
    id,
    biome: 'source',
    sourcePath: id,
    difficulty: 1,
    connections,
    mobs: [],
    isBossRoom: false,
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
      room('room-4', ['room-3']),
    ],
  };
}

describe('doorLinksFor', () => {
  it('points a single door toward the connected room', () => {
    expect(doorLinksFor(seed(), 0)).toEqual([{ roomId: 'room-1', side: 'east' }]);
    expect(doorLinksFor(seed(), 4)).toEqual([{ roomId: 'room-3', side: 'west' }]);
  });

  it('assigns west, east, north, south to multiple connections', () => {
    expect(doorLinksFor(seed(), 1)).toEqual([
      { roomId: 'room-0', side: 'west' },
      { roomId: 'room-2', side: 'east' },
      { roomId: 'room-3', side: 'north' },
    ]);
  });
});

describe('entrySideFor', () => {
  it('returns the side that leads back to the previous room', () => {
    expect(entrySideFor(seed(), 1, 'room-0')).toBe('west');
    expect(entrySideFor(seed(), 1, 'room-3')).toBe('north');
  });

  it('returns null without a previous room or connection', () => {
    expect(entrySideFor(seed(), 1, null)).toBeNull();
    expect(entrySideFor(seed(), 1, 'room-4')).toBeNull();
  });
});
