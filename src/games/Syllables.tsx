import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Finished } from '../components/Finished';
import { Pixi } from '../components/Pixi';
import { showWord } from '../components/letterCase';
import { EN_PHONICS, SPLIT_WORDS, type SplitWord } from '../content/words';
import type { Lang } from '../content/letters';
import { shuffle } from './logic/random';
import { useKeys } from '../hooks/useKeys';
import { great, useTalk, wait } from '../hooks/useTalk';
import { useSettings } from '../store/settings';
import { sfx } from '../audio/sfx';

const ROUNDS = 5;
const BLOCK_COLORS = [
  { bg: '#FFD3CC', fg: '#8A1F12', line: '#F2A094' },
  { bg: '#CDEFEA', fg: '#0B5E56', line: '#8FD9CF' },
  { bg: '#E2D9FB', fg: '#4A2A9E', line: '#C9B8F5' },
];

interface Round {
  target: SplitWord;
  options: SplitWord[];
}

function makeRounds(lang: Lang): Round[] {
  const words = shuffle(SPLIT_WORDS[lang]);
  return words.slice(0, ROUNDS).map((target) => {
    const others = shuffle(words.filter((w) => w.word !== target.word && w.emoji !== target.emoji)).slice(0, 2);
    return { target, options: shuffle([target, ...others]) };
  });
}

/** Cómo se dicen las partes en voz alta: sílabas en español, sonidos en inglés. */
function spokenParts(parts: string[], lang: Lang): string {
  const pieces = lang === 'en' ? parts.map((p) => EN_PHONICS[p] ?? p) : parts;
  return pieces.join('... ');
}

/** Leer sílabas (o sonidos) y elegir el dibujo de la palabra que forman. */
export function Syllables() {
  const { t } = useTranslation();
  const { lang, letterCase, keyHint, addStars } = useSettings();
  const [rounds, setRounds] = useState(() => makeRounds(lang));
  const [idx, setIdx] = useState(0);
  const [sel, setSel] = useState(1);
  const [wrong, setWrong] = useState<{ i: number; n: number } | null>(null);
  const [solved, setSolved] = useState(false);
  const { talking, talk } = useTalk();
  const busy = useRef(false);

  const finished = idx >= ROUNDS;
  const round = rounds[idx];

  const prompt = useCallback(() => {
    if (round) void talk(t('syllables.introSay', { parts: spokenParts(round.target.parts, lang) }), { rate: 0.8 });
  }, [round, lang, t, talk]);

  useEffect(() => {
    if (!finished) prompt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, rounds]);

  const restart = () => {
    setRounds(makeRounds(lang));
    setIdx(0);
  };

  const choose = async (i: number) => {
    if (busy.current || !round) return;
    setSel(i);
    const option = round.options[i];
    if (option.word === round.target.word) {
      busy.current = true;
      sfx.right();
      setSolved(true);
      await talk(t('syllables.rightSay', { great: great(t), parts: spokenParts(round.target.parts, lang), word: round.target.word }));
      await wait(400);
      addStars(1);
      setSolved(false);
      setWrong(null);
      setSel(1);
      setIdx((n) => n + 1);
      busy.current = false;
    } else {
      sfx.wrong();
      setWrong((w) => ({ i, n: (w?.n ?? 0) + 1 }));
      void talk(t('syllables.wrongSay', { word: option.word }));
    }
  };

  useKeys((k) => {
    if (finished || !round) return;
    if (k.kind === 'space') return prompt();
    if (k.kind === 'arrow' && (k.dir === 'left' || k.dir === 'right')) {
      setSel((s) => (s + (k.dir === 'left' ? -1 : 1) + 3) % 3);
      sfx.key(sel);
    } else if (k.kind === 'enter') {
      void choose(sel);
    } else if (k.kind === 'digit' && k.value >= 1 && k.value <= 3) {
      void choose(k.value - 1);
    }
  });

  return (
    <GameShell title={t('games.syllables')} background="#F3EFFF" round={idx} total={ROUNDS}>
      {finished ? (
        <Finished stars={ROUNDS} onAgain={restart} />
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, minHeight: 130 }}>
            <Pixi size={100} mood={solved ? 'happy' : 'wow'} talking={talking} />
            <div key={idx} style={{ display: 'flex', gap: solved ? 0 : 18, transition: 'gap 0.3s' }}>
              {round.target.parts.map((part, i) => {
                const c = BLOCK_COLORS[i % BLOCK_COLORS.length];
                return (
                  <span
                    key={i}
                    className="letter pop"
                    style={{
                      minWidth: 120,
                      height: 120,
                      padding: '0 22px',
                      borderRadius: solved ? (i === 0 ? '28px 0 0 28px' : i === round.target.parts.length - 1 ? '0 28px 28px 0' : 0) : 28,
                      background: c.bg,
                      color: c.fg,
                      borderStyle: 'solid',
                      borderWidth: '3px 3px 9px',
                      borderColor: c.line,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 72,
                      fontWeight: 700,
                      transition: 'border-radius 0.3s',
                    }}
                  >
                    {showWord(part, letterCase === 'upper' ? 'upper' : 'lower')}
                  </span>
                );
              })}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 32 }}>
            {round.options.map((o, i) => {
              const isSel = i === sel;
              const isTarget = solved && o.word === round.target.word;
              const isWrong = wrong?.i === i;
              return (
                <button
                  key={`${idx}-${o.word}-${isWrong ? wrong?.n : 0}`}
                  type="button"
                  onClick={() => void choose(i)}
                  className={isWrong ? 'shake' : isTarget ? 'bounce' : ''}
                  style={{
                    position: 'relative',
                    width: 210,
                    height: 210,
                    borderRadius: 34,
                    background: isTarget ? 'var(--teal-bg)' : '#fff',
                    borderStyle: 'solid',
                    borderWidth: isSel ? '5px 5px 11px' : '3px 3px 9px',
                    borderColor: isTarget || isSel ? 'var(--teal-dark)' : 'var(--line-strong)',
                    transform: isSel ? 'scale(1.05)' : 'none',
                    transition: 'transform 0.12s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  aria-label={`${i + 1}`}
                >
                  <span className="emoji" style={{ fontSize: 120 }} aria-hidden="true">
                    {o.emoji}
                  </span>
                  <span className="keycap" style={{ position: 'absolute', left: 6, top: 8, margin: 0 }}>
                    {i + 1}
                  </span>
                </button>
              );
            })}
          </div>
          {keyHint && <p className="hint">{t('syllables.hint')}</p>}
        </>
      )}
    </GameShell>
  );
}
