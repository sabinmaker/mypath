import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { edadDe, persona } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { aTexto, deTexto } from '../../src/guardado/formato';
import * as juego from '../../src/sistemas';
import { suPareja } from '../../src/sistemas/aventuras';
import { hijosDe } from '../../src/sistemas/parentesco';
import { miPareja } from '../../src/sistemas/romance';
import { accionesCon, conPareja, grupoDe, vinculoCon } from '../../src/sistemas/vinculos';
import { momentosDe } from '../../src/interfaz/momentos';
import { decidirTodo, textoDe } from '../decidir';

const abrir = (partida = 'con-cosas') => {
  const m = structuredClone(decidirTodo(deTexto(readFileSync(`pruebas/partidas/${partida}.json`, 'utf8')).mundo));
  m.datos.energia.veces = {};
  return m;
};
/** Una amistad adulta de tu ciudad, casada y a la que le gustas. */
function escena(partida?: string) {
  const m = abrir(partida), mia = miPareja(m)!, yo = persona(m, m.protagonistaId);
  const con = Object.keys(m.datos.vinculos.con).find((id) => { const p = persona(m, id), v = vinculoCon(m, id)!; return !p.fallecimiento && grupoDe(m, id) === 'amistad' && edadDe(m, p) >= 22 && !v.papel && !v.enemistad && !hijosDe(m, id).length; })!;
  const v = vinculoCon(m, con)!;
  Object.assign(v, { cercania: 90, quimica: 95, vida: { pareja: true, hijos: 0, con: { nombre: 'Marcos', apellidos: 'Prueba', sexo: 'hombre', anio: m.anio - 40, oficio: 'camarero', desde: m.anio - 5, casados: true } } });
  delete v.distante;
  m.datos.caracter[con]!.atraccion = 'ambos'; m.datos.caracter[con]!.rasgos = ['impulsivo'];
  persona(m, con).ciudadId = yo.ciudadId; persona(m, con).paisId = yo.paisId;
  return { m, con, mia: mia.id };
}
const pendiente = (m: Mundo) => m.datos.sucesos.pendiente;
const es = (que: string) => (m: Mundo) => pendiente(m)?.origen === 'aventuras' && pendiente(m)!.sucesoId.startsWith(que);
/** Lo mismo con suertes distintas. */
const veces = (base: Mundo, hace: (m: Mundo) => Mundo, n = 120) => Array.from({ length: n }, (_, i) => { const m = structuredClone(base); m.azar = (base.azar + i * 7919) | 0; m.semilla = base.semilla + i * 101; return hace(m); });
const ids = (m: Mundo, con: string) => accionesCon(m, con).map((a) => a.id);
const anio = (m: Mundo) => { let x = juego.envejecer(m); for (let k = 0; k < 40 && pendiente(x) && pendiente(x)!.origen !== 'aventuras'; k++) x = juego.decidir(x, pendiente(x)!.opciones.find((o) => !o.no)!.id); return x; };
const conAventura = () => { const e = escena(); e.m.datos.romance.tuya = { con: e.con, desde: e.m.anio - 2 }; return e; };

test('con pareja los dos hay una sola opción, y si acepta decides qué pasa', () => {
  const { m, con, mia } = escena();
  expect(ids(m, con)).toContain('intimidad'); expect(ids(m, con)).not.toContain('aventura');
  const salen = veces(m, (x) => juego.actuar(x, con, 'intimidad')), si = salen.filter(es('rollo')), no = salen.filter((x) => !es('rollo')(x));
  expect(si.length).toBeGreaterThan(5); expect(no.length).toBeGreaterThan(20);
  for (const x of no) expect(vinculoCon(x, con)!.cercania).toBeLessThan(90);
  const d = si[0]!;
  expect(pendiente(d)!.opciones.map((o) => o.id)).toEqual(['una', 'seguir', 'confesar']);
  expect(pendiente(d)!.texto).toContain('Marcos, su marido');
  expect(pendiente(d)!.texto).toContain(persona(d, mia).nombre);
  expect(d.datos.romance.lio?.con).toBe(con); expect(d.datos.romance.noche?.con).toBe(con);
  expect(momentosDe(m, d)[0]?.titulo ?? 'Un rollo').toBe('Un rollo');
  expect(juego.decidir(d, 'una').datos.romance.tuya).toBeNull();
  expect(veces(d, (x) => juego.decidir(x, 'seguir')).some((x) => x.datos.romance.tuya?.con === con)).toBe(true);
  const dice = juego.decidir(d, 'confesar'); expect(dice.datos.romance.lio).toBeUndefined(); expect(textoDe(dice)).toContain('pasado la noche');
  for (const o of ['una', 'seguir', 'confesar']) aTexto(decidirTodo(juego.decidir(d, o)));
});

