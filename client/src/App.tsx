import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CombatLog } from './components/CombatLog';
import { BestiaryPanel } from './components/BestiaryPanel';
import { connectLiveEvents } from './services/liveEvents';
import { ForgePanel } from './components/ForgePanel';
import { HeroHud } from './components/HeroHud';
import { Minimap } from './components/Minimap';
import { RepoConnectModal } from './components/RepoConnectModal';
import { SandboxControls } from './components/SandboxControls';
import { SkillBar } from './components/SkillBar';
import { GameLoop } from './engine/GameLoop';
import { startKaplayDungeon, stopKaplayDungeon } from './game-engine/KaplayDungeon';
import { useGameStore } from './store/useGameStore';

function isLegacyEngine(): boolean {
  return new URLSearchParams(window.location.search).get('engine') === 'legacy';
}

function App() {
  const { t } = useTranslation();
  const connected = useGameStore((state) => state.connected);
  const dungeonSeed = useGameStore((state) => state.dungeonSeed);
  const disconnect = useGameStore((state) => state.disconnect);
  const githubUser = useGameStore((state) => state.githubUser);
  const signOut = useGameStore((state) => state.signOut);
  const loadGitHubSession = useGameStore((state) => state.loadGitHubSession);
  const loadCloudProgress = useGameStore((state) => state.loadCloudProgress);
  const saveCloudProgress = useGameStore((state) => state.saveCloudProgress);
  const applyLiveEvent = useGameStore((state) => state.applyLiveEvent);
  const bestiary = useGameStore((state) => state.bestiary);
  const hero = useGameStore((state) => state.hero);
  const legacyEngine = isLegacyEngine();
  const [engineError, setEngineError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    void loadGitHubSession();
  }, [loadGitHubSession]);

  useEffect(() => {
    if (githubUser) void loadCloudProgress();
  }, [githubUser, loadCloudProgress]);

  useEffect(() => {
    if (!githubUser) return;
    const timer = window.setTimeout(() => void saveCloudProgress(), 1500);
    return () => window.clearTimeout(timer);
  }, [bestiary, hero, githubUser, saveCloudProgress]);

  useEffect(() => {
    if (!githubUser) return;
    return connectLiveEvents(applyLiveEvent);
  }, [githubUser, applyLiveEvent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
      GameLoop.render();
    };

    if (!legacyEngine) {
      if (!dungeonSeed) return;
      const rect = container.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width));
      canvas.height = Math.max(1, Math.round(rect.height));
      const params = new URLSearchParams(window.location.search);
      const roomParam = Number(params.get('room'));
      const initialRoom = Number.isInteger(roomParam) && roomParam >= 0 ? roomParam : 0;
      const stressParam = Number(params.get('stress'));
      const stressMobs =
        Number.isInteger(stressParam) && stressParam > 0 ? Math.min(60, stressParam) : 0;
      const started = startKaplayDungeon(canvas, dungeonSeed, initialRoom, stressMobs);
      setEngineError(!started);
      if (!started) return;
      canvas.focus();
      return () => stopKaplayDungeon();
    }

    setEngineError(false);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    GameLoop.start(canvas);

    return () => {
      observer.disconnect();
      GameLoop.stop();
    };
  }, [dungeonSeed, legacyEngine]);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <header className="flex items-center justify-between border-b border-gold/30 px-4 py-3">
        <h1 className="text-xl font-bold text-gold">{t('app.title')}</h1>
        <div className="flex items-center gap-2">
          {githubUser ? (
            <div className="flex items-center gap-2 rounded border border-gold/30 px-2 py-1">
              {githubUser.avatarUrl ? (
                <img
                  src={githubUser.avatarUrl}
                  alt=""
                  className="h-6 w-6 rounded-full border border-gold/40"
                />
              ) : null}
              <span className="font-mono text-xs text-text">@{githubUser.login}</span>
              <button
                type="button"
                onClick={() => void signOut()}
                className="text-xs text-muted hover:text-gold"
              >
                {t('app.signOut')}
              </button>
            </div>
          ) : null}
          {connected ? (
            <button
              type="button"
              onClick={disconnect}
              className="rounded border border-gold/40 px-3 py-1 text-xs text-gold hover:border-gold"
            >
              {t('app.changeRepo')}
            </button>
          ) : null}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 lg:flex-row">
        <aside className="flex shrink-0 flex-col gap-4 lg:w-64">
          <HeroHud />
          <Minimap />
          <ForgePanel />
          <BestiaryPanel />
        </aside>

        <section className="flex min-w-0 flex-1 flex-col gap-4">
          <div
            ref={containerRef}
            className="relative aspect-video w-full overflow-hidden rounded-lg border-2 border-gold"
          >
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={t('app.canvasLabel')}
              tabIndex={0}
              className="block h-full w-full focus:outline-none"
            />
            {engineError ? (
              <p
                role="alert"
                className="absolute inset-0 flex items-center justify-center bg-bg/90 p-4 text-center text-sm text-danger"
              >
                {t('app.engineError')}
              </p>
            ) : null}
          </div>
          <SkillBar />
          <SandboxControls />
          <CombatLog />
        </section>
      </main>

      {connected ? null : <RepoConnectModal />}
    </div>
  );
}

export default App;
