import fs from 'node:fs';
import { expect, it } from 'vitest';
import { gobiernoDe } from '../../src/datos/lugares/laboral';
import { NORMAS, NORMAS_DE } from '../../src/datos/lugares/normas';
import { escuelaDelPais } from '../../src/datos/lugares/escuelas';
import { AFICIONES_VETADAS, PLANES_VETADOS } from '../../src/datos/lugares/normas';
import { aficionPorId } from '../../src/datos/aficiones';
import { PAISES } from '../../src/datos/paises';
import { planPorId } from '../../src/datos/planes';
import { aprenderAparte, decidir, emigrar, envejecer, nuevaVida } from '../../src/sistemas';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { opcionesEstudio } from '../../src/sistemas/estudios';
import { cursosQueFaltan, motivoNoAparte } from '../../src/sistemas/limites';
import { hayNorma, motivoCasarse, motivoViaje, SIN_ESTUDIOS } from '../../src/sistemas/normas';
import { motivoNoPlan } from '../../src/sistemas/ocio';
import { posiblesOficios } from '../../src/sistemas/trabajo';
import { viasPara } from '../../src/sistemas/residencia';
import { conPapel } from '../../src/sistemas/vinculos';
import { oficioPorId } from '../../src/datos/oficios';

const pendiente = (m: Mundo) => m.datos.sucesos.pendiente;
/** Vive hasta esa edad. En lo de las normas responde lo que se pida; en lo demás, lo primero. */
function hasta(m: Mundo, edad: number, elige = 'escondidas', cada?: (m: Mundo) => void): Mundo {
  while (edadDe(m, protagonista(m)) < edad && !protagonista(m).fallecimiento) {
    m = envejecer(m);
    // Aquí interesa la norma tal como empieza, no si un día se levanta.
    m.datos.limites.cambios = {};
    cada?.(m);
    for (let p = pendiente(m); p; p = pendiente(m)) m = decidir(m, p.sucesoId === 'sin-instituto' ? elige : p.opciones.find((o) => !o.no)!.id);
  }
  return m;
}
const nina = (semilla: number, sexo: 'mujer' | 'hombre' = 'mujer') => nuevaVida(semilla, 2026, { paisId: 'af', sexo });

it('los datos de las normas existen de verdad en el juego', () => {
  for (const [pais, normas] of Object.entries(NORMAS_DE)) { expect(PAISES.some((p) => p.id === pais)).toBe(true); for (const n of normas) expect(NORMAS[n]).toBeDefined(); }
  for (const c of Object.values(PLANES_VETADOS)) for (const id of c) expect(planPorId(id)).toBeDefined();
  for (const c of Object.values(AFICIONES_VETADAS)) for (const id of c) expect(aficionPorId(id)).toBeDefined();
  for (const id of ['af', 'er', 'ml']) expect(gobiernoDe(id)).toBe('designada');
});

it('solo se llama bachillerato donde se llama así', () => {
  const son = PAISES.filter((p) => escuelaDelPais(p.id, p.escuela).superior === 'Bachillerato').map((p) => p.id).sort();
  expect(son).toEqual(['co', 'ec', 'es', 'gq', 'hn', 'sv', 'uy']);
});

