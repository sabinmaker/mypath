import { expect, it } from 'vitest';
import { vistos, vivir } from '../novedades';

it('vidas enteras probando todo lo nuevo, con delitos', () => {
  vivir([[301, 'es'], [303, 'us'], [305, 'ng'], [307, 'br'], [311, 'es']], 'pruebas/partidas/v27.json');
  for (const x of ['grupo', 'travesura', 'blackjack', 'examen', 'golpe', 'puja', 'casting', 'vender-pieza']) expect(vistos[x], `${x} en ${JSON.stringify(vistos)}`).toBeGreaterThan(0);
}, 120_000);
