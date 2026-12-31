import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { INTENTOS } from '../../src/datos/fertilidad';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { motor } from '../../src/sistemas';
import { apellidosPosibles, otroNombre, porNombrar, prefiereBoda } from '../../src/sistemas/apellidos';
import { deNacimiento, exitoAsistida, fertilidadDe, motivoNoAsistida, porIntento, probabilidadAnual, probabilidadIntento } from '../../src/sistemas/fertilidad';
import { hijosDe, parejaActual, sangreDe } from '../../src/sistemas/parentesco';
import { miPareja } from '../../src/sistemas/romance';
import { accionesCon, vinculoCon } from '../../src/sistemas/vinculos';
import { momentosDe } from '../../src/interfaz/momentos';
import { decidirTodo } from '../decidir';

const abrir = (n = 'pareja') => { const m = structuredClone(decidirTodo(deTexto(readFileSync(`pruebas/partidas/${n}.json`, 'utf8')).mundo)); m.datos.dinero.efectivo = 900_000; m.datos.energia.valor = 100; m.datos.energia.veces = {}; return m; };
/** Los dos con treinta años, viviendo juntos y sin nada pendiente. */
function joven(i = 0): Mundo {
  const m = abrir(), id = miPareja(m)!.id, p = parejaActual(m, m.protagonistaId)!;
  protagonista(m).nacimiento.anio = m.anio - 30; persona(m, id).nacimiento.anio = m.anio - 30; persona(m, id).ciudadId = protagonista(m).ciudadId;
  if (persona(m, id).sexo === protagonista(m).sexo) persona(m, id).sexo = protagonista(m).sexo === 'mujer' ? 'hombre' : 'mujer';
  p.tipo = 'convivencia'; p.desde = m.anio - 3; m.datos.dinero.vivienda = 'pareja'; m.datos.romance.separados = null; m.datos.descendencia.embarazo = null; vinculoCon(m, id)!.cercania = 95;
  m.azar = (m.azar + i * 7919) | 0; m.semilla += i * 104729;
  return m;
}
const espera = (m: Mundo, clinica?: { donante?: string }) => { const yo = protagonista(m), otro = miPareja(m)!.id; m.datos.descendencia.embarazo = { madre: yo.sexo === 'mujer' ? yo.id : otro, otro, desde: m.anio, buscado: true, plan: 'juntos', ...(clinica && { clinica }) }; return m; };
/** Pasa un año hasta que el embarazo sale bien. */
function nace(): Mundo { for (let i = 0; i < 40; i++) { const m = juego.envejecer(espera(joven(i))); if (m.datos.apellidos?.porNombrar.length) return m; } throw new Error('No ha nacido nadie'); }

it('cada persona nace con su fertilidad, no cambia y a pocos les cuesta', () => {
  const m = abrir(), todos = Array.from({ length: 2000 }, (_, i) => deNacimiento(m, `p${i}`));
  expect(deNacimiento(m, 'p7')).toBe(todos[7]);
  const cuesta = todos.filter((x) => x < 0.4).length / todos.length, normal = todos.filter((x) => x >= 0.85).length / todos.length;
  expect(cuesta).toBeGreaterThan(0.03); expect(cuesta).toBeLessThan(0.08); expect(normal).toBeGreaterThan(0.75);
  const yo = m.protagonistaId; expect(fertilidadDe(m, yo, 44)).toBeLessThan(fertilidadDe(m, yo, 25));
});

it('intentarlo tres veces da lo mismo que un año entero, y con protección casi nunca pasa', () => {
  for (const p of [0.05, 0.4, 0.8]) expect(1 - (1 - porIntento(p)) ** INTENTOS).toBeCloseTo(p, 6);
  const m = joven(), id = miPareja(m)!.id;
  expect(probabilidadIntento(m, id, 'con')).toBeLessThan(0.006);
  expect(probabilidadIntento(m, id, 'buscando')).toBeGreaterThan(probabilidadIntento(m, id, 'sin'));
  expect(probabilidadAnual(m, protagonista(m), persona(m, id))).toBeLessThanOrEqual(0.88);
});

it('con protección, sin ella o buscando un hijo: hasta tres veces al año cada una', () => {
  for (const paso of ['intimidad', 'intimidadSin', 'hijo']) {
    let m = joven(3); const id = miPareja(m)!.id;
    // Sin posibilidad de embarazo, para contar solo las veces.
    m.datos.fertilidad = { sabes: {}, mejora: {}, larga: null, congelado: null, operado: m.anio };
    let n = 0;
    for (; n < 9 && accionesCon(m, id).some((a) => a.id === paso); n++) m = decidirTodo(juego.actuar(m, id, paso));
    expect(paso === 'hijo' ? [1, INTENTOS] : [INTENTOS], paso).toContain(n);
  }
});

