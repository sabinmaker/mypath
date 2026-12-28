import fs from 'node:fs';
import { expect, it } from 'vitest';
import { ACTOS, AGENDA, LANCES_REINAR, MAS_LANCES, REINAR, type Oficio } from '../../src/datos/agenda';
import { CIERRE, ENCUENTRO, LLEGADA, PROPIA } from '../../src/datos/gala';
import { deTexto } from '../../src/guardado/formato';
import { momentosDe } from '../../src/interfaz/momentos';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { actosHechos, agendaDe, casaReal, herederos, momentosLibres, motivoNoEncargar, motivoNoPreparar, motivoNoReinar, paraEncargar } from '../../src/sistemas/casareal';
import { esReal, reinas, sucesion } from '../../src/sistemas/corona';
import { motivoNoGala, organizas } from '../../src/sistemas/gala';
import { motivoNoActo, TODOS_LANCES } from '../../src/sistemas/realeza';
import { decidirTodo } from '../decidir';

const abre = (f: string): Mundo => { const m = structuredClone(deTexto(fs.readFileSync(`pruebas/partidas/${f}.json`, 'utf8')).mundo); m.datos.sucesos.pendiente = null; return lleno(m); };
const lleno = (m: Mundo) => { m.datos.energia.valor = 100; m.datos.dinero.efectivo = Math.max(m.datos.dinero.efectivo, 400_000); return m; };
/** La corona de una vez, sin esperar a que falten los de delante. */
const conCorona = (m: Mundo) => { const r = m.datos.realeza; r.renuncias = sucesion(m).flatMap((x) => ('id' in x && x.id !== m.protagonistaId ? [x.id] : [])); r.casa!.delante = []; r.reinas = m.anio - 3; return m; };

it('los textos de la gala y de palacio están completos y no se repiten', () => {
  for (const l of [LLEGADA, ENCUENTRO, CIERRE, ...PROPIA]) for (const m of l) { expect(m.opciones).toHaveLength(3); for (const o of m.opciones) expect(!o.cuenta || !!o.mal, o.texto).toBe(true); }
  expect(TODOS_LANCES.length).toBeGreaterThanOrEqual(40);
  expect(new Set(TODOS_LANCES.map((l) => l.id)).size).toBe(TODOS_LANCES.length);
  for (const l of [...MAS_LANCES, ...Object.values(LANCES_REINAR).flat()]) expect(l.opciones, l.id).toHaveLength(3);
  expect(Object.keys(ACTOS).length).toBeGreaterThanOrEqual(25);
});

it('una gala entera: tres momentos, un final y nadie que sobre', () => {
  const finales = new Set<string>(), base = abre('con-cosas');
  for (let i = 0; i < 90; i++) {
    const m = structuredClone(base); m.azar = (m.azar + i * 7919) | 0; m.semilla += i; m.datos.energia.valor = 100;
    const dentro = juego.irDeGala(m);
    expect(dentro.datos.sucesos.pendiente!.opciones.at(-1)!.id).toBe('casa');
    const fin = decidirTodo(dentro, i % 9 ? {} : { 'gala:paso': 'casa' }), u = fin.datos.gala!.ultima!;
    finales.add(u.fin);
    expect(fin.datos.gala!.actual).toBeNull();
    expect(u.frase + u.titulo).not.toMatch(/undefined|\{|\[/);
    if (u.personaId) { expect(fin.personas[u.personaId]).toBeTruthy(); expect(fin.datos.vinculos.con[u.personaId]).toBeTruthy(); }
    else expect(Object.keys(fin.personas).length).toBe(Object.keys(m.personas).length);
    if (u.fin === 'realeza') { expect(fin.datos.realeza.casa).toBeTruthy(); expect(esReal(fin)).toBe(false); }
    expect(motivoNoGala(fin)).toBe('Ya lo has hecho este año');
  }
  for (const f of ['casa', 'amistad', 'solo', 'realeza']) expect([...finales], f).toContain(f);
});

it('la agenda: tres momentos, y lo demás lo puede hacer otra persona', () => {
  let m = abre('corte');
  expect(esReal(m)).toBe(true);
  expect(agendaDe(m)).toEqual(agendaDe(m));
  const toca = agendaDe(m);
  expect(toca).toHaveLength(AGENDA.propuestas);
  expect(motivoNoActo(m, Object.keys(ACTOS).find((x) => !toca.includes(x))!)).toBe('Este año no está en la agenda');
  const quien = paraEncargar(m)[0];
  if (quien) { const antes = m.datos.energia.valor; m = juego.encargarActo(m, quien, toca[5]!); expect(m.datos.energia.valor).toBe(antes); expect(motivoNoActo(m, toca[5]!)).toBe('Ese acto ya está hecho'); expect(motivoNoEncargar(m, quien, toca[4]!)).toBe('Este año no puede hacer más'); }
  for (const id of toca.slice(0, 3)) m = lleno(decidirTodo(juego.hacerActo(m, id)));
  expect(actosHechos(m)).toHaveLength(3);
  expect(momentosLibres(m)).toBe(0);
  expect(motivoNoActo(m, toca[3]!)).toMatch(/ya has llenado/);
});

it('reinar, cuidar la Casa, organizar la gala y dejar la corona', () => {
  let m = abre('corte');
  expect(motivoNoReinar(m, 'navidad')).toBe('Solo quien lleva la corona');
  const antes = structuredClone(m); m = conCorona(m);
  expect(reinas(m)).toBe(true);
  expect(momentosDe(antes, m).map((x) => x.titulo)).toContain('Tu coronación');
  for (const que of Object.keys(REINAR) as Oficio[]) { m = juego.reinar(lleno(m), que); expect(m.datos.sucesos.pendiente!.opciones).toHaveLength(3); m = decidirTodo(m); expect(motivoNoReinar(lleno(m), que)).toMatch(/Ya lo has hecho/); }
  m = juego.ajustarCasa(juego.ajustarCasa(m, 'vida', 'mucho'), 'personal', 'poco');
  const estado = casaReal(m).estado;
  m = juego.cuidarPalacio(lleno(m), 'arreglar'); expect(casaReal(m).estado).toBeGreaterThan(estado);
  m = juego.cuidarPalacio(lleno(m), 'abrir');
  expect(organizas(m)).toBe(true);
  m = decidirTodo(juego.irDeGala(lleno(m)));
  expect(m.datos.gala!.ultima!.fin).toBe('propia');
  const hijo = herederos(m).find((x) => !motivoNoPreparar(m, x));
  if (hijo) { m = juego.prepararHeredero(m, hijo); expect(casaReal(m).preparado[hijo]).toBeGreaterThan(0); }
  const reinaba = m; m = juego.abdicar(m);
  expect(momentosDe(reinaba, m).some((x) => /corona/.test(x.titulo))).toBe(true);
  const e = casaReal(m).estado; m = decidirTodo(juego.envejecer(m));
  if (!protagonista(m).fallecimiento) expect(casaReal(m).estado).toBeLessThan(e);
  expect(edadDe(m, protagonista(m))).toBeGreaterThan(18);
});
