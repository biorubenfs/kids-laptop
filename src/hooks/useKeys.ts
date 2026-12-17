import { useEffect, useRef } from 'react';

export type KeyName =
  | { kind: 'letter'; value: string } // mayúscula, incluida Ñ
  | { kind: 'digit'; value: number }
  | { kind: 'space' }
  | { kind: 'enter' }
  | { kind: 'escape' }
  | { kind: 'backspace' }
  | { kind: 'arrow'; dir: 'up' | 'down' | 'left' | 'right' };

/** Traduce un evento de teclado a algo que entienden los juegos. */
export function normalizeKey(e: Pick<KeyboardEvent, 'key' | 'code'>): KeyName | null {
  const k = e.key;
  if (/^[a-zA-ZñÑ]$/.test(k)) return { kind: 'letter', value: k.toUpperCase() };
  if (/^[0-9]$/.test(k)) return { kind: 'digit', value: Number(k) };
  if (k === ' ' || e.code === 'Space') return { kind: 'space' };
  if (k === 'Enter') return { kind: 'enter' };
  if (k === 'Escape') return { kind: 'escape' };
  if (k === 'Backspace') return { kind: 'backspace' };
  if (k === 'ArrowUp') return { kind: 'arrow', dir: 'up' };
  if (k === 'ArrowDown') return { kind: 'arrow', dir: 'down' };
  if (k === 'ArrowLeft') return { kind: 'arrow', dir: 'left' };
  if (k === 'ArrowRight') return { kind: 'arrow', dir: 'right' };
  return null;
}

/**
 * Escucha el teclado mientras el componente está montado.
 * Ignora la repetición al dejar una tecla pulsada (los peques la dejan pulsada a menudo)
 * y las combinaciones con Ctrl/Alt/Meta.
 */
export function useKeys(handler: (key: KeyName) => void) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const key = normalizeKey(e);
      if (!key) return;
      e.preventDefault();
      if (e.repeat) return;
      ref.current(key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
