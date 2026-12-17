import { shuffle, type Rng } from './random';

export interface LetterRound {
  target: string;
  options: string[];
}

/**
 * Crea las rondas del juego "¿Qué letra suena?".
 * - Nunca repite la misma letra dos rondas seguidas.
 * - Cada ronda tiene la letra correcta y distractores distintos sacados del mismo grupo.
 */
export function makeLetterRounds(pool: readonly string[], rounds: number, optionCount = 3, rng: Rng = Math.random): LetterRound[] {
  if (pool.length < optionCount) throw new Error('El grupo de letras es demasiado pequeño');
  const result: LetterRound[] = [];
  let bag: string[] = [];
  let last: string | undefined;
  while (result.length < rounds) {
    if (bag.length === 0) bag = shuffle(pool, rng);
    let target = bag.pop()!;
    if (target === last && bag.length > 0) {
      const other = bag.pop()!;
      bag.unshift(target);
      target = other;
    }
    const distractors = shuffle(pool.filter((l) => l !== target), rng).slice(0, optionCount - 1);
    result.push({ target, options: shuffle([target, ...distractors], rng) });
    last = target;
  }
  return result;
}
