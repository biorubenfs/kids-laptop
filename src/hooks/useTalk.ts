import { useCallback, useState } from 'react';
import type { TFunction } from 'i18next';
import { speak } from '../audio/speech';
import { pick } from '../games/logic/random';

/** Habla y marca a Pixi como "hablando" mientras dura la frase. */
export function useTalk() {
  const [talking, setTalking] = useState(false);
  const talk = useCallback(async (text: string, opts?: { rate?: number }) => {
    setTalking(true);
    await speak(text, opts);
    setTalking(false);
  }, []);
  return { talking, talk };
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Un "¡Muy bien!" distinto cada vez. */
export function great(t: TFunction): string {
  return pick(t('common.great', { returnObjects: true }) as string[]);
}
