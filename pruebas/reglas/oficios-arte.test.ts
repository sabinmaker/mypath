import fs from 'node:fs';
import { expect, it } from 'vitest';
import { CLASES_FAENA, FAENAS } from '../../src/datos/faenas';
import { CIRUGIAS } from '../../src/datos/identidad';
import { ARTES, ARTES_ORDEN } from '../../src/datos/obras';
import { RASGOS_CARA } from '../../src/datos/aspecto';
import { OFICIOS, oficioPorId } from '../../src/datos/oficios';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { imagenA } from '../../src/sistemas/aspecto';
import { caracterDe } from '../../src/sistemas/caracter';
import { faenasDe, motivoNoFaena, oficiosDeFaena, probabilidadFaena } from '../../src/sistemas/faenas';
import { motivoNoContar, motivoNoNombre, motivoNoOperar } from '../../src/sistemas/identidad';
import { sucesores } from '../../src/sistemas/linaje';
import { famaObras, motivoNoAudicion, motivoNoObra, papelesDe, probabilidadAudicion, tusArtes } from '../../src/sistemas/obras';
import { estudiosDe, origenDePersona } from '../../src/sistemas/procedencias';
import { balanceDe, tituloDeVida, TITULOS_VIDA } from '../../src/sistemas/titulosVida';
import { resolver, vivir } from '../ayudas';

const hasta = (m: Mundo, edad: number) => { while (edadDe(m, protagonista(m)) < edad) { m = resolver(juego.envejecer(m)); if (protagonista(m).fallecimiento) throw new Error('Ha muerto antes'); } return m; };
/** Un empleo puesto a mano, para probar cualquier oficio. */
const con = (m: Mundo, oficio: string): Mundo => {
  const x = structuredClone(m), o = oficioPorId(oficio);
  x.datos.trabajo.empleo = { oficio, puesto: 0, empresa: 'Pruebas', sueldo: o.puestos[0]!.sueldo, desde: x.anio - 2, jornada: 'completa', rendimiento: 60, indefinido: true, turno: o.turno ?? 'dia', horas: 40, ventajas: [], prestigio: 30, ambiente: 60 } as never;
  return x;
};
const base = hasta(juego.nuevaVida(14, 2026, { paisId: 'es' }), 27);

it('cada oficio tiene tres funciones propias y distintas', () => {
  const sinElla = OFICIOS.filter((o) => !o.aparte && !FAENAS[o.id]).map((o) => o.id), nombres = new Set<string>();
  expect(sinElla).toEqual([]);
  for (const [id, lista] of Object.entries(FAENAS)) {
    oficioPorId(id);
    expect(lista, id).toHaveLength(3);
    for (const f of lista) { expect(f.nombre && f.bien, id).toBeTruthy(); if (CLASES_FAENA[f.clase].dificultad) expect(f.mal, `${id}: ${f.nombre}`).toBeTruthy(); nombres.add(`${id}|${f.nombre}`); }
  }
  expect(nombres.size).toBe(Object.keys(FAENAS).length * 3);
});

it('las funciones de todos los oficios se pueden hacer, una vez al año', () => {
  for (const id of Object.keys(FAENAS)) {
    const m = con(base, id);
    expect(oficiosDeFaena(m)[0]?.oficio).toBe(id);
    for (let i = 0; i < 3; i++) {
      const p = probabilidadFaena(m, id, i);
      expect(p > 0 && p <= 1).toBe(true);
      if (motivoNoFaena(m, id, i)) continue;
      const n = juego.hacerFaena(m, id, i);
      expect(n.datos.diario.length, `${id} ${faenasDe(id)[i]!.nombre}`).toBeGreaterThan(m.datos.diario.length);
      expect(n.datos.diario.at(-1)!.texto).not.toMatch(/undefined|NaN|[{}[\]|]/);
      if (!n.datos.sucesos.pendiente) expect(motivoNoFaena(n, id, i)).toBeTruthy();
    }
  }
  expect(() => juego.hacerFaena(base, 'medico', 0)).toThrow();
}, 120_000);