it('en el hospital: la prueba, mejorarla, protegerse, congelar y operarse', () => {
  let m = joven(); const yo = m.protagonistaId;
  expect(m.datos.fertilidad).toBeUndefined();
  m = juego.pruebaFertilidad(m, yo); expect(m.datos.fertilidad!.sabes[yo]).toBe(m.anio);
  expect(() => juego.pruebaFertilidad(m, yo)).toThrow();
  const antes = m.datos.fertilidad!.mejora[yo] ?? 0; m = juego.mejorarFertilidad(m, 'tratamiento'); expect(m.datos.fertilidad!.mejora[yo]).toBeGreaterThan(antes);
  m = juego.congelar(m); expect(m.datos.fertilidad!.congelado!.edad).toBe(30);
  if (protagonista(m).sexo === 'mujer') { const p = probabilidadIntento(m, miPareja(m)!.id, 'sin'); m = juego.ponerseLarga(m, true); expect(probabilidadIntento(m, miPareja(m)!.id, 'sin')).toBeLessThan(p / 20); m = juego.ponerseLarga(m, false); }
  m = juego.operarseFertilidad(m); expect(fertilidadDe(m, yo)).toBe(0); expect(probabilidadIntento(m, miPareja(m)!.id, 'buscando')).toBe(0);
  expect(juego.revertirOperacion(m).datos.dinero.efectivo).toBeLessThan(m.datos.dinero.efectivo);
  expect(deTexto(aTexto(m)).mundo).toEqual(m);
  const crio = abrir('colegial'); expect(() => juego.pruebaFertilidad(crio, crio.protagonistaId)).toThrow();
});

it('la reproducción asistida funciona a veces, y con donante se hereda de uno', () => {
  let bien = 0;
  for (let i = 0; i < 24; i++) { const m = juego.probarAsistida(joven(i), 'invitro', false, false); if (m.datos.descendencia.embarazo) bien++; }
  expect(bien).toBeGreaterThan(3); expect(bien).toBeLessThan(23);
  // Una mujer sola: el hijo es suyo, no adoptado.
  let ella: Mundo | null = null;
  for (let i = 0; i < 80 && !ella; i++) {
    const m = joven(i), yo = protagonista(m); yo.sexo = 'mujer'; m.datos.parejas = m.datos.parejas.filter((p) => ![p.a, p.b].includes(yo.id)); m.datos.dinero.vivienda = 'alquiler';
    expect(motivoNoAsistida(m, 'invitro')).toBeNull(); expect(exitoAsistida(m, 'invitro', false, false)).toBeGreaterThan(0);
    const e = juego.probarAsistida(m, 'invitro', false, false);
    if (!e.datos.descendencia.embarazo) continue;
    expect(e.datos.descendencia.embarazo.otro).toBeNull();
    const n = juego.envejecer(e); if (n.datos.apellidos?.porNombrar.length) ella = n;
  }
  const h = persona(ella!, ella!.datos.apellidos!.porNombrar[0]!);
  expect(h.adoptado).toBeUndefined(); expect(h.progenitores).toEqual([ella!.protagonistaId]); expect(sangreDe(h)).toEqual([ella!.protagonistaId]);
  expect(deTexto(aTexto(ella!)).mundo).toEqual(ella);
});

it('al nacer le pones nombre y apellidos, y tu pareja puede no estar de acuerdo', () => {
  const m = nace(), id = m.datos.apellidos!.porNombrar[0]!, posibles = apellidosPosibles(m, id);
  expect(posibles.length).toBeGreaterThanOrEqual(2); expect(posibles.filter((x) => x.habitual)).toHaveLength(1);
  expect(otroNombre(m, id, 5, [persona(m, id).nombre])).not.toBe(persona(m, id).nombre);
  expect(() => juego.nombrarHijo(m, id, '  ', posibles[0]!.valor)).toThrow(); expect(() => juego.nombrarHijo(m, id, 'Luz', 'Inventado')).toThrow();
  const n = juego.nombrarHijo(m, id, 'Zafiro', posibles[0]!.valor);
  expect(porNombrar(n, id)).toBe(false); expect(persona(n, id).nombre).toBe('Zafiro'); expect(persona(n, id).apellidos).toBe(posibles[0]!.valor);
  expect(momentosDe(m, n).length).toBe(0);
  const vistas = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const c = structuredClone(m); c.semilla += i * 7717; c.datos.sucesos.pendiente = null; c.datos.sucesos.cola = [];
    const suyo = apellidosPosibles(c, id).find((x) => x.de === 'tu')!, e = juego.nombrarHijo(c, id, 'Zafiro', i % 2 ? suyo.valor : posibles[0]!.valor), d = e.datos.sucesos.pendiente;
    if (d?.origen !== 'apellidos') continue;
    vistas.add(d.sucesoId.split(':')[0]!);
    for (const o of d.opciones) { const f = juego.decidir(e, o.id); expect(persona(f, id).nombre).toMatch(o.id === 'insistir' || d.sucesoId.startsWith('apellido') ? /^Zafiro$/ : o.id === 'dos' ? /^Zafiro \S/ : /^(?!Zafiro)/); }
  }
  expect([...vistas].sort()).toEqual(['apellido', 'nombre']);
});

