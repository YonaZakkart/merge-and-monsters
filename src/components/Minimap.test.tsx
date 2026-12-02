import { cleanup, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import '../lib/i18n';
import type { DungeonSeed } from '../shared/contracts';
import { useGameStore } from '../store/useGameStore';
import { Minimap } from './Minimap';

const SEED: DungeonSeed = {
  id: 'octo/repo@HEAD',
  repo: 'octo/repo',
  ref: 'HEAD',
  seed: 'deadbeef',
  boss: null,
  rooms: [
    {
      id: 'room-0',
      biome: 'source',
      sourcePath: '.',
      difficulty: 1,
      connections: ['room-1'],
      mobs: [],
      isBossRoom: false,
    },
    {
      id: 'room-1',
      biome: 'tests',
      sourcePath: 'tests',
      difficulty: 2,
      connections: ['room-0', 'room-2'],
      mobs: [],
      isBossRoom: false,
    },
    {
      id: 'room-2',
      biome: 'boss',
      sourcePath: '.',
      difficulty: 3,
      connections: ['room-1'],
      mobs: [],
      isBossRoom: true,
    },
  ],
};

beforeEach(() => {
  cleanup();
  useGameStore.getState().reset();
});

describe('Minimap', () => {
  it('renders nothing without a dungeon seed', () => {
    const { container } = render(<Minimap />);

    expect(container.firstChild).toBeNull();
  });

  it('renders one node per room plus a ring on the current room', () => {
    useGameStore.setState({
      dungeonSeed: SEED,
      currentRoomId: 'room-1',
      visitedRoomIds: ['room-0', 'room-1'],
    });
    const { container } = render(<Minimap />);

    expect(screen.getByRole('heading', { name: 'Minimap' })).toBeDefined();
    expect(screen.getByRole('img', { name: 'Dungeon minimap' })).toBeDefined();
    expect(container.querySelectorAll('circle')).toHaveLength(SEED.rooms.length + 1);
    expect(container.querySelectorAll('line')).toHaveLength(2);
  });
});
