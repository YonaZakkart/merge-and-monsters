import type { RoomSeed } from '../../shared/contracts';
import { createRng, hashString } from '../../shared/random';
import type { DoorLink, DoorSide } from './doors';

export const DEFAULT_ROOM_WIDTH = 25;
export const DEFAULT_ROOM_HEIGHT = 15;

export interface TilePoint {
  x: number;
  y: number;
}

export interface DoorPlacement {
  roomId: string;
  side: DoorSide;
  x: number;
  y: number;
}

export interface RoomLayout {
  width: number;
  height: number;
  /** `#` is a wall, `.` is walkable floor, `D` is a door. */
  tiles: string[];
  playerSpawn: TilePoint;
  mobSpawns: TilePoint[];
  doors: DoorPlacement[];
}

function floorGrid(width: number, height: number): string[][] {
  return Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, column) => {
      const border = row === 0 || column === 0 || row === height - 1 || column === width - 1;
      return border ? '#' : '.';
    })
  );
}

function isFloor(grid: string[][], point: TilePoint): boolean {
  return grid[point.y]?.[point.x] === '.';
}

function distance(a: TilePoint, b: TilePoint): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * Build a deterministic room layout from the room seed. The layout is a bordered
 * rectangle with a few pillars and one spawn point per mob.
 */
export function generateRoomLayout(
  seed: string,
  room: RoomSeed,
  width = DEFAULT_ROOM_WIDTH,
  height = DEFAULT_ROOM_HEIGHT,
  doorLinks: DoorLink[] = []
): RoomLayout {
  const rng = createRng(hashString(`${seed}:${room.id}`));
  const grid = floorGrid(width, height);
  const playerSpawn = { x: 2, y: Math.floor(height / 2) };

  const pillarCount = room.isBossRoom ? 0 : 2 + Math.floor(rng() * 3);
  for (let index = 0; index < pillarCount; index += 1) {
    const x = 4 + Math.floor(rng() * (width - 9));
    const y = 2 + Math.floor(rng() * (height - 4));
    if (distance({ x, y }, playerSpawn) > 3) grid[y][x] = '#';
  }

  const doors: DoorPlacement[] = [];
  const midX = Math.floor(width / 2);
  const midY = Math.floor(height / 2);

  for (const link of doorLinks.slice(0, 4)) {
    const position =
      link.side === 'west'
        ? { x: 0, y: midY }
        : link.side === 'east'
          ? { x: width - 1, y: midY }
          : link.side === 'north'
            ? { x: midX, y: 0 }
            : { x: midX, y: height - 1 };

    grid[position.y][position.x] = 'D';
    doors.push({ roomId: link.roomId, side: link.side, ...position });

    if (link.side === 'west' || link.side === 'east') {
      const x = link.side === 'west' ? 1 : width - 2;
      for (let y = midY - 1; y <= midY + 1; y += 1) {
        if (grid[y]?.[x] === '#') grid[y][x] = '.';
      }
    } else {
      const y = link.side === 'north' ? 1 : height - 2;
      for (let x = midX - 1; x <= midX + 1; x += 1) {
        if (grid[y]?.[x] === '#') grid[y][x] = '.';
      }
    }
  }

  const mobSpawns: TilePoint[] = [];
  const candidates: TilePoint[] = [];
  for (let y = 2; y < height - 2; y += 1) {
    for (let x = Math.floor(width / 2); x < width - 2; x += 1) {
      const point = { x, y };
      if (isFloor(grid, point) && distance(point, playerSpawn) > 4) candidates.push(point);
    }
  }

  const mobCount = room.isBossRoom ? 0 : room.mobs.length;
  for (let index = 0; index < mobCount; index += 1) {
    const available = candidates.filter((candidate) =>
      mobSpawns.every((spawn) => distance(spawn, candidate) > 1)
    );
    const pool = available.length > 0 ? available : candidates;
    if (pool.length === 0) break;
    const chosen = pool[Math.floor(rng() * pool.length)];
    if (chosen) mobSpawns.push(chosen);
  }

  return {
    width,
    height,
    tiles: grid.map((row) => row.join('')),
    playerSpawn,
    mobSpawns,
    doors,
  };
}

/** Spawn just inside the door on `side`, or the default spawn when it is blocked. */
export function doorSpawn(layout: RoomLayout, side: DoorSide): TilePoint {
  const midX = Math.floor(layout.width / 2);
  const midY = Math.floor(layout.height / 2);
  const candidate =
    side === 'west'
      ? { x: 2, y: midY }
      : side === 'east'
        ? { x: layout.width - 3, y: midY }
        : side === 'north'
          ? { x: midX, y: 2 }
          : { x: midX, y: layout.height - 3 };

  return layout.tiles[candidate.y]?.[candidate.x] === '.' ? candidate : layout.playerSpawn;
}
