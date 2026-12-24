import { describe, expect, it } from 'vitest';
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
import { ACTOS } from '../../src/datos/realeza';
import { SITIOS } from '../../src/datos/sitios';
import { NOMBRE_CAMPO, TITULOS } from '../../src/datos/titulos';
import { CARNETS, VEHICULOS } from '../../src/datos/vehiculos';
import { ALOJAMIENTOS, TRANSPORTES } from '../../src/datos/viajes';
import * as t from '../../src/interfaz/estampas/tablas';

const ids = (l: readonly { id: string }[]) => l.map((x) => x.id);
const CASOS: [string, string[], Record<string, string> | ((id: string) => string)][] = [
  ['planes', ids(PLANES), t.DE_PLAN], ['tipos de plan', Object.keys(CATEGORIAS_PLAN), t.DE_CATEGORIA_PLAN], ['aficiones', ids(AFICIONES), t.DE_AFICION], ['grupos de aficiones', AFICIONES.map((a) => a.grupo), t.DE_GRUPO_AFICION],
  ['deportes', ids(DEPORTES), t.DE_DEPORTE], ['oficios', ids(OFICIOS), t.estampaOficio], ['estudios', ids(TITULOS), t.estampaEstudio], ['campos', Object.keys(NOMBRE_CAMPO), t.DE_CAMPO],
  ['vehículos', ids(VEHICULOS), t.DE_VEHICULO], ['carnés', Object.keys(CARNETS), t.DE_CARNET], ['negocios', ids(NEGOCIOS), t.DE_NEGOCIO], ['profesiones', ids(PROFESIONES), t.DE_PROFESION],
  ['transportes', Object.keys(TRANSPORTES), t.DE_TRANSPORTE], ['alojamientos', ids(ALOJAMIENTOS), t.DE_ALOJAMIENTO], ['concursos', Object.keys(CONCURSOS), t.DE_CONCURSO], ['sitios', Object.keys(SITIOS), t.DE_SITIO],
  ['pruebas médicas', ids(PRUEBAS), t.DE_PRUEBA], ['cuidados', ids(CUIDADOS), t.DE_CUIDADO], ['trabajo', ids(ACCIONES_TRABAJO), t.DE_ACCION_TRABAJO], ['ejército', [...ids(ACCIONES_MILITARES)], t.DE_ACCION_MILITAR],
  ['cuerpos', Object.keys(CUERPOS), t.DE_CUERPO], ['escalas', Object.keys(ESCALAS), t.DE_ESCALA], ['política', ids(ACCIONES_POLITICAS), t.DE_POLITICA], ['actos reales', Object.keys(ACTOS), t.DE_REAL],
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
  });
});
