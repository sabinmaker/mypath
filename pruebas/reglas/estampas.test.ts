import { describe, expect, it } from 'vitest';
import { EDIFICIOS, VISTA_EDIFICIO } from '../../src/interfaz/escenas/edificios';
import { BULTO, imagenRealzada, realzar, type Bulto } from '../../src/interfaz/escenas/realce';
import { AFICIONES } from '../../src/datos/aficiones';
import { CUIDADOS, PRUEBAS } from '../../src/datos/atencion';
import { PROFESIONES } from '../../src/datos/autonomo';
import { ACCIONES_TRABAJO } from '../../src/datos/carrera';
import { GRUPOS_CLASE, RESPUESTAS, TRAVESURAS } from '../../src/datos/colegio';
import { CONCURSOS } from '../../src/datos/concursos';
import { DESCANSOS } from '../../src/datos/descanso';
import { ENFERMEDADES } from '../../src/datos/enfermedades';
import { ACCIONES_ESTUDIO, CURSOS_CORTOS } from '../../src/datos/formacion';
import { CIRUGIAS } from '../../src/datos/identidad';
import { DELITOS, RUTINAS } from '../../src/datos/justicia';
import { ARTES } from '../../src/datos/obras';
import { DEPORTES } from '../../src/datos/deportes/deportes';
import { ACCIONES_MILITARES, CUERPOS, ESCALAS } from '../../src/datos/ejercito';
import { ACTIVOS } from '../../src/datos/inversiones';
import { APARTE } from '../../src/datos/lugares/normas';
import { NEGOCIOS } from '../../src/datos/negocios';
import { CATEGORIAS_NOTICIA } from '../../src/datos/noticias/tipos';
import { OFICIOS } from '../../src/datos/oficios';
import { CATEGORIAS_PLAN, PLANES } from '../../src/datos/planes';
import { ACCIONES_POLITICAS } from '../../src/datos/politica';
import { ACTOS, REINAR } from '../../src/datos/agenda';
import { SITIOS } from '../../src/datos/sitios';
import { NOMBRE_CAMPO, TITULOS } from '../../src/datos/titulos';
import { CLASES_AVION, CLASES_BARCO, CLASES_HELICOPTERO } from '../../src/datos/naves';
import { CARNETS, CLASES_COCHE, VEHICULOS } from '../../src/datos/vehiculos';
import { ALOJAMIENTOS, TRANSPORTES } from '../../src/datos/viajes';
import { CASAS, type TipoCasa } from '../../src/datos/viviendas';
import { dibujoCasa } from '../../src/interfaz/escenas/CasaEntera';
import { conDibujo, dibujoVehiculo, soloVehiculo } from '../../src/interfaz/escenas/coches';
import { logo, MARCAS } from '../../src/interfaz/escenas/logos';
import * as t from '../../src/interfaz/estampas/tablas';

const ids = (l: readonly { id: string }[]) => l.map((x) => x.id);
const CASOS: [string, string[], Record<string, string> | ((id: string) => string)][] = [
  ['planes', ids(PLANES), t.DE_PLAN], ['tipos de plan', Object.keys(CATEGORIAS_PLAN), t.DE_CATEGORIA_PLAN], ['aficiones', ids(AFICIONES), t.DE_AFICION], ['grupos de aficiones', AFICIONES.map((a) => a.grupo), t.DE_GRUPO_AFICION],
  ['deportes', ids(DEPORTES), t.DE_DEPORTE], ['oficios', ids(OFICIOS), t.estampaOficio], ['estudios', ids(TITULOS), t.estampaEstudio], ['campos', Object.keys(NOMBRE_CAMPO), t.DE_CAMPO],
  ['carnés', Object.keys(CARNETS), t.DE_CARNET], ['negocios', ids(NEGOCIOS), t.DE_NEGOCIO], ['profesiones', ids(PROFESIONES), t.DE_PROFESION],
  ['transportes', Object.keys(TRANSPORTES), t.DE_TRANSPORTE], ['alojamientos', ids(ALOJAMIENTOS), t.DE_ALOJAMIENTO], ['concursos', Object.keys(CONCURSOS), t.DE_CONCURSO], ['sitios', Object.keys(SITIOS), t.DE_SITIO],
  ['pruebas médicas', ids(PRUEBAS), t.DE_PRUEBA], ['cuidados', ids(CUIDADOS), t.DE_CUIDADO], ['trabajo', ids(ACCIONES_TRABAJO), t.DE_ACCION_TRABAJO], ['ejército', [...ids(ACCIONES_MILITARES)], t.DE_ACCION_MILITAR],
  ['cuerpos', Object.keys(CUERPOS), t.DE_CUERPO], ['escalas', Object.keys(ESCALAS), t.DE_ESCALA], ['política', ids(ACCIONES_POLITICAS), t.DE_POLITICA], ['actos reales', Object.keys(ACTOS), (id) => ACTOS[id]!.dibujo], ['quien reina', Object.keys(REINAR), (id) => REINAR[id as keyof typeof REINAR].dibujo],
  ['noticias', Object.keys(CATEGORIAS_NOTICIA), t.DE_NOTICIA], ['aprender aparte', Object.keys(APARTE), t.DE_APARTE], ['clase', Object.keys(GRUPOS_CLASE), t.DE_GRUPO_CLASE], ['respuestas', Object.keys(RESPUESTAS), t.DE_RESPUESTA], ['travesuras', ids(TRAVESURAS), t.DE_TRAVESURA],
  ['descansos', ids(DESCANSOS), t.DE_DESCANSO], ['acciones de estudio', ids(ACCIONES_ESTUDIO), t.DE_ACCION_ESTUDIO], ['cursos', ids(CURSOS_CORTOS), t.DE_CURSO], ['cirugías', ids(CIRUGIAS), t.DE_CIRUGIA],
  ['delitos', DELITOS.map((d) => d.categoria), t.DE_DELITO], ['prisión', Object.keys(RUTINAS), t.DE_RUTINA], ['artes', Object.keys(ARTES), t.DE_ARTE], ['enfermedades', ENFERMEDADES.map((e) => e.tipo), t.DE_DOLENCIA],
];

