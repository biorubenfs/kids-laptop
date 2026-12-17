import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pixi } from './Pixi';
import { StarIcon } from './icons';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { useKeys } from '../hooks/useKeys';
import { useNav } from '../store/settings';

/** Pantalla de final de partida. INTRO = otra vez, ESC = inicio. */
export function Finished({ stars, onAgain }: { stars: number; onAgain: () => void }) {
  const { t } = useTranslation();
  const go = useNav((s) => s.go);
  useEffect(() => {
    sfx.win();
    void speak(t('common.finishedSay', { n: stars }));
  }, [stars, t]);
  useKeys((k) => {
    if (k.kind === 'enter' || k.kind === 'space') onAgain();
  });
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <Pixi size={150} mood="wow" talking />
      <p className="pop" style={{ margin: 0, fontSize: 56, fontWeight: 700 }}>
        {t('common.finished')}
      </p>
      <div style={{ display: 'flex', gap: 10 }} aria-label={`${stars}`}>
        {Array.from({ length: stars }, (_, i) => (
          <span key={i} className="pop" style={{ animationDelay: `${i * 0.12}s`, animationFillMode: 'backwards' }}>
            <StarIcon size={60} />
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        <button type="button" onClick={onAgain} style={{ height: 64, padding: '0 28px', borderRadius: 22, border: 0, background: '#1E2A55', color: '#fff', fontSize: 24, fontWeight: 600 }}>
          {t('common.again')}
        </button>
        <button type="button" onClick={() => go('home')} style={{ height: 64, padding: '0 28px', borderRadius: 22, border: '3px solid #C9D3F0', background: '#fff', fontSize: 24, fontWeight: 600 }}>
          {t('common.escHome')}
        </button>
      </div>
    </div>
  );
}
