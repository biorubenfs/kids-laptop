import { describe, expect, it } from 'vitest';
import { ALPHABET, SOUND_LETTERS, letterInfo, type Lang } from './letters';
import { BUILD_WORDS, EN_PHONICS, FIRST_WORDS, SPLIT_WORDS } from './words';
import { DIGIT_STROKES, LOWER_STROKES, UPPER_STROKES } from './strokes';
import { SHAPES } from './shapes';

const LANGS: Lang[] = ['es', 'en'];
const strip = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

describe('contenido', () => {
  it('cada palabra del abecedario empieza por su letra', () => {
    for (const lang of LANGS) for (const l of ALPHABET[lang]) {
      if (l.letter === 'Ñ') expect(l.word.startsWith('ñ')).toBe(true);
      else expect(strip(l.word)[0]).toBe(l.letter);
    }
  });

  it('las letras de sonidos existen y tienen sonido', () => {
    for (const lang of LANGS) for (const l of SOUND_LETTERS[lang]) expect(letterInfo(lang, l)?.sound).toBeTruthy();
  });

  it('¿Con qué empieza?: palabras que empiezan por su letra y al menos 3 letras', () => {
    for (const lang of LANGS) {
      const entries = Object.entries(FIRST_WORDS[lang]);
      expect(entries.length).toBeGreaterThanOrEqual(3);
      for (const [letter, words] of entries) for (const w of words) expect(strip(w.word)[0]).toBe(letter);
    }
  });

  it('Junta sílabas: las partes forman la palabra y hay sonidos en inglés', () => {
    for (const lang of LANGS) for (const w of SPLIT_WORDS[lang]) expect(w.parts.join('')).toBe(w.word);
    for (const w of SPLIT_WORDS.en) for (const p of w.parts) expect(EN_PHONICS[p]).toBeTruthy();
  });

  it('Forma la palabra: solo letras que se escriben con una tecla', () => {
    for (const lang of LANGS) for (const w of BUILD_WORDS[lang]) expect(w.word).toMatch(/^[A-ZÑ]+$/);
  });

  it('hay trazos para todas las letras y números', () => {
    for (const lang of LANGS) for (const l of ALPHABET[lang]) {
      expect(UPPER_STROKES[l.letter], l.letter).toBeTruthy();
      expect(LOWER_STROKES[l.letter], l.letter).toBeTruthy();
    }
    for (let d = 0; d <= 9; d++) expect(DIGIT_STROKES[String(d)]).toBeTruthy();
  });

  it('figuras: entre 3 y 10 puntos, sin puntos repetidos y las que caben hasta 5 dan para 3 rondas', () => {
    for (const s of SHAPES) {
      expect(s.points.length).toBeGreaterThanOrEqual(3);
      expect(s.points.length).toBeLessThanOrEqual(10);
      expect(new Set(s.points.map((p) => p.join(','))).size).toBe(s.points.length);
    }
    expect(SHAPES.filter((s) => s.points.length <= 5).length).toBeGreaterThanOrEqual(3);
  });
});
