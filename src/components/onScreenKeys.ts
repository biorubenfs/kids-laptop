import type { Lang } from '../content/letters';

/** Una tecla del teclado en pantalla. `key`/`code` son los de un KeyboardEvent real. */
export interface VKey {
  key: string;
  code: string;
  /** Columna inicial y ancho en una rejilla de 22 columnas (cada tecla normal ocupa 2). */
  col: number;
  span: number;
  kind: 'letter' | 'digit' | 'action' | 'arrow';
  /** Clave de traducción para el nombre accesible de las teclas especiales. */
  label?: string;
}

export const GRID_COLS = 22;

function run(chars: string, startCol: number, kind: 'letter' | 'digit'): VKey[] {
  return [...chars].map((c, i) => ({
    key: c,
    code: kind === 'digit' ? `Digit${c}` : c === 'Ñ' ? 'Semicolon' : `Key${c}`,
    col: startCol + i * 2,
    span: 2,
    kind,
  }));
}

/** Filas del teclado: QWERTY escalonado, con Ñ en español. */
export function keyboardRows(lang: Lang): VKey[][] {
  return [
    [...run('1234567890', 1, 'digit'), { key: 'Backspace', code: 'Backspace', col: 21, span: 2, kind: 'action', label: 'osk.backspace' }],
    run('QWERTYUIOP', 2, 'letter'),
    run(lang === 'es' ? 'ASDFGHJKLÑ' : 'ASDFGHJKL', 3, 'letter'),
    [...run('ZXCVBNM', 4, 'letter'), { key: 'Enter', code: 'Enter', col: 18, span: 4, kind: 'action', label: 'osk.enter' }],
    [
      { key: ' ', code: 'Space', col: 4, span: 11, kind: 'action', label: 'osk.space' },
      { key: 'ArrowLeft', code: 'ArrowLeft', col: 15, span: 2, kind: 'arrow', label: 'osk.left' },
      { key: 'ArrowUp', code: 'ArrowUp', col: 17, span: 2, kind: 'arrow', label: 'osk.up' },
      { key: 'ArrowDown', code: 'ArrowDown', col: 19, span: 2, kind: 'arrow', label: 'osk.down' },
      { key: 'ArrowRight', code: 'ArrowRight', col: 21, span: 2, kind: 'arrow', label: 'osk.right' },
    ],
  ];
}
