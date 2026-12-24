import fs from 'node:fs';
import { expect, it } from 'vitest';
import { NOCHES } from '../../src/datos/noches';
import { SUCESOS_NOCHE } from '../../src/datos/sucesos/noches';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { aTexto } from '../../src/guardado/formato';
import { decidir, envejecer, hacerPlan, irALaUniversidad, mirarseLaVista, nuevaVida, practicar } from '../../src/sistemas';
import { imagenA } from '../../src/sistemas/aspecto';
import { nombreEstudio, probabilidadQuePaguen } from '../../src/sistemas/estudios';
import { costeEntrada, puedeBeber, tiposDeNoche } from '../../src/sistemas/noches';
import { motivoNoAficion } from '../../src/sistemas/ocio';
import { borroso, vistaDe } from '../../src/sistemas/vista';

const libre = (m: Mundo): Mundo => { for (let i = 0; m.datos.sucesos.pendiente && i < 60; i++) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };
function de(edad: number, semilla = 5): Mundo {
  for (let s = semilla; ; s += 100) {
    let m = nuevaVida(s, 2026, { paisId: 'es' } as never);
    while (!protagonista(m).fallecimiento && m.anio - protagonista(m).nacimiento.anio < edad) m = libre(envejecer(libre(m)));
    if (protagonista(m).fallecimiento) continue;
    m = structuredClone(libre(m));
    m.datos.dinero.efectivo = 50_000; m.datos.energia.valor = 100; m.datos.enfermedades.baja = 0; m.datos.salud[m.protagonistaId]!.valor = 80; m.datos.popularidad.de[m.protagonistaId] = 0;
    return m;
  }
}
const clave = (m: Mundo) => m.datos.sucesos.pendiente && `${m.datos.sucesos.pendiente.origen ?? ''} ${m.datos.sucesos.pendiente.sucesoId}`;
const adulta = de(24);

it('una noche se decide paso a paso y deja huella', () => {
  const vistos = new Set<string>();
  let sinFreno = 0, sobria = 0;
  for (let i = 0; i < 40; i++) {
    let m = structuredClone(adulta); m.azar += i * 7919;
    const saldo = m.datos.dinero.efectivo, salud = m.datos.salud[m.protagonistaId]!.valor, beber = i % 2 ? '3' : '0';
    m = hacerPlan(m, 'fiesta', null);
    expect(clave(m)).toBe('noches con');
    m = decidir(m, 'solo');
    expect(clave(m)).toBe('noches sitio');
    m = decidir(m, 'discoteca');
    expect(m.datos.sucesos.pendiente!.opciones.map((o) => o.id)).toEqual(['normal', 'vip', 'colarse', 'casa']);
    m = decidir(m, 'vip');
    expect(m.datos.dinero.efectivo).toBeLessThan(saldo);
    m = decidir(m, beber);
    for (let n = 0; m.datos.sucesos.pendiente && n < 8; n++) { const p = m.datos.sucesos.pendiente; if (!p.origen) vistos.add(p.sucesoId); m = decidir(m, p.opciones.find((o) => !o.no)!.id); }
    expect(m.datos.noches.actual).toBeNull();
    expect(m.datos.noches.salidas).toBe(adulta.datos.noches.salidas + 1);
    if (beber === '3') sinFreno += m.datos.salud[m.protagonistaId]!.valor - salud; else sobria += m.datos.salud[m.protagonistaId]!.valor - salud;
  }
  expect(vistos.size).toBeGreaterThan(6);
  expect(sinFreno).toBeLessThan(sobria);
});

it('colarse a veces sale mal, la fama abre puertas y los menores no beben', () => {
  let pilladas = 0;
  for (let i = 0; i < 40; i++) {
    let m = structuredClone(adulta); m.azar += i * 7919;
    m = decidir(decidir(decidir(hacerPlan(m, 'fiesta', null), 'solo'), 'discoteca'), 'colarse');
    if (clave(m) === 'noches pillada') pilladas++; else expect(clave(m)).toBe('noches beber');
  }
  expect(pilladas).toBeGreaterThan(2);
  expect(pilladas).toBeLessThan(38);
  const famosa = structuredClone(adulta); famosa.datos.popularidad.de[famosa.protagonistaId] = 90;
  expect(costeEntrada(famosa, 'discoteca', 'vip')).toBe(0);
  const joven = de(16);
  expect(puedeBeber(joven)).toBe(false);
  expect(tiposDeNoche(joven).every((t) => NOCHES[t].edad[0] <= 16)).toBe(true);
  let m = decidir(decidir(hacerPlan(joven, 'fiesta', null), 'solo'), 'verbena');
  for (let n = 0; m.datos.sucesos.pendiente && n < 8; n++) { expect(clave(m)).not.toMatch(/beber|vuelta|entrada/); m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); }
  expect(SUCESOS_NOCHE.every((s) => s.claves?.includes('noche') || s.encadenado)).toBe(true);
});

