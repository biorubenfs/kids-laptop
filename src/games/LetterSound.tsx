import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Finished } from '../components/Finished';
import { Pixi } from '../components/Pixi';
import { SpeakerIcon } from '../components/icons';
import { showLetter } from '../components/letterCase';
import { SOUND_LETTERS, letterInfo } from '../content/letters';
import { makeLetterRounds, type LetterRound } from './logic/letterSound';
import { pick } from './logic/random';
import { useKeys } from '../hooks/useKeys';
import { useSettings } from '../store/settings';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

const ROUNDS = 5;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Pixi hace el sonido de una letra y hay que pulsarla en el teclado. */
export function LetterSound() {
  const { t } = useTranslation();
  const { lang, letterCase, keyHint, addStars } = useSettings();
  const [rounds, setRounds] = useState<LetterRound[]>(() => makeLetterRounds(SOUND_LETTERS[lang], ROUNDS));
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState<{ letter: string; n: number } | null>(null);
  const [solved, setSolved] = useState(false);
  const [talking, setTalking] = useState(false);
  const busy = useRef(false);

  const round = rounds[idx] as LetterRound | undefined;
  const finished = idx >= ROUNDS;

  const talk = useCallback(async (text: string) => {
    setTalking(true);
    await speak(text);
    setTalking(false);
  }, []);

  const prompt = useCallback(() => {
    if (!round) return;
    const info = letterInfo(lang, round.target)!;
    void talk(t('letterSound.say', { sound: info.sound ?? info.letter, word: info.word }));
  }, [round, lang, t, talk]);

  // Al empezar cada ronda, Pixi hace el sonido.
  useEffect(() => {
    if (!finished) prompt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, rounds]);

  const restart = () => {
    setRounds(makeLetterRounds(SOUND_LETTERS[lang], ROUNDS));
    setIdx(0);
    setSolved(false);
  };

  useKeys(async (k) => {
    if (finished || !round || busy.current) return;
    if (k.kind === 'space' || k.kind === 'enter') return prompt();
    if (k.kind !== 'letter') return;

    const info = letterInfo(lang, k.value);
    if (k.value === round.target && info) {
      busy.current = true;
      sfx.right();
      setSolved(true);
      const great = pick(t('common.great', { returnObjects: true }) as string[]);
      await talk(t('letterSound.rightSay', { great, letter: info.letter, word: info.word }));
      await wait(300);
      addStars(1);
      setSolved(false);
      setWrong(null);
      setIdx((i) => i + 1);
      busy.current = false;
    } else {
      sfx.wrong();
      setWrong((w) => ({ letter: k.value, n: (w?.n ?? 0) + 1 }));
      void talk(t('letterSound.wrongSay', { letter: k.value }));
    }
  });

  return (
    <GameShell title={t('games.letterSound')} background="#EAF8F6" round={idx} total={ROUNDS}>
      {finished ? (
        <Finished stars={ROUNDS} onAgain={restart} />
      ) : (
        round && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
              <Pixi size={120} mood={solved ? 'happy' : 'wow'} talking={talking} />
              <div style={{ background: '#fff', borderRadius: 28, padding: '18px 28px', display: 'flex', alignItems: 'center', gap: 20, border: '3px solid var(--teal-bg)' }}>
                <p style={{ margin: 0, fontSize: 32, fontWeight: 500 }}>{t('letterSound.prompt')}</p>
                <button
                  type="button"
                  aria-label={t('common.listen')}
                  onClick={prompt}
                  style={{ width: 76, height: 76, borderRadius: 38, border: 0, background: 'var(--teal-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <SpeakerIcon size={40} />
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 36 }}>
              {round.options.map((letter) => {
                const isTarget = solved && letter === round.target;
                const isWrong = wrong?.letter === letter;
                return (
                  <div
                    key={`${idx}-${letter}-${isWrong ? wrong?.n : 0}`}
                    className={isWrong ? 'shake' : isTarget ? 'bounce' : 'pop'}
                    style={{
                      width: 220,
                      height: 230,
                      borderRadius: 36,
                      background: isTarget ? 'var(--teal-bg)' : '#fff',
                      borderStyle: 'solid',
                      borderWidth: '4px 4px 12px',
                      borderColor: isTarget ? 'var(--teal-dark)' : 'var(--line-strong)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: letterCase === 'both' ? 110 : 150,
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
                {t('letterSound.pressKey')} · {t('letterSound.repeat')}
              </p>
            )}
          </>
        )
      )}
    </GameShell>
  );
}
