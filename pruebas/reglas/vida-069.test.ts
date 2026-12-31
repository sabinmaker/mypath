import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { deTexto } from '../../src/guardado/formato';
import { protagonista } from '../../src/motor/consultas';
import * as juego from '../../src/sistemas';
import { creceDesde, recibirCasa, subida, valorCasa } from '../../src/sistemas/viviendas';
import { decidirTodo } from '../decidir';

const abrir = () => { const m = structuredClone(decidirTodo(deTexto(readFileSync('pruebas/partidas/con-cosas.json', 'utf8')).mundo)); m.datos.viviendas.tuyas = []; m.datos.dinero.efectivo = 900_000; return m; };
const nueva = (m: ReturnType<typeof abrir>) => recibirCasa(m, { tipo: 'piso', metros: 90, zona: 'barrio', estado: 80, ciudadId: protagonista(m).ciudadId, encanto: 1, construida: 1990 }, null);

it('una casa gana valor con los años, aunque una crisis la frene', () => {
  const m = abrir(), v = nueva(m), antes = valorCasa(m, v), en = (n: number) => ({ ...m, anio: m.anio + n });
  expect(subida(m, v)).toBe(1); expect(v.compra).toBe(antes);
  expect(valorCasa(en(10), v) / antes).toBeCloseTo(1.22, 1); expect(valorCasa(en(30), v) / antes).toBeCloseTo(1.81, 1); expect(subida(en(200), v)).toBe(3);
  const crisis = structuredClone(m); crisis.datos.mercado.vivienda *= 0.8;
  expect(valorCasa(crisis, v)).toBeLessThan(antes);
});

it('la subida viaja con la casa al heredarla o regalarla, y las de partidas antiguas la tienen', () => {
  const m = abrir(), v = nueva(m); v.desde = m.anio - 20; delete v.crece;
  expect(creceDesde(v)).toBe(m.anio - 20); expect(subida(m, v)).toBeGreaterThan(1.4);
  const vale = valorCasa(m, v), otra = recibirCasa(m, v, null, { heredada: true });
  expect(otra.desde).toBe(m.anio); expect(otra.compra).toBe(vale); expect(valorCasa(m, otra)).toBe(vale);
});

it('viviendo el año a año, la casa acaba valiendo más de lo que costó', () => {
  let suben = 0;
  for (let i = 0; i < 6; i++) {
    let m = abrir(); m.azar = (m.azar + i * 7919) | 0; const { id, compra } = nueva(m);
    for (let k = 0; k < 15 && !protagonista(m).fallecimiento; k++) m = decidirTodo(juego.envejecer(m));
    const v = m.datos.viviendas.tuyas.find((x) => x.id === id); if (v && valorCasa(m, v) > compra) suben++;
  }
  expect(suben).toBeGreaterThanOrEqual(4);
});
