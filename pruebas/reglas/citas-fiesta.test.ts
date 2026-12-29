import fs from 'fs';
import { expect, test } from 'vitest';
import { medidasDecision } from '../../src/interfaz/temas';
import { SUCESOS } from '../../src/datos/sucesos';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { conQuienQuedar, probabilidadGustar } from '../../src/sistemas/citas';
import { resolver } from '../ayudas';

const perfil = { busca: 'serio', de: 20, a: 30, foto: 'natural' } as const;
function joven(): Mundo {
  for (let s = 1; s < 30; s++) {
    let m = resolver(juego.nuevaVida(s, 2026, { paisId: 'es' }));
    while (edadDe(m, protagonista(m)) < 24 && !protagonista(m).fallecimiento) m = resolver(juego.envejecer(m));
    if (protagonista(m).fallecimiento || m.datos.justicia.condena) continue;
    m = structuredClone(m);
    for (const p of m.datos.parejas) if ([p.a, p.b].includes(m.protagonistaId) && !p.fin) Object.assign(p, { fin: 'ruptura', hasta: m.anio });
    m.datos.energia.valor = 100; m.datos.dinero.efectivo = 50_000; m.datos.enfermedades.baja = 0; m.datos.sucesos.pendiente = null; m.datos.sucesos.cola = []; m.datos.sucesos.futuro = [];
    return m;
  }
  throw new Error('Ninguna vida sirve');
}
const base = joven();
const con = (m: Mundo, f: (x: Mundo) => void) => { const x = structuredClone(m); f(x); return x; };
/** Con la aplicación y al menos dos personas con las que ha coincidido. */
function coincidencias() {
  let m = juego.perfilCitas(base, perfil), si = 0, no = 0;
  for (let v = 0; v < 40 && (v < 12 || m.datos.citas.coinciden.length < 2); v++) {
    m = juego.buscarCitas(con(m, (x) => { x.datos.energia.valor = 100; }));
    for (const id of [...m.datos.citas.ven]) { expect(probabilidadGustar(m, id)).toBeLessThanOrEqual(0.6); const antes = m.datos.citas.coinciden; m = juego.responderCita(m, id, true); if (m.datos.citas.coinciden !== antes && m.datos.citas.coinciden.includes(id)) si++; else no++; }
  }
  return { m, si, no };
}
const { m, si, no } = coincidencias();

test('no siempre coincidís: gustar a todo el mundo es imposible', () => { expect(si).toBeGreaterThan(0); expect(no).toBeGreaterThan(si); });

test('se puede borrar a alguien, y al darse de baja no queda nadie', () => {
  const [una, otra] = m.datos.citas.coinciden as [string, string], x = juego.borrarCita(m, una);
  expect(x.datos.citas.coinciden).not.toContain(una); expect(x.datos.citas.coinciden).toContain(otra);
  expect(x.datos.vinculos.con[una]).toBeUndefined();
  expect(() => juego.borrarCita(x, una)).toThrow();
  const baja = juego.perfilCitas(m, null);
  expect(conQuienQuedar(baja)).toEqual([]); expect(baja.datos.vinculos.con[otra]).toBeUndefined();
  // Quien ya es amistad sigue en tu vida, aunque salga de la lista.
  const amiga = juego.perfilCitas(con(m, (y) => { y.datos.vinculos.con[otra]!.cercania = 70; }), null);
  expect(conQuienQuedar(amiga)).toEqual([]); expect(amiga.datos.vinculos.con[otra]).toBeDefined();
});

test('una partida que ya se había dado de baja deja de enseñarlos, y quien conociste a ciegas se queda', () => {
  const [una, otra] = m.datos.citas.coinciden as [string, string], vieja = con(m, (x) => { x.datos.citas.perfil = null; });
  expect(conQuienQuedar(vieja)).toEqual([]);
  expect(resolver(juego.envejecer(vieja)).datos.citas.coinciden).toEqual([]);
  const ciegas = juego.perfilCitas(con(m, (x) => { x.datos.citas.ciegas = [una]; }), null);
  expect(conQuienQuedar(ciegas)).toEqual([una]); expect(ciegas.datos.citas.coinciden).not.toContain(otra);
});

test('de fiesta casi nunca conoces a alguien, y su cuadro habla de esa persona', () => {
  const NOCHES = 200, conocer = new Map(SUCESOS.filter((s) => s.conoce && s.id.startsWith('n-')).map((s) => [s.id, s]));
  let veces = 0;
  const guardar = (x: Mundo, id: string) => { if (process.env.DEPP && id === 'n-conocer') { fs.writeFileSync(`${process.env.DEPP}/noche.json`, JSON.stringify(x)); fs.writeFileSync(`${process.env.DEPP}/citas.json`, JSON.stringify({ ...m, datos: { ...m.datos, sucesos: { ...m.datos.sucesos, pendiente: null } } })); } };
  for (let i = 0; i < NOCHES; i++) {
    let x = juego.motor.enviar({ ...base, azar: base.azar + i * 7919 }, 'noche.salir', {} as never), aqui = 0;
    for (let k = 0; k < 14 && x.datos.sucesos.pendiente; k++) {
      const p = x.datos.sucesos.pendiente;
      if (conocer.has(p.sucesoId) && p.personaId) {
        aqui++;
        const medidas = medidasDecision(x, p);
        expect(medidas.slice(0, 2).map((y) => y.nombre)).toEqual(['Su apariencia', 'Su humor']); for (const y of medidas) expect(y.nombre).not.toMatch(/afinidad|^Inteligencia|^Carisma|^Tu /);
        guardar(x, p.sucesoId);
        expect(medidas.find((y) => y.nombre === 'Edad')!.valor).toBe(`${edadDe(x, persona(x, p.personaId))} años`);
        for (const y of medidas) expect(String(y.valor)).not.toMatch(/undefined|NaN/);
      }
      const elige = p.sucesoId === 'con' ? 'solo' : p.sucesoId === 'sitio' ? (p.opciones.find((o) => o.id === 'discoteca') ?? p.opciones[0]!).id : p.opciones.find((o) => !o.no)!.id;
      x = juego.decidir(x, elige);
    }
    expect(aqui).toBeLessThanOrEqual(1); veces += aqui;
  }
  console.log('conoce a alguien en', veces, 'de', NOCHES);
  expect(veces).toBeGreaterThan(NOCHES * 0.08); expect(veces).toBeLessThan(NOCHES * 0.45);
});