it('si al casaros juntasteis los apellidos, los hijos llevan los dos y no el mismo repetido', () => {
  const base = nace(), id = base.datos.apellidos!.porNombrar[0]!, otro = persona(base, id).progenitores.find((x) => x !== base.protagonistaId)!;
  const con = (yo: [string, string], suyo: [string, string], hijo: 'hombre' | 'mujer', boda: { tuyo: string | null; suyo: string | null } | null = null) => {
    const m = structuredClone(base), p = protagonista(m), q = persona(m, otro);
    p.sexo = 'hombre'; q.sexo = 'mujer'; [p.apellidos, p.cultura] = yo; [q.apellidos, q.cultura] = suyo; persona(m, id).sexo = hijo; persona(m, id).cultura = yo[1];
    m.datos.apellidos!.boda = boda && { con: otro, ...boda };
    return apellidosPosibles(m, id).map((x) => x.valor);
  };
  const juntos = { tuyo: 'Karimov', suyo: 'Smith' };
  expect(con(['Karimov Smith', 'centroasiatica'], ['Karimova Smith', 'inglesa'], 'hombre', juntos)).toEqual(['Karimov Smith', 'Smith Karimov', 'Karimov', 'Smith']);
  expect(con(['Karimov Smith', 'centroasiatica'], ['Karimova Smith', 'inglesa'], 'mujer', juntos)[0]).toBe('Karimova Smith');
  expect(con(['Taylor Smith', 'inglesa'], ['Taylor Smith', 'inglesa'], 'mujer')[0]).toBe('Taylor Smith');
  // Uno tomó el del otro: solo hay un apellido en casa.
  expect(con(['Smith', 'espanola'], ['Smith', 'inglesa'], 'hombre', { tuyo: 'García López', suyo: null })).toEqual(['Smith']);
  expect(con(['García López', 'espanola'], ['García López', 'inglesa'], 'mujer', { tuyo: null, suyo: 'Smith' })).toEqual(['García López']);
  // Tras un divorcio, uno recupera el suyo y el otro no.
  expect(con(['Taylor', 'inglesa'], ['Taylor Smith', 'inglesa'], 'hombre')[0]).toBe('Taylor Smith');
  // Coincidir en el primero donde se llevan dos no es compartirlos.
  expect(con(['García López', 'espanola'], ['García Ruiz', 'espanola'], 'hombre')[0]).toBe('García García');
  expect(con(['García López', 'espanola'], ['Ruiz Gil', 'espanola'], 'hombre')[0]).toBe('García Ruiz');
  // Con la boda de verdad, en todas las combinaciones.
  for (let i = 0; i < 12; i++) {
    let m = structuredClone(base); m.semilla += i * 7717; m.datos.sucesos.pendiente = null; m.datos.sucesos.cola = []; m.datos.apellidos!.boda = null;
    [protagonista(m).apellidos, protagonista(m).cultura] = ['Karimov', 'centroasiatica']; [persona(m, otro).apellidos, persona(m, otro).cultura] = ['Smith', 'inglesa'];
    m = motor.enviar(m, 'apellidos.boda', { con: otro, que: (['dos', 'toma', 'tomas'] as const)[i % 3]! });
    for (const { valor } of apellidosPosibles(m, id)) { const [x, y] = valor.split(' '); expect(y?.replace(/a$/, '')).not.toBe(x!.replace(/a$/, '')); }
  }
});

