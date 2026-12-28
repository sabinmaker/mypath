import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ESTILOS, LANCES } from '../../src/datos/espectaculo';
import { GOLPES } from '../../src/datos/pelea';
import { oficioPorId } from '../../src/datos/oficios';
import { aTexto, deTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import { momentosDe } from '../../src/interfaz/momentos';
import { dibujoDeOpcion } from '../../src/interfaz/estampas/tablas';
import * as juego from '../../src/sistemas';
import { pasosAcuerdos, posiblesTerceras } from '../../src/sistemas/acuerdos';
import { amistadQueInquieta, probabilidadCelos } from '../../src/sistemas/celos';
import { haySalas, motivoNoSala, sinSaberlo, tuSala } from '../../src/sistemas/espectaculo';
import { acompanantes, companiaDe, conQuien } from '../../src/sistemas/ocio';
import { oficioVetado } from '../../src/sistemas/normas';
import { abierta, miPareja } from '../../src/sistemas/romance';
import { motivoNoAdoptar } from '../../src/sistemas/mascotas';
import { refugioDe } from '../../src/sistemas/refugio';
import { ESPECIES } from '../../src/datos/mascotas';
import { posiblesOficios } from '../../src/sistemas/trabajo';
import { motivoNoPlan } from '../../src/sistemas/ocio';
import { accionesCon, agotadas, amistades, cuadrilla, etiqueta, mejoresAmigos, puedeSerMejor, sinAmistad, vinculoCon } from '../../src/sistemas/vinculos';
import { protagonista } from '../../src/motor/consultas';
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
  let dicho = juego.decidir(propone, 'si'); for (let k = 0; k < 12 && pendiente(dicho) && !es('acuerdos', 'norma')(dicho); k++) dicho = juego.decidir(dicho, pendiente(dicho)!.opciones.find((o) => !o.no)!.id);
  expect(es('acuerdos', 'norma')(dicho)).toBe(true);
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
  expect(conSuerte(n, (x) => juego.decidir(x, 'reclamar'), (x) => x.datos.dinero.efectivo >= efectivo + 800).datos.dinero.efectivo).toBe(efectivo + 800);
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
  let n = decidirTodo(conSuerte(oferta, (x) => { const y = juego.entrevistarse(x, id); return es('trabajo', 'oferta')(y) ? juego.decidir(y, 'aceptar') : y; }, (x) => x.datos.trabajo.empleo?.oficio === 'exotico'));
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

it('dejar de ser amigos y romper se pueden siempre, aunque ya no quepan más planes', () => {
  const { m, id } = conPareja(), amigo = amistades(m).find((x) => !vinculoCon(m, x)!.papel && x !== id)!, v = vinculoCon(m, amigo)!;
  Object.assign(v, { cercania: 85, maxima: 85 }); v.trato.roce = 0;
  for (const x of [amigo, id]) for (const a of ['hablar', 'consejo', 'abrazo', 'foto', 'plan', 'cena', 'cine', 'paseo']) m.datos.energia.veces[`con:${x}:${a}`] = 1;
  expect(agotadas(m, amigo)).toBe(true);
  expect(accionesCon(m, amigo).map((a) => a.id)).toEqual(['finamistad']);
  expect(accionesCon(m, id).map((a) => a.id)).toEqual(['romper']);
  for (const malas of [true, false]) {
    const n = conSuerte(m, (x) => juego.actuar(x, amigo, 'finamistad'), (x) => !!vinculoCon(x, amigo)!.enemistad === malas), w = vinculoCon(n, amigo)!;
    expect(sinAmistad(n, amigo)).toBe(true); expect(amistades(n)).not.toContain(amigo);
    expect(w).toMatchObject({ fin: n.anio, distante: true }); expect(w.cercania).toBeLessThanOrEqual(20);
    expect(accionesCon(n, amigo).map((a) => a.id)).not.toContain('finamistad');
    aTexto(decidirTodo(juego.envejecer(n)));
  }
  // Con quien coincides a diario también, y sigue estando ahí.
  const clase = structuredClone(m); vinculoCon(clase, amigo)!.papel = 'trabajo';
  expect(vinculoCon(juego.actuar(clase, amigo, 'finamistad'), amigo)!.distante).toBeUndefined();
  // Ni con quien aún no es amigo ni con la familia.
  const poco = structuredClone(m); vinculoCon(poco, amigo)!.cercania = 40;
  expect(accionesCon(poco, amigo).map((a) => a.id)).not.toContain('finamistad');
  expect(miPareja(juego.actuar(m, id, 'romper'))).toBeNull();
});

it('un día con los amigos sube la relación con cada uno, y en los planes no salen los compañeros de clase', () => {
  const m = abrir(), lejos = Object.values(m.personas).find((p) => p.id !== m.protagonistaId && p.ciudadId !== protagonista(m).ciudadId && !p.fallecimiento && !!vinculoCon(m, p.id) && amistades(m).includes(p.id));
  // Quien vive en otra ciudad no se apunta; si se muda a la tuya, sí.
  if (lejos) expect(cuadrilla(m, 'amigos')).not.toContain(lejos.id);
  for (const p of Object.values(m.personas)) p.ciudadId = protagonista(m).ciudadId;
  const gente = cuadrilla(m, 'amigos');
  expect(gente.length).toBeGreaterThan(1);
  for (const x of gente) { vinculoCon(m, x)!.cercania = 60; vinculoCon(m, x)!.trato.roce = 0; }
  for (let i = 0; i < 12; i++) { const y = structuredClone(m); y.azar += i * 7919; const n = juego.quedar(y, 'amigos'); for (const x of gente) expect(vinculoCon(n, x)!.cercania).toBeGreaterThanOrEqual(62.5); }
  const e = abrir('estudiante'), clase = Object.keys(e.datos.vinculos.con).filter((x) => vinculoCon(e, x)!.papel === 'clase' && miPareja(e)?.id !== x);
  clase.forEach((x, i) => { vinculoCon(e, x)!.cercania = i ? 40 : 70; });
  expect(clase.some((x) => conQuien(e).includes(x))).toBe(true);
  // Solo queda quien ya es amigo de verdad, también en los grupos.
  expect(clase.filter((x) => companiaDe(e).includes(x))).toEqual([clase[0]]);
  for (const g of ['grupo:amigos', 'grupo:todos']) expect(clase.slice(1).some((x) => acompanantes(e, 'parque', g).includes(x)), g).toBe(false);
});

it('un día con toda la familia sube la afinidad con cada uno, y de 90 a 100 no se atasca', () => {
  const m = abrir(), gente = cuadrilla(m, 'familia');
  expect(gente.length).toBeGreaterThan(1);
  for (const x of gente) { vinculoCon(m, x)!.cercania = 60; vinculoCon(m, x)!.trato.roce = 0; delete vinculoCon(m, x)!.enemistad; }
  for (let i = 0; i < 12; i++) { const y = structuredClone(m); y.azar += i * 7919; const n = juego.quedar(y, 'familia'); for (const x of gente) expect(vinculoCon(n, x)!.cercania).toBeGreaterThanOrEqual(62.5); }
  // Con quien sigue muy enfadado, no basta con un día.
  const mal = structuredClone(m); vinculoCon(mal, gente[0]!)!.trato.roce = 80;
  expect(Math.min(...Array.from({ length: 40 }, (_, i) => { const y = structuredClone(mal); y.azar += i * 7919; return vinculoCon(juego.quedar(y, 'familia'), gente[0]!)!.cercania; }))).toBeLessThan(62.5);
  // Cada buen rato suma de verdad estando ya muy unidos, y se llega a 100.
  const id = gente[0]!;
  let alto = structuredClone(m), pasos = 0; vinculoCon(alto, id)!.cercania = 91;
  for (let i = 0; i < 40 && vinculoCon(alto, id)!.cercania < 100; i++) {
    const era = vinculoCon(alto, id)!.cercania, y = structuredClone(alto); y.azar += i * 7919; y.datos.energia.veces = {};
    const n = juego.actuar(y, id, 'hablar'), sube = vinculoCon(n, id)!.cercania - era;
    if (sube >= 2) { alto = n; pasos++; }
  }
  expect(vinculoCon(alto, id)!.cercania).toBe(100);
  expect(pasos).toBeLessThanOrEqual(4);
}, 60_000);

it('se puede insultar a cualquiera, y siempre baja la relación', () => {
  const m = abrir(), gente = Object.keys(m.datos.vinculos.con).filter((x) => accionesCon(m, x).length > 1 && m.anio - m.personas[x]!.nacimiento.anio >= 3);
  expect(gente.some((x) => m.personas[x]!.progenitores.includes(m.protagonistaId))).toBe(true);
  for (const x of gente) {
    expect(accionesCon(m, x).map((a) => a.id)).toContain('insultar');
    vinculoCon(m, x)!.cercania = 70;
    for (let i = 0; i < 6; i++) { const y = structuredClone(m); y.azar += i * 7919; expect(vinculoCon(juego.actuar(y, x, 'insultar'), x)!.cercania).toBeLessThan(69); }
  }
});

const pegarse = (m: Mundo, id: string, con = 'punetazo', donde = 'barriga') => juego.decidir(juego.decidir(juego.actuar(m, id, 'pelearse'), con), donde);

it('te puedes pegar con tu hermano, con consecuencias, y nunca un adulto con un menor', () => {
  let m = abrir('estudiante'), yo = m.personas[m.protagonistaId]!;
  const id = Object.keys(m.datos.vinculos.con).find((x) => m.personas[x]!.progenitores.length && x !== yo.id && m.personas[x]!.progenitores.some((y) => yo.progenitores.includes(y)) && !m.personas[x]!.fallecimiento)!;
  expect(id).toBeTruthy();
  const edades = (a: number, b: number) => { const x = structuredClone(m); x.personas[yo.id]!.nacimiento.anio = x.anio - a; x.personas[id]!.nacimiento.anio = x.anio - b; vinculoCon(x, id)!.cercania = 70; return x; };
  const puede = (x: Mundo) => accionesCon(x, id).some((a) => a.id === 'pelearse');
  expect(puede(edades(20, 15))).toBe(false); expect(puede(edades(15, 20))).toBe(false); expect(puede(edades(12, 5))).toBe(false); expect(puede(edades(3, 5))).toBe(false);
  for (const [a, b] of [[10, 9], [30, 27]] as const) {
    const base = edades(a, b); expect(puede(base)).toBe(true);
    const n = pegarse(base, id);
    expect(es('vinculos', 'pelea')(n)).toBe(true);
    expect(vinculoCon(n, id)!.cercania).toBeLessThan(60);
    expect(textoDe(n, base.datos.diario.length)).toMatch(/Te has pegado con tu herman[oa] /);
    todas(n);
    expect(vinculoCon(juego.decidir(n, 'hielo'), id)!.cercania).toBeGreaterThan(vinculoCon(n, id)!.cercania);
    expect(vinculoCon(juego.decidir(n, 'culpar'), id)!.cercania).toBeLessThan(vinculoCon(n, id)!.cercania);
  }
});

it('te puedes pegar con alguien de clase, y el centro responde', () => {
  const m = abrir('estudiante'), id = Object.keys(m.datos.vinculos.con).find((x) => vinculoCon(m, x)!.papel === 'clase')!, pega = (x: Mundo) => pegarse(x, id, 'codazo', 'cara');
  expect(id).toBeTruthy();
  const edades = (a: number, b: number, etapa?: 'eso' | 'titulo') => { const x = structuredClone(m); x.personas[x.protagonistaId]!.nacimiento.anio = x.anio - a; x.personas[id]!.nacimiento.anio = x.anio - b; vinculoCon(x, id)!.cercania = 50; if (etapa) x.datos.estudios.curso!.etapa = etapa; if (etapa === 'titulo') x.datos.estudios.curso!.id = 'derecho'; return x; };
  const puede = (x: Mundo) => accionesCon(x, id).some((a) => a.id === 'pelearse');
  expect(puede(edades(14, 14))).toBe(true); expect(puede(edades(17, 18))).toBe(true); expect(puede(edades(14, 20))).toBe(false); expect(puede(edades(30, 15))).toBe(false);
  const profe = edades(14, 14); vinculoCon(profe, id)!.papel = 'profesor'; expect(puede(profe)).toBe(false);
  const cole = conSuerte(edades(14, 14, 'eso'), pega, (x) => x.datos.diario.some((e) => e.texto.includes('se ha enterado de la pelea')));
  expect(es('vinculos', 'peleaclase')(cole)).toBe(true);
  expect(vinculoCon(cole, id)!.cercania).toBeLessThan(40);
  expect(cole.datos.colegio.faltas).toBeGreaterThan(0);
  todas(cole);
  // Si era la última que te pasaban, te cambian de centro y la decisión sigue teniendo a su persona.
  const harto = edades(14, 14, 'eso'); harto.datos.colegio.faltas = 30;
  const fuera = conSuerte(harto, pega, (x) => x.datos.colegio.expulsiones > harto.datos.colegio.expulsiones);
  expect(fuera.personas[id]).toBeTruthy(); todas(fuera);
  const uni = conSuerte(edades(21, 21, 'titulo'), pega, (x) => x.datos.diario.some((e) => e.texto.includes('expediente por la pelea')));
  expect(uni.datos.reputacion.valor).toBeLessThan(m.datos.reputacion.valor); todas(uni);
});

it('en clase te buscan alguna vez, y se puede evitar, hablar o pegarse eligiendo cómo y dónde', () => {
  const m = abrir('estudiante'), id = Object.keys(m.datos.vinculos.con).find((x) => vinculoCon(m, x)!.papel === 'clase')!, yo = m.protagonistaId;
  const base = structuredClone(m); for (const x of [yo, id]) base.personas[x]!.nacimiento.anio = base.anio - 13; base.datos.estudios.curso!.etapa = 'eso';
  base.datos.sucesos.pendiente = { origen: 'colegio', sucesoId: `buscan:${id}`, personaId: id, texto: 'x', opciones: ['irte', 'hablar', 'avisar', 'pegar'].map((x) => ({ id: x, texto: x })) };
  for (const x of ['irte', 'avisar']) { const n = juego.decidir(base, x); expect(n.datos.sucesos.pendiente).toBeNull(); expect(textoDe(n, base.datos.diario.length)).not.toBe(''); }
  conSuerte(base, (x) => juego.decidir(x, 'hablar'), (x) => textoDe(x, base.datos.diario.length).includes('malentendido'));
  expect(es('vinculos', 'golpeclase')(conSuerte(base, (x) => juego.decidir(x, 'hablar'), (x) => !!x.datos.sucesos.pendiente))).toBe(true);
  const cara = juego.decidir(base, 'pegar'), dibujo = (x: Mundo) => { const p = x.datos.sucesos.pendiente!; for (const o of p.opciones) expect(dibujoDeOpcion(p.origen, p.sucesoId, o.id), o.id).toBeTruthy(); };
  dibujo(base); dibujo(cara);
  expect(cara.datos.sucesos.pendiente!.opciones.map((o) => o.id)).toEqual([...Object.keys(GOLPES), 'parar']);
  expect(juego.decidir(cara, 'parar').datos.colegio.faltas).toBe(base.datos.colegio.faltas);
  for (const g of Object.keys(GOLPES)) {
    const donde = juego.decidir(cara, g); dibujo(donde);
    for (const z of donde.datos.sucesos.pendiente!.opciones) { const n = juego.decidir(donde, z.id); expect(textoDe(n, base.datos.diario.length)).toMatch(/Te has pegado con .+ Le has dado un/); expect(n.datos.salud[yo]!.valor).toBeLessThan(base.datos.salud[yo]!.valor); }
  }
  todas(cara);
  // Los más pequeños tienen menos entre lo que elegir.
  const peque = structuredClone(base); for (const x of [yo, id]) peque.personas[x]!.nacimiento.anio = peque.anio - 7;
  expect(juego.decidir(peque, 'pegar').datos.sucesos.pendiente!.opciones.map((o) => o.id)).not.toContain('codazo');
});

it('las peleas en clase pasan, pero no todos los años', () => {
  let veces = 0, anios = 0;
  for (let s = 0; s < 14; s++) {
    let m = juego.nuevaVida(s, 2026);
    while (m.anio - m.personas[m.protagonistaId]!.nacimiento.anio < 18 && !m.personas[m.protagonistaId]!.fallecimiento) {
      m = juego.envejecer(m);
      if (m.anio - m.personas[m.protagonistaId]!.nacimiento.anio >= 6) anios++;
      for (let k = 0; k < 40 && m.datos.sucesos.pendiente; k++) { const p = m.datos.sucesos.pendiente; if (p.sucesoId.startsWith('buscan')) veces++; m = juego.decidir(m, p.opciones.find((o) => !o.no)!.id); }
    }
  }
  expect(veces / anios).toBeGreaterThan(0.02); expect(veces / anios).toBeLessThan(0.14);
});

it('si en casa hay dinero, alguna vez tus padres os llevan de viaje; si no lo hay, nunca', () => {
  let viajes = 0, ricas = 0, sin = 0;
  for (let s = 0; s < 40; s++) {
    let m = juego.nuevaVida(s, 2026, { ciudadId: 'madrid', origen: s % 4 ? 'acomodada' : 'dificultades' }), n = 0;
    const efectivo = m.datos.dinero.efectivo;
    while (m.anio < 2043 && !m.personas[m.protagonistaId]!.fallecimiento) {
      m = juego.envejecer(m);
      for (let k = 0; k < 40 && m.datos.sucesos.pendiente; k++) {
        const p = m.datos.sucesos.pendiente, libre = p.opciones.find((o) => !o.no)!.id;
        if (p.origen !== 'veraneo') { m = juego.decidir(m, libre); continue; }
        expect(m.datos.cuna.holgura).toBe('holgada'); n++;
        todas(m);
        const d = juego.decidir(m, libre), v = d.datos.ocio.viajes.at(-1)!, cuadro = momentosDe(m, d).find((x) => x.titulo.startsWith('Viaje '));
        expect(d.datos.ocio.viajes.length).toBe(m.datos.ocio.viajes.length + 1); expect(v.con.length).toBeGreaterThan(0);
        expect(cuadro?.datos).toHaveLength(3); expect(d.datos.dinero.efectivo).toBe(m.datos.dinero.efectivo); expect(efectivo).toBeDefined();
        m = d;
      }
    }
    expect(n).toBeLessThanOrEqual(4);
    if (s % 4) { ricas++; if (n) viajes++; } else sin += n;
  }
  // Pasa en bastantes casas con dinero, no en todas; en las que llegan justas, solo si un año pasan a tener de sobra.
  expect(viajes / ricas).toBeGreaterThan(0.1); expect(viajes / ricas).toBeLessThan(0.85); expect(sin).toBeLessThanOrEqual(1);
});

it('en la protectora hay animales concretos, y te llevas justo el que eliges', () => {
  const m = abrir(); m.personas[m.protagonistaId]!.nacimiento.anio = m.anio - 36;
  m.datos.dinero.vivienda = 'alquiler'; m.datos.sucesos.pendiente = null; m.datos.mascotas.tuyas = [];
  const lista = refugioDe(m), perros = lista.filter((a) => a.especie === 'perro');
  expect(refugioDe(structuredClone(m))).toEqual(lista);
  expect(perros.length).toBeGreaterThan(3); expect(new Set(lista.map((a) => a.id)).size).toBe(lista.length);
  let mezcla = 0, raza = 0, sin = 0, crias = 0;
  for (let y = m.anio + 1; y < m.anio + 21; y++) for (const a of refugioDe({ ...m, anio: y }).filter((x) => x.especie === 'perro')) { if (a.mezcla) mezcla++; else if (a.raza === 'Mestizo') sin++; else raza++; if (a.meses < 12) crias++; expect(ESPECIES.perro.razas.some((r) => r.nombre === a.raza)).toBe(true); }
  for (const n of [mezcla, raza, sin, crias]) expect(n).toBeGreaterThan(15);
  const a = perros[1]!, x = juego.adoptarMascota(m, 'perro', 'adopcion', undefined, 'Trufa', a.id), [p] = x.datos.mascotas.tuyas;
  expect([p!.nombre, p!.raza, p!.sexo, p!.edad, p!.personalidad, !!p!.mezcla, p!.origen]).toEqual(['Trufa', a.raza, a.sexo, Math.floor(a.meses / 12), a.personalidad, !!a.mezcla, 'adoptada']);
  expect(refugioDe(x).map((y) => y.id)).toEqual(lista.filter((y) => y.id !== a.id).map((y) => y.id));
  expect(() => juego.adoptarMascota(x, 'perro', 'adopcion', undefined, '', a.id)).toThrow('Ya no está');
  // De pequeño, al pedirla en casa también se respeta la raza.
  const nino = structuredClone(m); nino.personas[nino.protagonistaId]!.nacimiento.anio = nino.anio - 10; nino.datos.dinero.vivienda = 'familia';
  let suya; for (let s = 0; s < 40 && !suya; s++) { nino.azar = s * 991; suya = juego.adoptarMascota(nino, 'perro', 'compra', 'Beagle', 'Bola').datos.mascotas.tuyas[0]; }
  expect([suya!.raza, suya!.nombre]).toEqual(['Beagle', 'Bola']);
  // Un no a un perro no siempre es un no a todos.
  let solo = 0, todo = 0;
  for (let s = 0; s < 200; s++) {
    nino.azar = s * 991; const y = juego.adoptarMascota(nino, 'perro', 'compra', 'Beagle');
    if (y.datos.mascotas.tuyas.length) continue;
    expect(motivoNoAdoptar(y, 'perro', 'compra')).toBeTruthy(); expect(motivoNoAdoptar({ ...y, anio: y.anio + 1 }, 'perro', 'compra')).toBeNull();
    if (motivoNoAdoptar(y, 'gato', 'compra')) todo++; else solo++;
  }
  expect(todo).toBeGreaterThan(20); expect(solo).toBeGreaterThan(todo);
});

it('se puede tener hasta dos mejores amigos: lo pides tú o te lo piden, y un no separa', () => {
  const m = abrir('estudiante'), libres = amistades(m).filter((id) => !m.personas[id]!.fallecimiento && !['profesor', 'director', 'personal'].includes(vinculoCon(m, id)!.papel ?? '')).slice(0, 4);
  m.datos.sucesos.pendiente = null;
  for (const id of amistades(m)) if (vinculoCon(m, id)!.cercania >= 70) vinculoCon(m, id)!.cercania = 60;
  expect(libres.length).toBeGreaterThanOrEqual(3);
  const [a, b, c] = libres as [string, string, string], puede = (x: Mundo, id: string) => accionesCon(x, id).some((y) => y.id === 'mejoramigo');
  Object.assign(vinculoCon(m, a)!, { cercania: 74, maxima: 74 }); expect(puede(m, a)).toBe(false);
  for (const id of [a, b, c]) { Object.assign(vinculoCon(m, id)!, { cercania: 82, maxima: 82 }); delete vinculoCon(m, id)!.distante; delete vinculoCon(m, id)!.enemistad; expect(puedeSerMejor(m, id)).toBe(true); }
  const pide = (x: Mundo, id: string, si: boolean) => conSuerte(x, (y) => juego.actuar(y, id, 'mejoramigo'), (y) => (vinculoCon(y, id)!.mejor !== undefined) === si);
  const no = pide(m, a, false); expect(vinculoCon(no, a)!.cercania).toBeLessThan(77); expect(puede(no, a)).toBe(false);
  const uno = pide(m, a, true); expect(vinculoCon(uno, a)!.cercania).toBeGreaterThan(87); expect(etiqueta(uno, a)).toMatch(/^mejor amig/); expect(momentosDe({ ...m, semilla: uno.semilla }, uno)[0]!.titulo).toMatch(/^Sois mejores/);
  const dos = pide(uno, b, true); expect(mejoresAmigos(dos).sort()).toEqual([a, b].sort()); expect(puede(dos, c)).toBe(false);
  // Al dejar de ser amigos queda sitio.
  expect(mejoresAmigos(juego.actuar(dos, a, 'finamistad'))).toEqual([b]);
  // También puede surgir solo, y se contesta.
  const surge = hasta(m, 'vinculos', 'mejor:'), quien = pendiente(surge)!.personaId!, antes = vinculoCon(surge, quien)!.cercania;
  todas(surge, (x, o) => { expect(vinculoCon(x, quien)!.cercania > antes || antes === 100).toBe(o === 'si'); expect(mejoresAmigos(x).includes(quien)).toBe(o === 'si'); });
});
