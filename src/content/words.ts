import type { Lang } from './letters';

export interface PicWord {
  word: string;
  emoji: string;
}

// ---------- ¿Con qué empieza? ----------
// Solo letras cuyo sonido inicial es claro (sin H muda, sin C/G suaves, etc.).
export const FIRST_WORDS: Record<Lang, Record<string, PicWord[]>> = {
  es: {
    A: [{ word: 'abeja', emoji: '🐝' }, { word: 'araña', emoji: '🕷️' }, { word: 'avión', emoji: '✈️' }],
    E: [{ word: 'elefante', emoji: '🐘' }, { word: 'estrella', emoji: '⭐' }],
    I: [{ word: 'isla', emoji: '🏝️' }, { word: 'iglesia', emoji: '⛪' }],
    O: [{ word: 'oso', emoji: '🐻' }, { word: 'oveja', emoji: '🐑' }, { word: 'ojo', emoji: '👁️' }],
    U: [{ word: 'uva', emoji: '🍇' }, { word: 'uña', emoji: '💅' }],
    M: [{ word: 'mono', emoji: '🐒' }, { word: 'manzana', emoji: '🍎' }, { word: 'mariposa', emoji: '🦋' }],
    P: [{ word: 'pato', emoji: '🦆' }, { word: 'pera', emoji: '🍐' }, { word: 'pez', emoji: '🐟' }],
    L: [{ word: 'luna', emoji: '🌙' }, { word: 'león', emoji: '🦁' }, { word: 'limón', emoji: '🍋' }],
    S: [{ word: 'sol', emoji: '☀️' }, { word: 'seta', emoji: '🍄' }, { word: 'sandía', emoji: '🍉' }],
    T: [{ word: 'tomate', emoji: '🍅' }, { word: 'tortuga', emoji: '🐢' }, { word: 'tren', emoji: '🚂' }],
    N: [{ word: 'nube', emoji: '☁️' }, { word: 'nariz', emoji: '👃' }, { word: 'naranja', emoji: '🍊' }],
    D: [{ word: 'dedo', emoji: '👆' }, { word: 'delfín', emoji: '🐬' }, { word: 'dado', emoji: '🎲' }],
    F: [{ word: 'foca', emoji: '🦭' }, { word: 'fresa', emoji: '🍓' }, { word: 'flor', emoji: '🌸' }],
    R: [{ word: 'ratón', emoji: '🐭' }, { word: 'rana', emoji: '🐸' }, { word: 'rosa', emoji: '🌹' }],
    B: [{ word: 'barco', emoji: '⛵' }, { word: 'ballena', emoji: '🐳' }, { word: 'búho', emoji: '🦉' }],
  },
  en: {
    S: [{ word: 'sun', emoji: '☀️' }, { word: 'sock', emoji: '🧦' }, { word: 'snake', emoji: '🐍' }],
    A: [{ word: 'apple', emoji: '🍎' }, { word: 'ant', emoji: '🐜' }],
    T: [{ word: 'tiger', emoji: '🐯' }, { word: 'tent', emoji: '⛺' }, { word: 'turtle', emoji: '🐢' }],
    P: [{ word: 'pig', emoji: '🐷' }, { word: 'pear', emoji: '🍐' }, { word: 'penguin', emoji: '🐧' }],
    N: [{ word: 'nest', emoji: '🪺' }, { word: 'nose', emoji: '👃' }],
    M: [{ word: 'moon', emoji: '🌙' }, { word: 'monkey', emoji: '🐒' }, { word: 'milk', emoji: '🥛' }],
    D: [{ word: 'dog', emoji: '🐶' }, { word: 'duck', emoji: '🦆' }, { word: 'drum', emoji: '🥁' }],
    C: [{ word: 'cat', emoji: '🐱' }, { word: 'car', emoji: '🚗' }, { word: 'cake', emoji: '🎂' }],
    O: [{ word: 'octopus', emoji: '🐙' }],
    E: [{ word: 'egg', emoji: '🥚' }, { word: 'elephant', emoji: '🐘' }],
    U: [{ word: 'umbrella', emoji: '☂️' }],
    R: [{ word: 'rabbit', emoji: '🐰' }, { word: 'rainbow', emoji: '🌈' }, { word: 'robot', emoji: '🤖' }],
    H: [{ word: 'hat', emoji: '🎩' }, { word: 'horse', emoji: '🐴' }, { word: 'house', emoji: '🏠' }],
    B: [{ word: 'ball', emoji: '⚽' }, { word: 'bee', emoji: '🐝' }, { word: 'bus', emoji: '🚌' }],
    F: [{ word: 'fish', emoji: '🐟' }, { word: 'frog', emoji: '🐸' }, { word: 'fox', emoji: '🦊' }],
    L: [{ word: 'lion', emoji: '🦁' }, { word: 'leaf', emoji: '🍃' }, { word: 'lemon', emoji: '🍋' }],
  },
};

// ---------- Junta sílabas / Blend the sounds ----------
// Español: sílabas. Inglés: sonidos sueltos de palabras CVC.
export interface SplitWord extends PicWord {
  parts: string[];
}

