import { expect, it } from 'vitest';
import { vistos, vivir } from '../novedades';

it('vidas enteras probando todo lo nuevo, sin delitos y en países con normas propias', () => {
  vivir([[302, 'mx'], [304, 'jp'], [306, 'af'], [308, 'kp'], [310, 'fr']]);
  for (const x of ['grupo', 'cita', 'ruleta', 'tumba']) expect(vistos[x], `${x} en ${JSON.stringify(vistos)}`).toBeGreaterThan(0);
}, 120_000);
