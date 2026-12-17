import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Finished } from '../components/Finished';
import { Pixi } from '../components/Pixi';
import { SpeakerIcon } from '../components/icons';
import { showLetter, showWord } from '../components/letterCase';
import { FIRST_WORDS, type PicWord } from '../content/words';
import { makeLetterRounds } from './logic/letterSound';
import { pick } from './logic/random';
import { useKeys } from '../hooks/useKeys';
import { great, useTalk, wait } from '../hooks/useTalk';
import { useSettings } from '../store/settings';
import { sfx } from '../audio/sfx';

const ROUNDS = 5;

function makeRounds(lang: 'es' | 'en') {
  const words = FIRST_WORDS[lang];
  return makeLetterRounds(Object.keys(words), ROUNDS).map((r) => ({ ...r, pic: pick(words[r.target]) as PicWord }));
}

/** Sale un dibujo y se oye la palabra: hay que pulsar la letra con la que empieza. */
export function FirstLetter() {
  const { t } = useTranslation();
  const { lang, letterCase, keyHint, addStars } = useSettings();
  const [rounds, setRounds] = useState(() => makeRounds(lang));
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState<{ letter: string; n: number } | null>(null);
  const [solved, setSolved] = useState(false);
  const { talking, talk } = useTalk();
  const busy = useRef(false);

  const finished = idx >= ROUNDS;
  const round = rounds[idx];

  const prompt = useCallback(() => {
    if (round) void talk(t('firstLetter.say', { word: round.pic.word }));
  }, [round, t, talk]);

  useEffect(() => {
    if (!finished) prompt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, rounds]);

  const restart = () => {
    setRounds(makeRounds(lang));
    setIdx(0);
  };

  useKeys(async (k) => {
    if (finished || !round || busy.current) return;
    if (k.kind === 'space' || k.kind === 'enter') return prompt();
    if (k.kind !== 'letter') return;
    if (k.value === round.target) {
      busy.current = true;
      sfx.right();
      setSolved(true);
      await talk(t('firstLetter.rightSay', { great: great(t), word: round.pic.word, letter: round.target }));
      await wait(300);
      addStars(1);
      setSolved(false);
      setWrong(null);
      setIdx((i) => i + 1);
      busy.current = false;
    } else {
      sfx.wrong();
      setWrong((w) => ({ letter: k.value, n: (w?.n ?? 0) + 1 }));
      void talk(t('firstLetter.wrongSay', { word: round.pic.word, letter: k.value }));
    }
  });

  return (
    <GameShell title={t('games.firstLetter')} background="#EAF8F6" round={idx} total={ROUNDS}>
      {finished ? (
        <Finished stars={ROUNDS} onAgain={restart} />
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
            <Pixi size={110} mood={solved ? 'happy' : 'wow'} talking={talking} />
            <div
              key={idx}
              className="pop"
              style={{ width: 220, height: 220, borderRadius: 40, background: '#fff', border: '3px solid var(--teal-bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            >
              <span className="emoji" style={{ fontSize: solved ? 120 : 150 }} aria-hidden="true">
                {round.pic.emoji}
              </span>
              {solved && (
                <span className="letter pop" style={{ fontSize: 40, fontWeight: 700 }}>
                  <span style={{ color: 'var(--teal-dark)' }}>{showWord(round.pic.word, letterCase).slice(0, 1)}</span>
                  {showWord(round.pic.word, letterCase).slice(1)}
                </span>
              )}
            </div>
            <button
              type="button"
              aria-label={t('common.listen')}
              onClick={prompt}
              style={{ width: 76, height: 76, borderRadius: 38, border: 0, background: 'var(--teal-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <SpeakerIcon size={40} />
            </button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 32 }}>
            {round.options.map((letter) => {
              const isTarget = solved && letter === round.target;
              const isWrong = wrong?.letter === letter;
              return (
                <div
                  key={`${idx}-${letter}-${isWrong ? wrong?.n : 0}`}
                  className={isWrong ? 'shake' : isTarget ? 'bounce' : 'pop'}
                  style={{
                    width: 170,
                    height: 170,
                    borderRadius: 30,
                    background: isTarget ? 'var(--teal-bg)' : '#fff',
                    borderStyle: 'solid',
                    borderWidth: '4px 4px 10px',
                    borderColor: isTarget ? 'var(--teal-dark)' : 'var(--line-strong)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: letterCase === 'both' ? 80 : 110,
                    fontWeight: 700,
                    color: isTarget ? 'var(--teal-ink)' : 'var(--ink)',
                  }}
                >
                  <span className="letter">{showLetter(letter, letterCase)}</span>
                </div>
              );
            })}
          </div>
          {keyHint && (
            <p className="hint">
              {t('firstLetter.pressKey')} · {t('firstLetter.repeat')}
            </p>
          )}
        </>
      )}
    </GameShell>
  );
}