it('una niña de Afganistán no pasa de primaria, y puede aprender por su cuenta hasta que se lo reconozcan fuera', () => {
  const relato: string[] = [];
  let m = hasta(nina(1), 9, 'escondidas');
  const clase = conPapel(m, 'clase').map((id) => persona(m, id));
  expect(clase.length).toBeGreaterThan(5);
  expect(clase.filter((p) => p.sexo === 'hombre').length).toBe(0);
  let pregunto = false;
  m = hasta(m, 18, 'escondidas', (x) => { pregunto ||= pendiente(x)?.sucesoId === 'sin-instituto'; });
  expect(pregunto).toBe(true);
  expect(m.datos.estudios.logros.map((l) => l.id)).toEqual(['primaria']);
  expect(m.datos.estudios.curso).toBeNull();
  expect(opcionesEstudio(m).every((o) => o.motivo === SIN_ESTUDIOS)).toBe(true);
  expect(posiblesOficios(m).every(({ o }) => ['sanidad', 'cuidados', 'educacion', 'campo'].includes(o.sector))).toBe(true);
  expect(motivoNoPlan(m, 'concierto')).toMatch(/no está permitido/);
  expect(motivoNoPlan(m, 'parque')).toMatch(/las mujeres no pueden/);
  expect(m.datos.ocio.viajes.length).toBe(0);
  relato.push(...m.datos.diario.map((e) => `${e.anio} ${e.texto}`));
  if (process.env.SALIDA) fs.writeFileSync(process.env.SALIDA, relato.join('\n'));

  // Ya de mayor pide asilo hasta que se lo dan, y allí un examen reconoce lo aprendido.
  m.datos.limites.cursos = 6;
  expect(cursosQueFaltan(m)).toBe(0);
  const destino = 'madrid';
  expect(viasPara(m, destino).some((v) => v.via === 'asilo')).toBe(true);
  for (let i = 0; i < 15 && protagonista(m).paisId === 'af'; i++) { m.datos.dinero.efectivo = 60_000; m = emigrar(m, destino, 'asilo', false); if (protagonista(m).paisId === 'af') m = hasta(m, edadDe(m, protagonista(m)) + 1); }
  expect(protagonista(m).paisId).toBe('es');
  expect(m.datos.residencia.permiso?.via).toBe('asilo');
  expect(m.datos.estudios.logros.map((l) => l.id)).toEqual(expect.arrayContaining(['eso', 'bach']));
  expect(opcionesEstudio(m).some((o) => !o.motivo)).toBe(true);
});

it('su hermano sí va al instituto, y casi todas las mujeres de allí están en casa', () => {
  const m = hasta(nina(2, 'hombre'), 14);
  expect(m.datos.estudios.curso?.etapa).toBe('eso');
  let casa = 0, todas = 0;
  for (let i = 0; i < 12; i++) {
    const x = nina(100 + i);
    for (const p of Object.values(x.personas)) { const e = x.datos.ocupaciones.de[p.id]?.empleo; if (p.sexo !== 'mujer' || p.fallecimiento || !e || e.estado === 'jubilado') continue; todas++; if (e.estado === 'hogar') casa++; else if (e.oficio) expect(['sanidad', 'cuidados', 'educacion', 'campo']).toContain(oficioPorId(e.oficio).sector); }
  }
  expect(casa / todas).toBeGreaterThan(0.75);
});

it('el permiso de la familia depende de cómo os llevéis', () => {
  const m = hasta(nuevaVida(5, 2026, { paisId: 'qa', sexo: 'mujer' }), 20), padre = protagonista(m).progenitores.find((id) => persona(m, id).sexo === 'hombre')!;
  if (persona(m, padre).fallecimiento) return;
  m.datos.vinculos.con[padre]!.cercania = 80;
  expect([motivoViaje(m), motivoCasarse(m)]).toEqual([null, null]);
  m.datos.vinculos.con[padre]!.cercania = 10;
  expect(motivoViaje(m)).toMatch(/no te da permiso/);
  expect(motivoCasarse(m)).toMatch(/visto bueno/);
});

it('las normas cambian con los años y se cuenta donde vives; al levantarse, se puede volver a estudiar', () => {
  // Las normas cambian solas algún año: hace falta una vida en la que sigan en vigor a los 13.
  let m = [3, 4, 5, 6, 7, 8].map((s) => hasta(nina(s), 13, 'oficio')).find((x) => protagonista(x).paisId === 'af' && !protagonista(x).fallecimiento && motivoNoAparte(x, 'internet') === null)!;
  expect(motivoNoAparte(m, 'internet')).toBeNull();
  m = aprenderAparte(m, 'internet');
  m.datos.limites.cambios = { af: { estudios: { levantada: true, desde: m.anio } } };
  expect(hayNorma(m, 'af', 'estudios')).toBe(false);
  m = envejecer(m);
  expect(m.datos.estudios.curso?.etapa).toBe('eso');
  let cambios = 0;
  let n = nina(4);
  for (let i = 0; i < 60; i++) { n = envejecer(n); for (let p = pendiente(n); p; p = pendiente(n)) n = decidir(n, p.opciones.find((o) => !o.no)!.id); if (protagonista(n).fallecimiento) break; }
  cambios = Object.keys(n.datos.limites.cambios).length;
  expect(cambios).toBeGreaterThan(1);
});
