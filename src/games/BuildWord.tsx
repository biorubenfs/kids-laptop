import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Finished } from '../components/Finished';
import { Pixi } from '../components/Pixi';
import { SpeakerIcon } from '../components/icons';
import { BUILD_WORDS, type PicWord } from '../content/words';
import type { Lang } from '../content/letters';
import { randInt, shuffle } from './logic/random';
import { useKeys } from '../hooks/useKeys';
import { great, useTalk, wait } from '../hooks/useTalk';
import { useSettings } from '../store/settings';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

const ROUNDS = 5;
const ONE_MISSING_ROUNDS = 3; // las primeras rondas solo falta una letra; después, la palabra entera

interface Round {
  pic: PicWord;
  hidden: boolean[]; // qué letras hay que escribir
}

function makeRounds(lang: Lang): Round[] {
  return shuffle(BUILD_WORDS[lang])
    .slice(0, ROUNDS)
    .map((pic, i) => {
      const letters = [...pic.word];
      if (i < ONE_MISSING_ROUNDS) {
        const gap = randInt(0, letters.length - 1);
        return { pic, hidden: letters.map((_, j) => j === gap) };
      }
      return { pic, hidden: letters.map(() => true) };
    });
}

/** Completar una palabra escribiendo con el teclado la letra (o letras) que faltan. */
export function BuildWord() {
  const { t } = useTranslation();
  const { lang, letterCase, keyHint, addStars } = useSettings();
  const [rounds, setRounds] = useState(() => makeRounds(lang));
  const [idx, setIdx] = useState(0);
  const [fill, setFill] = useState<{ idx: number; arr: boolean[] }>({ idx: -1, arr: [] });
  const [wrong, setWrong] = useState(0);
  const [solved, setSolved] = useState(false);
  const { talking, talk } = useTalk();
  const busy = useRef(false);

  const finished = idx >= ROUNDS;
  const round = rounds[idx];
  const letters = round ? [...round.pic.word] : [];
  const filled = fill.idx === idx ? fill.arr : letters.map(() => false);
  const isAll = round ? round.hidden.every(Boolean) : false;
  const cursor = round ? letters.findIndex((_, j) => round.hidden[j] && !filled[j]) : -1;
  const lower = letterCase === 'lower';

  const prompt = useCallback(() => {
    if (!round) return;
    const word = round.pic.word.toLowerCase();
    void talk(isAll ? t('buildWord.sayAll', { word }) : t('buildWord.sayOne', { word }));
  }, [round, isAll, t, talk]);

  useEffect(() => {
    if (finished) return;
    setWrong(0);
    prompt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, rounds]);

  const restart = () => {
    setRounds(makeRounds(lang));
    setIdx(0);
  };

  useKeys(async (k) => {
    if (finished || !round || busy.current || cursor < 0) return;
    if (k.kind === 'space' || k.kind === 'enter') return prompt();
    if (k.kind !== 'letter') return;
    const expected = letters[cursor];
    if (k.value === expected) {
      const next = filled.map((f, j) => f || j === cursor);
      setFill({ idx, arr: next });
      setWrong(0);
      const done = round.hidden.every((h, j) => !h || next[j]);
      if (!done) {
        sfx.key(cursor);
        void speak(k.value);
        return;
      }
      busy.current = true;
      sfx.right();
      setSolved(true);
      await talk(t('buildWord.rightSay', { great: great(t), word: round.pic.word.toLowerCase() }));
      await wait(400);
      addStars(1);
      setSolved(false);
      setIdx((i) => i + 1);
      busy.current = false;
    } else {
      sfx.wrong();
      setWrong((w) => w + 1);
      void talk(t('buildWord.wrongSay', { letter: k.value, word: round.pic.word.toLowerCase() }));
    }
  });

  return (
    <GameShell title={t('games.buildWord')} background="#F3EFFF" round={idx} total={ROUNDS}>
      {finished ? (
        <Finished stars={ROUNDS} onAgain={restart} />
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div key={idx} className="pop" style={{ width: 250, height: 250, borderRadius: 40, background: '#fff', border: '3px solid var(--violet-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="emoji" style={{ fontSize: 170 }} aria-hidden="true">
                {round.pic.emoji}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Pixi size={70} talking={talking} mood={solved ? 'happy' : 'wow'} />
              <button
                type="button"
                aria-label={t('common.listen')}
                onClick={prompt}
                style={{ width: 70, height: 70, borderRadius: 35, border: 0, background: 'var(--violet)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <SpeakerIcon size={36} />
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start' }}>
            <p style={{ margin: 0, fontSize: 30, fontWeight: 600 }}>{isAll ? t('buildWord.promptAll') : t('buildWord.promptOne')}</p>
            <div className={solved ? 'bounce' : ''} style={{ display: 'flex', gap: 14 }}>
              {letters.map((ch, j) => {
                const visible = !round.hidden[j] || filled[j];
                const isCursor = j === cursor;
                return (
                  <div
                    key={`${idx}-${j}-${isCursor ? wrong : 0}`}
                    className={isCursor && wrong > 0 ? 'shake' : filled[j] ? 'pop' : ''}
                    style={{
                      width: 120,
                      height: 150,
                      borderRadius: 24,
                      borderStyle: visible ? 'solid' : 'dashed',
                      borderWidth: 4,
                      borderColor: solved ? 'var(--teal-dark)' : isCursor ? 'var(--violet)' : visible ? '#C9B8F5' : '#B9A8EE',
                      background: solved ? 'var(--teal-bg)' : visible ? '#fff' : '#FBF9FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 100,
                      fontWeight: 700,
                      color: filled[j] ? 'var(--teal-ink)' : 'var(--violet-ink)',
                    }}
                  >
                    <span className="letter">{visible ? (lower ? ch.toLowerCase() : ch) : ''}</span>
                  </div>
                );
              })}
            </div>
            <p style={{ margin: 0, fontSize: 22, color: 'var(--ink-soft)', minHeight: 50, display: 'flex', alignItems: 'center' }}>
              {keyHint && wrong >= 2 && cursor >= 0 ? (
                <>
                  👉 <span className="keycap">{letters[cursor]}</span>
                </>
              ) : (
                keyHint && t('buildWord.repeat')
              )}
            </p>
          </div>
        </div>
      )}
    </GameShell>
  );
}
