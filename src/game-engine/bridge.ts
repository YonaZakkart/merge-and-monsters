import { useGameStore } from '../store/useGameStore';

/** Narrow bridge between the Kaplay scene and the React/Zustand layer. */
export function readGameState() {
  return useGameStore.getState();
}

/** Advance the store when the boss room boss is defeated in the preview. */
export function notifyBossDefeated(): void {
  const state = useGameStore.getState();
  if (!state.sandboxMode) return;
  state.simulateIssueClose();
  // The Kaplay engine visualizes events itself; the legacy loop is the only drainer.
  state.drainCombatEvents();
}
