import { expect, it } from 'vitest';
import { PRECIO_BOLETO, premioDe, PREMIOS } from '../../src/datos/loteria';
import { Azar } from '../../src/motor/azar';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { decidir, envejecer, jugarLoteria, nuevaVida } from '../../src/sistemas';
import { totalPremios } from '../../src/sistemas/loteria';

const hasta = (anios: number, semilla = 3): Mundo => {
  let m = nuevaVida(semilla, 2026);
  while (edadDe(m, protagonista(m)) < anios || m.datos.sucesos.pendiente) { const p = m.datos.sucesos.pendiente; m = p ? decidir(m, p.opciones.find((o) => !o.no)!.id) : envejecer(m); }
  return m;
};

it('cada premio sale tantas veces como dice', () => {
  // El sorteo recorre los números de 0 a 1: cada premio ocupa justo su parte.
  let desde = 0;
  PREMIOS.forEach((p, i) => { const medio = desde + 0.5 / p.cada; expect(premioDe(medio)).toBe(i); desde += 1 / p.cada; });
  expect(premioDe(desde + 1e-6)).toBe(-1);
  const azar = new Azar({ azar: 9 }), veces = PREMIOS.map(() => 0), total = 3_000_000;
  for (let i = 0; i < total; i++) { const x = premioDe(azar.decimal()); if (x >= 0) veces[x]!++; }
  PREMIOS.forEach((p, i) => { const espera = total / p.cada; expect(Math.abs(veces[i]! - espera)).toBeLessThan(5 * Math.sqrt(espera) + 3); });
  const vuelve = PREMIOS.reduce((n, p) => n + p.importe / p.cada, 0) / PRECIO_BOLETO;
  expect(vuelve).toBeGreaterThan(0.4);
  expect(vuelve).toBeLessThan(0.6);
});

it('se cobra lo jugado, se paga lo que toca y no se juega sin edad ni dinero', () => {
  expect(() => jugarLoteria(hasta(17), 1)).toThrow('18 años');
  const m = structuredClone(hasta(20));
  m.datos.dinero.efectivo = 30_000;
  const x = jugarLoteria(m, 1000), { ultimo, boletos, ganado } = x.datos.loteria;
  expect(boletos).toBe(1000);
  expect(ganado).toBe(totalPremios(ultimo!.premios));
  expect(x.datos.dinero.efectivo).toBe(30_000 - 20_000 + ganado);
  expect(jugarLoteria(m, 1000)).toEqual(x);
  for (const mal of [0, -1, 1.5, 1001]) expect(() => jugarLoteria(m, mal)).toThrow();
  m.datos.dinero.efectivo = 19;
  expect(() => jugarLoteria(m, 1)).toThrow('dinero');
});

it('el bote se paga, se cuenta y alegra', () => {
  const m = structuredClone(hasta(20));
  m.datos.dinero.efectivo = 20;
  // Se busca un punto del azar en el que el próximo número sea del bote.
  let s = 0;
  while (premioDe(new Azar({ azar: s }).decimal()) !== 0) s++;
  m.azar = s;
  const x = jugarLoteria(m, 1);
  expect(x.datos.dinero.efectivo).toBe(50_000_000);
  expect(x.datos.diario.at(-1)!.texto).toContain('bote');
}, 60_000);
