// Voz de Pixi. De momento usa la síntesis de voz del navegador (Web Speech API).
// Más adelante se sustituirá por clips grabados o generados (por ejemplo con Piper),
// que suenan mejor y funcionan sin conexión.

import type { Lang } from '../content/letters';
import { useSettings } from '../store/settings';

const LOCALES: Record<Lang, string[]> = {
  es: ['es-ES', 'es-US', 'es-MX', 'es'],
  en: ['en-GB', 'en-US', 'en'],
};

let voicesCache: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === 'undefined') return [];
  const v = speechSynthesis.getVoices();
  if (v.length) voicesCache = v;
  return voicesCache;
}

if (typeof speechSynthesis !== 'undefined') {
  loadVoices();
  speechSynthesis.addEventListener('voiceschanged', loadVoices);
}

export function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  const voices = loadVoices();
  for (const loc of LOCALES[lang]) {
    const matches = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(loc.toLowerCase()));
    if (matches.length) {
      // Preferimos voces de Google (más naturales) y luego las locales.
      return matches.find((v) => /google/i.test(v.name)) ?? matches.find((v) => v.localService) ?? matches[0];
    }
  }
  return undefined;
}

/** Habla un texto. Corta lo que se estuviera diciendo. Resuelve al terminar (o enseguida si no hay voz). */
export function speak(text: string, opts: { rate?: number } = {}): Promise<void> {
  const { voice: enabled, lang } = useSettings.getState();
  if (!enabled || typeof speechSynthesis === 'undefined') return Promise.resolve();
  speechSynthesis.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(lang);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? LOCALES[lang][0];
    u.rate = opts.rate ?? 0.9; // algo más despacio para peques
    u.pitch = 1.15;
    const done = () => resolve();
    u.onend = done;
    u.onerror = done;
    // Algunos navegadores en Linux no disparan onend: red de seguridad.
    setTimeout(done, 1500 + text.length * 90);
    speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
