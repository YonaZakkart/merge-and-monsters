import { useTranslation } from 'react-i18next';
import { useGameStore } from '../store/useGameStore';

const STATS = ['damage', 'attackSpeed', 'defense', 'energy'] as const;

export function ForgePanel() {
  const { t } = useTranslation();
  const hero = useGameStore((state) => state.hero);
  const runStats = useGameStore((state) => state.runStats);
  const passives = useGameStore((state) => state.passives);
  const upgradeStat = useGameStore((state) => state.upgradeStat);

  return (
    <section
      aria-labelledby="forge-title"
      className="rounded-lg border border-gold/40 bg-bg p-4"
    >
      <div className="flex items-center justify-between">
        <h2 id="forge-title" className="text-xs uppercase tracking-widest text-muted">
          {t('hud.forge')}
        </h2>
        <span className="font-mono text-xs text-gold">{hero.shards} S</span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        {STATS.map((stat) => {
          const cost = 3 + runStats[stat] * 2;
          return (
            <button
              key={stat}
              type="button"
              disabled={hero.shards < cost}
              onClick={() => upgradeStat(stat)}
              className="rounded border border-gold/30 px-2 py-1 text-left text-xs text-gold hover:border-gold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="block truncate">{t(`hud.${stat}`)}</span>
              <span className="font-mono text-[10px] text-muted">
                {runStats[stat]} · {cost} S
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] uppercase tracking-widest text-muted">{passives.title}</p>
      <dl className="mt-1 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
        <div>
          <dt className="text-muted">XP</dt>
          <dd className="font-mono text-text">x{passives.xpMultiplier.toFixed(2)}</dd>
        </div>
        <div>
          <dt className="text-muted">Gold</dt>
          <dd className="font-mono text-text">+{Math.round(passives.goldBonus * 100)}%</dd>
        </div>
        <div>
          <dt className="text-muted">Defense</dt>
          <dd className="font-mono text-text">
            -{Math.round(passives.damageReduction * 100)}%
          </dd>
        </div>
        <div>
          <dt className="text-muted">HP</dt>
          <dd className="font-mono text-text">+{Math.round(passives.maxHpBonus * 100)}%</dd>
        </div>
      </dl>
    </section>
  );
}
