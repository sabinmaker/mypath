import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { tituloPorId } from '../../src/datos/titulos';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { momentosDe } from '../../src/interfaz/momentos';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { orientacionDe, probabilidadContar } from '../../src/sistemas/armario';
import { costeCampus, matriculaDe } from '../../src/sistemas/campus';
import { prevision } from '../../src/sistemas/dinero';
import { equipoDe } from '../../src/sistemas/plantilla';
import { atrae } from '../../src/sistemas/familias';
import { queSois, tratoDe } from '../../src/sistemas/trato-equipo';
import { esMiPareja, etiqueta, sinAmistad, vinculoCon } from '../../src/sistemas/vinculos';
import { decidirTodo, textoDe } from '../decidir';

const abrir = (n: string) => { const m = structuredClone(decidirTodo(deTexto(readFileSync(`pruebas/partidas/${n}.json`, 'utf8')).mundo)); m.datos.dinero.efectivo = 900_000; return m; };
const pendiente = (m: Mundo) => m.datos.sucesos.pendiente;
/** Prueba suertes distintas hasta que este año pasa lo que se busca. */
function hasta(base: Mundo, origen: string, que: string, vueltas = 60): Mundo {
  for (let i = 0; i < vueltas; i++) {
    let m = structuredClone(base);
    m.semilla = base.semilla + i * 7919;
    m = juego.envejecer(m);
    for (let k = 0; k < 40 && pendiente(m); k++) {
      const p = pendiente(m)!;
      if (p.origen === origen && p.sucesoId.startsWith(que)) return m;
      m = juego.decidir(m, p.opciones.find((o) => !o.no)!.id);
    }
  }
  throw new Error(`No ha salido ${origen} ${que}`);
}
const hijosDe = (m: Mundo) => Object.values(m.personas).filter((p) => p.progenitores.includes(m.protagonistaId));
const vivos = (m: Mundo) => Object.keys(m.datos.vinculos.con).filter((id) => m.personas[id] && !m.personas[id]!.fallecimiento);

it('al hacerte amigo de alguien sale su cuadro, y solo la primera vez', () => {
  const m = abrir('con-cosas'), id = vivos(m).find((x) => sinAmistad(m, x))!, v = vinculoCon(m, id)!;
  v.cercania = 50; v.maxima = 50; delete v.fin;
  const n = structuredClone(m);
  Object.assign(vinculoCon(n, id)!, { cercania: 57, maxima: 57 });
  const [c] = momentosDe(m, n);
  expect(c!.titulo).toMatch(/^Ya sois amig[oa]s$/); expect(c!.gente).toContain(id); expect(c!.datos.flat().join()).toContain(m.personas[id]!.nombre);
  // Un tío político no es «ya sois amigos».
  const tia = Object.values(m.personas).find((p) => /^t[ií][oa]/.test(etiqueta(m, p.id)) && vinculoCon(m, p.id));
  if (tia) { const a = structuredClone(m), b = structuredClone(m); Object.assign(vinculoCon(a, tia.id)!, { cercania: 50, maxima: 50 }); Object.assign(vinculoCon(b, tia.id)!, { cercania: 60, maxima: 60 }); expect(momentosDe(a, b)).toEqual([]); }
  // Un bache pequeño no es una amistad nueva; volver después de perderla, sí.
  vinculoCon(m, id)!.maxima = 60;
  expect(momentosDe(m, n).some((x) => /sois amig/.test(x.titulo))).toBe(false);
  vinculoCon(m, id)!.fin = m.anio - 1;
  expect(momentosDe(m, n)[0]!.titulo).toMatch(/^Volvéis a ser/);
});

