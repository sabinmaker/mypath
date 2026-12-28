import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { CALIDADES, MEDIOS, type Medio } from '../../src/datos/gestion';
import { NEGOCIOS } from '../../src/datos/negocios';
import { aTexto, deTexto } from '../../src/guardado/formato';
import * as juego from '../../src/sistemas';
import { cuentasEmpresa, plantillaIdeal } from '../../src/sistemas/empresas';
import { competidoresDe, motivoNoReforma, motivoNoRival, previsionDe } from '../../src/sistemas/gestion';
import { ofertaDe } from '../../src/sistemas/plantilla';
import { decidirTodo } from '../decidir';

const abrir = (tipo: string, tamano?: number) => {
  const m = structuredClone(decidirTodo(deTexto(readFileSync('pruebas/partidas/pareja.json', 'utf8')).mundo)); m.datos.dinero.efectivo = 9_000_000; m.datos.empresas.tuyas = [];
  const n = juego.abrirNegocio(m, tipo, 'Prueba', [], { director: 0, extra: 900_000, ...(tamano !== undefined && { tamano }) });
  return { m: n, id: n.datos.empresas.tuyas[0]!.id };
};
type M = ReturnType<typeof abrir>['m'];
const la = (m: M, id: number) => m.datos.empresas.tuyas.find((x) => x.id === id)!, c = (m: M, id: number) => cuentasEmpresa(m, la(m, id));

it('sin tocar nada, el negocio funciona como siempre', () => {
  for (const n of NEGOCIOS) {
    const { m, id } = abrir(n.id), e = la(m, id), antes = c(m, id), iguales = Object.fromEntries(ofertaDe(e).map((x) => [x, 1]));
    const con = juego.gestionarNegocio(m, id, { tarifas: iguales, calidad: 1, medios: [] });
    expect(c(con, id).beneficio, n.id).toBe(antes.beneficio);
    // Quien ya se anunciaba sigue igual.
    const viejo = juego.ajustarNegocio(m, id, { publicidad: true });
    expect(c(viejo, id).publicidad).toBeGreaterThan(0); expect(c(viejo, id).demanda).toBeCloseTo(antes.demanda * 1.1, -2);
  }
});

it('subir precios vende menos y deja más en cada venta, y pasarse no compensa', () => {
  let mejores = 0, pasados = 0, gangas = 0;
  for (const n of NEGOCIOS) {
    const { m, id } = abrir(n.id), a = (x: number) => { const y = juego.gestionarNegocio(m, id, { tarifas: Object.fromEntries(ofertaDe(la(m, id)).map((z) => [z, x])) }); la(y, id).empleados = plantillaIdeal(y, la(y, id)); return y; };
    const [barato, normal, caro, loco] = [a(0.6), a(1), a(1.25), a(1.8)].map((x) => c(x, id));
    expect(barato!.demanda, n.id).toBeGreaterThan(normal!.demanda * 0.99); expect(caro!.genero / caro!.ventas, n.id).toBeLessThan(normal!.genero / normal!.ventas);
    if (barato!.beneficio > normal!.beneficio) gangas++;
    if (caro!.beneficio > normal!.beneficio) mejores++;
    if (loco!.beneficio < caro!.beneficio) pasados++;
  }
  expect(mejores).toBeGreaterThan(5); expect(pasados).toBeGreaterThan(5); expect(gangas).toBeLessThan(NEGOCIOS.length / 4);
  const { m, id } = abrir('bar');
  expect(() => juego.gestionarNegocio(m, id, { tarifas: { [ofertaDe(la(m, id))[0]!]: 3 } })).toThrow('no es posible');
});

