import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pixi } from '../components/Pixi';
import { StarIcon } from '../components/icons';
import { ParentsLock } from '../components/ParentsLock';
import { GAMES, TAG_COLORS } from '../games/registry';
import { useKeys } from '../hooks/useKeys';
import { useNav, useSettings } from '../store/settings';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import type { Lang } from '../content/letters';

const COLS = 5;

export function Home() {
  const { t } = useTranslation();
  const go = useNav((s) => s.go);
  const { stars, lang, setLang } = useSettings();
  const [sel, setSel] = useState(0);
  const [nope, setNope] = useState<number | null>(null);

  const open = (i: number) => {
    const g = GAMES[i];
    setSel(i);
    if (g.ready) {
      sfx.right();
      go(g.id);
    } else {
      sfx.wrong();
      setNope(i);
      setTimeout(() => setNope(null), 500);
      void speak(`${t(`games.${g.id}`)}. ${t('home.soon')}`);
    }
  };

  const move = (next: number) => {
    const i = (next + GAMES.length) % GAMES.length;
    setSel(i);
    sfx.key(i);
    void speak(t(`games.${GAMES[i].id}`));
  };

  useKeys((k) => {
    if (k.kind === 'arrow') {
      const delta = { left: -1, right: 1, up: -COLS, down: COLS }[k.dir];
      move(sel + delta);
    } else if (k.kind === 'enter' || k.kind === 'space') {
      open(sel);
    }
  });

  return (
    <div className="screen-body" style={{ gap: 20 }}>
      <div className="topbar">
        <Pixi size={64} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h1 style={{ fontSize: 36 }}>{t('app.title')}</h1>
          <p style={{ margin: 0, fontSize: 20, color: 'var(--ink-soft)' }}>{t('home.hint')}</p>
        </div>
        <div className="pill stars-pill" aria-label={`${stars}`}>
          <StarIcon />
          {stars}
        </div>
        <div className="segmented" role="group" aria-label="Idioma / Language">
          {(['es', 'en'] as Lang[]).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <ParentsLock />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`, gap: 16 }}>
        {GAMES.map((g, i) => {
          const c = TAG_COLORS[g.tag];
          const selected = i === sel;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => open(i)}
              className={nope === i ? 'shake' : ''}
              style={{
                position: 'relative',
                height: 232,
                background: '#fff',
                borderRadius: 24,
                borderStyle: 'solid',
                borderWidth: selected ? '5px 5px 9px' : '3px 3px 7px',
                borderColor: selected ? 'var(--teal-dark)' : 'var(--line)',
                padding: '14px 10px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                transform: selected ? 'scale(1.04)' : 'none',
                transition: 'transform 0.12s',
                opacity: g.ready ? 1 : 0.6,
              }}
            >
              <span
                style={{
                  width: 104,
                  height: 104,
                  borderRadius: 32,
                  background: c.bg,
                  color: c.fg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: g.glyphSize,
                  fontWeight: 700,
                }}
              >
                {g.glyph}
              </span>
              <span style={{ fontSize: 20, fontWeight: 600, textAlign: 'center', lineHeight: 1.15 }}>{t(`games.${g.id}`)}</span>
              <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--ink-soft)', background: '#F1F4FC', borderRadius: 999, padding: '2px 10px' }}>
                {g.ready ? t(`tags.${g.tag}`) : t('home.soon')}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
