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

const SPACING_X = 40;
const SPACING_Y = 28;
const PADDING = 16;

/** Lay out rooms by BFS depth from the hub, so branch chains look like the repository graph. */
export function buildMinimapLayout(seed: DungeonSeed): MinimapLayout {
  const nodes: MinimapNode[] = seed.rooms.map((room) => ({
    id: room.id,
    x: 0,
    y: 0,
    isBoss: room.isBossRoom,
  }));
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const adjacency = new Map<string, string[]>();

  for (const room of seed.rooms) {
    const links = new Set<string>();
    for (const target of room.connections) links.add(target);
    adjacency.set(room.id, [...links]);
  }

  const depth = new Map<string, number>();
  const hub = seed.rooms[0]?.id;
  if (hub) {
    depth.set(hub, 0);
    const queue = [hub];
    while (queue.length > 0) {
      const current = queue.shift();
      if (!current) break;
      for (const next of adjacency.get(current) ?? []) {
        if (depth.has(next)) continue;
        depth.set(next, (depth.get(current) ?? 0) + 1);
        queue.push(next);
      }
    }
  }

  const groups = new Map<number, string[]>();
  for (const node of nodes) {
    const level = depth.get(node.id) ?? 0;
    const group = groups.get(level) ?? [];
    group.push(node.id);
    groups.set(level, group);
  }

  for (const [level, ids] of groups) {
    ids.forEach((id, row) => {
      const node = byId.get(id);
      if (!node) return;
      node.x = PADDING + level * SPACING_X;
      node.y = PADDING + row * SPACING_Y;
    });
  }

  const maxDepth = Math.max(0, ...groups.keys());
  const maxRows = Math.max(1, ...[...groups.values()].map((group) => group.length));
  const seen = new Set<string>();
  const edges: MinimapEdge[] = [];

  for (const room of seed.rooms) {
    const from = byId.get(room.id);
    if (!from) continue;
    for (const target of room.connections) {
      const to = byId.get(target);
      if (!to) continue;
      const key = [room.id, target].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from: room.id, to: target, x1: from.x, y1: from.y, x2: to.x, y2: to.y });
    }
  }

  return {
    width: PADDING * 2 + maxDepth * SPACING_X,
    height: PADDING * 2 + (maxRows - 1) * SPACING_Y,
    nodes,
    edges,
  };
}