it('tamaño, calidad y anuncios cambian las cuentas, y el local se puede reformar', () => {
  const [p, n, g] = [0, 1, 2].map((t) => abrir('bar', t)) as [ReturnType<typeof abrir>, ReturnType<typeof abrir>, ReturnType<typeof abrir>];
  expect(la(p.m, p.id).capital).toBeLessThan(la(n.m, n.id).capital); expect(la(g.m, g.id).capital).toBeGreaterThan(la(n.m, n.id).capital);
  expect(c(g.m, g.id).fijos).toBeGreaterThan(c(n.m, n.id).fijos); expect(c(g.m, g.id).demanda).toBeGreaterThan(c(n.m, n.id).demanda);
  expect(motivoNoReforma(n.m, la(n.m, n.id), 2)).toContain('espera');
  let m = decidirTodo(juego.envejecer(n.m)); la(m, n.id).caja = 900_000;
  const antes = c(m, n.id).fijos;
  m = juego.reformarNegocio(m, n.id, 2);
  expect(la(m, n.id).tamano).toBe(2); expect(c(m, n.id).fijos).toBeGreaterThan(antes); expect(la(m, n.id).caja).toBeLessThan(900_000);
  expect(() => juego.reformarNegocio(m, n.id, 0)).toThrow('ir a más');
  m = juego.reformarNegocio({ ...m, anio: m.anio + 6 }, n.id, 2);
  expect(() => juego.reformarNegocio(m, n.id, 2)).toThrow('hace poco');
  const margen = CALIDADES.map((_, i) => { const x = c(juego.gestionarNegocio(m, n.id, { calidad: i }), n.id); return 1 - x.genero / x.ventas; });
  expect([...margen].sort((a, b) => b - a)).toEqual(margen);
  const uno = c(juego.gestionarNegocio(m, n.id, { medios: ['redes'] }), n.id), todos = c(juego.gestionarNegocio(m, n.id, { medios: (Object.keys(MEDIOS) as Medio[]) }), n.id);
  expect(todos.demanda).toBeGreaterThan(uno.demanda); expect(todos.publicidad).toBeGreaterThan(uno.publicidad * 5);
  expect(() => juego.gestionarNegocio(n.m, n.id, { medios: ['television'] })).toThrow('grande');
});

it('la previsión suele acertar, y a fin de año se explica el porqué', () => {
  let dentro = 0, total = 0, razones = 0;
  for (const n of NEGOCIOS) {
    const { m, id } = abrir(n.id); la(m, id).medios = ['redes'];
    const p = previsionDe(m, la(m, id)); expect(p.ventas[0]).toBeLessThanOrEqual(p.ventas[1]); expect(p.beneficio[0]).toBeLessThanOrEqual(p.beneficio[1]);
    const s = juego.envejecer(m), e = la(s, id); if (!e) continue;
    const i = e.informe!; total++; razones += i.bien.length + i.mal.length;
    expect(i.anio).toBe(s.anio); expect(i.beneficio).toBe(e.historial.at(-1)!.beneficio);
    for (const t of [...i.bien, ...i.mal]) expect(t).not.toMatch(/undefined|NaN|[{}|]/);
    if (i.beneficio >= i.esperaba[0] * 1.02 - 500 && i.beneficio <= i.esperaba[1] * 1.02 + 500) dentro++;
    expect(deTexto(aTexto(s)).mundo).toEqual(s);
  }
  expect(dentro / total).toBeGreaterThan(0.55); expect(razones / total).toBeGreaterThan(1.5);
});

it('la competencia tiene nombre, vive su vida y se puede hacer algo con ella', () => {
  const { m: m0, id } = abrir('restaurante'), l = competidoresDe(m0, la(m0, id));
  expect(l).toHaveLength(3); expect(new Set(l.map((x) => x.nombre)).size).toBe(3); expect(l.every((x) => x.quien.includes(' '))).toBe(true); expect(competidoresDe(m0, la(m0, id))).toEqual(l);
  const m = juego.conCompetidor(m0, id, 0, 'mirar');
  expect(la(m, id).competidores![0]!.mirado).toBe(m.anio); expect(() => juego.conCompetidor(m, id, 0, 'mirar')).toThrow('este año');
  expect(la(juego.conCompetidor(m, id, 1, 'campana'), id).caja).toBeLessThan(la(m, id).caja);
  let fichados = 0; for (let i = 0; i < 12; i++) { const x = structuredClone(m); x.azar += i * 7919; const y = juego.conCompetidor(x, id, 1, 'fichar'); if (la(y, id).empleados > la(x, id).empleados) { fichados++; expect(la(y, id).equipo![0]!.rinde).toBeGreaterThan(77); } }
  expect(fichados).toBeGreaterThan(1); expect(fichados).toBeLessThan(12);
  expect(motivoNoRival(m, la(m, id), l[0]!, 'comprar')).toContain('dos años');
  let s = m; for (let i = 0; i < 2; i++) { la(s, id).caja = 2_000_000; s = decidirTodo(juego.envejecer(s)); }
  la(s, id).caja = 2_000_000;
  const cuantos = la(s, id).competidores!.length, locales = la(s, id).locales, t = juego.conCompetidor(s, id, 0, 'comprar');
  expect(la(t, id).competidores).toHaveLength(cuantos - 1); expect(la(t, id).locales).toBe(locales + 1);
  let vistos = 0; for (let i = 0; i < 25; i++) { la(s, id).caja = 2_000_000; const antes = la(s, id).competidores!.map((x) => x.nombre).join(); s = decidirTodo(juego.envejecer(s)); if (!la(s, id)) break; if (la(s, id).competidores!.map((x) => x.nombre).join() !== antes) vistos++; }
  expect(vistos).toBeGreaterThan(0);
});
