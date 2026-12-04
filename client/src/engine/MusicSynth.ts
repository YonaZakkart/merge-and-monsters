import { readGameState } from '../game-engine/bridge';

let context: AudioContext | null = null;
let timer = 0;
let boss = false;

function schedule(): void {
  if (!context) return;
  const muted = readGameState().muted;
  if (!muted) {
    const now = context.currentTime;
    const base = boss ? 110 : 146.83;
    const notes = boss ? [0, 3, 5, 7] : [0, 4, 7, 12];
    notes.forEach((semi, index) => {
      const oscillator = context!.createOscillator();
      const gain = context!.createGain();
      oscillator.type = 'square';
      oscillator.frequency.value = base * 2 ** (semi / 12);
      gain.gain.setValueAtTime(0.02, now + index * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.25 + 0.22);
      oscillator.connect(gain).connect(context!.destination);
      oscillator.start(now + index * 0.25);
      oscillator.stop(now + index * 0.25 + 0.25);
    });
  }
  timer = window.setTimeout(schedule, 1000);
}

export const MusicSynth = {
  start(): void {
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') void context.resume();
    if (!timer) schedule();
  },
  stop(): void {
    if (timer) window.clearTimeout(timer);
    timer = 0;
  },
  setBoss(value: boolean): void {
    boss = value;
  },
};
