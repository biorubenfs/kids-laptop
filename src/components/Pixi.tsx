/** Pixi, la mascota. `mood` cambia la boca; `talking` la hace moverse. */
export function Pixi({ size = 64, mood = 'happy', talking = false }: { size?: number; mood?: 'happy' | 'wow' | 'think'; talking?: boolean }) {
  return (
    <svg
      className={`pixi${talking ? ' talking' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Pixi"
      style={talking ? { animation: 'wiggle 0.5s ease-in-out infinite' } : undefined}
    >
      <line x1="32" y1="4" x2="32" y2="14" stroke="#1E2A55" strokeWidth="3" />
      <circle cx="32" cy="5" r="4" fill="#FF6B5B" />
      <rect x="8" y="14" width="48" height="40" rx="14" fill="#16B3A3" />
      <rect x="15" y="22" width="34" height="22" rx="8" fill="#FFFFFF" />
      <circle cx="25" cy="32" r="4" fill="#1E2A55" />
      <circle cx="39" cy="32" r="4" fill="#1E2A55" />
      {mood === 'happy' && <path d="M26 39 Q32 44 38 39" stroke="#1E2A55" strokeWidth="2.5" fill="none" strokeLinecap="round" />}
      {mood === 'wow' && <ellipse cx="32" cy="40" rx="4.5" ry="3.5" fill="#1E2A55" />}
      {mood === 'think' && <path d="M27 40 L37 39" stroke="#1E2A55" strokeWidth="2.5" strokeLinecap="round" />}
    </svg>
  );
}