it('las artes: obras, audiciones, fama y premios', () => {
  let m = structuredClone(base);
  m.datos.dinero.efectivo = 500_000;
  for (const h of ['musica', 'teatro', 'escritura', 'dibujo', 'ingenio', 'deporte'] as const) caracterDe(m, m.protagonistaId).habilidades[h] = 95;
  m.datos.popularidad.de[m.protagonistaId] = 80;
  for (const a of ARTES_ORDEN) { m.datos.trabajo.experiencia[a] = 8; m.datos.escena.dedicado[a] = m.anio; m.datos.escena.preguntado.push(a); }
  m.datos.escena.musico.actual = { forma: 'solista', nombre: 'Prueba', desde: m.anio, rol: 'guitarra', miembros: [], union: 100, publico: 60, sello: null, ensayo: 0 };
  expect(tusArtes(m)).toEqual([...ARTES_ORDEN]);
  for (const arte of ARTES_ORDEN) for (const t of arte === 'actor' ? [] : ARTES[arte].tipos.filter((x) => arte !== 'artista' || x.id === 'mural')) {
    // Son veinte años seguidos: si ese año tocaba morir, se vive de otra manera.
    for (let i = 0, antes = m; i < 20; i++) { m = resolver(juego.envejecer(antes)); if (!protagonista(m).fallecimiento) break; antes = { ...antes, azar: antes.azar + 7919 }; }
    caracterDe(m, m.protagonistaId).habilidades[ARTES[arte].habilidad] = 95;
    m.datos.popularidad.de[m.protagonistaId] = 80; m.datos.dinero.efectivo = 500_000; m.datos.energia.valor = 100;
    m.datos.justicia.condena = null; m.datos.salud[m.protagonistaId]!.valor = 90; m.datos.enfermedades.baja = 0;
    const antes = m.datos.obras.hechas.length;
    // Los murales piden que alguien te deje la pared.
    if (t.id === 'mural') m.datos.escena.pintor.mural = { quien: 'ayuntamiento', paga: 9000, hasta: m.anio + 1 };
    expect(motivoNoObra(m, arte, t.id), `${arte} ${t.id}`).toBeNull();
    m = juego.crearObra(m, arte, t.id, '  Mi <obra>  ', ARTES[arte].generos[0]!);
    const o = m.datos.obras.hechas.at(-1)!;
    expect(m.datos.obras.hechas).toHaveLength(antes + 1);
    expect(o).toMatchObject({ arte, tipo: t.id, titulo: 'Mi obra', genero: t.gira ? null : ARTES[arte].generos[0] });
    expect(o.critica >= 1 && o.critica <= 100 && o.publico >= 1 && o.publico <= 100 && o.dinero >= 0).toBe(true);
    m = resolver(m);
  }
  expect(famaObras(m)).toBeGreaterThan(20);
  expect(() => juego.crearObra(m, 'actor', 'pelicula', 'X', 'Drama')).toThrow('audiciones');
  // Los papeles del año no cambian al mirarlos, y ensayar ayuda.
  expect(papelesDe(m)).toEqual(papelesDe(structuredClone(m)));
  m.datos.energia.valor = 100;
  for (const p of papelesDe(m)) {
    expect(probabilidadAudicion(m, p, true)).toBeGreaterThanOrEqual(probabilidadAudicion(m, p, false));
    if (!m.datos.sucesos.pendiente && !motivoNoAudicion(m, p.cual, false)) { m = resolver(juego.irAudicion(m, p.cual, false)); expect(motivoNoAudicion(m, p.cual, false)).toBe('Ya te has presentado'); }
  }
  // Una gran obra del año pasado acaba optando a premio.
  let premios = 0, galas = 0;
  for (let i = 0; i < 12; i++) {
    let x = structuredClone(m);
    x.azar += i * 7919;
    x.datos.obras.hechas = [{ id: 900, arte: 'cineasta', tipo: 'largo', titulo: 'Gran obra', genero: 'Drama', anio: x.anio, critica: 99, publico: 90, resena: '', dinero: 0 }];
    x = juego.envejecer(x);
    for (let k = 0; k < 20 && x.datos.sucesos.pendiente; k++) {
      if (x.datos.sucesos.pendiente.origen === 'obras') galas++;
      x = juego.decidir(x, x.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
    }
    premios += x.datos.obras.hechas.filter((o) => o.premio).length;
  }
  expect(galas).toBeGreaterThan(6);
  expect(premios).toBeGreaterThan(1);
  expect(premios).toBeLessThan(galas + 1);
});

it('identidad: nombre, tatuajes, orientación y cirugía', () => {
  let m = structuredClone(base);
  m.datos.dinero.efectivo = 300_000;
  const yo = m.protagonistaId, antes = protagonista(m).nombre;
  m = juego.meGustan(m, protagonista(m).sexo === 'hombre' ? 'hombres' : 'mujeres');
  if (motivoNoContar(m) === null) { m = resolver(juego.contarEnCasa(m)); expect(motivoNoContar(m)).toBe(false); }
  m.datos.energia.valor = 100;
  expect(() => juego.cambiarNombre(m, '123', '')).toThrow('Escribe');
  m = resolver(juego.cambiarNombre(m, 'Noa3 <b>', "O'Neill Vega"));
  expect([protagonista(m).nombre, protagonista(m).apellidos]).toEqual(['Noa b', "O'Neill Vega"]);
  expect(m.datos.identidad.nombres[0]!.nombre).toContain(antes);
  expect(motivoNoNombre(m)).toBeTruthy();
  m = resolver(juego.tatuarse(m, 'luna', 'brazo', 'grande'));
  expect(m.datos.identidad.tatuajes).toHaveLength(1);
  m = resolver(juego.borrarTatuaje(m, m.datos.identidad.tatuajes[0]!.id));
  expect(m.datos.identidad.tatuajes).toHaveLength(0);
  // Lo operado se nota desde ese año: las fotos de antes y lo que se hereda no cambian.
  const rasgos = [...m.datos.aspecto[yo]!.rasgos], edad = edadDe(m, protagonista(m));
  for (const c of CIRUGIAS) for (const k of Object.keys(c.rasgos ?? {})) expect(RASGOS_CARA.some((r) => r.id === k), k).toBe(true);
  m.datos.energia.valor = 100; m.datos.enfermedades.baja = 0;
  const nariz = CIRUGIAS[0]!;
  expect(motivoNoOperar(m, nariz)).toBeNull();
  m = resolver(juego.operarEstetica(m, nariz.id));
  expect(m.datos.aspecto[yo]!.rasgos).toEqual(rasgos);
  expect(imagenA(m.datos.aspecto[yo]!, edad).retoques).not.toBeNull();
  expect(imagenA(m.datos.aspecto[yo]!, edad - 1).retoques).toBeNull();
  const nina = hasta(juego.nuevaVida(8, 2026, { paisId: 'es' }), 9);
  expect(motivoNoNombre(nina)).toBeTruthy();
  expect(motivoNoOperar(nina, nariz)).toBeTruthy();
  expect(() => juego.meGustan(nina, 'ambos')).toThrow();
});

it('el origen y los estudios de cualquiera tienen sentido', () => {
  let lejos = 0;
  for (const paisId of ['es', 'ng', 'af', 'us', 'jp', 'br', 'za']) {
    const m = hasta(juego.nuevaVida(23, 2026, { paisId }), 20);
    for (const p of Object.values(m.personas)) {
      const o = origenDePersona(m, p.id), e = estudiosDe(m, p.id), edad = p.fallecimiento?.edad ?? edadDe(m, p);
      expect(o.nacio && o.raices.length).toBeTruthy();
      if (o.lejos) lejos++;
      for (const [i, x] of e.entries()) {
        expect(x.que).not.toMatch(/undefined|\[|\|/);
        expect(x.hasta ?? m.anio).toBeGreaterThanOrEqual(x.desde);
        expect(x.hasta ?? 0).toBeLessThanOrEqual(p.nacimiento.anio + edad);
        if (i) expect(x.desde).toBeGreaterThanOrEqual(e[i - 1]!.desde);
        if (x.hasta === null) expect(i).toBe(e.length - 1);
      }
      if (edad < 4) expect(e).toEqual([]);
    }
  }
  expect(lejos).toBeGreaterThan(0);
});

it('cada vida termina con un título, y se recuerda al seguir', () => {
  const vistos = new Set<string>();
  expect(new Set(TITULOS_VIDA.map((t) => t.id)).size).toBe(TITULOS_VIDA.length);
  for (let s = 40; s < 48; s++) {
    const m = vivir(s, undefined, { paisId: ['es', 'mx', 'ng', 'jp'][s % 4]! }), t = tituloDeVida(m);
    expect(t.nombre).not.toMatch(/[[\]|]/);
    vistos.add(t.id);
    for (const v of Object.values(balanceDe(m))) expect(Number.isFinite(v)).toBe(true);
    expect(tituloDeVida(deTexto(aTexto(m)).mundo)).toEqual(t);
    const hijo = sucesores(m)[0];
    if (!hijo) continue;
    const n = juego.seguirCon(m, hijo.id);
    expect(n.datos.linaje.vidas.at(-1)!.titulo).toBe(t.nombre);
    expect(n.datos.obras.hechas).toEqual([]);
    expect(n.datos.identidad.tatuajes).toEqual([]);
  }
  console.log([...vistos].join(', '));
  expect(vistos.size).toBeGreaterThan(2);
}, 400_000);

it.runIf(process.env.PARTIDA_28)('escribe la partida de referencia', () => fs.writeFileSync('pruebas/partidas/v28.json', aTexto(vivir(301, undefined, { paisId: 'es' }))));
