import { useTranslation } from 'react-i18next';
import { useGameStore } from '../store/useGameStore';

const SKILLS = [
  { key: 'revert', hotkey: '1' },
  { key: 'forcePush', hotkey: '2' },
  { key: 'cherryPick', hotkey: '3' },
] as const;

export function SkillBar() {
  const { t } = useTranslation();
  const energy = useGameStore((state) => state.energy);
  const maxEnergy = useGameStore((state) => state.maxEnergy);
  const cooldowns = useGameStore((state) => state.skillCooldowns);
  const ratio = maxEnergy > 0 ? Math.min(1, energy / maxEnergy) : 0;

  return (
    <section
      aria-labelledby="skills-title"
      className="rounded-lg border border-gold/40 bg-bg p-4"
    >
      <div className="flex items-center justify-between">
        <h2 id="skills-title" className="text-xs uppercase tracking-widest text-muted">
          {t('hud.skills')}
        </h2>
        <span className="font-mono text-xs text-text">
          {Math.round(energy)}/{maxEnergy}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded border border-gold/30 bg-black/40">
        <div className="h-full bg-xp-fill" style={{ width: `${ratio * 100}%` }} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {SKILLS.map((skill) => {
          const cooldown = cooldowns[skill.key];
          return (
            <div
              key={skill.key}
              className="rounded border border-gold/30 px-2 py-1 text-center text-[11px]"
            >
              <span className="block text-gold">[{skill.hotkey}]</span>
              <span className="block truncate text-text">{t(`skill.${skill.key}`)}</span>
              <span className="block font-mono text-[10px] text-muted">
                {cooldown > 0 ? `${cooldown.toFixed(1)}s` : 'ready'}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
