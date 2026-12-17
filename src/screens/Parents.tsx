import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { GameShell } from '../components/GameShell';
import { StarIcon } from '../components/icons';
import { useSettings, type LetterCase, type OnScreenKeyboardMode } from '../store/settings';
import { pickVoice, speak } from '../audio/speech';
import type { Lang } from '../content/letters';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 50 }}>
      <span style={{ fontSize: 20 }}>{label}</span>
      {children}
    </div>
  );
}

function Seg<T extends string | number | boolean>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button key={String(o.v)} type="button" aria-pressed={o.v === value} onClick={() => onChange(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const card = { background: '#fff', border: '2px solid var(--line)', borderRadius: 22, padding: '18px 22px', display: 'flex', flexDirection: 'column' as const, gap: 10 };

/** Zona de padres: ajustes y progreso. Se entra manteniendo pulsado el candado. */
export function Parents() {
  const { t } = useTranslation();
  const s = useSettings();
  const [voiceName, setVoiceName] = useState<string | undefined>(() => pickVoice(s.lang)?.name);

  useEffect(() => {
    const update = () => setVoiceName(pickVoice(s.lang)?.name);
    update();
    if (typeof speechSynthesis === 'undefined') return;
    speechSynthesis.addEventListener('voiceschanged', update);
    return () => speechSynthesis.removeEventListener('voiceschanged', update);
  }, [s.lang]);

  return (
    <GameShell title={t('parents.title')} background="#F7F8FC">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 }}>
        <div style={card}>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{t('parents.settings')}</h2>
          <Row label={t('parents.language')}>
            <Seg<Lang> value={s.lang} onChange={s.setLang} options={[{ v: 'es', label: 'Español' }, { v: 'en', label: 'English' }]} />
          </Row>
          <Row label={t('parents.letterCase')}>
            <Seg<LetterCase>
              value={s.letterCase}
              onChange={(letterCase) => s.set({ letterCase })}
              options={[
                { v: 'upper', label: t('parents.upper') },
                { v: 'lower', label: t('parents.lower') },
                { v: 'both', label: t('parents.both') },
              ]}
            />
          </Row>
          <Row label={t('parents.voice')}>
            <Seg<boolean> value={s.voice} onChange={(voice) => s.set({ voice })} options={[{ v: true, label: t('parents.yes') }, { v: false, label: t('parents.no') }]} />
          </Row>
          <Row label={t('parents.keyHint')}>
            <Seg<boolean> value={s.keyHint} onChange={(keyHint) => s.set({ keyHint })} options={[{ v: true, label: t('parents.yes') }, { v: false, label: t('parents.no') }]} />
          </Row>
          <Row label={t('parents.onScreenKeyboard')}>
            <Seg<OnScreenKeyboardMode>
              value={s.onScreenKeyboard}
              onChange={(onScreenKeyboard) => s.set({ onScreenKeyboard })}
              options={[
                { v: 'auto', label: t('parents.auto') },
                { v: 'on', label: t('parents.yes') },
                { v: 'off', label: t('parents.no') },
              ]}
            />
          </Row>
          <Row label={t('parents.maxNumber')}>
            <Seg<5 | 10> value={s.maxNumber} onChange={(maxNumber) => s.set({ maxNumber })} options={[{ v: 5, label: '5' }, { v: 10, label: '10' }]} />
          </Row>
        </div>
        <div style={card}>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{t('parents.progress')}</h2>
          <Row label={t('parents.stars')}>
            <span className="pill stars-pill">
              <StarIcon />
              {s.stars}
            </span>
          </Row>
          <p style={{ margin: '8px 0 0', fontSize: 18, color: 'var(--ink-soft)' }}>{voiceName ? t('parents.voiceInfo', { voice: voiceName }) : t('parents.noVoice')}</p>
          {voiceName && !/google/i.test(voiceName) && (
            <p style={{ margin: 0, fontSize: 18, fontWeight: 600, color: 'var(--coral-ink)' }}>{t('parents.robotVoice')}</p>
          )}
          <div style={{ display: 'flex', gap: 12, marginTop: 'auto' }}>
            <button type="button" onClick={() => void speak(t('parents.testSay'))} style={{ height: 52, padding: '0 20px', borderRadius: 16, border: 0, background: 'var(--ink)', color: '#fff', fontSize: 18, fontWeight: 600 }}>
              {t('parents.testVoice')}
            </button>
            <button type="button" onClick={s.resetProgress} style={{ height: 52, padding: '0 20px', borderRadius: 16, border: '2px solid var(--line-strong)', background: '#fff', fontSize: 18, fontWeight: 600 }}>
              {t('parents.reset')}
            </button>
          </div>
        </div>
      </div>
    </GameShell>
  );
}
