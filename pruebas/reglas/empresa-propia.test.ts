import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { PLATOS } from '../../src/datos/cocina';
import { NEGOCIOS } from '../../src/datos/negocios';
import { articulosDe, MOTIVOS, PROPIO, puestosDe, type Motivo } from '../../src/datos/propio';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { estampaPlato } from '../../src/interfaz/estampas/platos';
import * as juego from '../../src/sistemas';
import { cuentasEmpresa } from '../../src/sistemas/empresas';
import { candidatosDe, equipoDe, leMueve, motivoNoEncargo, motivoNoJugada, ofertaDe, ventasDe } from '../../src/sistemas/plantilla';
import { decidirTodo } from '../decidir';

const abrir = () => { const m = structuredClone(decidirTodo(deTexto(readFileSync('pruebas/partidas/pareja.json', 'utf8')).mundo)); m.datos.dinero.efectivo = 3_000_000; m.datos.empresas.tuyas = []; return m; };
const con = (tipo: string, empleados = 5, extra = 200_000) => {
  let m = juego.abrirNegocio(abrir(), tipo, 'Prueba', [], { director: 0, extra });
  const id = m.datos.empresas.tuyas[0]!.id;
  m = juego.ajustarNegocio(m, id, { empleados });
  return { m, id };
};
const la = (m: ReturnType<typeof abrir>, id: number) => m.datos.empresas.tuyas.find((x) => x.id === id)!;

it('los cuarenta negocios tienen lo suyo, bien escrito y sin repetirse', () => {
  const jugadas = new Set<string>();
  for (const n of NEGOCIOS) {
    const p = PROPIO[n.id]!;
    expect(p, n.id).toBeTruthy(); expect(p.jugadas.length, n.id).toBe(3); expect(articulosDe(n.id).length, n.id).toBeGreaterThanOrEqual(7); expect(puestosDe(n.id)[0]![1], n.id).toBeTruthy();
    for (const a of p.articulos) expect(a.precio > a.coste && a.gusta > 0, a.nombre).toBe(true);
    for (const j of p.jugadas) { expect(jugadas.has(j.nombre), j.nombre).toBe(false); jugadas.add(j.nombre); }
  }
  for (const l of Object.values(PLATOS)) { expect(l).toHaveLength(15); expect(new Set(l.map((a) => estampaPlato(a)[1])).size).toBe(15); }
});

it('en un restaurante eliges cocina y carta, y al año ves qué se vende', () => {
  const m0 = juego.abrirNegocio(abrir(), 'restaurante', 'Tokio', [], { director: 0, extra: 100_000, cocina: 'japonesa' }), id = m0.datos.empresas.tuyas[0]!.id;
  expect(ofertaDe(la(m0, id)).every((x) => x.startsWith('japonesa'))).toBe(true);
  expect(ventasDe(la(m0, id), m0)).toHaveLength(0);
  let m = juego.cambiarOferta(m0, id, { oferta: ['japonesa-0', 'japonesa-4', 'japonesa-5', 'japonesa-13'] });
  expect(() => juego.cambiarOferta(m, id, { oferta: [] })).toThrow('al menos una');
  expect(() => juego.cambiarOferta(m, id, { oferta: PLATOS.japonesa.map((a) => a.id) })).toThrow('Como mucho');
  m = juego.envejecer(m);
  const v = ventasDe(la(m, id), m);
  expect(v).toHaveLength(4);
  expect(Math.abs(v.reduce((n, x) => n + x.ventas, 0) - la(m, id).historial.at(-1)!.ventas)).toBeLessThan(5);
  expect(v.every((x) => x.unidades > 20 && x.deja < x.ventas)).toBe(true);
  expect(deTexto(aTexto(m)).mundo).toEqual(m);
  const otra = juego.cambiarOferta(decidirTodo(m), id, { cocina: 'italiana' });
  expect(la(otra, id).cocina).toBe('italiana'); expect(la(otra, id).caja).toBeLessThan(la(m, id).caja);
});

