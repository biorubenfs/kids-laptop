import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

const STAGE_W = 1280;
const STAGE_H = 800;

function useStageScale() {
  const calc = () => Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const onResize = () => setScale(calc());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}

function Speaker() {
  const dots = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) dots.push(<circle key={`${r}-${c}`} cx={6 + 12 * c} cy={5 + 9 * r} r={2.6} />);
  return (
    <svg width="96" height="28" viewBox="0 0 96 28" fill="#0F1733" opacity={0.35} aria-hidden="true">
      {dots}
    </svg>
  );
}

/** El "portátil de juguete": se dibuja siempre a 1280×800 y se escala para llenar la ventana. */
export function LaptopFrame({ children }: { children: ReactNode }) {
  const scale = useStageScale();
  const { t } = useTranslation();
  return (
    <div className="viewport">
      <div className="stage" style={{ transform: `scale(${scale})` }}>
        <div className="laptop">
          <div className="camera" aria-hidden="true">
            <span />
            <span />
          </div>
          <main className="screen">{children}</main>
          <div className="bezel-bottom">
            <Speaker />
            <span className="brand">{t('app.brand')}</span>
            <Speaker />
          </div>
        </div>
        <div className="laptop-base" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}
