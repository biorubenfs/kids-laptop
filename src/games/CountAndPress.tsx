import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Finished } from '../components/Finished';
import { Pixi } from '../components/Pixi';
import { COUNTABLES } from '../content/letters';
import { numberInputState } from './logic/numberInput';
import { pick, randInt, shuffle } from './logic/random';
import { useKeys } from '../hooks/useKeys';
import { useSettings } from '../store/settings';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

const ROUNDS = 3;
const WAIT_FOR_SECOND_DIGIT_MS = 1500;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface CountRound {
  n: number;
  thing: (typeof COUNTABLES)[number];
}

function makeRounds(max: number): CountRound[] {
  const things = shuffle(COUNTABLES);
  let last = 0;
  return Array.from({ length: ROUNDS }, (_, i) => {
    let n = randInt(2, max);
    if (n === last) n = n === max ? n - 1 : n + 1;
    last = n;
    return { n, thing: things[i % things.length] };
  });
}

/** Contar objetos de uno en uno con ESPACIO y escribir cuántos hay. */
export function CountAndPress() {
  const { t } = useTranslation();
  const { lang, maxNumber, keyHint, addStars } = useSettings();
  const [rounds, setRounds] = useState(() => makeRounds(maxNumber));
  const [idx, setIdx] = useState(0);
  const [counted, setCounted] = useState(0);
  const [typed, setTyped] = useState('');
  const [feedback, setFeedback] = useState<'right' | 'wrong' | null>(null);
  const [talking, setTalking] = useState(false);
  const busy = useRef(false);
  const digitTimer = useRef<number | undefined>(undefined);

  const finished = idx >= ROUNDS;
  const round = rounds[idx] as CountRound | undefined;
  const things = round ? round.thing[lang] : '';

  const talk = useCallback(async (text: string) => {
    setTalking(true);
    await speak(text);
    setTalking(false);
  }, []);

  useEffect(() => {
    if (!finished && round) void talk(t('count.introSay', { things }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, rounds]);

  useEffect(() => () => window.clearTimeout(digitTimer.current), []);

  const restart = () => {
    setRounds(makeRounds(maxNumber));
    setIdx(0);
    setCounted(0);
    setTyped('');
  };

  const check = async (value: number) => {
    if (!round) return;
    window.clearTimeout(digitTimer.current);
    busy.current = true;
    if (value === round.n) {
      sfx.right();
      setFeedback('right');
      setCounted(round.n);
      const great = pick(t('common.great', { returnObjects: true }) as string[]);
      await talk(t('count.rightSay', { great, n: round.n, things }));
      await wait(400);
      addStars(1);
      setFeedback(null);
      setTyped('');
      setCounted(0);
      setIdx((i) => i + 1);
    } else {
      sfx.wrong();
      setFeedback('wrong');
      await talk(t('count.wrongSay', { n: value }));
      setFeedback(null);
      setTyped('');
      setCounted(0);
    }
    busy.current = false;
  };

  useKeys((k) => {
    if (finished || !round || busy.current) return;

    if (k.kind === 'space') {
      if (counted < round.n) {
        const next = counted + 1;
        setCounted(next);
        sfx.count(next);
        if (next === round.n) {
          void speak(String(next)).then(() => talk(t('count.askSay', { things })));
        } else {
          void speak(String(next), { rate: 1 });
        }
      } else {
        void talk(t('count.askSay', { things }));
      }
      return;
    }

    if (k.kind === 'backspace') {
      window.clearTimeout(digitTimer.current);
      setTyped('');
      return;
    }

    if (k.kind === 'enter') {
      if (typed) void check(Number(typed));
      return;
    }

    if (k.kind === 'digit') {
      window.clearTimeout(digitTimer.current);
      const next = typed + k.value;
      const state = numberInputState(next, maxNumber);
      sfx.key(k.value);
      if (state === 'invalid') {
        // Empezamos de nuevo con la cifra que acaba de pulsar.
        const single = String(k.value);
        setTyped(single);
        if (numberInputState(single, maxNumber) === 'check') void check(k.value);
        else digitTimer.current = window.setTimeout(() => void check(k.value), WAIT_FOR_SECOND_DIGIT_MS);
        return;
      }
      setTyped(next);
      if (state === 'check') void check(Number(next));
      else digitTimer.current = window.setTimeout(() => void check(Number(next)), WAIT_FOR_SECOND_DIGIT_MS);
    }
  });

  const allCounted = round ? counted >= round.n : false;

  return (
    <GameShell title={t('games.countAndPress')} background="#FFF6DC" round={idx} total={ROUNDS}>
      {finished ? (
        <Finished stars={ROUNDS} onAgain={restart} />
      ) : (
        round && (
          <div style={{ flex: 1, display: 'flex', gap: 36, alignItems: 'center' }}>
            <div
              style={{
                width: 640,
                height: 420,
                background: '#fff',
                border: '3px solid var(--sun-bg)',
                borderRadius: 36,
                padding: 24,
                display: 'grid',
                gridTemplateColumns: `repeat(${round.n > 6 ? 5 : round.n > 4 ? 3 : round.n}, minmax(0, 1fr))`,
                alignContent: 'center',
                justifyItems: 'center',
                gap: 16,
              }}
            >
              {Array.from({ length: round.n }, (_, i) => {
                const isCounted = i < counted;
                return (
                  <div key={`${idx}-${i}`} style={{ position: 'relative', width: 108, height: 108, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span className={`emoji${isCounted ? ' bounce' : ''}`} style={{ fontSize: 84, opacity: isCounted ? 1 : 0.85 }} aria-hidden="true">
                      {round.thing.emoji}
                    </span>
                    {isCounted && (
                      <span
                        className="pop"
                        style={{
                          position: 'absolute',
                          right: -4,
                          top: -4,
                          width: 44,
                          height: 44,
                          borderRadius: 22,
                          background: 'var(--ink)',
                          color: '#fff',
                          fontSize: 26,
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {i + 1}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
              <Pixi size={110} mood={feedback === 'wrong' ? 'think' : feedback === 'right' ? 'happy' : 'wow'} talking={talking} />
              <p style={{ margin: 0, fontSize: 32, fontWeight: 600, textAlign: 'center', lineHeight: 1.2 }}>
                {allCounted ? t('count.askPrompt', { things }) : t('count.counted', { n: counted })}
              </p>
              <div
                className={feedback === 'wrong' ? 'shake' : feedback === 'right' ? 'bounce' : ''}
                aria-live="polite"
                style={{
                  width: 170,
                  height: 140,
                  borderRadius: 30,
                  background: feedback === 'right' ? 'var(--teal-bg)' : 'var(--sun-bg)',
                  borderStyle: 'solid',
                  borderWidth: '3px 3px 10px',
                  borderColor: feedback === 'right' ? 'var(--teal-dark)' : 'var(--sun-line)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 96,
                  fontWeight: 700,
                  color: 'var(--sun-ink)',
                }}
              >
                <span className="letter">{typed || '?'}</span>
              </div>
              {keyHint && (
                <p className="hint" style={{ fontSize: 20 }}>
                  {allCounted ? t('count.typeNumber') : t('count.countPrompt')}
                </p>
              )}
            </div>
          </div>
        )
      )}
    </GameShell>
  );
}