it('lo habitual para un hijo depende del país donde vives', () => {
  const base = nace(), id = base.datos.apellidos!.porNombrar[0]!, otro = persona(base, id).progenitores.find((x) => x !== base.protagonistaId)!;
  const habitual = (paisId: string, juntos: boolean) => {
    const m = structuredClone(base), p = protagonista(m), q = persona(m, otro);
    Object.assign(p, { paisId, ciudadId: 'sin-ciudad', sexo: 'hombre', apellidos: juntos ? 'Taylor Smith' : 'Taylor', cultura: 'inglesa' }); Object.assign(q, { sexo: 'mujer', apellidos: juntos ? 'Taylor Smith' : 'Smith', cultura: 'inglesa' });
    m.datos.apellidos!.boda = juntos ? { con: otro, tuyo: 'Taylor', suyo: 'Smith' } : null;
    const x = apellidosPosibles(m, id); expect(x.map((y) => y.valor).sort()).toEqual(['Smith', 'Smith Taylor', 'Taylor', 'Taylor Smith']); expect(x.filter((y) => y.habitual)).toHaveLength(1);
    return x[0]!.valor;
  };
  for (const juntos of [true, false]) { expect(habitual('gb', juntos)).toBe('Taylor'); expect(habitual('es', juntos)).toBe('Taylor Smith'); }
});

it('si no eliges, se queda con el que le habían puesto', () => {
  const m = nace(), id = m.datos.apellidos!.porNombrar[0]!, nombre = persona(m, id).nombre, n = juego.envejecer(decidirTodo(m));
  expect(persona(n, id).nombre).toBe(nombre); expect(porNombrar(n, id)).toBe(false);
});

it('al casaros elegís apellidos, tu pareja opina, y al divorciarte puedes recuperar el tuyo', () => {
  let cambia = 0;
  for (let i = 0; i < 12; i++) for (const que of ['cada', 'tomas', 'toma', 'dos'] as const) {
    let m = joven(i); const id = miPareja(m)!.id, mio = protagonista(m).apellidos, suyo = persona(m, id).apellidos;
    m.datos.romance.prometidos = { con: id, desde: m.anio };
    m = juego.celebrarBoda(m, { estilo: 'sencilla', lugar: 'ayuntamiento', tipo: 'civil', invitados: 20, regimen: 'mixto', apellidos: que } as Parameters<typeof juego.celebrarBoda>[1]);
    if (que === 'cada') { expect([protagonista(m).apellidos, persona(m, id).apellidos]).toEqual([mio, suyo]); continue; }
    if (que === 'tomas') { expect(protagonista(m).apellidos).not.toBe(mio); expect(persona(m, id).apellidos).toBe(suyo); }
    if (que === 'toma') expect(protagonista(m).apellidos).toBe(mio);
    if (protagonista(m).apellidos === mio) continue;
    m = decidirTodo(m); const p = parejaActual(m, m.protagonistaId); if (!p) continue;
    m = juego.actuar(m, id, 'romper');
    for (let n = 0; n < 9 && m.datos.sucesos.pendiente; n++) { const d = m.datos.sucesos.pendiente; if (d.sucesoId.startsWith('divorcio:') && d.origen === 'apellidos') { cambia++; m = juego.decidir(m, 'volver'); } else m = juego.decidir(m, d.opciones.find((o) => !('no' in o && o.no))!.id); }
    expect(protagonista(m).apellidos).toBe(mio);
  }
  expect(cambia).toBeGreaterThan(3);
  const m = joven(); expect(prefiereBoda(m, miPareja(m)!.id)).toBe(prefiereBoda(m, miPareja(m)!.id));
});

it('de mayor, un hijo puede cambiarse el nombre', () => {
  let visto = false;
  for (let i = 0; i < 160 && !visto; i++) {

    { const c = abrir('con-hijos'), x = hijosDe(c, c.protagonistaId)[0]!; c.semilla += i * 7717; c.azar += i * 7919; protagonista(c).nacimiento.anio = c.anio - 50; x.nacimiento.anio = c.anio - 20; vinculoCon(c, x.id)!.cercania = 10;
      const n = juego.envejecer(c), todas = [n.datos.sucesos.pendiente, ...n.datos.sucesos.cola].find((d) => d?.origen === 'apellidos');
      if (!todas) continue;
      expect(edadDe(n, persona(n, x.id))).toBeGreaterThanOrEqual(18); n.datos.sucesos.pendiente = todas; n.datos.sucesos.cola = [];
      const antes = `${persona(n, x.id).nombre} ${persona(n, x.id).apellidos}`, y = persona(juego.decidir(n, 'si'), x.id); expect(`${y.nombre} ${y.apellidos}`).not.toBe(antes); visto = true; }
  }
  expect(visto).toBe(true);
});
