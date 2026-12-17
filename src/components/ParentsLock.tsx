import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LockIcon } from './icons';
import { useNav } from '../store/settings';

const HOLD_MS = 3000;

/** Candado de la zona de padres: hay que mantenerlo pulsado 3 segundos con el ratón. */
export function ParentsLock() {
  const { t } = useTranslation();
  const go = useNav((s) => s.go);
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const start = () => {
    setHolding(true);
    timer.current = window.setTimeout(() => go('parents'), HOLD_MS);
  };
  const cancel = () => {
    setHolding(false);
    window.clearTimeout(timer.current);
  };

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={t('parents.lockLabel')}
      title={t('parents.lockLabel')}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onContextMenu={(e) => e.preventDefault()}
      className="icon-btn"
      style={{ position: 'relative', overflow: 'hidden', background: 'var(--line)', borderColor: 'var(--line)' }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: '100%',
          height: holding ? '100%' : '0%',
          background: 'var(--sun-bg)',
          transition: holding ? `height ${HOLD_MS}ms linear` : 'none',
        }}
      />
      <span style={{ position: 'relative', display: 'flex' }}>
        <LockIcon />
      </span>
    </button>
  );
}
