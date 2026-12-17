import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '../content/letters';

export type LetterCase = 'upper' | 'lower' | 'both';
export type OnScreenKeyboardMode = 'auto' | 'on' | 'off';
export type Screen = 'home' | 'parents' | GameId;
export type GameId =
  | 'magicKeyboard'
  | 'letterSound'
  | 'firstLetter'
  | 'howToWrite'
  | 'letterPairs'
  | 'syllables'
  | 'buildWord'
  | 'countAndPress'
  | 'fillBasket'
  | 'connectDots';

interface SettingsState {
  lang: Lang;
  letterCase: LetterCase;
  voice: boolean;
  keyHint: boolean;
  maxNumber: 5 | 10;
  onScreenKeyboard: OnScreenKeyboardMode;
  stars: number;
  setLang: (lang: Lang) => void;
  set: (patch: Partial<Pick<SettingsState, 'letterCase' | 'voice' | 'keyHint' | 'maxNumber' | 'onScreenKeyboard'>>) => void;
  addStars: (n: number) => void;
  resetProgress: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      lang: 'es',
      letterCase: 'upper',
      voice: true,
      keyHint: true,
      maxNumber: 10,
      onScreenKeyboard: 'auto',
      stars: 0,
      setLang: (lang) => set({ lang }),
      set: (patch) => set(patch),
      addStars: (n) => set((s) => ({ stars: s.stars + n })),
      resetProgress: () => set({ stars: 0 }),
    }),
    { name: 'mi-ordenador-magico' },
  ),
);

// Navegación: no se guarda entre sesiones, siempre se empieza en el inicio.
interface NavState {
  screen: Screen;
  go: (screen: Screen) => void;
}

export const useNav = create<NavState>()((set) => ({
  screen: 'home',
  go: (screen) => set({ screen }),
}));