it('motivar funciona si aciertas con lo que mueve a cada persona, una vez al año', () => {
  const { m, id } = con('restaurante'), antes = equipoDe(m, la(m, id));
  la(m, id).caja = 50_000;
  antes.forEach((t, i) => {
    const bien = leMueve(t), mal = (Object.keys(MOTIVOS) as Motivo[]).find((x) => x !== bien)!;
    const a = la(juego.conPersonal(m, id, i, 'motivar', bien), id).equipo![i]!, b = la(juego.conPersonal(m, id, i, 'motivar', mal), id).equipo![i]!;
    expect(a.rinde).toBeGreaterThanOrEqual(Math.min(99, t.rinde + 5)); expect(b.rinde).toBeLessThanOrEqual(t.rinde + 2);
    expect(a.sabes).toBe(true); expect(b.sabes).toBeUndefined();
  });
  expect(() => juego.conPersonal(m, id, 0, 'motivar')).toThrow('Elige');
  const n = juego.conPersonal(m, id, 0, 'motivar', 'prima');
  expect(la(n, id).caja).toBeLessThan(50_000);
  expect(() => juego.conPersonal(n, id, 0, 'motivar', 'reto')).toThrow('este año');
  // Y a todos a la vez.
  for (const como of ['charla', 'comida', 'objetivo'] as const) {
    const g = juego.motivarEquipo(m, id, como), media = (l: typeof antes) => l.reduce((s, t) => s + t.animo, 0) / l.length;
    if (como !== 'charla') { expect(media(la(g, id).equipo!)).toBeGreaterThan(media(antes)); expect(la(g, id).caja).toBeLessThan(50_000); }
    expect(() => juego.motivarEquipo(g, id, 'charla')).toThrow('este año');
    expect(g.datos.diario.at(-1)!.texto).not.toMatch(/[{}[\]|]/);
  }
  const pobre = structuredClone(m); la(pobre, id).caja = 0;
  expect(() => juego.motivarEquipo(pobre, id, 'objetivo')).toThrow('en caja');
});

it('subir el sueldo casi siempre mejora el rendimiento, y despedir quita a alguien', () => {
  const { m, id } = con('restaurante'), antes = equipoDe(m, la(m, id));
  expect(antes).toHaveLength(5); expect(equipoDe(m, la(m, id))).toEqual(antes);
  let sube = 0, baja = 0;
  for (let i = 0; i < 60; i++) { const c = structuredClone(m); c.azar += i * 7919; const n = juego.conPersonal(c, id, i % 5, 'subir'), d = la(n, id).equipo![i % 5]!.rinde - antes[i % 5]!.rinde; if (d >= 3) sube++; if (d < 0) baja++; }
  expect(sube).toBeGreaterThan(36); expect(sube).toBeLessThan(60); expect(baja).toBeLessThan(12);
  const n = juego.conPersonal(m, id, 0, 'subir');
  expect(() => juego.conPersonal(n, id, 0, 'subir')).toThrow('este año');
  expect(cuentasEmpresa(n, la(n, id)).sueldos).toBeGreaterThan(cuentasEmpresa(m, la(m, id)).sueldos);
  const f = juego.conPersonal(m, id, 1, 'despedir');
  expect(la(f, id).empleados).toBe(4); expect(la(f, id).equipo!.some((t) => t.nombre === antes[1]!.nombre)).toBe(false);
  const g = juego.ficharTrabajador(f, id, 2);
  expect(la(g, id).empleados).toBe(5); expect(equipoDe(g, la(g, id)).at(-1)!.nombre).toBe(candidatosDe(f, la(f, id))[2]!.nombre);
  // Un equipo que rinde atiende a más gente que uno que no.
  const con_ = (r: number) => { const c = structuredClone(m); la(c, id).equipo = antes.slice(0, 2).map((t) => ({ ...t, rinde: r })); la(c, id).empleados = 2; la(c, id).tiron = 3; return cuentasEmpresa(c, la(c, id)).ventas; };
  expect(con_(90)).toBeGreaterThan(con_(20) * 1.2);
});

it('las jugadas y los encargos de cada negocio se pueden hacer y tienen consecuencias', () => {
  for (const n of NEGOCIOS) {
    const { m: m0, id } = con(n.id, 3, 900_000);
    let m = m0;
    for (const j of PROPIO[n.id]!.jugadas) { expect(motivoNoJugada(m, la(m, id), j), `${n.id} ${j.id}`).toBeNull(); m = juego.hacerJugada(m, id, j.id); expect(motivoNoJugada(m, la(m, id), j)).toContain('repetirlo'); }
    if (PROPIO[n.id]!.encargos) { const antes = la(m, id).caja; m = juego.aceptarEncargoEmpresa(m, id, 0); expect(la(m, id).caja).not.toBe(antes); expect(motivoNoEncargo(m, la(m, id))).toContain('ya has aceptado'); }
    expect(la(m, id).fama).toBeLessThanOrEqual(100);
  }
});
