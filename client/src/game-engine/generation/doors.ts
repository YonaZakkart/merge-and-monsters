import type { DungeonSeed } from '../../shared/contracts';

export type DoorSide = 'west' | 'east' | 'north' | 'south';

export interface DoorLink {
  roomId: string;
  side: DoorSide;
}

const SIDES: DoorSide[] = ['west', 'east', 'north', 'south'];

/**
 * Assign a wall side to every connection of a room. Rooms with one connection
 * use the side that points toward the target; rooms with several connections
 * use west, east, north, south in order.
 */
export function doorLinksFor(seed: DungeonSeed, roomIndex: number): DoorLink[] {
  const room = seed.rooms[roomIndex];
  if (!room) return [];

  return room.connections.map((roomId, index) => {
    const targetIndex = seed.rooms.findIndex((candidate) => candidate.id === roomId);
    const side =
      room.connections.length === 1
        ? targetIndex > roomIndex
          ? 'east'
          : 'west'
        : (SIDES[index] ?? 'south');

    return { roomId, side };
  });
}

/** The side of `roomIndex` that leads back to `fromRoomId`, if connected. */
export function entrySideFor(
  seed: DungeonSeed,
  roomIndex: number,
  fromRoomId: string | null
): DoorSide | null {
  if (!fromRoomId) return null;
  const link = doorLinksFor(seed, roomIndex).find((door) => door.roomId === fromRoomId);
  return link?.side ?? null;
}
