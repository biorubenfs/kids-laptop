import type { GameId } from '../store/settings';

export interface GameMeta {
  id: GameId;
  glyph: string;
  glyphSize: number;
  tag: 'letters' | 'sounds' | 'watch' | 'read' | 'write' | 'numbers';
  ready: boolean;
}

export const TAG_COLORS: Record<GameMeta['tag'], { bg: string; fg: string }> = {
  letters: { bg: '#FFD3CC', fg: '#8A1F12' },
  sounds: { bg: '#CDEFEA', fg: '#0B5E56' },
  watch: { bg: '#E2D9FB', fg: '#4A2A9E' },
  read: { bg: '#E2D9FB', fg: '#4A2A9E' },
  write: { bg: '#E2D9FB', fg: '#4A2A9E' },
  numbers: { bg: '#FFE08A', fg: '#5A3B00' },
};

export const GAMES: GameMeta[] = [
  { id: 'magicKeyboard', glyph: 'Aa', glyphSize: 40, tag: 'letters', ready: true },
  { id: 'letterSound', glyph: '/m/', glyphSize: 34, tag: 'sounds', ready: true },
  { id: 'firstLetter', glyph: 'S…', glyphSize: 40, tag: 'sounds', ready: true },
  { id: 'howToWrite', glyph: 'A', glyphSize: 52, tag: 'watch', ready: true },
  { id: 'letterPairs', glyph: 'A·a', glyphSize: 34, tag: 'letters', ready: true },
  { id: 'syllables', glyph: 'ma+pa', glyphSize: 24, tag: 'read', ready: true },
  { id: 'buildWord', glyph: 'SOL', glyphSize: 32, tag: 'write', ready: true },
  { id: 'countAndPress', glyph: '123', glyphSize: 34, tag: 'numbers', ready: true },
  { id: 'fillBasket', glyph: '5', glyphSize: 52, tag: 'numbers', ready: true },
  { id: 'connectDots', glyph: '1·2·3', glyphSize: 26, tag: 'numbers', ready: true },
];
