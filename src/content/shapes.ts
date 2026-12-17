// Figuras para "Une los puntos". Coordenadas en una caja de 100 × 100.
// Los puntos se unen en orden y al final se cierra la figura.

export interface DotShape {
  id: string;
  es: string; // nombre con artículo, para "¡Es una estrella!"
  en: string;
  color: string;
  points: [number, number][];
}

function starPoints(): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 44 : 19;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push([Math.round(50 + r * Math.cos(a)), Math.round(53 + r * Math.sin(a))]);
  }
  return pts;
}

export const SHAPES: DotShape[] = [
  { id: 'triangle', es: 'un triángulo', en: 'a triangle', color: '#FF6B5B', points: [[50, 12], [88, 85], [12, 85]] },
  { id: 'kite', es: 'una cometa', en: 'a kite', color: '#7B4FD6', points: [[50, 8], [82, 40], [50, 92], [18, 40]] },
  { id: 'house', es: 'una casa', en: 'a house', color: '#FFC83D', points: [[20, 90], [20, 45], [50, 14], [80, 45], [80, 90]] },
  { id: 'fish', es: 'un pez', en: 'a fish', color: '#16B3A3', points: [[10, 28], [32, 45], [56, 24], [90, 50], [56, 76], [32, 55], [10, 72]] },
  { id: 'tree', es: 'un árbol', en: 'a tree', color: '#3FAE5A', points: [[50, 6], [80, 42], [62, 42], [90, 82], [10, 82], [38, 42], [20, 42]] },
  { id: 'heart', es: 'un corazón', en: 'a heart', color: '#E5484D', points: [[50, 30], [64, 14], [84, 18], [90, 38], [50, 88], [10, 38], [16, 18], [36, 14]] },
  { id: 'boat', es: 'un barco', en: 'a boat', color: '#2F55D4', points: [[48, 8], [80, 54], [92, 62], [76, 86], [24, 86], [8, 62], [48, 62]] },
  { id: 'star', es: 'una estrella', en: 'a star', color: '#FFC83D', points: starPoints() },
];
