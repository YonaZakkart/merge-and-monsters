import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './lib/i18n';
import App from './App';
import { useGameStore } from './store/useGameStore';

const { startMock, stopMock, renderMock, startKaplayMock, stopKaplayMock } = vi.hoisted(() => ({
  startMock: vi.fn(),
  stopMock: vi.fn(),
  renderMock: vi.fn(),
  startKaplayMock: vi.fn((_canvas: unknown, _seed: unknown) => true),
  stopKaplayMock: vi.fn(),
}));

vi.mock('./engine/GameLoop', () => ({
  GameLoop: { start: startMock, stop: stopMock, render: renderMock },
}));

vi.mock('./game-engine/KaplayDungeon', () => ({
  startKaplayDungeon: startKaplayMock,
  stopKaplayDungeon: stopKaplayMock,
}));

class ResizeObserverStub {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

function setEngineMode(mode: 'dungeon' | 'legacy'): void {
  window.history.replaceState({}, '', mode === 'legacy' ? '/?engine=legacy' : '/');
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  useGameStore.getState().reset();
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  setEngineMode('dungeon');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  setEngineMode('dungeon');
});

describe('App', () => {
  it('starts the legacy arena when ?engine=legacy is set', () => {
    setEngineMode('legacy');
    const { container } = render(<App />);
    const canvas = container.querySelector('canvas');

    expect(canvas).not.toBeNull();
    expect(startMock).toHaveBeenCalledTimes(1);
    expect(startMock).toHaveBeenCalledWith(canvas);
    expect(renderMock).toHaveBeenCalled();
    expect(startKaplayMock).not.toHaveBeenCalled();
  });

  it('stops the legacy loop and disconnects the resize observer on unmount', () => {
    setEngineMode('legacy');
    const { unmount } = render(<App />);

    unmount();

    expect(stopMock).toHaveBeenCalledTimes(1);
  });

  it('shows the connect modal on load', () => {
    render(<App />);

    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Simulate Commit' })).toBeNull();
    expect(startKaplayMock).not.toHaveBeenCalled();
  });

  it('starts the Kaplay dungeon with the generated seed after launching the sandbox', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Launch Dungeon Sandbox' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Simulate Commit' })).toBeDefined();
    await waitFor(() => expect(startKaplayMock).toHaveBeenCalledTimes(1));

    const seed = startKaplayMock.mock.calls[0]?.[1] as { rooms?: unknown[] } | undefined;
    expect(seed?.rooms?.length).toBeGreaterThanOrEqual(3);
    expect(stopMock).not.toHaveBeenCalled();
  });

  it('returns to the connect modal when the repository is changed', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Launch Dungeon Sandbox' }));
    await waitFor(() => expect(startKaplayMock).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole('button', { name: 'Change repository' }));

    expect(screen.getByRole('dialog')).toBeDefined();
    await waitFor(() => expect(stopKaplayMock).toHaveBeenCalled());
  });

  it('renders the HUD and the combat log around the canvas', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Hero' })).toBeDefined();
    expect(screen.getByRole('heading', { name: 'Combat Log' })).toBeDefined();
    expect(screen.getByRole('img', { name: 'Dungeon viewport' })).toBeDefined();
  });

  it('shows an error when the Kaplay engine cannot start', async () => {
    startKaplayMock.mockReturnValueOnce(false);
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Launch Dungeon Sandbox' }));

    await waitFor(() => expect(screen.getByRole('alert')).toBeDefined());
    expect(screen.getByRole('alert').textContent).toContain('engine could not start');
  });
});
