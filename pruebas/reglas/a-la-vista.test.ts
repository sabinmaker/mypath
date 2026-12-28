import fs from 'node:fs';
import { expect, it } from 'vitest';
import { ESPECIES, IDS_ESPECIE } from '../../src/datos/mascotas';
import { CLASES_ACCESORIO, enLaJoyeria, enLaTienda, GRUPOS_OBJETO, objetoPorId, OBJETOS, TIENDA, type ClaseObjeto } from '../../src/datos/objetos';
import { deTexto } from '../../src/guardado/formato';
import { cambiosEntre } from '../../src/interfaz/cambios';
import { dibujoMascota } from '../../src/interfaz/escenas/mascotas';
import { dibujoObjeto } from '../../src/interfaz/escenas/objetos';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { actuar, alquilarCasa, comprarCasa, envejecer, seguirCon } from '../../src/sistemas';
import { costeVivienda } from '../../src/sistemas/dinero';
import { alquilerCasa, costeEntrarDeAlquiler, motivoNoAlquilar, pisoAlquilado, presupuesto } from '../../src/sistemas/viviendas';
import { hijosDe } from '../../src/sistemas/parentesco';
import { resolver } from '../ayudas';

const CLASES: ClaseObjeto[] = CLASES_ACCESORIO.map(([c]) => c);
const conDinero = (m: Mundo, mas: number) => { const x = structuredClone(m); x.datos.dinero.efectivo += mas; return x; };
const partida = () => resolver(deTexto(fs.readFileSync('pruebas/partidas/con-hijos.json', 'utf8')).mundo);

it('lo que haces enseña lo que suma y resta, y al envejecer no se enseña nada', () => {
  const m = partida(), madre = protagonista(m).progenitores[0]!, n = actuar(m, madre, 'abrazo'), c = cambiosEntre(m, n, madre)!;
  expect(c.lista.length).toBeGreaterThan(0);
  expect(c.quien).toBe(madre);
  expect(cambiosEntre(m, m, m.protagonistaId)).toBeNull();
  expect(cambiosEntre(null, m, m.protagonistaId)).toBeNull();
  expect(cambiosEntre(m, envejecer(m), m.protagonistaId)).toBeNull();
  const rico = conDinero(m, 350);
  expect(cambiosEntre(m, rico, m.protagonistaId)!.lista).toEqual([{ clave: 'dinero', suma: 350, es: 'bueno' }]);
  const hijo = hijosDe(m, m.protagonistaId).find((x) => !x.fallecimiento)!.id;
  expect(cambiosEntre(m, seguirCon(m, hijo), hijo)).toBeNull();
});

it('el estrés que baja es bueno y la cara cambia con lo que pasa', () => {
  const m = partida(), otro = (cambia: (x: typeof m) => void) => { const x = structuredClone(m); cambia(x); return cambiosEntre(m, x, m.protagonistaId); };
  const menos = otro((x) => { x.datos.vinculos.con[protagonista(m).progenitores[0]!]!.cercania -= 30; });
  expect(menos).toBeNull();
  const madre = protagonista(m).progenitores[0]!, x = structuredClone(m); x.datos.vinculos.con[madre]!.cercania = Math.max(0, x.datos.vinculos.con[madre]!.cercania - 30);
  expect(cambiosEntre(m, x, madre)).toMatchObject({ gesto: 'enfado', lista: [{ clave: 'afinidad', es: 'malo' }] });
});

it('la joyería es la misma todo el año, y otra al siguiente', () => {
  for (const clase of CLASES) {
    const ids = (anio: number, vida = 5) => enLaJoyeria(clase, anio, vida).map((o) => o.id), hoy = ids(2030);
    expect(hoy.length, clase).toBeGreaterThan(3);
    expect(new Set(hoy).size).toBe(hoy.length);
    expect(ids(2030)).toEqual(hoy);
    for (let a = 2030; a < 2045; a++) expect(ids(a + 1), `${clase} ${a}`).not.toEqual(ids(a));
    for (const id of hoy) expect(objetoPorId(id).nombre).toBeTruthy();
  }
});

