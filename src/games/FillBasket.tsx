import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Finished } from '../components/Finished';
import { Pixi } from '../components/Pixi';
import { COUNTABLES, type Lang } from '../content/letters';
import { randInt, shuffle } from './logic/random';
import { useKeys } from '../hooks/useKeys';
import { great, useTalk, wait } from '../hooks/useTalk';
import { useSettings } from '../store/settings';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

const ROUNDS = 3;
const MAX_IN_BASKET = 12;

interface Round {
  n: number;
  thing: (typeof COUNTABLES)[number];
}

function makeRounds(max: number): Round[] {
  const things = shuffle(COUNTABLES);
  let last = 0;
  return Array.from({ length: ROUNDS }, (_, i) => {
    let n = randInt(2, max);
    if (n === last) n = n === max ? n - 1 : n + 1;
    last = n;
    return { n, thing: things[i % things.length] };
  });
}

/** Del número a la cantidad: echar en la cesta tantos objetos como dice el número. */
export function FillBasket() {
  const { t } = useTranslation();
  const { lang, maxNumber, keyHint, addStars } = useSettings();
  const [rounds, setRounds] = useState(() => makeRounds(maxNumber));
  const [idx, setIdx] = useState(0);
  const [have, setHave] = useState(0);
  const [feedback, setFeedback] = useState<'right' | 'wrong' | null>(null);
  const { talking, talk } = useTalk();
  const busy = useRef(false);

  const finished = idx >= ROUNDS;
  const round = rounds[idx];
  const things = round ? round.thing[lang as Lang] : '';

  useEffect(() => {
    if (!finished) void talk(t('fillBasket.say', { n: round.n, things }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, rounds]);

  const restart = () => {
    setRounds(makeRounds(maxNumber));
    setIdx(0);
    setHave(0);
  };

  useKeys(async (k) => {
    if (finished || !round || busy.current) return;
    if (k.kind === 'space') {
      if (have >= MAX_IN_BASKET) return;
      const next = have + 1;
      setHave(next);
      sfx.count(next);
      void speak(String(next), { rate: 1 });
    } else if (k.kind === 'backspace') {
      if (have === 0) return;
      const next = have - 1;
      setHave(next);
      sfx.key(next);
      void speak(String(next), { rate: 1 });
    } else if (k.kind === 'enter') {
      busy.current = true;
      if (have === round.n) {
        sfx.right();
        setFeedback('right');
        await talk(t('fillBasket.rightSay', { great: great(t), n: round.n, things }));
        await wait(400);
        addStars(1);
        setFeedback(null);
        setHave(0);
        setIdx((i) => i + 1);
      } else {
        sfx.wrong();
        setFeedback('wrong');
        const diff = Math.abs(have - round.n);
        await talk(have < round.n ? t('fillBasket.tooFew', { have, diff }) : t('fillBasket.tooMany', { have, diff }));
        setFeedback(null);
      }
      busy.current = false;
    }
  });

  return (
    <GameShell title={t('games.fillBasket')} background="#FFF6DC" round={idx} total={ROUNDS}>
      {finished ? (
        <Finished stars={ROUNDS} onAgain={restart} />
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: 280 }}>
            <Pixi size={100} talking={talking} mood={feedback === 'wrong' ? 'think' : 'happy'} />
            <p style={{ margin: 0, fontSize: 28, fontWeight: 600, textAlign: 'center', lineHeight: 1.2 }}>{t('fillBasket.prompt', { n: round.n, things })}</p>
            <div
              key={idx}
              className="pop"
              style={{
                width: 170,
                height: 170,
                borderRadius: 34,
                background: 'var(--sun-bg)',
                borderStyle: 'solid',
                borderWidth: '3px 3px 10px',
                borderColor: 'var(--sun-line)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 120,
                fontWeight: 700,
                color: 'var(--sun-ink)',
              }}
            >
              <span className="letter">{round.n}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            {/* Cesta */}
            <div style={{ position: 'relative', width: 560, height: 380, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
              <div style={{ position: 'absolute', top: 30, width: 300, height: 180, border: '16px solid #B97A3E', borderBottom: 0, borderRadius: '150px 150px 0 0' }} aria-hidden="true" />
              <div
                className={feedback === 'wrong' ? 'shake' : feedback === 'right' ? 'bounce' : ''}
                style={{
                  position: 'relative',
                  width: 520,
                  height: 230,
                  background: 'repeating-linear-gradient(90deg, #D9A066 0 26px, #C98E52 26px 30px)',
                  borderRadius: '24px 24px 90px 90px',
                  border: '5px solid #A4692F',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignContent: 'flex-start',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '14px 24px',
                }}
              >
                {Array.from({ length: have }, (_, i) => (
                  <span key={i} className="emoji pop" style={{ fontSize: 62, width: 72, textAlign: 'center' }} aria-hidden="true">
                    {round.thing.emoji}
                  </span>
                ))}
              </div>
            </div>
            <p aria-live="polite" style={{ margin: 0, fontSize: 28, fontWeight: 600 }}>
              {t('fillBasket.inBasket', { n: have })}
            </p>
            {keyHint && <p className="hint" style={{ fontSize: 20 }}>{t('fillBasket.hint')}</p>}
          </div>
        </div>
      )}
    </GameShell>
  );
}
