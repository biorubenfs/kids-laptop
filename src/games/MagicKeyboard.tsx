import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Pixi } from '../components/Pixi';
import { showLetter, showWord } from '../components/letterCase';
import { letterInfo, type LetterInfo } from '../content/letters';
import { useKeys } from '../hooks/useKeys';
import { useSettings } from '../store/settings';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

type Shown = { kind: 'letter'; info: LetterInfo } | { kind: 'digit'; n: number };

const BACKGROUNDS = ['#FFF1EE', '#EAF8F6', '#F3EFFF', '#FFF6DC', '#EEF3FF'];
const DIGIT_EMOJI = ['🍎', '⭐', '🐞', '🎈', '🐟', '🍓', '🦆', '🍪', '🌸', '🐝'];

/** Juego libre: cada tecla muestra su letra o número en grande, con dibujo y voz. */
export function MagicKeyboard() {
  const { t } = useTranslation();
  const { lang, letterCase } = useSettings();
  const [shown, setShown] = useState<Shown | null>(null);
  const [presses, setPresses] = useState(0);

  const say = (s: Shown) => {
    if (s.kind === 'letter') void speak(t('magicKeyboard.letterSay', { letter: s.info.letter, word: s.info.word }));
    else void speak(String(s.n));
  };

  useKeys((k) => {
    let next: Shown | null = null;
    if (k.kind === 'letter') {
      const info = letterInfo(lang, k.value);
      if (info) next = { kind: 'letter', info };
    } else if (k.kind === 'digit') {
      next = { kind: 'digit', n: k.value };
    } else if (k.kind === 'space' || k.kind === 'enter') {
      if (shown) say(shown);
      else void speak(t('magicKeyboard.promptSay'));
      return;
    }
    if (!next) return;
    sfx.key(presses);
    setShown(next);
    setPresses((p) => p + 1);
    say(next);
  });

  const bg = BACKGROUNDS[presses % BACKGROUNDS.length];

  return (
    <GameShell title={t('games.magicKeyboard')} background={bg}>
      {!shown && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          <Pixi size={160} />
          <p style={{ margin: 0, fontSize: 44, fontWeight: 600 }}>{t('magicKeyboard.prompt')}</p>
          <div>
            {['A', 'M', 'S', '3'].map((c) => (
              <span key={c} className="keycap" style={{ fontSize: 30, minWidth: 64, height: 64 }}>
                {c}
              </span>
            ))}
          </div>
        </div>
      )}

      {shown?.kind === 'letter' && (
        <div key={presses} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60 }}>
          <span className="letter pop" style={{ fontSize: letterCase === 'both' ? 230 : 320, fontWeight: 700, color: 'var(--coral-ink)', lineHeight: 1 }}>
            {showLetter(shown.info.letter, letterCase)}
          </span>
          <div className="pop" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, animationDelay: '0.1s', animationFillMode: 'backwards' }}>
            <span className="emoji" style={{ fontSize: 190 }} aria-hidden="true">
              {shown.info.emoji}
            </span>
            <span style={{ fontSize: 30, color: 'var(--ink-soft)' }}>{t('magicKeyboard.of', { letter: showLetter(shown.info.letter, letterCase === 'both' ? 'upper' : letterCase) })}</span>
            <span className="letter" style={{ fontSize: 60, fontWeight: 700, letterSpacing: 2 }}>
              {showWord(shown.info.word, letterCase)}
            </span>
          </div>
        </div>
      )}

      {shown?.kind === 'digit' && (
        <div key={presses} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
          <span className="letter pop" style={{ fontSize: 340, fontWeight: 700, color: 'var(--sun-ink)', lineHeight: 1 }}>
            {shown.n}
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${shown.n > 4 ? 5 : Math.max(shown.n, 1)}, 96px)`, gap: 14, minWidth: 96 }}>
            {Array.from({ length: shown.n }, (_, i) => (
              <span key={i} className="emoji pop" style={{ fontSize: 80, animationDelay: `${i * 0.08}s`, animationFillMode: 'backwards', textAlign: 'center' }} aria-hidden="true">
                {DIGIT_EMOJI[shown.n % DIGIT_EMOJI.length]}
              </span>
            ))}
          </div>
        </div>
      )}
    </GameShell>
  );
}
