import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ESTILOS, LANCES } from '../../src/datos/espectaculo';
import { oficioPorId } from '../../src/datos/oficios';
import { aTexto, deTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { pasosAcuerdos, posiblesTerceras } from '../../src/sistemas/acuerdos';
import { amistadQueInquieta, probabilidadCelos } from '../../src/sistemas/celos';
import { haySalas, motivoNoSala, sinSaberlo, tuSala } from '../../src/sistemas/espectaculo';
import { oficioVetado } from '../../src/sistemas/normas';
import { abierta, miPareja } from '../../src/sistemas/romance';
import { posiblesOficios } from '../../src/sistemas/trabajo';
import { motivoNoPlan } from '../../src/sistemas/ocio';
import { accionesCon, amistades, vinculoCon } from '../../src/sistemas/vinculos';
import { decidirTodo, textoDe } from '../decidir';

const abrir = (n = 'con-cosas') => { const m = structuredClone(decidirTodo(deTexto(readFileSync(`pruebas/partidas/${n}.json`, 'utf8')).mundo)); m.datos.dinero.efectivo = 900_000; m.datos.energia.valor = 100; return m; };
const pendiente = (m: Mundo) => m.datos.sucesos.pendiente;
/** Lo mismo con suertes distintas, hasta que se cumple. */
function conSuerte(base: Mundo, hace: (m: Mundo) => Mundo, vale: (m: Mundo) => boolean, vueltas = 200): Mundo {
  for (let i = 0; i < vueltas; i++) { const m = structuredClone(base); m.azar = (base.azar + i * 7919) | 0; m.semilla = base.semilla + i * 101; const n = hace(m); if (vale(n)) return n; }
  throw new Error('No ha salido');
}
const es = (origen: string, que = '') => (m: Mundo) => pendiente(m)?.origen === origen && pendiente(m)!.sucesoId.startsWith(que);
/** Envejece y contesta hasta la decisión que se busca. */
const hasta = (base: Mundo, origen: string, que: string, vueltas = 200) => conSuerte(base, (m) => { let x = juego.envejecer(m); for (let k = 0; k < 40 && pendiente(x) && !es(origen, que)(x); k++) x = juego.decidir(x, pendiente(x)!.opciones.find((o) => !o.no)!.id); return x; }, es(origen, que), vueltas);
const todas = (m: Mundo, mira?: (x: Mundo, id: string) => void) => { for (const o of pendiente(m)!.opciones) { const x = juego.decidir(m, o.id); mira?.(x, o.id); aTexto(decidirTodo(x)); } };
const conPareja = () => { const m = abrir(), id = miPareja(m)!.id; vinculoCon(m, id)!.cercania = 80; Object.assign(vinculoCon(m, id)!.trato, { confianza: 80, roce: 0 }); return { m, id }; };
/** Pone delante una decisión de fiesta tal como sale de noche. */
const enFiesta = (m: Mundo, cual: string) => conSuerte(m, (x) => { let y = juego.envejecer(x); for (let k = 0; k < 40 && pendiente(y); k++) y = juego.decidir(y, pendiente(y)!.opciones.find((o) => !o.no)!.id); y.datos.energia.valor = 100; if (motivoNoPlan(y, 'fiesta', null)) return y; y = juego.hacerPlan(y, 'fiesta', null); for (let k = 0; k < 30 && pendiente(y) && pendiente(y)!.sucesoId !== cual; k++) { const libres = pendiente(y)!.opciones.filter((o) => !o.no); y = juego.decidir(y, (libres.find((o) => ['solo', 'discoteca', 'copa'].includes(o.id)) ?? libres[0]!).id); } return y; }, (x) => pendiente(x)?.sucesoId === cual, 120);

it('un lío de una noche sale de la tentación de una fiesta y con pareja es una infidelidad', () => {
  const { m, id } = conPareja(), fiesta = enFiesta(m, 'n-tentacion'), cual = pendiente(fiesta)!.opciones.find((o) => o.texto.startsWith('Irte con'))!.id;
  const manana = conSuerte(fiesta, (x) => { let y = juego.decidir(x, cual); for (let k = 0; k < 20 && pendiente(y) && !es('acuerdos')(y); k++) y = juego.decidir(y, pendiente(y)!.opciones.find((o) => !o.no)!.id); return y; }, es('acuerdos', 'manana'));
  const con = pendiente(manana)!.personaId!;
  expect(manana.anio - manana.personas[con]!.nacimiento.anio).toBeGreaterThanOrEqual(18);
  expect(manana.datos.romance.lio?.con).toBe(con);
  expect(pendiente(manana)!.opciones.map((o) => o.id)).toEqual(['borrar', 'seguir', 'confesar']);
  todas(manana);
  expect(juego.decidir(manana, 'seguir').datos.romance.tuya?.con).toBe(con);
  // Si no se cuenta, puede acabar sabiéndose.
  const callado = decidirTodo(juego.decidir(manana, 'borrar'));
  expect(accionesCon(callado, id).map((a) => a.id)).toContain('confesar');
  expect(textoDe(conSuerte(callado, (x) => decidirTodo(juego.envejecer(x)), (x) => textoDe(x).includes('lo tuyo de una noche')))).toContain('lo tuyo de una noche');
}, 120_000);

it('sin pareja, a la mañana siguiente se decide si es algo más', () => {
  const m = abrir(), p = miPareja(m)!.p; p.hasta = m.anio - 1; p.fin = 'ruptura';
  const f = enFiesta(m, 'n-ligue'), cual = pendiente(f)!.opciones.find((o) => o.texto === 'Iros juntos')!.id;
  const manana = conSuerte(f, (x) => { let y = juego.decidir(x, cual); for (let k = 0; k < 20 && pendiente(y) && !es('acuerdos')(y); k++) y = juego.decidir(y, pendiente(y)!.opciones.find((o) => !o.no)!.id); return y; }, es('acuerdos', 'manana'));
  expect(manana.datos.romance.lio).toBeUndefined();
  todas(manana);
  expect(miPareja(conSuerte(manana, (x) => juego.decidir(x, 'quedar'), (x) => !!miPareja(x)))).toBeTruthy();
}, 120_000);

it('proponer un trío puede unir, quedar en anécdota o acabar en discusión y ruptura', () => {
  const { m, id } = conPareja(), pide = (x: Mundo) => juego.actuar(x, id, 'trio');
  expect(pasosAcuerdos(m, id)).toEqual(['trio', 'abrir']);
  const si = conSuerte(m, pide, es('acuerdos', 'quien')), no = conSuerte(m, pide, es('acuerdos', 'discusion'));
  todas(si); todas(no);
  expect(pasosAcuerdos(si, id)).not.toContain('trio');
  expect(vinculoCon(no, id)!.cercania).toBeLessThan(vinculoCon(m, id)!.cercania - 8);
  expect(miPareja(conSuerte(no, (x) => juego.decidir(x, 'insistir'), (x) => !miPareja(x)))).toBeNull();
  expect(miPareja(conSuerte(no, (x) => juego.decidir(x, 'perdon'), (x) => !!miPareja(x)))).toBeTruthy();
  const noche = (que: RegExp) => conSuerte(si, (x) => juego.decidir(x, 'fiesta'), (x) => que.test(textoDe(x, si.datos.diario.length)));
  expect(vinculoCon(noche(/Os ha unido más/), id)!.cercania).toBeGreaterThan(vinculoCon(si, id)!.cercania);
  noche(/anécdota/);
  // Y lo que venga después, en los años siguientes.
  for (const que of ['celos', 'sigue', 'mensaje', 'repetir', 'cuentan'] as const) {
    const base = decidirTodo(noche(/anécdota/)), con = Object.keys(base.datos.vinculos.con).find((x) => x !== id && base.anio - base.personas[x]!.nacimiento.anio >= 18 && !base.personas[x]!.fallecimiento)!;
    base.datos.acuerdos!.luego = [{ que, anio: base.anio, con }];
    todas(hasta(base, 'acuerdos', `luego:${que}`));
  }
  for (const x of posiblesTerceras(m, id)) expect(m.anio - m.personas[x]!.nacimiento.anio).toBeGreaterThanOrEqual(18);
}, 120_000);

it('la relación abierta tiene una regla, la puede proponer tu pareja y se puede cerrar', () => {
  const { m, id } = conPareja(), norma = conSuerte(m, (x) => juego.actuar(x, id, 'abrir'), es('acuerdos', 'norma'));
  todas(conSuerte(m, (x) => juego.actuar(x, id, 'abrir'), es('acuerdos', 'discusion')));
  const libre = juego.decidir(norma, 'contar');
  expect(abierta(libre)).toBe(true);
  expect(pasosAcuerdos(libre, id)).toContain('cerrar');
  for (const x of Object.keys(libre.datos.vinculos.con)) expect(accionesCon(libre, x).map((a) => a.id)).not.toContain('aventura');
  // Con la regla de contarlo, callárselo es lo que cuenta como infidelidad.
  const otra = Object.keys(libre.datos.vinculos.con).find((x) => accionesCon(libre, x).some((a) => a.id === 'intimidad') && x !== id);
  if (otra) {
    vinculoCon(libre, otra)!.quimica = 95; vinculoCon(libre, otra)!.cercania = 80; libre.datos.caracter[otra]!.atraccion = 'ambos';
    const cuentas = conSuerte(libre, (x) => juego.actuar(x, otra, 'intimidad'), es('acuerdos', 'cuentas'));
    expect(juego.decidir(cuentas, 'si').datos.romance.lio).toBeUndefined();
    expect(juego.decidir(cuentas, 'no').datos.romance.lio?.con).toBe(otra);
  }
  for (const que of ['alguien', 'dudas']) todas(hasta(libre, 'acuerdos', que));
  expect(abierta(juego.actuar(libre, id, 'cerrar'))).toBe(false);
  // Tu pareja también puede proponerlo, pocas veces.
  const propone = hasta(m, 'acuerdos', 'propone', 1500);
  todas(propone);
  expect(es('acuerdos', 'norma')(juego.decidir(propone, 'si'))).toBe(true);
  expect(abierta(deTexto(aTexto(libre)).mundo)).toBe(true);
}, 240_000);

it('una amistad muy cercana puede dar celos, pero no siempre', () => {
  const { m, id } = conPareja(), yo = m.protagonistaId, amigo = amistades(m).find((x) => m.anio - m.personas[x]!.nacimiento.anio >= 18)!;
  m.datos.caracter[yo]!.atraccion = 'ambos'; Object.assign(vinculoCon(m, amigo)!, { cercania: 92, maxima: 92 }); delete vinculoCon(m, amigo)!.distante; delete vinculoCon(m, amigo)!.enemistad;
  expect(amistadQueInquieta(m)).toBeTruthy();
  expect(probabilidadCelos(m)).toBeGreaterThan(0); expect(probabilidadCelos(m)).toBeLessThanOrEqual(0.3);
  const n = hasta(m, 'celos', 'amistad', 600), era = vinculoCon(n, id)!.cercania;
  todas(n);
  expect(vinculoCon(juego.decidir(n, 'escuchar'), id)!.cercania).toBeGreaterThan(era);
  expect(vinculoCon(juego.decidir(n, 'gritos'), id)!.cercania).toBeLessThan(era);
  expect(probabilidadCelos(decidirTodo(juego.decidir(n, 'escuchar')))).toBe(0);
}, 120_000);

it('si alguien no te devuelve lo prestado, decides qué hacer', () => {
  const m = abrir(), id = Object.keys(m.datos.vinculos.con).find((x) => m.datos.riqueza[x] && !m.personas[x]!.fallecimiento && x !== miPareja(m)?.id)!;
  m.datos.propuestas.enCurso = [{ tipo: 'dinero', personaId: id, importe: 800, hasta: m.anio + 1 }];
  const n = hasta(m, 'prestamo', 'deuda'), era = vinculoCon(n, id)!.cercania, efectivo = n.datos.dinero.efectivo;
  todas(n);
  expect(vinculoCon(juego.decidir(n, 'perdonar'), id)!.cercania).toBeGreaterThan(era);
  expect(vinculoCon(juego.decidir(n, 'contarlo'), id)!.cercania).toBeLessThan(era - 5);
  expect(conSuerte(n, (x) => juego.decidir(x, 'reclamar'), (x) => x.datos.dinero.efectivo > efectivo).datos.dinero.efectivo).toBe(efectivo + 800);
  const plazo = juego.decidir(n, 'plazo');
  expect(plazo.datos.propuestas.enCurso).toMatchObject([{ importe: 800, otra: true }]);
  expect(plazo.datos.propuestas.deuda).toBeUndefined();
}, 120_000);

it('se puede bailar en una sala: prueba, nombre artístico, números, propinas y lo que dicen en casa', () => {
  const m = abrir(), yo = m.personas[m.protagonistaId]!, o = oficioPorId('exotico'); yo.nacimiento.anio = m.anio - 28;
  expect(haySalas(m)).toBe(true);
  const joven = structuredClone(m); joven.personas[yo.id]!.nacimiento.anio = m.anio - 17;
  expect(haySalas(joven)).toBe(false); expect(oficioVetado(joven, joven.personas[yo.id]!, o)).toBe(true); expect(posiblesOficios(joven).some((x) => x.o.id === 'exotico')).toBe(false);
  const lejos = structuredClone(m); lejos.personas[yo.id]!.paisId = 'sa'; expect(haySalas(lejos)).toBe(false);
  const oferta = conSuerte(m, juego.probarEspectaculo, (x) => x.datos.trabajo.ofertas.some((y) => y.oficio === 'exotico')), id = oferta.datos.trabajo.ofertas.find((y) => y.oficio === 'exotico')!.id;
  expect(oferta.datos.trabajo.ofertas[0]!.empresa).toMatch(/^(Sala|Club|Cabaret) /);
  let n = decidirTodo(conSuerte(oferta, (x) => { const y = juego.entrevistarse(x, id, 'natural'); return es('trabajo', 'oferta')(y) ? juego.decidir(y, 'aceptar') : y; }, (x) => x.datos.trabajo.empleo?.oficio === 'exotico'));
  n.datos.energia.valor = 100;
  expect(tuSala(n).nombre).toBeTruthy();
  n = juego.nombreArtistico(n, '  Cometa <b>Azul ');
  expect(tuSala(n).nombre).toBe('Cometa bAzul');
  for (const e of Object.keys(ESTILOS) as (keyof typeof ESTILOS)[]) expect(tuSala(juego.hacerEspectaculo(n, 'numero', e)).numero?.estilo).toBe(e);
  expect(() => juego.hacerEspectaculo(n, 'numero')).toThrow();
  for (const que of ['grande', 'despedida', 'publico', 'companeros', 'normas'] as const) if (!motivoNoSala(n, que)) { const x = juego.hacerEspectaculo(n, que); if (que === 'grande') expect(x.datos.dinero.efectivo).toBeGreaterThan(n.datos.dinero.efectivo); aTexto(decidirTodo(x)); }
  expect(sinSaberlo(n)[0]).toBe(miPareja(n)!.id);
  const casa = conSuerte(n, (x) => juego.hacerEspectaculo(x, 'contar'), es('espectaculo', 'casa'));
  todas(casa);
  expect(juego.decidir(casa, 'dejar').datos.trabajo.empleo).toBeNull();
  for (const l of LANCES) todas(hasta(n, 'espectaculo', l.id, 400));
}, 240_000);
