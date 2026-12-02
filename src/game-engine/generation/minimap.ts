import type { DungeonSeed } from '../../shared/contracts';

export interface MinimapNode {
  id: string;
  x: number;
  y: number;
  isBoss: boolean;
}

export interface MinimapEdge {
  from: string;
  to: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface MinimapLayout {
  width: number;
  height: number;
  nodes: MinimapNode[];
  edges: MinimapEdge[];
}

const COLUMNS = 2;
const SPACING_X = 44;
const SPACING_Y = 34;
const PADDING = 16;

/**
 * Lay out the room graph as a compact snake: two columns, alternating direction
 * per row. The graph is a spine with at most one branch, so a snake keeps every
 * room visible in a narrow HUD panel.
 */
export function buildMinimapLayout(seed: DungeonSeed): MinimapLayout {
  const nodes = seed.rooms.map((room, index) => {
    const row = Math.floor(index / COLUMNS);
    const column = index % COLUMNS;
    const x = PADDING + (row % 2 === 0 ? column : COLUMNS - 1 - column) * SPACING_X;
    const y = PADDING + row * SPACING_Y;
    return { id: room.id, x, y, isBoss: room.isBossRoom };
  });

  const byId = new Map(nodes.map((node) => [node.id, node]));
  const seen = new Set<string>();
  const edges: MinimapEdge[] = [];

  for (const room of seed.rooms) {
    const from = byId.get(room.id);
    if (!from) continue;

    for (const targetId of room.connections) {
      const to = byId.get(targetId);
      if (!to) continue;

      const key = [room.id, targetId].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({
        from: room.id,
        to: targetId,
        x1: from.x,
        y1: from.y,
        x2: to.x,
        y2: to.y,
      });
    }
  }

  const rows = Math.max(1, Math.ceil(seed.rooms.length / COLUMNS));
  return {
    width: PADDING * 2 + SPACING_X,
    height: PADDING * 2 + (rows - 1) * SPACING_Y,
    nodes,
    edges,
  };
}