it('la vista se mira letra a letra y quien suspende sale con gafas', () => {
  const mirar = (sin: number, acierta: boolean) => {
    let m = structuredClone(adulta);
    m.datos.vista = { sin, con: null, lentillas: false, ultima: null, prueba: null };
    m.datos.aspecto[m.protagonistaId]!.gafas = 0; delete m.datos.aspecto[m.protagonistaId]!.looks;
    m = mirarseLaVista(m);
    for (let i = 0; i < 5; i++) {
      const [, fila, letra] = m.datos.sucesos.pendiente!.sucesoId.split(':');
      expect(fila).toBe(String(i));
      expect(m.datos.sucesos.pendiente!.opciones.map((o) => o.id)).toContain(letra);
      m = decidir(m, acierta ? letra! : 'nada');
    }
    return m;
  };
  expect(mirar(95, true).datos.sucesos.pendiente).toBeNull();
  const mal = mirar(40, false);
  expect(clave(mal)).toBe('vista gafas');
  expect(borroso(mal, 4)).toBeGreaterThan(borroso(adulta, 4));
  const con = decidir(mal, '2');
  expect(imagenA(con.datos.aspecto[con.protagonistaId]!, 24).gafas).toBe(2);
  expect(vistaDe(con)).toBeGreaterThan(90);
  expect(() => mirarseLaVista(con)).toThrow();
});

it('ir al gimnasio es lo que cuenta como ejercicio', () => {
  let m = structuredClone(adulta); m.datos.habitos.grado.ejercicio = 1; m.datos.energia.veces = {};
  expect(motivoNoAficion(m, 'gimnasio')).toBeNull();
  m = practicar(m, 'gimnasio');
  expect(m.datos.habitos.grado.ejercicio).toBe(2);
});

it('al acabar el bachillerato se elige carrera, universidad y quién la paga', () => {
  let m = structuredClone(de(18, 11));
  Object.assign(m.datos.estudios, { curso: { etapa: 'bach', anio: 2, de: 2, notas: [8], repetidos: 0, centro: { nombre: 'Instituto X', tipo: 'publico' }, beca: false }, acceso: null, examen: null, dejados: [], logros: [{ id: 'eso', nota: 7, anio: 2040 }], aplazada: undefined });
  for (let i = 0; clave(m) !== 'estudios acceso' && i < 6; i++) {
    m = envejecer(libre(m));
    while (m.datos.sucesos.pendiente && clave(m) !== 'estudios acceso') m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
  }
  expect(clave(m)).toBe('estudios acceso');
  m = decidir(m, 'intensivo');
  while (clave(m) !== 'estudios fin-bach') m = decidir(m, m.datos.sucesos.pendiente!.opciones.find((o) => !o.no)!.id);
  expect(m.datos.sucesos.pendiente!.texto).toContain(nombreEstudio(m, 'bach'));
  const tarde = decidir(m, 'mirar');
  expect(tarde.datos.estudios.aplazada).toBe(m.anio);
  expect(clave(irALaUniversidad(libre(tarde)))).toBe('estudios uni rama');
  m = decidir(decidir(m, 'uni'), 'letras');
  expect(clave(m)).toBe('estudios uni carrera letras');
  m = decidir(m, 'historia');
  expect(m.datos.sucesos.pendiente!.opciones.map((o) => o.id)).toEqual(expect.arrayContaining(['publica', 'padres', 'mirar', 'ramas']));
  const publica = decidir(m, 'publica').datos.estudios.curso!;
  expect(publica).toMatchObject({ id: 'historia', centro: { tipo: 'publico' } });
  expect(probabilidadQuePaguen(m, 1e9)).toBe(0);
  const finales = Array.from({ length: 30 }, (_, i) => { const x = structuredClone(m); x.azar += i * 7919; return decidir(x, 'padres'); });
  for (const x of finales) if (x.datos.estudios.curso) expect(x.datos.estudios.curso).toMatchObject({ paga: 'familia', centro: { tipo: 'privado' } }); else expect(x.datos.sucesos.pendiente!.opciones.find((o) => o.id === 'padres')!.no).toBeTruthy();
});

it.runIf(process.env.PARTIDA_30)('escribe la partida de referencia', () => {
  const m = structuredClone(adulta);
  m.datos.vista = { sin: 40, con: null, lentillas: false, ultima: null, prueba: null };
  fs.writeFileSync('pruebas/partidas/v30.json', aTexto(libre(hacerPlan(m, 'fiesta', null)), new Date('2026-12-24')));
  // El último año de bachillerato, para mirar los cuadros en pantalla.
  for (let s = 3; ; s += 7) {
    const x = de(17, s), c = x.datos.estudios.curso;
    if (c?.etapa !== 'bach' || c.anio !== c.de || protagonista(x).progenitores.some((id) => x.personas[id]!.fallecimiento)) continue;
    c.notas = c.notas.map(() => 8.5); x.datos.estudios.esfuerzo = 'mucho';
    fs.writeFileSync('pruebas/partidas/bachiller.json', aTexto(x, new Date('2026-12-24')));
    break;
  }
});