describe('cada cosa tiene su dibujo', () => {
  it.each(CASOS)('%s', (_, lista, tabla) => {
    expect(lista.length).toBeGreaterThan(0);
    expect(lista.filter((id) => !(t.ESTAMPAS as Record<string, unknown>)[typeof tabla === 'function' ? tabla(id) : tabla[id]!])).toEqual([]);
  });
  it('inversiones', () => {
    for (const a of ACTIVOS) expect(t.ESTAMPAS[t.estampaActivo(a)], a.id).toBeTruthy();
    // Una acción nunca se queda con el dibujo genérico: lleva el de su sector.
    expect(ACTIVOS.filter((a) => a.tipo === 'accion' && t.estampaActivo(a) === 'grafica').map((a) => a.id)).toEqual([]);
  });
  it('los trabajos de un mismo sector comparten dibujo', () => {
    for (const o of OFICIOS) expect(t.estampaOficio(o.id)).toBe(t.DE_SECTOR[o.sector]);
    expect(new Set(Object.values(t.DE_SECTOR)).size).toBe(Object.keys(t.DE_SECTOR).length);
    for (const n of Object.values(t.DE_SECTOR)) expect(t.ESTAMPAS[n]).toBeTruthy();
  });
});

describe('vehículos y casas variados', () => {
  it('cada modelo tiene su propio dibujo, y cada marca su logo', () => {
    expect(conDibujo().sort()).toEqual(ids(VEHICULOS).sort());
    expect(new Set(VEHICULOS.map((v) => v.nombre)).size).toBe(VEHICULOS.length);
    expect(new Set(VEHICULOS.map((v) => soloVehiculo(v.id))).size).toBe(VEHICULOS.length);
    expect(new Set(MARCAS.map((m) => logo(m))).size).toBe(MARCAS.length);
    expect(MARCAS.filter((m) => !VEHICULOS.some((v) => v.marca === m))).toEqual([]);
    for (const v of VEHICULOS) { expect(v.nombre.startsWith(v.marca)).toBe(true); expect(dibujoVehiculo(v.id)).not.toMatch(/NaN|undefined/); }
  });
  it('hay donde elegir en cada clase, también entre los superdeportivos', () => {
    for (const c of CLASES_COCHE) expect(VEHICULOS.filter((v) => v.clase === c).length, c).toBeGreaterThanOrEqual(5);
    for (const c of [...CLASES_BARCO, ...CLASES_HELICOPTERO, ...CLASES_AVION]) expect(VEHICULOS.filter((v) => v.clase === c).length, c).toBeGreaterThanOrEqual(3);
    expect(VEHICULOS.filter((v) => v.clase === 'Superdeportivos').length).toBeGreaterThanOrEqual(10);
  });
  it('cada tipo de casa tiene varias fachadas', () => {
    for (const tipo of Object.keys(CASAS) as TipoCasa[]) for (const estado of [90, 20]) {
      const f = Array.from({ length: 5 }, (_, i) => dibujoCasa({ id: 60 + i * 60 + i, tipo, estado, ciudadId: 'madrid' }));
      expect(new Set(f).size, tipo).toBeGreaterThanOrEqual(3);
      for (const x of f) expect(x).not.toMatch(/NaN|undefined/);
    }
  });
});

it('las estampas salen enteras: cada degradado, recorte y filtro que usan existe', () => {
  const vistas = Object.entries(t.ESTAMPAS).map(([n, { hacer }]) => [n, hacer()] as const);
  expect(vistas.length).toBeGreaterThan(200);
  for (const [n, x] of vistas) {
    const ids = new Set([...x.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    expect(x, n).not.toMatch(/NaN|undefined|Infinity/);
    expect([...x.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]).filter((id) => !ids.has(id)), n).toEqual([]);
  }
});

it('los dibujos con volumen salen enteros: cada degradado y cada filtro que usan existe', () => {
  const dibujos: [string, string, Bulto][] = [
    ...Object.values(EDIFICIOS).map((s): [string, string, Bulto] => [VISTA_EDIFICIO, s, BULTO.edificio]),
    ...VEHICULOS.map((v): [string, string, Bulto] => ['0 0 320 190', dibujoVehiculo(v.id), BULTO.vehiculo]),
  ];
  expect(dibujos.length).toBeGreaterThan(150);
  for (const [vista, s, b] of dibujos) {
    const x = realzar(s, b), ids = new Set([...x.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    expect(x).not.toMatch(/NaN|undefined|Infinity/);
    expect([...x.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]).filter((id) => !ids.has(id))).toEqual([]);
    if (s) expect(imagenRealzada(vista, s, b)).toMatch(/^data:image\/svg\+xml,/);
  }
});