it('hablando con tu personal puedes acabar en amistad, y con quien le gustas, en pareja', () => {
  let m = abrir('solteria');
  m.datos.empresas.tuyas = [];
  m = juego.abrirNegocio(m, 'restaurante', 'La Prueba', [], { director: 0, extra: 200_000 });
  const id = m.datos.empresas.tuyas[0]!.id, la = (x: Mundo) => x.datos.empresas.tuyas.find((e) => e.id === id)!, el = (x: Mundo, i = 0) => equipoDe(x, la(x))[i]!;
  m = juego.ajustarNegocio(m, id, { empleados: 4 });
  const antes = tratoDe(m, el(m));
  let n = juego.conPersonal(m, id, 0, 'conversar');
  expect(tratoDe(n, el(n))).toBeGreaterThan(antes);
  expect(() => juego.conPersonal(n, id, 0, 'conversar')).toThrow('este año');
  n = juego.conPersonal(n, id, 0, 'cumplido');
  la(n).equipo![0]!.trato = 54; delete la(n).equipo![0]!.hecho;
  let amigo = n;
  for (let i = 0; i < 6 && !el(amigo).id; i++) { delete la(amigo).equipo![0]!.hecho; const x = juego.conPersonal(amigo, id, 0, 'conversar'); if (el(x).id) { const c = momentosDe(amigo, x); expect(c[0]!.titulo).toMatch(/^Ya sois amig/); } amigo = x; }
  const t = el(amigo), p = amigo.personas[t.id!]!;
  expect(`${p.nombre} ${p.apellidos}`.startsWith(t.nombre)).toBe(true);
  expect(queSois(amigo, t)).toMatch(/^Sois amig[oa]s$/);
  expect(deTexto(aTexto(amigo)).mundo).toEqual(amigo);
  // Sigue en la empresa y en tu vida, y despedirle se nota.
  const otro = decidirTodo(juego.envejecer(amigo));
  if (equipoDe(otro, la(otro)).some((x) => x.id === p.id)) expect(otro.datos.ocupaciones.de[p.id]!.empleo).toMatchObject({ estado: 'trabaja', empresa: 'La Prueba' });
  const fuera = juego.conPersonal(amigo, id, 0, 'despedir');
  expect(vinculoCon(fuera, p.id)!.cercania).toBeLessThan(vinculoCon(amigo, p.id)!.cercania - 10);
  expect(fuera.datos.ocupaciones.de[p.id]!.empleo!.estado).toBe('paro');
  // Si os gustáis, un día te lo dice.
  const yo = amigo.personas[amigo.protagonistaId]!;
  amigo.datos.caracter[p.id]!.atraccion = amigo.datos.caracter[yo.id]!.atraccion = 'ambos';
  Object.assign(vinculoCon(amigo, p.id)!, { cercania: 80, maxima: 80, quimica: 90 });
  delete vinculoCon(amigo, p.id)!.vida;
  let x = amigo;
  for (let i = 0; i < 40 && !pendiente(x); i++) { delete la(x).equipo![0]!.hecho; vinculoCon(x, p.id)!.quimica = 90; x = juego.conPersonal(x, id, 0, 'cumplido'); }
  expect(pendiente(x)).toMatchObject({ origen: 'plantilla', personaId: p.id });
  expect(esMiPareja(decidirTodo(x, { 'plantilla:salir': 'si' }), p.id)).toBe(true);
  expect(esMiPareja(decidirTodo(x, { 'plantilla:salir': 'no' }), p.id)).toBe(false);
});

it('un hijo te lo cuenta, y cada respuesta deja lo suyo', () => {
  const m = abrir('con-cosas'), h = hijosDe(m).sort((a, b) => a.nacimiento.anio - b.nacimiento.anio)[0]!;
  expect(orientacionDe(m, h.id)).toBeTruthy();
  m.datos.caracter[h.id]!.atraccion = h.sexo === 'hombre' ? 'hombres' : 'mujeres';
  m.datos.parejas = m.datos.parejas.filter((x) => x.a !== h.id && x.b !== h.id);
  Object.assign(vinculoCon(m, h.id)!, { cercania: 70, maxima: 80 });
  expect(orientacionDe(m, h.id)).toBe('No habla de quién le gusta');
  expect(probabilidadContar(m, h.id)).toBeGreaterThan(0.2);
  const n = hasta(m, 'armario', `hijo:${h.id}`), era = vinculoCon(n, h.id)!.cercania, que = (o: string) => { const x = juego.decidir(n, o); expect(orientacionDe(x, h.id)).toBe(h.sexo === 'hombre' ? 'Gay' : 'Lesbiana'); return x; };
  expect(pendiente(n)!.opciones.map((o) => o.id)).toEqual(expect.arrayContaining(['apoyar', 'preguntar', 'tiempo', 'cambiar', 'echar']));
  expect(vinculoCon(que('apoyar'), h.id)!.cercania).toBeGreaterThan(era);
  const mal = que('cambiar');
  expect(vinculoCon(mal, h.id)!.cercania).toBeLessThan(era - 15);
  expect(mal.datos.caracter[h.id]!.atraccion).toBe(m.datos.caracter[h.id]!.atraccion);
  expect(textoDe(mal, n.datos.diario.length)).toContain('eso no se cambia');
  expect(textoDe(que('echar'), n.datos.diario.length)).toMatch(/ech(ado|ar) de casa/);
  // Quien lo hizo mal puede arreglarlo con los años, y quien pidió tiempo tiene que contestar.
  const luego = hasta(decidirTodo(que('tiempo')), 'armario', `luego:${h.id}`);
  expect(juego.decidir(luego, 'apoyar').datos.armario!.de[h.id]!.como).toBe('bien');
  const pasa = decidirTodo(mal); pasa.datos.armario!.de[h.id] = { anio: mal.anio - 4, como: 'mal' };
  const volver = hasta(pasa, 'armario', `volver:${h.id}`);
  expect(vinculoCon(juego.decidir(volver, 'perdon'), h.id)!.cercania).toBeGreaterThan(vinculoCon(volver, h.id)!.cercania);
});

