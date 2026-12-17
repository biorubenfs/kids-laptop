import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../store/settings';
import { keyboardRows, GRID_COLS, type VKey } from './onScreenKeys';

const ARROWS: Record<string, string> = { ArrowLeft: '←', ArrowUp: '↑', ArrowDown: '↓', ArrowRight: '→' };

function isTouchDevice() {
  return typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
}

/**
 * ¿Se muestra el teclado en pantalla?
 * En "auto" sale en pantallas táctiles y se esconde en cuanto se usa un teclado de verdad.
 */
export function useShowOnScreenKeyboard() {
  const mode = useSettings((s) => s.onScreenKeyboard);
  const [touch, setTouch] = useState(isTouchDevice);
  const [physical, setPhysical] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(pointer: coarse)');
    const onChange = () => setTouch(mq.matches);
    mq?.addEventListener('change', onChange);
    const onKey = (e: KeyboardEvent) => {
      if (e.isTrusted) setPhysical(true);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      mq?.removeEventListener('change', onChange);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (mode === 'on') return true;
  if (mode === 'off') return false;
  return touch && !physical;
}

/** Simula la pulsación de una tecla real: los juegos la reciben igual que desde el teclado físico. */
function press(k: VKey) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: k.key, code: k.code, bubbles: true }));
  window.dispatchEvent(new KeyboardEvent('keyup', { key: k.key, code: k.code, bubbles: true }));
}

function KeyLabel({ k }: { k: VKey }) {
  const letterCase = useSettings((s) => s.letterCase);
  if (k.kind === 'letter') return <>{letterCase === 'lower' ? k.key.toLowerCase() : k.key}</>;
  if (k.kind === 'arrow') return <>{ARROWS[k.key]}</>;
  if (k.key === 'Backspace') return <>⌫</>;
  if (k.key === 'Enter') return <>↵</>;
  if (k.key === ' ') return <span className="osk-space-bar" />;
  return <>{k.key}</>;
}

/** Teclado grande y táctil para móviles y tabletas, acoplado bajo el portátil. */
export function OnScreenKeyboard() {
  const { t } = useTranslation();
  const lang = useSettings((s) => s.lang);
  const [down, setDown] = useState<string | null>(null);

  return (
    <div className="osk" role="group" aria-label={t('osk.label')} onContextMenu={(e) => e.preventDefault()}>
      {keyboardRows(lang).map((row, r) => (
        <div key={r} className="osk-row" style={{ gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)` }}>
          {row.map((k) => (
            <button
              key={k.code}
              type="button"
              tabIndex={-1}
              className={`osk-key osk-${k.kind}${down === k.code ? ' is-down' : ''}`}
              style={{ gridColumn: `${k.col} / span ${k.span}` }}
              aria-label={k.label ? t(k.label) : k.key}
              onPointerDown={(e) => {
                e.preventDefault(); // sin foco, sin zoom por doble toque
                setDown(k.code);
                press(k);
              }}
              onPointerUp={() => setDown(null)}
              onPointerLeave={() => setDown(null)}
              onPointerCancel={() => setDown(null)}
            >
              <KeyLabel k={k} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
