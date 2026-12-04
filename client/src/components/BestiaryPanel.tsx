import { useTranslation } from 'react-i18next';
import { useGameStore } from '../store/useGameStore';

export function BestiaryPanel() {
  const { t } = useTranslation();
  const bestiary = useGameStore((state) => state.bestiary);

  return (
    <section
      aria-labelledby="bestiary-title"
      className="rounded-lg border border-gold/40 bg-bg p-4"
    >
      <h2 id="bestiary-title" className="text-xs uppercase tracking-widest text-muted">
        {t('hud.bestiary')}
      </h2>
      {bestiary.length === 0 ? (
        <p className="mt-2 text-[11px] text-muted">{t('hud.noBestiary')}</p>
      ) : (
        <ul className="mt-2 flex max-h-40 flex-col gap-1 overflow-y-auto text-[11px]">
          {bestiary.map((entry) => (
            <li key={entry.enemyKey} className="flex items-center justify-between gap-2">
              {entry.sourceUrl ? (
                <a
                  href={entry.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate text-text hover:text-gold"
                >
                  {entry.name}
                </a>
              ) : (
                <span className="truncate text-text">{entry.name}</span>
              )}
              <span className="shrink-0 font-mono text-gold">x{entry.defeats}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
