import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Finished } from '../components/Finished';
import { ALPHABET } from '../content/letters';
import { shuffle } from './logic/random';
import { useKeys } from '../hooks/useKeys';
import { useTalk, wait } from '../hooks/useTalk';
import { useSettings } from '../store/settings';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

const PAIRS = 4;
const COLS = 4;
const STARS = 3;
// Letras en las que mayúscula y minúscula se parecen poco: son las que más cuesta emparejar.
const INTERESTING = ['A', 'B', 'D', 'E', 'G', 'H', 'L', 'M', 'N', 'Q', 'R', 'T', 'Ñ'];

interface Card {
  id: number;
  letter: string;
  face: 'upper' | 'lower';
}

function makeDeck(lang: 'es' | 'en'): Card[] {
  const available = INTERESTING.filter((l) => ALPHABET[lang].some((a) => a.letter === l));
  const letters = shuffle(available).slice(0, PAIRS);
  return shuffle(letters.flatMap((letter, i) => [
    { id: i * 2, letter, face: 'upper' as const },
    { id: i * 2 + 1, letter, face: 'lower' as const },
  ]));
}

/** Memoria: emparejar cada mayúscula con su minúscula. */
export function LetterPairs() {
  const { t } = useTranslation();
  const { lang, addStars } = useSettings();
  const [deck, setDeck] = useState(() => makeDeck(lang));
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [shake, setShake] = useState<number[]>([]);
  const busy = useRef(false);
  const { talk } = useTalk();

  const finished = matched.size === PAIRS;

  useEffect(() => {
    void talk(t('letterPairs.introSay'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck]);

  useEffect(() => {
    if (finished) addStars(STARS);
  }, [finished, addStars]);

  const restart = () => {
    setDeck(makeDeck(lang));
    setOpen([]);
    setMatched(new Set());
    setSel(0);
  };

  const flip = async (i: number) => {
    if (busy.current) return;
    const card = deck[i];
    if (matched.has(card.letter) || open.includes(i)) return;
    sfx.key(i);
    void speak(card.letter);
    const nowOpen = [...open, i];
    setOpen(nowOpen);
    if (nowOpen.length < 2) return;

    busy.current = true;
    const [a, b] = nowOpen.map((n) => deck[n]);
    await wait(700);
    if (a.letter === b.letter) {
      sfx.right();
      setMatched((m) => new Set(m).add(a.letter));
      setOpen([]);
      await talk(t('letterPairs.matchSay', { letter: a.letter }));
    } else {
      sfx.wrong();
      setShake(nowOpen);
      void talk(t('letterPairs.noMatchSay'));
      await wait(1100);
      setShake([]);
      setOpen([]);
    }
    busy.current = false;
  };

  useKeys((k) => {
    if (finished) return;
    if (k.kind === 'arrow') {
      const delta = { left: -1, right: 1, up: -COLS, down: COLS }[k.dir];
      setSel((s) => (s + delta + deck.length) % deck.length);
      sfx.key(0);
    } else if (k.kind === 'enter' || k.kind === 'space') {
      void flip(sel);
    }
  });

  return (
    <GameShell title={t('games.letterPairs')} background="#FFF1EE" round={matched.size} total={PAIRS}>
      {finished ? (
        <Finished stars={STARS} onAgain={restart} />
      ) : (
        <>
          <p className="hint" style={{ fontSize: 26, color: 'var(--ink)' }}>
            {t('letterPairs.prompt')}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 180px)`, gap: 22, justifyContent: 'center' }}>
            {deck.map((card, i) => {
              const isMatched = matched.has(card.letter);
              const isOpen = isMatched || open.includes(i);
              const isSel = i === sel;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setSel(i);
                    void flip(i);
                  }}
                  className={shake.includes(i) ? 'shake' : isOpen ? 'pop' : ''}
                  aria-label={isOpen ? card.letter : '?'}
                  style={{
                    height: 170,
                    borderRadius: 28,
                    borderStyle: 'solid',
                    borderWidth: isSel ? '5px 5px 11px' : '3px 3px 9px',
                    borderColor: isSel ? 'var(--teal-dark)' : isMatched ? 'var(--coral-line)' : isOpen ? 'var(--line-strong)' : '#5B36B8',
                    background: isMatched ? 'var(--coral-bg)' : isOpen ? '#fff' : 'var(--violet)',
                    transform: isSel ? 'scale(1.05)' : 'none',
                    transition: 'transform 0.12s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 110,
                    fontWeight: 700,
                    color: isMatched ? 'var(--coral-ink)' : isOpen ? 'var(--ink)' : '#fff',
                  }}
                >
                  {isOpen ? <span className="letter">{card.face === 'upper' ? card.letter : card.letter.toLowerCase()}</span> : <span style={{ fontSize: 70 }}>?</span>}
                </button>
              );
            })}
          </div>
          <p className="hint">{t('letterPairs.hint')}</p>
        </>
      )}
    </GameShell>
  );
}
