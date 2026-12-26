import { expect, it } from 'vitest';
import { edadDe, protagonista } from '../../../src/motor/consultas';
import { patrimonioNeto } from '../../../src/sistemas/dinero';
import { vivirCorriente } from '../../ayudas';

/** Quien trabaja, compra casa y no busca hacerse rico. Medido en la 0.29.0 con 52 vidas: 314.000 € de mediana a los 65 (433.000 € en la 0.28.0). En la 0.47.0, unos 414.000 €: con más energía da tiempo a hacer más por el trabajo (D-218). */
it('una vida corriente en España no acaba nadando en dinero', () => {
  const a65: number[] = [];
  for (let s = 7100; s < 7200; s++) vivirCorriente(s, (m) => { const yo = protagonista(m); if (edadDe(m, yo) === 65 && yo.paisId === 'es' && !yo.fallecimiento) a65.push(patrimonioNeto(m)); }, { paisId: 'es' });
  a65.sort((a, b) => a - b);
  const en = (q: number) => a65[Math.floor(a65.length * q)]!;
  // Solo para tener bastantes vidas que medir: las demás han emigrado o han muerto antes (en 198 vidas, 128 en la 0.44.0 y 138 en la 0.43.0).
  expect(a65.length).toBeGreaterThan(50);
  expect(en(0.5)).toBeGreaterThan(170_000);
  expect(en(0.5)).toBeLessThan(500_000);
  expect(en(0.1)).toBeLessThan(230_000);
  expect(a65.filter((x) => x > 1_000_000).length / a65.length).toBeLessThan(0.1);
}, 600_000);
