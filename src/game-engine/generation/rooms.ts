import type { RoomSeed } from '../../shared/contracts';
import { createRng, hashString } from '../../shared/random';

export const DEFAULT_ROOM_WIDTH = 25;
export const DEFAULT_ROOM_HEIGHT = 15;

export interface TilePoint {
  x: number;
  y: number;
}

export interface RoomLayout {
  width: number;
  height: number;
  /** `#` is a wall, `.` is walkable floor. */
  tiles: string[];
  playerSpawn: TilePoint;
  mobSpawns: TilePoint[];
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
  height = DEFAULT_ROOM_HEIGHT
): RoomLayout {
  const rng = createRng(hashString(`${seed}:${room.id}`));
  const grid = floorGrid(width, height);
  const playerSpawn = { x: 2, y: Math.floor(height / 2) };

  const pillarCount = 2 + Math.floor(rng() * 3);
  for (let index = 0; index < pillarCount; index += 1) {
    const x = 4 + Math.floor(rng() * (width - 9));
    const y = 2 + Math.floor(rng() * (height - 4));
    if (distance({ x, y }, playerSpawn) > 3) grid[y][x] = '#';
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
  };
}