test('alguien leal y que está bien en casa casi siempre dice que no', () => {
  const { m, con } = escena(), si = (x: Mundo) => veces(x, (y) => juego.actuar(y, con, 'intimidad'), 200).filter(es('rollo')).length, impulsiva = si(m);
  m.datos.caracter[con]!.rasgos = ['leal'];
  expect(si(m)).toBeLessThan(impulsiva / 2);
});

test('si vive lejos hace falta haber ido a verle, y una aventura sigue a distancia', () => {
  const { m, con } = escena();
  persona(m, con).ciudadId = 'jp-okayama'; persona(m, con).paisId = 'jp';
  expect(ids(m, con)).not.toContain('intimidad');
  vinculoCon(m, con)!.visita = m.anio; expect(ids(m, con)).toContain('intimidad');
  vinculoCon(m, con)!.visita = m.anio - 1; expect(ids(m, con)).not.toContain('intimidad');
  m.datos.romance.tuya = { con, desde: m.anio }; expect(ids(m, con)).toContain('intimidad');
});

test('visitarle en un viaje queda apuntado', () => {
  const { m, con } = escena();
  persona(m, con).ciudadId = 'jp-okayama'; persona(m, con).paisId = 'jp';
  m.datos.sucesos.pendiente = { origen: 'visitas', sucesoId: 'alli:jp', texto: '', opciones: [{ id: 'todos', texto: '' }] } as never;
  expect(vinculoCon(juego.decidir(m, 'todos'), con)!.visita).toBe(m.anio);
});

test('su pareja puede enterarse: le deja o le perdona, y a veces se lo cuenta a la tuya', () => {
  const { m, con } = conAventura(), salen = veces(m, anio, 260), sabe = salen.filter((x) => /Marcos, su marido, se ha enterado/.test(textoDe(x)));
  expect(sabe.length).toBeGreaterThan(8);
  for (const x of sabe) { expect(x.datos.romance.tuya).toBeNull(); expect(x.datos.romance.noche).toBeUndefined(); }
  expect(sabe.some((x) => !conPareja(x, con))).toBe(true); expect(sabe.some((x) => conPareja(x, con))).toBe(true);
  expect(sabe.some((x) => /se lo ha contado todo a/.test(textoDe(x)))).toBe(true);
});

test('la aventura que dura pide, amenaza o se cansa, y todas las respuestas funcionan', () => {
  const { m, con, mia } = conAventura();
  m.datos.caracter[con]!.rasgos = ['rencoroso'];
  const salen = veces(m, anio, 260), pide = salen.find(es('pide')), amenaza = salen.find(es('amenaza'));
  expect(salen.some((x) => /cansado de esconderse/.test(textoDe(x)))).toBe(true);
  for (const x of [pide!, amenaza!]) for (const o of pendiente(x)!.opciones) for (const y of veces(x, (z) => juego.decidir(z, o.id), 6)) aTexto(decidirTodo(y));
  const deja = veces(pide!, (x) => juego.decidir(x, 'dejar'), 30);
  for (const x of deja) expect(miPareja(x)?.id).not.toBe(mia);
  expect(deja.some((x) => miPareja(x)?.id === con && !suPareja(x, con)?.casados)).toBe(true);
  expect(deja.some((x) => !miPareja(x) && conPareja(x, con))).toBe(true);
});

test('los hijos mayores se enfadan cuando se sabe', () => {
  const { m, con, mia } = escena('con-hijos'), hijo = hijosDe(m, m.protagonistaId).find((h) => vinculoCon(m, h.id))!;
  hijo.progenitores = [m.protagonistaId, mia]; hijo.nacimiento.anio = m.anio - 17; vinculoCon(m, hijo.id)!.cercania = 80;
  const d = veces(m, (x) => juego.actuar(x, con, 'intimidad')).find(es('rollo'))!, x = juego.decidir(d, 'confesar');
  expect(vinculoCon(x, hijo.id)!.cercania).toBeLessThan(75); expect(textoDe(x)).toContain('sin dirigirte la palabra');
});
