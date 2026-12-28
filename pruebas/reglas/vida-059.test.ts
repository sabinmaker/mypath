import fs from 'node:fs';
import { expect, it } from 'vitest';
import { ACTOS_FAMA, MARCAS, ORDEN_ACTOS } from '../../src/datos/fama';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { famaDe } from '../../src/sistemas/popularidad';
import { marcasDelAnio, motivoNoActo, motivoNoCampana, motivoNoFama, motivoNoProducto } from '../../src/sistemas/fama';
import { aQuienCasa, motivoNoRegalarCasa, recibirCasa } from '../../src/sistemas/viviendas';
import { vinculoCon } from '../../src/sistemas/vinculos';

const abrir = (cambia: (m: Mundo) => void = () => {}, f = 'con-cosas') => { const m = structuredClone(deTexto(fs.readFileSync(`pruebas/partidas/${f}.json`, 'utf8')).mundo); m.datos.sucesos.pendiente = null; m.datos.energia.valor = 100; m.datos.dinero.efectivo = 2_000_000; cambia(m); return m; };
const famosa = (n: number) => abrir((m) => { m.datos.popularidad.de[m.protagonistaId] = n; m.datos.popularidad.hito = 2; });
const azares = (m: Mundo, i: number) => { const x = structuredClone(m); x.azar = (m.azar + i * 7919) | 0; return x; };

it('la fama solo se enseña a quien ya es famoso y va de 0 a 100', () => {
  expect(famaDe(famosa(39))).toBe(0); expect(famaDe(famosa(40))).toBe(1); expect(famaDe(famosa(70))).toBe(50); expect(famaDe(famosa(100))).toBe(100);
  const nadie = famosa(20);
  expect(motivoNoFama(nadie)).toContain('famos');
  for (const id of ORDEN_ACTOS) expect(motivoNoActo(nadie, id)).toContain('famos');
  expect(() => juego.actoDeFama(nadie, 'autografos')).toThrow();
});

it('en el edificio de la fama lo que sale bien la sube y lo que sale mal la baja', () => {
  const m = famosa(85);
  for (const id of ORDEN_ACTOS) {
    const como = new Set<number>();
    for (let i = 0; i < 30; i++) { const n = juego.actoDeFama(azares(m, i), id); como.add(Math.sign(n.datos.popularidad.de[n.protagonistaId]! - 85)); }
    expect(como.has(1), id).toBe(true); if (id !== 'solidario') expect(como.has(-1), id).toBe(true);
  }
  expect(motivoNoActo(juego.actoDeFama(m, 'libro'), 'libro')).toContain('Podrás repetir');
  expect(motivoNoActo(famosa(42), 'documental')).toContain(`${ACTOS_FAMA.documental.desde} de fama`);
  // Las marcas del año no cambian por mirarlas, y solo se puede con ellas.
  const tres = marcasDelAnio(m);
  expect(tres).toHaveLength(3); expect(marcasDelAnio(m)).toEqual(tres);
  const con = juego.hacerCampana(m, tres[0]!.id);
  expect(con.datos.dinero.efectivo).toBeGreaterThan(m.datos.dinero.efectivo);
  expect(() => juego.hacerCampana(m, MARCAS.find((x) => !tres.includes(x))!.id)).toThrow();
  expect(motivoNoCampana(juego.hacerCampana(con, tres[1]!.id))).toContain('veces');
});

it('un producto con tu nombre da dinero cada año, el representante mejora los contratos y los rumores se contestan', () => {
  let m = juego.lanzarProducto(famosa(90), 'perfume');
  expect(motivoNoProducto(m, 'perfume')).toBe('Ya está a la venta');
  m = juego.envejecer(m);
  expect(m.datos.fama.productos[0]!.ganado).toBeGreaterThan(0);
  const c = juego.ajustarRepresentante(famosa(80), true);
  expect(c.datos.fama.representante).toBeTruthy();
  expect(juego.ajustarRepresentante(c, false).datos.fama.representante).toBeNull();
  const r = famosa(80); r.datos.fama.rumor = { id: 'nariz', anio: r.anio, cierto: false };
  for (const como of ['desmentir', 'reirte', 'callar', 'demandar'] as const) expect(juego.responderRumor(r, como).datos.fama.rumor).toBeNull();
  expect(deTexto(aTexto(m)).mundo.datos.fama).toEqual(m.datos.fama);
});

it('una casa que es del todo tuya se puede regalar, y une mucho', () => {
  const m = abrir((x) => { x.datos.viviendas.tuyas = []; recibirCasa(x, { zona: 'afueras', ciudadId: protagonista(x).ciudadId, encanto: 1, construida: 1990, tipo: 'chalet', metros: 180, estado: 88 }, null); });
  const v = m.datos.viviendas.tuyas[0]!, gente = aQuienCasa(m);
  expect(gente.length).toBeGreaterThan(0);
  for (const id of gente) {
    expect(edadDe(m, m.personas[id]!)).toBeGreaterThanOrEqual(18);
    const n = juego.regalarCasa(m, v.id, id);
    expect(n.datos.viviendas.tuyas).toHaveLength(0);
    if (vinculoCon(m, id)!.cercania < 90) expect(vinculoCon(n, id)!.cercania).toBeGreaterThan(vinculoCon(m, id)!.cercania);
    expect(aTexto(n)).toBeTruthy();
  }
  const con = (cambia: (x: typeof v) => void) => { const n = structuredClone(m); cambia(n.datos.viviendas.tuyas[0]!); return motivoNoRegalarCasa(n, n.datos.viviendas.tuyas[0]!); };
  expect(con((x) => { x.hipoteca = { pendiente: 1000, cuota: 100, interes: 0.03 }; })).toContain('hipoteca');
  expect(con((x) => { x.uso = 'hogar'; })).toContain('en la que vives');
});
