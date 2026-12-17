/**
 * Decide qué hacer con los dígitos que lleva escritos el peque.
 * - 'check': ya se puede comprobar (no hay ningún número válido más largo que empiece así).
 * - 'wait': puede que vaya a escribir otra cifra (p. ej. "1" cuando se cuenta hasta 10).
 * - 'invalid': no lleva a ningún número válido (se borra y se vuelve a empezar).
 */
export function numberInputState(typed: string, max: number): 'check' | 'wait' | 'invalid' {
  if (!/^\d+$/.test(typed)) return 'invalid';
  const value = Number(typed);
  if (typed.length > 1 && typed.startsWith('0')) return 'invalid';
  const longer = Array.from({ length: max }, (_, i) => String(i + 1)).some(
    (n) => n.length > typed.length && n.startsWith(typed),
  );
  if (longer) return 'wait';
  return value >= 0 && value <= max ? 'check' : 'invalid';
}
