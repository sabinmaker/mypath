import fs from 'node:fs';
import { expect, it } from 'vitest';
import { ciudadPorId, idCiudadPropia, PAISES, paisPorId } from '../../../src/datos/paises';
import { edadDe, persona, protagonista } from '../../../src/motor/consultas';
import type { Mundo } from '../../../src/motor/tipos';
import { conviviente, patrimonioNeto } from '../../../src/sistemas/dinero';
import { leyesDe } from '../../../src/sistemas/lugar';
import { vivir } from '../../ayudas';

const mediana = (n: number[]) => [...n].sort((a, b) => a - b)[Math.floor(n.length / 2)]!;
export interface Vida { pais: string; murio: number; alos60: number | null; mudanzas: number }

/** Lo que debe cumplirse cada año, se viva donde se viva. */
export function revisarLugar(m: Mundo, quien: string) {
  const yo = protagonista(m), e = edadDe(m, yo), d = m.datos, falla = (texto: string) => { throw new Error(`${quien}, ${e} años en ${yo.ciudadId}: ${texto}`); };
  for (const p of Object.values(m.personas)) {
    if (ciudadPorId(p.ciudadId).paisId !== p.paisId) falla('ciudad de otro país');
    if (p.origen === p.paisId) falla('extranjero en su propio país');
  }
  for (const [id, f] of Object.entries(m.datos.emigracion.fuera)) {
    if (!m.personas[id]) falla('emigrante olvidado');
    if (!persona(m, id).fallecimiento && ciudadPorId(f.casa).paisId === persona(m, id).paisId) falla('figura fuera y está en casa');
  }
  for (const x of m.datos.parejas) if (x.hasta === null && (x.tipo === 'convivencia' || (x.tipo === 'matrimonio' && ![x.a, x.b].includes(yo.id))) && persona(m, x.a).ciudadId !== persona(m, x.b).ciudadId) falla('una pareja que convive vive separada');
  for (const p of Object.values(m.personas)) {
    // Quien se dio en adopción vive con su nueva familia.
    if (p.fallecimiento || p.id === yo.id || edadDe(m, p) >= 18 || !p.progenitores.length || d.hijos?.dados[p.id]) continue;
    const padres = p.progenitores.map((id) => persona(m, id)).filter((x) => !x.fallecimiento);
    if (padres.length && !padres.some((x) => x.ciudadId === p.ciudadId)) falla('un menor vive lejos de sus padres');
  }
  if (yo.fallecimiento) return;
  const r = d.residencia, { dinero } = d;
  if (r.historial.at(-1)!.ciudadId !== yo.ciudadId) falla('el historial no coincide');
  if (Object.values(r.idiomas).some((n) => !(n >= 0 && n <= 100))) falla('idioma fuera de rango');
  if (r.permiso && r.nacionalidades.includes(yo.paisId)) falla('permiso siendo de aquí');
  const pareja = conviviente(m);
  if (pareja && persona(m, pareja).ciudadId !== yo.ciudadId) falla('convive con alguien de otra ciudad');
  if (d.viviendas.tuyas.some((v) => v.uso === 'hogar' && v.ciudadId !== yo.ciudadId)) falla('vive en una casa de otra ciudad');
  if (d.viviendas.tuyas.filter((v) => v.uso === 'hogar').length !== (dinero.vivienda === 'propia' ? 1 : 0)) falla(`hogares y vivienda ${dinero.vivienda} no cuadran`);
  if (dinero.vivienda === 'pareja' && d.riqueza[pareja ?? '']?.casa?.ciudadId !== yo.ciudadId) falla('vive en una casa de su pareja que no está aquí');
  if (e < 18 && yo.progenitores.some((id) => !persona(m, id).fallecimiento && persona(m, id).ciudadId !== yo.ciudadId)) falla('sus padres se han ido sin él');
  if (d.trabajo.empleo && e < leyesDe(m).trabajar && !r.historial[1]) falla('trabaja antes de la edad legal');
  if (dinero.cuentas?.anio === m.anio) {
    const { inicio, lineas, fin } = dinero.cuentas;
    if (inicio + lineas.reduce((n, l) => n + l.importe, 0) !== fin) falla('las cuentas no cuadran');
  }
  if (!Number.isFinite(dinero.efectivo)) falla('dinero imposible');
}

/** Dos vidas en cada país del grupo: una se queda y otra se muda por el mundo. */
export function comprobarPaises(resto: number, de: number) {
  it(`se puede vivir una vida entera en cada país (${resto + 1} de ${de})`, () => {
    const vidas: Vida[] = [];
    PAISES.forEach((p, i) => {
      if (i % de !== resto) return;
      const propia = idCiudadPropia({ paisId: p.id, nombre: 'Villa Prueba', tamano: 'pequena', entorno: 'costa', nivel: 'normal' });
      const destinos = [(p.ciudades[1] ?? p.ciudades[0]!).id, PAISES[(i * 7 + 3) % PAISES.length]!.ciudades[0]!.id, 'de-berlin', propia, PAISES[(i * 13 + 5) % PAISES.length]!.ciudades[0]!.id];
      for (const [k, viaja] of [[5000, false], [5001, true]] as const) {
        const quien = `${p.nombre}, vida ${k + i * 2}`;
        let alos60: number | null = null;
        const m = vivir(k + i * 2, (x) => { revisarLugar(x, quien); if (edadDe(x, protagonista(x)) === 60) alos60 = patrimonioNeto(x) / paisPorId(protagonista(x).paisId).sueldos; }, { paisId: p.id, ...(k === 5000 && i % 5 === 0 && { ciudadId: propia }) }, undefined, viaja ? destinos : []);
        for (const e of m.datos.diario) expect(e.texto, quien).not.toMatch(/[{}[\]|<>]|undefined|\bnull\b|NaN|desconocid|^\p{Ll}/u);
        vidas.push({ pais: p.id, murio: edadDe(m, protagonista(m)), alos60, mudanzas: m.datos.residencia.historial.length - 1 });
      }
    });
    const ricos = vidas.filter((v) => paisPorId(v.pais).esperanza >= 78), pobres = vidas.filter((v) => paisPorId(v.pais).esperanza < 68);
    const vive = (x: Vida[]) => x.reduce((n, v) => n + v.murio, 0) / x.length;
    if (process.env.MEDIR_MUNDO) fs.appendFileSync(process.env.MEDIR_MUNDO, vidas.map((v) => JSON.stringify(v)).join('\n') + '\n');
    // En las 398 vidas juntas la diferencia es de 12 años (76 y 64). Un grupo suelto, con unas 14 de cada, se desvía 7 por azar.
    expect(vive(ricos)).toBeGreaterThan(vive(pobres) - 9);
    expect(vidas.reduce((n, v) => n + v.mudanzas, 0)).toBeGreaterThan(vidas.length * 0.3);
    // En ningún grupo de países todo el mundo se arruina o se hace rico, medido en sueldos de allí.
    const ahorro = mediana(vidas.flatMap((v) => (v.alos60 === null ? [] : [v.alos60])));
    expect(ahorro).toBeGreaterThan(15_000);
    // Todas juntas dan 324.000 en la 0.36.1 y 388.000 en la 0.37.0; con 342 vidas en España no hay diferencia (335.000 y 334.000).
    // El grupo 5 es siempre el más alto por los países que le tocan: 494.000 y 648.000.
    // En la 0.48.0 se quita el gasto de «nivel de vida» (D-224): lo que no gastas se queda. El grupo 5 llega a 1.880.000.
    expect(ahorro).toBeLessThan(2_000_000);
  }, 700_000);
}
