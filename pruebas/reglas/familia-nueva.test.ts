import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { edadDe } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { padrinosDe } from '../../src/sistemas/celebraciones';
import { conQuienConsultar, opinionCompra } from '../../src/sistemas/consulta';
import { adultoEnCasa } from '../../src/sistemas/hijos';
import { hijosDe, parejaActual } from '../../src/sistemas/parentesco';
import { miPareja, presupuestoBoda } from '../../src/sistemas/romance';
import { vinculoCon } from '../../src/sistemas/vinculos';
import { decidirTodo, textoDe, type Quiere } from '../decidir';

const abrir = (n: string) => decidirTodo(deTexto(readFileSync(`pruebas/partidas/${n}.json`, 'utf8')).mundo);
const otraVez = (m: Mundo, i: number) => { const c = structuredClone(m); c.azar += i * 7919; c.semilla += i * 104729; return c; };
const conDinero = (m: Mundo, n = 900_000) => { const c = structuredClone(m); c.datos.dinero.efectivo = n; return c; };
function casar(base: Mundo, i: number, quiere: Quiere, vistas: Set<string>) {
  let m = otraVez(conDinero(base), i);
  const con = miPareja(m)!.id;
  m.datos.romance.prometidos = { con, desde: m.anio }; m.datos.romance.boda = null; m.datos.romance.separados = null;
  parejaActual(m, m.protagonistaId)!.tipo = 'convivencia';
  m = juego.celebrarBoda(m, { estilo: 'sencilla', lugar: 'ayuntamiento', tipo: 'civil', invitados: 20, regimen: 'mixto' } as Parameters<typeof juego.celebrarBoda>[1]);
  return decidirTodo(m, quiere, vistas);
}
void presupuestoBoda;

it('al casarte eliges luna de miel y puede salir de cuatro maneras', () => {
  const base = abrir('pareja'), salen = new Set<string>(), vistas = new Set<string>(), destinos = ['playa', 'isla', 'ciudad', 'montana', 'safari', 'crucero'];
  for (let i = 0; i < 60; i++) {
    const b = structuredClone(base); vinculoCon(b, miPareja(b)!.id)!.cercania = [25, 60, 95][i % 3]!;
    const m = casar(b, i, { 'celebraciones:luna': destinos[i % 6]!, 'celebraciones:presupuesto': ['justo', 'normal', 'lujo'][i % 3]! }, vistas);
    expect(m.datos.celebraciones!.viaje).toBeUndefined();
    salen.add(m.datos.celebraciones!.luna!.sale);
    expect(textoDe(m, base.datos.diario.length)).toMatch(/Luna de miel con/);
  }
  expect([...salen].sort()).toEqual(['bien', 'desastre', 'genial', 'regular']);
  const sin = casar(base, 1, { 'celebraciones:luna': 'no' }, vistas);
  expect(sin.datos.celebraciones!.luna).toBeUndefined();
  expect(deTexto(aTexto(sin)).mundo).toEqual(sin);
});

it('la despedida deja secretos que se pueden contar o acaban saliendo', () => {
  const base = conDinero(abrir('pareja')), id = miPareja(base)!.id;
  let conSecreto: Mundo | null = null, descubierto = false;
  const vistas = new Set<string>();
  for (let i = 0; i < 40; i++) {
    let m = otraVez(base, i);
    m.datos.sucesos.pendiente = { origen: 'celebraciones', sucesoId: 'despedida', texto: 'x', opciones: ['cena', 'fiesta', 'viaje', 'juntos'].map((x) => ({ id: x, texto: x })) };
    m = decidirTodo(m, { 'celebraciones:despedida': ['cena', 'fiesta', 'viaje', 'juntos'][i % 4]!, 'celebraciones:lance': ['2', '1'] }, vistas);
    if (m.datos.celebraciones!.secreto?.peso === 3) conSecreto ??= m;
  }
  expect(conSecreto).toBeTruthy();
  const antes = vinculoCon(conSecreto!, id)!.cercania, cuenta = decidirTodo(juego.actuar(conSecreto!, id, 'contarsecreto'));
  expect(cuenta.datos.celebraciones!.secreto).toBeUndefined();
  expect(vinculoCon(cuenta, id)!.cercania).toBeLessThan(antes);
  for (let i = 0; i < 25 && !descubierto; i++) { const m = juego.envejecer(otraVez(conSecreto!, i)); let k = m; const v = new Set<string>(); k = decidirTodo(k, { 'celebraciones:secreto': 'verdad' }, v); descubierto = v.has('celebraciones:secreto:verdad'); if (descubierto) expect(k.datos.celebraciones!.secreto).toBeUndefined(); }
  expect(descubierto).toBe(true);
});

/** Una vida con hijos pequeños y pareja. */
const familia = () => { const m = conDinero(abrir('con-hijos')); return m; };

it('la bienvenida del bebé deja padrinos para toda la vida', () => {
  let m = familia();
  const h = hijosDe(m, m.protagonistaId)[0]!;
  m.datos.sucesos.pendiente = { origen: 'celebraciones', sucesoId: `bienvenida:${h.id}`, personaId: h.id, texto: 'x', opciones: [{ id: 'fiesta', texto: 'x' }] };
  m = juego.decidir(m, 'fiesta');
  const p = m.datos.sucesos.pendiente!;
  expect(p.sucesoId).toBe(`padrino:${h.id}`);
  const elegido = p.opciones[0]!.id, antes = vinculoCon(m, elegido)!.cercania;
  m = decidirTodo(juego.decidir(m, elegido), { 'celebraciones:padrino': 'nadie' });
  expect(padrinosDe(m, h.id)).toEqual([elegido]);
  expect(vinculoCon(m, elegido)!.cercania).toBeGreaterThanOrEqual(Math.min(antes, 95));
  let gestos = 0;
  for (let i = 0; i < 40; i++) { const d = juego.envejecer(otraVez(m, i)); if (d.datos.diario.some((e) => e.anio === d.anio && e.personas?.includes(elegido) && e.personas.includes(h.id))) gestos++; }
  expect(gestos, JSON.stringify([edadDe(m, m.personas[h.id]!), m.datos.celebraciones, m.personas[elegido]!.nombre, m.datos.descendencia.custodia])).toBeGreaterThan(0);
});

