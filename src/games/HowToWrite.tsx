import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { Pixi } from '../components/Pixi';
import { STROKE_BOX, strokeStart, strokesFor, type GlyphKind } from '../content/strokes';
import { letterInfo } from '../content/letters';
import { useKeys } from '../hooks/useKeys';
import { useTalk } from '../hooks/useTalk';
import { useSettings } from '../store/settings';
import { sfx } from '../audio/sfx';

const STROKE_COLORS = ['#7B4FD6', '#0B7F74', '#E5484D', '#C77700'];

/** Una letra o número que se escribe solo, trazo a trazo, con el orden numerado. */
function Glyph({ strokes, secondsPerStroke, delay, size }: { strokes: string[]; secondsPerStroke: number; delay: number; size: number }) {
  const { w, h, top, mid, base } = STROKE_BOX;
  return (
    <svg width={(size * w) / h} height={size} viewBox={`0 0 ${w} ${h}`} role="img" aria-hidden="true" style={{ overflow: 'visible' }}>
      {/* Pauta: línea superior, media (discontinua) y base */}
      <line x1="2" y1={top} x2={w - 2} y2={top} stroke="#E2D9FB" strokeWidth="0.8" />
      <line x1="2" y1={mid} x2={w - 2} y2={mid} stroke="#E2D9FB" strokeWidth="0.8" strokeDasharray="3 3" />
      <line x1="2" y1={base} x2={w - 2} y2={base} stroke="#C9B8F5" strokeWidth="1.2" />
      {/* Forma de fondo */}
      {strokes.map((d, i) => (
        <path key={`bg${i}`} d={d} stroke="#EEE9FA" strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {/* Trazos animados */}
      {strokes.map((d, i) => (
        <path
          key={`s${i}`}
          d={d}
          pathLength={1}
          className="draw-stroke"
          stroke={STROKE_COLORS[i % STROKE_COLORS.length]}
          strokeWidth="9"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ animationDuration: `${secondsPerStroke}s`, animationDelay: `${delay + i * (secondsPerStroke + 0.35)}s` }}
        />
      ))}
      {/* Número de cada trazo en su punto de inicio */}
      {strokes.map((d, i) => {
        const start = strokeStart(d);
        // Si varios trazos empiezan en el mismo punto, separamos sus números para que no se tapen.
        const same = strokes.slice(0, i).filter((prev) => {
          const q = strokeStart(prev);
          return Math.hypot(q.x - start.x, q.y - start.y) < 6;
        }).length;
        const p = { x: start.x + same * 15, y: start.y };
        return (
          <g key={`n${i}`} className="appear" style={{ animationDelay: `${delay + i * (secondsPerStroke + 0.35)}s` }}>
            <circle cx={p.x} cy={p.y} r="7" fill={STROKE_COLORS[i % STROKE_COLORS.length]} stroke="#fff" strokeWidth="1.5" />
            <text x={p.x} y={p.y + 3.2} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff" fontFamily="Fredoka, sans-serif">
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

interface Shown {
  char: string; // mayúscula o dígito
  kinds: GlyphKind[];
}

export function HowToWrite() {
  const { t } = useTranslation();
  const { lang, letterCase, keyHint } = useSettings();
  const [shown, setShown] = useState<Shown | null>(null);
  const [play, setPlay] = useState(0);
  const [slow, setSlow] = useState(false);
  const { talking, talk } = useTalk();

  const secondsPerStroke = slow ? 2.2 : 1.1;

  const show = (s: Shown) => {
    setShown(s);
    setPlay((p) => p + 1);
    const isDigit = s.kinds[0] === 'digit';
    void talk(isDigit ? t('howToWrite.digitSay', { n: s.char }) : t('howToWrite.letterSay', { letter: s.char }));
  };

  const replay = () => shown && show(shown);

  useKeys((k) => {
    if (k.kind === 'letter') {
      if (!letterInfo(lang, k.value)) return;
      sfx.key(k.value.charCodeAt(0));
      const kinds: GlyphKind[] = letterCase === 'both' ? ['upper', 'lower'] : [letterCase === 'lower' ? 'lower' : 'upper'];
      show({ char: k.value, kinds });
    } else if (k.kind === 'digit') {
      sfx.key(k.value);
      show({ char: String(k.value), kinds: ['digit'] });
    } else if (k.kind === 'space' || k.kind === 'enter') {
      replay();
    } else if (k.kind === 'arrow' && (k.dir === 'down' || k.dir === 'up')) {
      setSlow(k.dir === 'down');
      setPlay((p) => p + 1);
    }
  });

  const glyphs = shown ? shown.kinds.map((kind) => ({ kind, strokes: strokesFor(shown.char, kind) ?? [] })) : [];
  const size = glyphs.length > 1 ? 400 : 440;
  const totalStrokes = glyphs[0]?.strokes.length ?? 0;

  return (
    <GameShell title={t('games.howToWrite')} background="#F3EFFF">
      {!shown ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <Pixi size={150} talking={talking} />
          <p style={{ margin: 0, fontSize: 44, fontWeight: 600 }}>{t('howToWrite.prompt')}</p>
          <div>
            {['A', 'm', 'S', '5'].map((c) => (
              <span key={c} className="keycap" style={{ fontSize: 30, minWidth: 64, height: 64 }}>
                {c.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
          <div key={play} style={{ display: 'flex', gap: 20 }}>
            {glyphs.map((g, i) => {
              const delayBefore = glyphs.slice(0, i).reduce((acc, prev) => acc + prev.strokes.length * (secondsPerStroke + 0.35) + 0.4, 0.3);
              return (
                <div key={g.kind} style={{ background: '#fff', borderRadius: 36, border: '3px solid var(--violet-bg)', padding: '10px 26px' }}>
                  <Glyph strokes={g.strokes} secondsPerStroke={secondsPerStroke} delay={delayBefore} size={size} />
                </div>
              );
            })}
          </div>
          <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
            <Pixi size={90} talking={talking} />
            <span className="letter" style={{ fontSize: 90, fontWeight: 700, color: 'var(--violet-ink)', lineHeight: 1 }}>
              {shown.kinds[0] === 'digit' ? shown.char : shown.kinds.map((k) => (k === 'lower' ? shown.char.toLowerCase() : shown.char)).join(' ')}
            </span>
            <span style={{ fontSize: 22, color: 'var(--ink-soft)' }}>
              {totalStrokes === 1 ? t('howToWrite.oneStroke') : t('howToWrite.strokes', { n: totalStrokes })}
            </span>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="button" onClick={replay} style={{ height: 60, padding: '0 20px', borderRadius: 20, border: 0, background: 'var(--violet)', color: '#fff', fontSize: 22, fontWeight: 600, whiteSpace: 'nowrap' }}>
                {t('howToWrite.again')}
              </button>
              <button
                type="button"
                aria-pressed={slow}
                onClick={() => {
                  setSlow((s) => !s);
                  setPlay((p) => p + 1);
                }}
                style={{ height: 60, padding: '0 20px', borderRadius: 20, border: '3px solid var(--line-strong)', background: '#fff', fontSize: 22, fontWeight: 600, whiteSpace: 'nowrap' }}
              >
                {slow ? t('howToWrite.faster') : t('howToWrite.slower')}
              </button>
            </div>
            {keyHint && <p style={{ margin: 0, fontSize: 20, color: 'var(--ink-soft)' }}>{t('howToWrite.repeat')}</p>}
          </div>
        </div>
      )}
    </GameShell>
  );
}
