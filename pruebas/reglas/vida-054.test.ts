/** Lo nuevo de la 0.54.0: dibujos nuevos, cuadros, tiendas, casas y la casa por dentro. */
import { expect, it } from 'vitest';
import { ESPECIES, IDS_ESPECIE } from '../../src/datos/mascotas';
import { hay } from '../../src/dibujos/animales/index.mjs';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { enVenta } from '../../src/sistemas/criadero';
import { costeMascota } from '../../src/sistemas/mascotas';
import { readFileSync } from 'node:fs';
import { deTexto } from '../../src/guardado/formato';
import { decidirTodo } from '../decidir';

const base: Mundo = (() => { const m = structuredClone(decidirTodo(deTexto(readFileSync('pruebas/partidas/con-cosas.json', 'utf8')).mundo)); m.datos.dinero.efectivo = 900_000; m.datos.sucesos.pendiente = null; m.datos.mascotas.tuyas = []; m.datos.energia.valor = 100; return m; })();

it('todas las razas tienen su dibujo', () => { for (const e of IDS_ESPECIE) for (const r of ESPECIES[e].razas) expect(hay(e, r.nombre), `${e} ${r.nombre}`).toBe(true); });

it('al comprar se elige entre cinco de esa raza, y llega el que has elegido', () => {
  const cinco = enVenta(base, 'perro', 'Beagle');
  expect(cinco).toHaveLength(5); expect(enVenta(base, 'perro', 'Beagle')).toEqual(cinco);
  expect(new Set(cinco.map((a) => a.personalidad)).size).toBe(5); expect(new Set(cinco.map((a) => a.descripcion)).size).toBe(5);
  for (const a of cinco) for (const n of [a.salud, a.felicidad, a.inteligencia, a.locura]) { expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(100); }
  const a = cinco[4]!, m = juego.adoptarMascota(base, 'perro', 'compra', 'Beagle', 'Bola', a.id), p = m.datos.mascotas.tuyas.at(-1)!;
  expect(p).toMatchObject({ nombre: 'Bola', raza: 'Beagle', sexo: a.sexo, personalidad: a.personalidad, salud: a.salud, inteligencia: a.inteligencia, locura: a.locura, bienestar: a.felicidad });
  expect(costeMascota(base, 'perro', 'compra', 'Beagle', a)).toBeLessThan(costeMascota(base, 'perro', 'compra', 'Beagle'));
  expect(enVenta(m, 'perro', 'Beagle')).toHaveLength(4); expect(() => juego.adoptarMascota(m, 'perro', 'compra', 'Beagle', '', a.id)).toThrow('Ya no está a la venta');
  const media = (r: string) => enVenta(base, 'perro', r).reduce((n, x) => n + x.inteligencia, 0) / 5;
  expect(media('Border collie')).toBeGreaterThan(media('Bulldog inglés') + 30);
});