it('dar en adopción necesita a tu pareja y puede romper la casa', () => {
  const base = familia(), h = hijosDe(base, base.protagonistaId).find((x) => edadDe(base, x) < 18)!, fin = new Set<string>(), vistas = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const m = decidirTodo(juego.actuar(otraVez(base, i), h.id, 'daradopcion'), { 'hijos:adopcion': i % 2 ? ['hablar', 'seguir'] : ['callar', 'seguir'], 'hijos:pelea': ['perdon', 'explicar', 'insistir'][i % 3]!, 'descendencia:custodia': 'otro' }, vistas), fuera = !m.personas[h.id]!.progenitores.length;
    fin.add(fuera ? 'dado' : m.datos.descendencia.custodia[h.id] === 'otro' ? 'se lo lleva' : 'se queda');
    if (fuera) { expect(m.personas[h.id]!.adoptado).toBe(true); expect(m.datos.hijos!.dados[h.id]).toBeTruthy(); expect(deTexto(aTexto(m)).mundo).toEqual(m); decidirTodo(juego.envejecer(m)); }
  }
  expect(fin.size, [...fin, ...vistas].join()).toBeGreaterThanOrEqual(2);
  expect(fin).toContain('dado');
  const no = decidirTodo(juego.actuar(base, h.id, 'daradopcion'), { 'hijos:adopcion': 'no' });
  expect(no.personas[h.id]!.progenitores).toEqual(h.progenitores);
});

it('los hijos se van de casa a edades distintas, y algunos no se van', () => {
  const edades: number[] = []; let siguen = 0;
  for (let i = 0; i < 14; i++) {
    let m = otraVez(familia(), i);
    const id = hijosDe(m, m.protagonistaId).at(-1)!.id;
    for (let k = 0; k < 34; k++) {
      m = decidirTodo(juego.envejecer(m), { 'hijos:irse': ['solo'], 'hijos:sigue': 'bien', 'hijos:vuelve': 'dinero' });
      if (m.personas[m.protagonistaId]!.fallecimiento || !m.personas[id] || m.personas[id]!.fallecimiento) break;
      const edad = edadDe(m, m.personas[id]!);
      if (edad >= 18 && m.datos.hijos!.fuera[id]) { edades.push(edad); expect(adultoEnCasa(m, id)).toBe(false); break; }
      if (edad >= 30) { siguen++; break; }
    }
  }
  expect(new Set(edades).size, edades.join()).toBeGreaterThanOrEqual(4);
  expect(Math.min(...edades)).toBeGreaterThanOrEqual(18);
  expect(edades.length + siguen).toBeGreaterThan(7);
});

it('comprar una casa estando casado: preguntar o no preguntar', () => {
  const base = conDinero(casar(abrir('pareja'), 3, { 'celebraciones:luna': 'no' }, new Set()), 3_000_000), id = conQuienConsultar(base)!;
  expect(id).toBeTruthy();
  const oferta = base.datos.viviendas.ofertas[0]!, compra = { ofertaId: oferta.id, entrada: 1, plazo: 25, uso: 'hogar' as const, aMedias: false };
  const buena = structuredClone(base), mala = structuredClone(base);
  Object.assign(buena.datos.viviendas.ofertas[0]!, { estado: 92, metros: 140 });
  Object.assign(mala.datos.viviendas.ofertas[0]!, { estado: 15, metros: 30 });
  mala.datos.dinero.efectivo = Math.round(mala.datos.viviendas.ofertas[0]!.precio * 1.2);
  expect(opinionCompra(buena, id, compra).gusta).toBeGreaterThan(opinionCompra(mala, id, compra).gusta + 40);
  const cuenta = (m: Mundo, como: typeof juego.consultarCasa) => { let bronca = 0; const compradas = new Set<number>(), v = new Set<string>(); for (let i = 0; i < 40; i++) { const x = como(otraVez(m, i), compra); if (x.datos.sucesos.pendiente) bronca++; compradas.add(decidirTodo(x, { 'consulta:no': ['dejarlo', 'convencer', 'comprar'][i % 3]!, 'consulta:bronca': ['perdon', 'defender', 'vender', 'mio'][i % 4]! }, v).datos.viviendas.tuyas.length); } return { bronca, compradas, v }; };
  const b = cuenta(buena, juego.comprarSinPreguntar), m = cuenta(mala, juego.comprarSinPreguntar), p = cuenta(mala, juego.consultarCasa), q = cuenta(buena, juego.consultarCasa);
  expect(m.bronca).toBeGreaterThan(b.bronca + 10); expect(m.bronca).toBeLessThanOrEqual(40); expect(b.bronca).toBeLessThan(20);
  expect(p.bronca).toBeGreaterThan(q.bronca + 15); expect(p.compradas).toContain(base.datos.viviendas.tuyas.length);
  const solo = structuredClone(base); parejaActual(solo, solo.protagonistaId)!.tipo = 'convivencia';
  expect(conQuienConsultar(solo)).toBeNull();
});
