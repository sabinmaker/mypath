/** Al acabar o dejar los estudios vuelven las ofertas a jornada completa, aunque el curso se salve en la recuperación. */
import { expect, it } from 'vitest';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { opcionesEstudio } from '../../src/sistemas/estudios';
import { resolver } from '../ayudas';

/** Estudia el último año de carrera, con las ofertas de quien va a clase. */
const estudiante = (() => {
  let m = juego.nuevaVida(5, 2026, { paisId: 'es', atributos: { inteligencia: 65, disciplina: 60 } });
  const sigue = () => { for (let k = 0; k < 60 && m.datos.sucesos.pendiente; k++) { const o = m.datos.sucesos.pendiente.opciones.filter((x) => !x.no); m = juego.decidir(m, (o.find((x) => x.id === 'bach') ?? o.find((x) => x.id === 'mirar') ?? o[0]!).id); } };
  for (let i = 0; i < 24 && m.datos.estudios.curso?.etapa !== 'titulo'; i++) { m = juego.envejecer(m); sigue(); const o = edadDe(m, protagonista(m)) >= 18 && !m.datos.estudios.curso && opcionesEstudio(m).find((x) => x.grupo === 'Grados universitarios' && !x.motivo && !x.motivoPublico && !x.id.includes(':')); if (o) { m = juego.matricular(m, o.id); sigue(); } }
  m = juego.envejecer(m); sigue();
  const c = m.datos.estudios.curso!; expect(c.etapa).toBe('titulo'); c.anio = c.de;
  return m;
})();
const completas = (m: Mundo) => m.datos.trabajo.ofertas.filter((o) => o.jornada === 'completa').length;

it('quien estudia recibe sobre todo ofertas de media jornada y de verano', () => expect(completas(estudiante)).toBeLessThanOrEqual(1));

it('acabar la carrera en la recuperación y decidir más tarde lo del máster trae ofertas a jornada completa', () => {
  let acabadas = 0;
  for (let i = 0; i < 20; i++) {
    let m = structuredClone(estudiante); m.azar += i * 7919;
    m.datos.estudios.curso!.recupera = 4.9;
    m.datos.sucesos.pendiente = { origen: 'estudios', sucesoId: 'recuperar', texto: 'Te ha quedado algo.', opciones: [{ id: 'clases', texto: 'Clases' }] } as Mundo['datos']['sucesos']['pendiente'];
    m = juego.decidir(m, 'clases');
    if (m.datos.estudios.curso) continue;
    if (m.datos.sucesos.pendiente?.opciones.some((o) => o.id === 'mirar')) m = juego.decidir(m, 'mirar');
    acabadas++; expect(completas(m)).toBeGreaterThanOrEqual(4);
  }
  expect(acabadas).toBeGreaterThan(5);
});

it('y dejar los estudios, también', () => expect(completas(resolver(juego.abandonarEstudios(structuredClone(estudiante))))).toBeGreaterThanOrEqual(4));

it('si la vida se acaba con una decisión médica en el aire, contestarla no falla y no queda nada pendiente', () => {
  const m = structuredClone(estudiante), yo = protagonista(m);
  m.datos.enfermedades.de[yo.id] ??= { activas: [], pasadas: [], secuelas: [] } as never;
  m.datos.enfermedades.de[yo.id]!.activas.push({ id: 'diabetes', detectada: true, via: null } as never);
  m.datos.sucesos.pendiente = { origen: 'salud', sucesoId: 'diabetes', texto: '¿Te tratas?', opciones: [{ id: 'publica', texto: 'Sí' }] } as never;
  yo.fallecimiento = m.anio as never;
  expect(juego.decidir(m, 'publica').datos.sucesos).toMatchObject({ pendiente: null, cola: [] });
});
