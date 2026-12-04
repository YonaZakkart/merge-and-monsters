import { useTranslation } from 'react-i18next';
import { buildMinimapLayout } from '../game-engine/generation/minimap';
import { useGameStore } from '../store/useGameStore';

export function Minimap() {
  const { t } = useTranslation();
  const seed = useGameStore((state) => state.dungeonSeed);
  const currentRoomId = useGameStore((state) => state.currentRoomId);
  const visitedRoomIds = useGameStore((state) => state.visitedRoomIds);

  if (!seed) return null;

  const layout = buildMinimapLayout(seed);
  const visited = new Set(visitedRoomIds);
  const roomById = new Map(seed.rooms.map((room) => [room.id, room]));
  const visible = new Set<string>();
  for (const room of seed.rooms) {
    if (!visited.has(room.id) && room.id !== currentRoomId) continue;
    visible.add(room.id);
    for (const connection of room.connections) visible.add(connection);
  }
  const nodes = layout.nodes.filter((node) => visible.has(node.id));
  const edges = layout.edges.filter((edge) => visible.has(edge.from) && visible.has(edge.to));

  return (
    <section aria-labelledby="minimap-title" className="rounded-lg border border-gold/40 bg-bg p-4">
      <h2 id="minimap-title" className="text-xs uppercase tracking-widest text-muted">
        {t('hud.minimap')}
      </h2>
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-label={t('hud.minimapLabel')}
        className="mt-3 h-40 w-full"
      >
        {edges.map((edge) => (
          <line
            key={`${edge.from}-${edge.to}`}
            x1={edge.x1}
            y1={edge.y1}
            x2={edge.x2}
            y2={edge.y2}
            stroke="#3A3A44"
            strokeWidth={2}
          />
        ))}
        {nodes.map((node) => {
          const isCurrent = node.id === currentRoomId;
          const isVisited = visited.has(node.id);
          const room = roomById.get(node.id);
          const label = room
            ? `${room.sourcePath === '.' ? 'repository root' : room.sourcePath} (${room.biome})`
            : node.id;
          const fill = isCurrent
            ? '#F0C75E'
            : node.isBoss
              ? '#C0392B'
              : isVisited
                ? '#D4AF37'
                : '#2A2A33';

          return (
            <g key={node.id}>
              <title>{`${label}${node.isBoss ? ' - boss' : ''}${isCurrent ? ' - current' : ''}`}</title>
              {isCurrent ? (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={9}
                  fill="none"
                  stroke="#F0C75E"
                  strokeWidth={1.5}
                  opacity={0.7}
                />
              ) : null}
              <circle
                cx={node.x}
                cy={node.y}
                r={5}
                fill={fill}
                opacity={isVisited || isCurrent || node.isBoss ? 1 : 0.55}
              />
            </g>
          );
        })}
      </svg>
    </section>
  );
}