it('también te lo cuentan tus amigos, tus hermanos y tus padres, con otras respuestas', () => {
  const m = abrir('estudiante'), yo = m.personas[m.protagonistaId]!, madre = yo.progenitores.map((x) => m.personas[x]!).find((x) => x.sexo === 'mujer')!, hermano = Object.values(m.personas).find((p) => p.id !== yo.id && !p.fallecimiento && p.progenitores.some((x) => yo.progenitores.includes(x)) && m.anio - p.nacimiento.anio >= 13);
  const solo = (id: string) => { const x = structuredClone(m); for (const y of Object.keys(x.datos.vinculos.con)) if (y !== id && x.datos.caracter[y]) x.datos.caracter[y]!.atraccion = x.personas[y]!.sexo === 'hombre' ? 'mujeres' : 'hombres'; x.datos.caracter[id]!.atraccion = x.personas[id]!.sexo === 'hombre' ? 'hombres' : 'mujeres'; x.datos.parejas = x.datos.parejas.filter((q) => id === madre.id || (q.a !== id && q.b !== id)); Object.assign(vinculoCon(x, id)!, { cercania: 80, maxima: 80 }); delete vinculoCon(x, id)!.vida; return x; };
  const conMadre = hasta(solo(madre.id), 'armario', `padre:${madre.id}`, 200);
  for (const o of pendiente(conMadre)!.opciones) decidirTodo(juego.decidir(conMadre, o.id));
  if (hermano) for (const o of pendiente(hasta(solo(hermano.id), 'armario', `hermano:${hermano.id}`))!.opciones) expect(o.texto).toBeTruthy();
  const amigo = vivos(m).find((x) => !m.personas[x]!.progenitores.some((y) => yo.progenitores.includes(y)) && !yo.progenitores.includes(x) && m.anio - m.personas[x]!.nacimiento.anio === m.anio - yo.nacimiento.anio)!;
  const conAmigo = hasta(solo(amigo), 'armario', `amigo:${amigo}`, 200), era = vinculoCon(conAmigo, amigo)!.cercania;
  expect(vinculoCon(juego.decidir(conAmigo, 'apoyar'), amigo)!.cercania).toBeGreaterThan(era);
  expect(vinculoCon(juego.decidir(conAmigo, 'chivar'), amigo)!.cercania).toBeLessThan(era - 20);
});

it('un hijo quiere ir a la universidad: dice qué estudiar y decides si la pagas', () => {
  const m = abrir('con-cosas'), h = hijosDe(m).sort((a, b) => a.nacimiento.anio - b.nacimiento.anio)[0]!;
  const suyo = () => { for (const x of hijosDe(m)) m.datos.caracter[x.id]!.atraccion = x.sexo === 'hombre' ? 'mujeres' : 'hombres'; let x = m; for (let i = 0; i < 2; i++) x = decidirTodo(juego.envejecer(x)); return x; };
  const casi = suyo();
  casi.datos.ocupaciones.de[h.id] = { plan: { nivel: 'grado', titulos: ['derecho'], fin: 22 }, empleo: null };
  casi.datos.caracter[h.id]!.atributos.inteligencia = 55; casi.datos.dinero.efectivo = 500_000;
  Object.assign(vinculoCon(casi, h.id)!, { cercania: 60 }); delete vinculoCon(casi, h.id)!.distante;
  expect(tituloPorId('derecho').nivel).toBe('grado');
  const n = hasta(casi, 'campus', 'quiere'), era = vinculoCon(n, h.id)!.cercania;
  expect(pendiente(n)!.texto).toContain(tituloPorId('derecho').nombre);
  const si = juego.decidir(n, 'publica');
  expect(vinculoCon(si, h.id)!.cercania).toBeGreaterThan(era); expect(si.datos.dinero.efectivo).toBeLessThan(n.datos.dinero.efectivo);
  expect(momentosDe(n, si)[0]!.titulo).toContain('universidad'); expect(costeCampus(si)).toBe(matriculaDe(si, h.id)!.coste);
  expect(JSON.stringify(prevision(decidirTodo(si)))).toContain('Universidad de tus hijos');
  const no = juego.decidir(n, 'no');
  expect(vinculoCon(no, h.id)!.cercania).toBeLessThan(era - 5); expect(matriculaDe(no, h.id)).toBeNull();
  for (const o of pendiente(n)!.opciones) decidirTodo(juego.decidir(n, o.id));
  // Se paga hasta que acaba, y ni un año más.
  let fin = decidirTodo(si), pagos = 1;
  for (let i = 0; i < 6; i++) { const x = juego.envejecer(fin); if (matriculaDe(x, h.id)) pagos++; fin = decidirTodo(x); }
  expect(matriculaDe(fin, h.id)).toBeNull(); expect(pagos).toBe(4);
});

it('no hay romance con quien fue pareja de tu padre o tu madre', () => {
  const m = abrir('estudiante'), yo = m.personas[m.protagonistaId]!, madre = yo.progenitores[0]!, otro = vivos(m).find((x) => sinAmistad(m, x))!;
  m.datos.caracter[otro]!.atraccion = 'ambos';
  expect(atrae(m, otro, yo)).toBe(true);
  m.datos.parejas.push({ a: madre, b: otro, tipo: 'matrimonio', desde: 2000, hasta: 2010, fin: 'ruptura' });
  expect(atrae(m, otro, yo)).toBe(false);
});
