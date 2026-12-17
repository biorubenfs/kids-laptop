// Contenido por idioma. No es una traducción: cada idioma tiene sus palabras,
// su orden de enseñanza y su forma de "sonar" cada letra.

export type Lang = 'es' | 'en';

export interface LetterInfo {
  letter: string; // mayúscula
  word: string; // palabra de ejemplo que empieza por la letra
  emoji: string; // dibujo provisional (se sustituirá por ilustraciones)
  sound?: string; // cómo pedir a la voz que haga el sonido de la letra
}

const ES: LetterInfo[] = [
  { letter: 'A', word: 'abeja', emoji: '🐝', sound: 'aaa' },
  { letter: 'B', word: 'barco', emoji: '⛵' },
  { letter: 'C', word: 'casa', emoji: '🏠' },
  { letter: 'D', word: 'dedo', emoji: '👆' },
  { letter: 'E', word: 'elefante', emoji: '🐘', sound: 'eee' },
  { letter: 'F', word: 'foca', emoji: '🦭', sound: 'fff' },
  { letter: 'G', word: 'gato', emoji: '🐱' },
  { letter: 'H', word: 'helado', emoji: '🍦' },
  { letter: 'I', word: 'isla', emoji: '🏝️', sound: 'iii' },
  { letter: 'J', word: 'jirafa', emoji: '🦒' },
  { letter: 'K', word: 'kiwi', emoji: '🥝' },
  { letter: 'L', word: 'luna', emoji: '🌙', sound: 'lll' },
  { letter: 'M', word: 'mono', emoji: '🐒', sound: 'mmm' },
  { letter: 'N', word: 'nube', emoji: '☁️', sound: 'nnn' },
  { letter: 'Ñ', word: 'ñu', emoji: '🐃' },
  { letter: 'O', word: 'oso', emoji: '🐻', sound: 'ooo' },
  { letter: 'P', word: 'pato', emoji: '🦆' },
  { letter: 'Q', word: 'queso', emoji: '🧀' },
  { letter: 'R', word: 'ratón', emoji: '🐭' },
  { letter: 'S', word: 'sol', emoji: '☀️', sound: 'sss' },
  { letter: 'T', word: 'tomate', emoji: '🍅' },
  { letter: 'U', word: 'uva', emoji: '🍇', sound: 'uuu' },
  { letter: 'V', word: 'vaca', emoji: '🐄' },
  { letter: 'W', word: 'wafle', emoji: '🧇' },
  { letter: 'X', word: 'xilófono', emoji: '🎶' },
  { letter: 'Y', word: 'yoyó', emoji: '🪀' },
  { letter: 'Z', word: 'zapato', emoji: '👞' },
];

const EN: LetterInfo[] = [
  { letter: 'A', word: 'apple', emoji: '🍎', sound: 'a' },
  { letter: 'B', word: 'ball', emoji: '⚽' },
  { letter: 'C', word: 'cat', emoji: '🐱' },
  { letter: 'D', word: 'dog', emoji: '🐶' },
  { letter: 'E', word: 'egg', emoji: '🥚' },
  { letter: 'F', word: 'fish', emoji: '🐟', sound: 'fff' },
  { letter: 'G', word: 'goat', emoji: '🐐' },
  { letter: 'H', word: 'hat', emoji: '🎩' },
  { letter: 'I', word: 'insect', emoji: '🐞', sound: 'i' },
  { letter: 'J', word: 'jellyfish', emoji: '🪼' },
  { letter: 'K', word: 'kite', emoji: '🪁' },
  { letter: 'L', word: 'lion', emoji: '🦁', sound: 'lll' },
  { letter: 'M', word: 'moon', emoji: '🌙', sound: 'mmm' },
  { letter: 'N', word: 'nest', emoji: '🪺', sound: 'nnn' },
  { letter: 'O', word: 'octopus', emoji: '🐙' },
  { letter: 'P', word: 'pig', emoji: '🐷' },
  { letter: 'Q', word: 'queen', emoji: '👑' },
  { letter: 'R', word: 'rabbit', emoji: '🐰' },
  { letter: 'S', word: 'sun', emoji: '☀️', sound: 'sss' },
  { letter: 'T', word: 'tiger', emoji: '🐯' },
  { letter: 'U', word: 'umbrella', emoji: '☂️' },
  { letter: 'V', word: 'volcano', emoji: '🌋', sound: 'vvv' },
  { letter: 'W', word: 'whale', emoji: '🐳' },
  { letter: 'X', word: 'xylophone', emoji: '🎶' },
  { letter: 'Y', word: 'yo-yo', emoji: '🪀' },
  { letter: 'Z', word: 'zebra', emoji: '🦓', sound: 'zzz' },
];

export const ALPHABET: Record<Lang, LetterInfo[]> = { es: ES, en: EN };

// Letras que se trabajan primero en el juego de sonidos, en el orden habitual de cada idioma.
// Español: vocales y consonantes que se pueden alargar (mmm, sss…).
// Inglés: orden fonético tipo "s, a, t, p, i, n" limitado a sonidos alargables.
export const SOUND_LETTERS: Record<Lang, string[]> = {
  es: ['A', 'E', 'I', 'O', 'U', 'M', 'S', 'L', 'N', 'F'],
  en: ['S', 'A', 'I', 'M', 'N', 'F', 'L', 'V', 'Z'],
};

export function letterInfo(lang: Lang, letter: string): LetterInfo | undefined {
  return ALPHABET[lang].find((l) => l.letter === letter);
}

// Cosas para contar: se elige una distinta en cada ronda.
export const COUNTABLES: { emoji: string; es: string; en: string }[] = [
  { emoji: '🍎', es: 'manzanas', en: 'apples' },
  { emoji: '🍓', es: 'fresas', en: 'strawberries' },
  { emoji: '🐞', es: 'mariquitas', en: 'ladybugs' },
  { emoji: '⭐', es: 'estrellas', en: 'stars' },
  { emoji: '🐟', es: 'peces', en: 'fish' },
  { emoji: '🎈', es: 'globos', en: 'balloons' },
  { emoji: '🦆', es: 'patos', en: 'ducks' },
  { emoji: '🍪', es: 'galletas', en: 'cookies' },
];