it('las demás tiendas también cambian cada año, con mucho donde elegir y para cada bolsillo', () => {
  expect(new Set(TIENDA.map((o) => o.id)).size).toBe(TIENDA.length);
  expect(TIENDA.map((o) => `${o.nombre} ${o.detalle}`).join()).not.toMatch(/móvil|ordenador|televisor|consola|camisa |zapat/i);
  for (const [g] of GRUPOS_OBJETO.filter(([x]) => x !== 'Accesorios' && x !== 'Material')) {
    expect(TIENDA.filter((o) => o.grupo === g).length, g).toBeGreaterThan(60);
    const hoy = enLaTienda(g, 2030, 5), otro = new Set(enLaTienda(g, 2031, 5).map((o) => o.id));
    expect(hoy.length).toBeGreaterThanOrEqual(18); expect(new Set(hoy.map((o) => o.id)).size).toBe(hoy.length); expect(enLaTienda(g, 2030, 5)).toEqual(hoy);
    expect(hoy.filter((o) => otro.has(o.id)).length, g).toBeLessThan(hoy.length / 3);
    expect(hoy[0]!.precio).toBeLessThan(120); expect(hoy.at(-1)!.precio).toBeGreaterThan(g === 'Regalos' ? 90 : 5000);
  }
});

it('cada objeto y cada raza tienen su dibujo', () => {
  const limpio = (s: string, que: string) => { expect(s.length, que).toBeGreaterThan(60); expect(s, que).not.toMatch(/undefined|NaN/); };
  const entero = (s: string, que: string) => { const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])); expect([...s.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]).filter((id) => !ids.has(id)), que).toEqual([]); };
  for (const o of [...OBJETOS, ...TIENDA]) { entero(dibujoObjeto(o), o.id); if (o.grupo !== 'Accesorios') expect(o.pinta, o.id).toBeTruthy(); }
  for (const o of [...OBJETOS, ...TIENDA]) limpio(dibujoObjeto(o), o.id);
  for (let a = 2026; a < 2040; a++) for (const c of CLASES) for (const o of enLaJoyeria(c, a, a)) limpio(dibujoObjeto(o), o.id);
  for (const e of IDS_ESPECIE) {
    const dibujos = ESPECIES[e].razas.map((r) => { const s = dibujoMascota(e, r.nombre); limpio(s, `${e} ${r.nombre}`); return s; });
    expect(new Set(dibujos).size, e).toBe(dibujos.length);
  }
  expect(ESPECIES.perro.razas.length).toBeGreaterThan(40);
});

it('el precio final suma lo que pagas al firmar y todas las cuotas', () => {
  const m = partida(), p = presupuesto(m, 100000, 0.2, 25, false), todo = presupuesto(m, 100000, 1, 25, false);
  expect(p.total).toBe(Math.round(p.alFirmar + p.cuota * 25));
  expect(p.total).toBeGreaterThan(todo.total);
  expect(todo.total).toBe(todo.alFirmar);
  expect(presupuesto(m, 100000, 0.4, 25, false).total).toBeLessThan(p.total);
});

it('una casa anunciada se puede alquilar, y al comprar otra se deja', () => {
  let m = conDinero(partida(), 3_000_000);
  const o = m.datos.viviendas.ofertas.find((x) => !motivoNoAlquilar(m, x.id))!, antes = m.datos.dinero.efectivo;
  expect(o).toBeDefined();
  const n = alquilarCasa(m, o.id);
  expect(n.datos.dinero.vivienda).toBe('alquiler');
  expect(pisoAlquilado(n)?.id).toBe(o.id);
  expect(n.datos.dinero.efectivo).toBe(antes - costeEntrarDeAlquiler(m, o));
  expect(costeVivienda(n, 'alquiler')).toBeCloseTo(alquilerCasa(n, o), -1);
  expect(n.datos.viviendas.ofertas.some((x) => x.id === o.id)).toBe(false);
  const otra = n.datos.viviendas.ofertas[0]!;
  m = comprarCasa(n, { ofertaId: otra.id, entrada: 1, plazo: 15, uso: 'hogar', aMedias: false });
  expect(pisoAlquilado(m)).toBeNull();
});
