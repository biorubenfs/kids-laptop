import type { LetterCase } from '../store/settings';

/** Muestra una letra según el ajuste de mayúsculas/minúsculas. */
export function showLetter(letter: string, letterCase: LetterCase): string {
  if (letterCase === 'lower') return letter.toLowerCase();
  if (letterCase === 'both') return `${letter} ${letter.toLowerCase()}`;
  return letter.toUpperCase();
}

export function showWord(word: string, letterCase: LetterCase): string {
  return letterCase === 'lower' ? word.toLowerCase() : word.toUpperCase();
}
