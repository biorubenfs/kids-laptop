import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Finished } from '../components/Finished';
import { Pixi } from '../components/Pixi';
import { SHAPES, type DotShape } from '../content/shapes';
import { shuffle } from './logic/random';
import { useKeys } from '../hooks/useKeys';
import { great, useTalk, wait } from '../hooks/useTalk';
import { useSettings } from '../store/settings';
import { sfx } from '../audio/sfx';

const ROUNDS = 3;

function makeRounds(max: number): DotShape[] {
  const fit = SHAPES.filter((s) => s.points.length <= max);
  return shuffle(fit)
    .slice(0, ROUNDS)
    .sort((a, b) => a.points.length - b.points.length);
}

/** Posición de la etiqueta de cada punto: un poco hacia fuera del centro de la figura. */
function labelPos(points: [number, number][], i: number): [number, number] {
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  const [x, y] = points[i];
  const dx = x - cx;
  const dy = y - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [x + (dx / len) * 8, y + (dy / len) * 8 + 2.5];
}

/** Pulsar los números en orden para unir los puntos y descubrir una figura. */
export function ConnectDots() {
  const { t } = useTranslation();
  const { lang, maxNumber, keyHint, addStars } = useSettings();
  const [rounds, setRounds] = useState(() => makeRounds(maxNumber));
  const [idx, setIdx] = useState(0);
  const [reached, setReached] = useState(1); // puntos ya alcanzados (el 1 es el de salida)
  const [pending, setPending] = useState(''); // "1" mientras se escribe el 10
  const [wrongN, setWrongN] = useState(0);
  const [done, setDone] = useState(false);
  const { talking, talk } = useTalk();
  const busy = useRef(false);

  const finished = idx >= ROUNDS;
  const shape = rounds[idx];
  const total = shape?.points.length ?? 0;
  const expected = reached + 1; // número que toca pulsar

  useEffect(() => {
    if (finished) return;
    void talk(t('connectDots.nextSay', { n: 2 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, rounds]);

  const restart = () => {
    setRounds(makeRounds(maxNumber));
    setReached(1);
    setDone(false);
    setIdx(0);
  };

  const advance = async () => {
    const next = reached + 1;
    setReached(next);
    setPending('');
    sfx.count(next);
    if (next < total) {
      void talk(t('connectDots.nextSay', { n: next + 1 }), { rate: 1 });
      return;
    }
    // ¡Figura completa!
    busy.current = true;
    await wait(500);
    setDone(true);
    sfx.right();
    await talk(t('connectDots.doneSay', { great: great(t), shape: shape[lang] }));
    await wait(800);
    addStars(1);
    setDone(false);
    setReached(1);
    setPending('');
    setIdx((i) => i + 1);
    busy.current = false;
  };

  const miss = (n: number) => {
    sfx.wrong();
    setPending('');
    setWrongN((w) => w + 1);
    void talk(t('connectDots.wrongSay', { n, next: expected }));
  };

  useKeys((k) => {
    if (finished || !shape || busy.current) return;
    if (k.kind === 'space' || k.kind === 'enter') {
      void talk(t('connectDots.nextSay', { n: expected }));
      return;
    }
    if (k.kind !== 'digit') return;
    if (expected < 10) {
      if (k.value === expected) void advance();
      else miss(k.value);
    } else if (pending === '' && k.value === 1) {
      setPending('1');
      sfx.key(1);
    } else if (pending === '1' && k.value === 0) {
      void advance();
    } else {
      miss(pending === '1' ? Number(`1${k.value}`) : k.value);
    }
  });

  if (finished) {
    return (
      <GameShell title={t('games.connectDots')} background="#EEF3FF" round={idx} total={ROUNDS}>
        <Finished stars={ROUNDS} onAgain={restart} />
      </GameShell>
    );
  }

  const pts = shape.points;
  const polyline = pts.slice(0, reached).map((p) => p.join(',')).join(' ');

  return (
    <GameShell title={t('games.connectDots')} background="#EEF3FF" round={idx} total={ROUNDS}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
        <div style={{ background: '#fff', borderRadius: 36, border: '3px solid var(--line)', padding: 16 }}>
          <svg key={idx} width="460" height="460" viewBox="-6 -6 112 112" role="img" aria-label={done ? shape[lang] : `${reached} / ${total}`}>
            {done && <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={shape.color} opacity={0.85} className="appear" />}
            {reached > 1 && <polyline points={polyline} fill="none" stroke="#1E2A55" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
            {done && (
              <line x1={pts[total - 1][0]} y1={pts[total - 1][1]} x2={pts[0][0]} y2={pts[0][1]} stroke="#1E2A55" strokeWidth="2" strokeLinecap="round" pathLength={1} className="draw-stroke" style={{ animationDuration: '0.4s' }} />
            )}
            {pts.map((p, i) => {
              const n = i + 1;
              const isNext = !done && n === expected;
              const isReached = n <= reached;
              const [lx, ly] = labelPos(pts, i);
              return (
                <g key={i}>
                  <circle
                    cx={p[0]}
                    cy={p[1]}
                    r={isNext ? 3.6 : 2.6}
                    fill={isReached ? '#1E2A55' : isNext ? 'var(--teal-dark)' : '#fff'}
                    stroke={isNext ? 'var(--teal-dark)' : '#1E2A55'}
                    strokeWidth="1"
                    className={isNext && keyHint ? 'pulse' : undefined}
                  />
                  <text x={lx} y={ly} textAnchor="middle" fontSize="7.5" fontWeight="700" fontFamily="Andika, Fredoka, sans-serif" fill={isNext ? '#0B7F74' : isReached ? '#8A93B5' : '#1E2A55'}>
                    {n}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div style={{ width: 340, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <Pixi size={100} talking={talking} mood={done ? 'happy' : 'wow'} />
          <p style={{ margin: 0, fontSize: 30, fontWeight: 600, textAlign: 'center' }}>{done ? shape[lang] : t('connectDots.prompt')}</p>
          {!done && (
            <div
              key={wrongN}
              className={wrongN > 0 ? 'shake' : ''}
              style={{
                width: 150,
                height: 150,
                borderRadius: 30,
                background: 'var(--teal-bg)',
                borderStyle: 'solid',
                borderWidth: '3px 3px 10px',
                borderColor: 'var(--teal-dark)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 96,
                fontWeight: 700,
                color: 'var(--teal-ink)',
              }}
            >
              <span className="letter">{keyHint ? expected : pending || '?'}</span>
            </div>
          )}
          {keyHint && !done && <p className="hint" style={{ fontSize: 22 }}>{pending ? `1… → 10` : t('connectDots.hint', { n: expected })}</p>}
        </div>
      </div>
    </GameShell>
  );
}
