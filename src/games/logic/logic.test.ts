import { describe, expect, it } from 'vitest';
import { makeLetterRounds } from './letterSound';
import { numberInputState } from './numberInput';

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

describe('makeLetterRounds', () => {
  const pool = ['A', 'E', 'I', 'O', 'U', 'M'];
  for (let s = 1; s <= 30; s++) {
    it(`semilla ${s}: rondas válidas`, () => {
      const rounds = makeLetterRounds(pool, 12, 3, seeded(s));
      expect(rounds).toHaveLength(12);
      rounds.forEach((r, i) => {
        expect(r.options).toHaveLength(3);
        expect(new Set(r.options).size).toBe(3);
        expect(r.options).toContain(r.target);
        if (i > 0) expect(r.target).not.toBe(rounds[i - 1].target);
      });
    });
  }
  it('falla si no hay letras suficientes', () => {
    expect(() => makeLetterRounds(['A', 'E'], 3)).toThrow();
  });
});

describe('numberInputState', () => {
  it('hasta 5: una cifra se comprueba enseguida', () => {
    expect(numberInputState('3', 5)).toBe('check');
    expect(numberInputState('1', 5)).toBe('check');
    expect(numberInputState('7', 5)).toBe('invalid');
  });
  it('hasta 10: el 1 espera por si es 10', () => {
    expect(numberInputState('1', 10)).toBe('wait');
    expect(numberInputState('10', 10)).toBe('check');
    expect(numberInputState('9', 10)).toBe('check');
    expect(numberInputState('11', 10)).toBe('invalid');
    expect(numberInputState('0', 10)).toBe('check');
    expect(numberInputState('01', 10)).toBe('invalid');
  });
});
