import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { CAMAROTES, CRUCEROS, type Camarote } from '../../src/datos/cruceros';
import { paisPorId } from '../../src/datos/paises';
import { deTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { noPuedenPlan, noPuedenViaje } from '../../src/sistemas/invitar';
import { acompanantes, conQuien, costePlan, motivoNoPlan } from '../../src/sistemas/ocio';
import { esMiPareja } from '../../src/sistemas/vinculos';
import { costeInvitado, motivoNoViajar, paisesVisitados, planCrucero, presupuestoViaje, viajeros, type PlanViaje } from '../../src/sistemas/viajes';

const GRUPO = 'grupo:familia';
/** Alguien con dinero y toda su gente sin un céntimo, salvo quien se diga. */
const abrir = (nombre: string, ricos: string[] = []): Mundo => {
  const m = deTexto(readFileSync(`pruebas/partidas/${nombre}.json`, 'utf8')).mundo;
  m.datos.sucesos.pendiente = null; m.datos.sucesos.cola = []; m.datos.energia.valor = 100; m.datos.energia.veces = {}; m.datos.dinero.efectivo = 9_000_000;
  for (const id of Object.keys(m.personas)) {
    const r = m.datos.riqueza[id], e = m.datos.ocupaciones.de[id]?.empleo;
    if (r) r.ahorros = ricos.includes(id) ? 50_000_000 : 0;
    if (e) e.sueldo = 0;
  }
  return m;
};
const nombre = ['solteria', 'v17', 'v21', 'v25', 'v30'].find((n) => { try { const m = abrir(n); return acompanantes(m, 'lujo', GRUPO).length > 1 && !motivoNoPlan(m, 'lujo', GRUPO); } catch { return false; } })!;
const pagado = (a: Mundo, b: Mundo) => a.datos.dinero.efectivo - b.datos.dinero.efectivo;
const viaje = (con: PlanViaje['con']): PlanViaje => ({ paisId: 'jp', con, transporte: 'avion', clase: 'economica', alojamiento: 'estandar' });

it('si tu familia no puede pagar un restaurante de lujo, te lo dice y puedes pagar lo de todos', () => {
  const m = abrir(nombre), van = acompanantes(m, 'lujo', GRUPO), sin = noPuedenPlan(m, { id: 'lujo', con: GRUPO });
  expect(sin.length).toBeGreaterThan(0);
  const n = juego.hacerPlan(m, 'lujo', GRUPO), d = n.datos.sucesos.pendiente!;
  expect(d.origen).toBe('invitar'); expect(pagado(m, n)).toBe(0);
  const f = juego.decidir(n, sin.length === van.length ? 'pagar' : 'todos'), uno = costePlan(m, 'lujo'), todo = costePlan(m, 'lujo', GRUPO, true);
  expect(todo).toBeGreaterThan(uno * 1.9);
  expect(pagado(n, f)).toBeGreaterThanOrEqual(todo); expect(f.datos.energia.veces['plan:lujo']).toBe(1);
  expect(f.datos.diario.some((e) => e.texto.startsWith('Has pagado lo de'))).toBe(true);
});

it('puedes ir sin ellos pagando solo lo tuyo, o dejarlo', () => {
  const m = abrir(nombre), n = juego.hacerPlan(m, 'lujo', GRUPO);
  expect(juego.decidir(n, 'dejarlo').datos.energia.veces['plan:lujo']).toBeUndefined();
  expect(pagado(n, juego.decidir(n, 'dejarlo'))).toBe(0);
  const f = juego.decidir(n, 'sin');
  expect(f.datos.energia.veces['plan:lujo']).toBe(1); expect(pagado(n, f)).toBeLessThan(costePlan(m, 'lujo', GRUPO, true));
});

it('si una parte puede pagarlo, se puede invitar solo a los demás', () => {
  const todos = acompanantes(abrir(nombre), 'lujo', GRUPO), m = abrir(nombre, [todos[0]!]), sin = noPuedenPlan(m, { id: 'lujo', con: GRUPO });
  expect(sin).not.toContain(todos[0]);
  const d = juego.hacerPlan(m, 'lujo', GRUPO).datos.sucesos.pendiente!;
  expect(d.opciones.map((o) => o.id)).toEqual(['pagar', 'todos', 'sin', 'dejarlo']);
  expect(costePlan(m, 'lujo', GRUPO, sin)).toBeLessThan(costePlan(m, 'lujo', GRUPO, true));
});

it('nadie se echa atrás si puede pagarlo, si es barato o si ya invitas tú', () => {
  const m = abrir(nombre), ricos = abrir(nombre, Object.keys(m.personas));
  expect(noPuedenPlan(ricos, { id: 'lujo', con: GRUPO })).toEqual([]);
  expect(noPuedenPlan(m, { id: 'cine', con: GRUPO })).toEqual([]);
  expect(juego.hacerPlan(m, 'lujo', GRUPO, true).datos.sucesos.pendiente?.origen).not.toBe('invitar');
});

it('sin dinero para todos, esa opción lo explica', () => {
  const m = abrir(nombre); m.datos.dinero.efectivo = costePlan(m, 'lujo') + 1;
  const d = juego.hacerPlan(m, 'lujo', GRUPO).datos.sucesos.pendiente!;
  expect(d.opciones[0]!.no).toMatch(/Necesitas/); expect(d.opciones.find((o) => o.id === 'sin')!.no).toBeUndefined();
});

it('los viajes también: con la familia entera, pagas lo de quienes no pueden', () => {
  const m = abrir(nombre), plan = viaje('parientes'), van = viajeros(m, 'parientes');
  expect(van.length).toBeGreaterThan(1); expect(motivoNoViajar(m, plan)).toBeNull();
  const sin = noPuedenViaje(m, plan), n = juego.viajar(m, plan);
  expect(sin.length).toBeGreaterThan(0); expect(n.datos.sucesos.pendiente!.sucesoId).toBe('viaje');
  const total = presupuestoViaje(m, { ...plan, invita: sin }).total, f = juego.decidir(n, 'pagar');
  expect(Math.abs(total - presupuestoViaje(m, plan).total - costeInvitado(m, plan) * sin.length)).toBeLessThan(total * 0.02);
  expect(pagado(n, f)).toBeGreaterThanOrEqual(total); expect(f.datos.ocio.viajes.at(-1)!.con).toEqual(van);
  const s = juego.decidir(n, 'sin'); expect(s.datos.ocio.viajes.at(-1)!.con.some((x) => sin.includes(x))).toBe(false);
});

it('con una sola persona también se pregunta', () => {
  const m = abrir(nombre), x = conQuien(m).find((id) => !esMiPareja(m, id) && noPuedenPlan(m, { id: 'lujo', con: id }).length)!;
  const n = juego.hacerPlan(m, 'lujo', x);
  expect(n.datos.sucesos.pendiente!.personaId).toBe(x);
  const f = juego.decidir(n, 'pagar'); expect(pagado(n, f)).toBeGreaterThanOrEqual(costePlan(m, 'lujo', x, true));
  expect(juego.decidir(n, 'sin').datos.energia.veces['plan:lujo']).toBe(1);
});

it('hay diez cruceros y cinco camarotes, cada uno más caro que el anterior', () => {
  const m = abrir(nombre); expect(CRUCEROS.length).toBe(10);
  for (const c of CRUCEROS) {
    for (const x of c.paises) expect(paisPorId(x).nombre).toBeTruthy();
    const precios = (Object.keys(CAMAROTES) as Camarote[]).map((camarote) => presupuestoViaje(m, planCrucero({ id: c.id, camarote }, 'solo')).total);
    expect(precios).toEqual([...precios].sort((a, b) => a - b)); expect(new Set(precios).size).toBe(5);
    const plan = planCrucero({ id: c.id, camarote: 'balcon' }, 'solo');
    if (motivoNoViajar(m, plan)) continue;
    const n = juego.viajar(m, plan), v = n.datos.ocio.viajes.at(-1)!;
    expect(v.crucero!.id).toBe(c.id); expect(v.dias).toBe(c.dias); expect(pagado(m, n)).toBeGreaterThanOrEqual(presupuestoViaje(m, plan).total);
    for (const x of c.paises) expect(paisesVisitados(n).has(x)).toBe(true);
    expect(n.datos.diario.some((e) => e.texto.startsWith(`Has viajado en un crucero ${c.por}`))).toBe(true);
  }
});

it('en un crucero también se puede pagar lo de quien no puede', () => {
  const m = abrir(nombre), plan = planCrucero({ id: 'caribe', camarote: 'lujo' }, 'parientes'), n = juego.viajar(m, plan), sin = noPuedenViaje(m, plan);
  expect(n.datos.sucesos.pendiente!.texto).toContain('al crucero por el Caribe');
  const f = juego.decidir(n, 'pagar'); expect(pagado(n, f)).toBeGreaterThanOrEqual(presupuestoViaje(m, { ...plan, invita: sin }).total); expect(f.datos.ocio.viajes.at(-1)!.con.length).toBeGreaterThan(1);
});

it('si antes de contestar os enfadáis o te quedas sin dinero, no falla: el plan no sale', () => {
  const m = abrir(nombre), x = conQuien(m).find((id) => !esMiPareja(m, id) && noPuedenPlan(m, { id: 'lujo', con: id }).length)!;
  for (const n of [juego.hacerPlan(m, 'lujo', x), juego.viajar(m, viaje('parientes'))]) {
    const enfado = structuredClone(n), pobre = structuredClone(n); pobre.datos.dinero.efectivo = 0;
    for (const v of Object.values(enfado.datos.vinculos.con)) v.cercania = 5;
    for (const y of [juego.decidir(enfado, 'pagar'), juego.decidir(pobre, 'pagar'), juego.decidir(pobre, 'sin')]) expect(y.datos.diario.some((e) => e.texto.startsWith('Al final no ha salido adelante')) || y.datos.ocio.viajes.length > m.datos.ocio.viajes.length).toBe(true);
  }
});
