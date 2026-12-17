import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNav } from '../store/settings';
import { stopSpeaking } from '../audio/speech';
import { HomeIcon } from './icons';

/** Cabecera común de los juegos: botón de inicio, título y progreso de la ronda. */
export function GameShell({
  title,
  background,
  round,
  total,
  right,
  children,
}: {
  title: string;
  background: string;
  round?: number; // rondas ya superadas
  total?: number;
  right?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const go = useNav((s) => s.go);
  return (
    <div className="screen-body" style={{ background }}>
      <div className="topbar">
        <button
          type="button"
          className="icon-btn"
          aria-label={t('common.home')}
          onClick={() => {
            stopSpeaking();
            go('home');
          }}
        >
          <HomeIcon />
        </button>
        <h1>{title}</h1>
        {right}
        {total !== undefined && round !== undefined && (
          <div className="progress-dots" aria-label={t('common.round', { n: Math.min(round + 1, total), total })}>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={i < round ? 'done' : ''} />
            ))}
          </div>
        )}
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28 }}>{children}</div>
    </div>
  );
}