export const SPLIT_WORDS: Record<Lang, SplitWord[]> = {
  es: [
    { word: 'mano', emoji: '✋', parts: ['ma', 'no'] },
    { word: 'pato', emoji: '🦆', parts: ['pa', 'to'] },
    { word: 'gato', emoji: '🐱', parts: ['ga', 'to'] },
    { word: 'luna', emoji: '🌙', parts: ['lu', 'na'] },
    { word: 'casa', emoji: '🏠', parts: ['ca', 'sa'] },
    { word: 'pera', emoji: '🍐', parts: ['pe', 'ra'] },
    { word: 'rosa', emoji: '🌹', parts: ['ro', 'sa'] },
    { word: 'rana', emoji: '🐸', parts: ['ra', 'na'] },
    { word: 'mono', emoji: '🐒', parts: ['mo', 'no'] },
    { word: 'toro', emoji: '🐂', parts: ['to', 'ro'] },
    { word: 'dado', emoji: '🎲', parts: ['da', 'do'] },
    { word: 'piña', emoji: '🍍', parts: ['pi', 'ña'] },
    { word: 'loro', emoji: '🦜', parts: ['lo', 'ro'] },
    { word: 'vela', emoji: '🕯️', parts: ['ve', 'la'] },
    { word: 'cama', emoji: '🛏️', parts: ['ca', 'ma'] },
    { word: 'nube', emoji: '☁️', parts: ['nu', 'be'] },
    { word: 'foca', emoji: '🦭', parts: ['fo', 'ca'] },
    { word: 'tomate', emoji: '🍅', parts: ['to', 'ma', 'te'] },
    { word: 'pelota', emoji: '⚽', parts: ['pe', 'lo', 'ta'] },
    { word: 'patata', emoji: '🥔', parts: ['pa', 'ta', 'ta'] },
  ],
  en: [
    { word: 'cat', emoji: '🐱', parts: ['c', 'a', 't'] },
    { word: 'dog', emoji: '🐶', parts: ['d', 'o', 'g'] },
    { word: 'sun', emoji: '☀️', parts: ['s', 'u', 'n'] },
    { word: 'pig', emoji: '🐷', parts: ['p', 'i', 'g'] },
    { word: 'bus', emoji: '🚌', parts: ['b', 'u', 's'] },
    { word: 'hat', emoji: '🎩', parts: ['h', 'a', 't'] },
    { word: 'bed', emoji: '🛏️', parts: ['b', 'e', 'd'] },
    { word: 'fox', emoji: '🦊', parts: ['f', 'o', 'x'] },
    { word: 'pen', emoji: '🖊️', parts: ['p', 'e', 'n'] },
    { word: 'bat', emoji: '🦇', parts: ['b', 'a', 't'] },
    { word: 'map', emoji: '🗺️', parts: ['m', 'a', 'p'] },
    { word: 'leg', emoji: '🦵', parts: ['l', 'e', 'g'] },
    { word: 'net', emoji: '🥅', parts: ['n', 'e', 't'] },
    { word: 'jar', emoji: '🫙', parts: ['j', 'a', 'r'] },
    { word: 'van', emoji: '🚐', parts: ['v', 'a', 'n'] },
  ],
};

// Cómo pedir a la voz inglesa el sonido (no el nombre) de cada letra.
export const EN_PHONICS: Record<string, string> = {
  a: 'aah', b: 'buh', c: 'kuh', d: 'duh', e: 'eh', f: 'fff', g: 'guh', h: 'huh', i: 'ih', j: 'juh',
  k: 'kuh', l: 'lll', m: 'mmm', n: 'nnn', o: 'oh', p: 'puh', r: 'rrr', s: 'sss', t: 'tuh', u: 'uh',
  v: 'vvv', w: 'wuh', x: 'ks', y: 'yuh', z: 'zzz',
};

// ---------- Forma la palabra / Build the word ----------
// Palabras cortas y sin tildes, para que se puedan escribir con el teclado sin teclas muertas.
export const BUILD_WORDS: Record<Lang, PicWord[]> = {
  es: [
    { word: 'SOL', emoji: '☀️' },
    { word: 'OSO', emoji: '🐻' },
    { word: 'UVA', emoji: '🍇' },
    { word: 'PIE', emoji: '🦶' },
    { word: 'PAN', emoji: '🍞' },
    { word: 'MAR', emoji: '🌊' },
    { word: 'PEZ', emoji: '🐟' },
    { word: 'LUNA', emoji: '🌙' },
    { word: 'MANO', emoji: '✋' },
    { word: 'PATO', emoji: '🦆' },
    { word: 'GATO', emoji: '🐱' },
    { word: 'CASA', emoji: '🏠' },
    { word: 'NUBE', emoji: '☁️' },
    { word: 'TREN', emoji: '🚂' },
    { word: 'PERA', emoji: '🍐' },
  ],
  en: [
    { word: 'SUN', emoji: '☀️' },
    { word: 'CAT', emoji: '🐱' },
    { word: 'DOG', emoji: '🐶' },
    { word: 'PIG', emoji: '🐷' },
    { word: 'BUS', emoji: '🚌' },
    { word: 'HAT', emoji: '🎩' },
    { word: 'BED', emoji: '🛏️' },
    { word: 'FOX', emoji: '🦊' },
    { word: 'EGG', emoji: '🥚' },
    { word: 'ANT', emoji: '🐜' },
    { word: 'BEE', emoji: '🐝' },
    { word: 'CAKE', emoji: '🎂' },
    { word: 'FISH', emoji: '🐟' },
    { word: 'MOON', emoji: '🌙' },
    { word: 'FROG', emoji: '🐸' },
  ],
};
