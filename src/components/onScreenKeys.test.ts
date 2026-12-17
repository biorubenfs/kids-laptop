import { describe, expect, it } from 'vitest';
import { keyboardRows, GRID_COLS } from './onScreenKeys';
import { normalizeKey } from '../hooks/useKeys';

describe('teclado en pantalla', () => {
  for (const lang of ['es', 'en'] as const) {
    const rows = keyboardRows(lang);
    const keys = rows.flat();

    it(`(${lang}) cada tecla llega a los juegos como una tecla reconocida`, () => {
      for (const k of keys) expect(normalizeKey(k), k.key).not.toBeNull();
    });

    it(`(${lang}) tiene todas las letras, los 10 números, espacio, intro, borrar y flechas`, () => {
      const names = keys.map((k) => normalizeKey(k)!);
      const letters = names.filter((n) => n.kind === 'letter').map((n) => (n as { value: string }).value);
      expect(letters.length).toBe(lang === 'es' ? 27 : 26);
      expect(letters.includes('Ñ')).toBe(lang === 'es');
      expect(names.filter((n) => n.kind === 'digit')).toHaveLength(10);
      for (const kind of ['space', 'enter', 'backspace']) expect(names.some((n) => n.kind === kind)).toBe(true);
      expect(names.filter((n) => n.kind === 'arrow')).toHaveLength(4);
    });

    it(`(${lang}) las teclas no se solapan ni se salen de la rejilla`, () => {
      for (const row of rows) {
        const used = new Set<number>();
        for (const k of row) {
          for (let c = k.col; c < k.col + k.span; c++) {
            expect(c).toBeGreaterThanOrEqual(1);
            expect(c).toBeLessThanOrEqual(GRID_COLS);
            expect(used.has(c), `${k.key} col ${c}`).toBe(false);
            used.add(c);
          }
        }
      }
    });
  }
});
