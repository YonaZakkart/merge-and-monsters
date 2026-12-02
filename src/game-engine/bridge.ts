import { useGameStore } from '../store/useGameStore';

/** Narrow bridge between the Kaplay scene and the React/Zustand layer. */
export function readGameState() {
  return useGameStore.getState();
}
